import crypto from 'node:crypto';
import express from 'express';
import { getDb, withTransaction } from './db.js';
import {
  INITIAL_ADMIN_USERNAME,
  authenticateAdmin,
  checkLoginRateLimit,
  claimInitialAdminPassword,
  clearSessionCookie,
  destroySession,
  getSessionFromRequest,
  getSigningSecret,
  isInitialSetupRequired,
  requireAdmin,
  requireCsrf,
  setSessionCookie
} from './auth.js';

const ALLOWED_LANGUAGES = new Set(['nl', 'en', 'fa']);
const ALLOWED_STATUSES = new Set(['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN']);

// Anti-spam rate limit for public review submissions (max 5 per IP per 15 min)
const submitIpMap = new Map();
const SUBMIT_WINDOW_MS = 15 * 60 * 1000;
const SUBMIT_MAX_PER_WINDOW = 5;

// Single-use nonces for anti-bot challenges (stores challengeId -> expiresAt)
const usedChallenges = new Map();

function checkSubmitRateLimit(ip) {
  const key = String(ip || 'unknown');
  const now = Date.now();
  const list = (submitIpMap.get(key) || []).filter(ts => now - ts < SUBMIT_WINDOW_MS);
  if (list.length >= SUBMIT_MAX_PER_WINDOW) {
    submitIpMap.set(key, list);
    return false;
  }
  list.push(now);
  submitIpMap.set(key, list);
  return true;
}

function cleanupUsedChallenges() {
  const now = Date.now();
  for (const [id, exp] of usedChallenges.entries()) {
    if (exp <= now) usedChallenges.delete(id);
  }
}

function createChallenge() {
  cleanupUsedChallenges();
  const a = crypto.randomInt(2, 10);
  const b = crypto.randomInt(1, 10);
  const answer = String(a + b);
  const challengeId = crypto.randomUUID();
  const issuedAt = Date.now();
  const expiresAt = issuedAt + 15 * 60 * 1000;

  const payload = `${challengeId}:${answer}:${issuedAt}:${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');

  return {
    challengeId,
    a,
    b,
    issuedAt,
    expiresAt,
    token: `${payload}:${sig}`
  };
}

function verifyMathChallenge(token, userAnswer) {
  if (!token || typeof token !== 'string' || typeof userAnswer !== 'string') {
    return { ok: false, error: 'Security verification is required.' };
  }
  const parts = token.split(':');
  if (parts.length !== 5) {
    return { ok: false, error: 'Invalid security verification token.' };
  }
  const [challengeId, expectedAnswer, issuedAtStr, expiresAtStr, sig] = parts;
  const payload = `${challengeId}:${expectedAnswer}:${issuedAtStr}:${expiresAtStr}`;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, error: 'Invalid security verification signature.' };
  }

  const now = Date.now();
  const issuedAt = Number(issuedAtStr);
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(issuedAt) || !Number.isFinite(expiresAt) || now > expiresAt) {
    return { ok: false, error: 'Security verification expired. Please try again.' };
  }
  // Minimum human interaction time (1.2 seconds)
  if (now - issuedAt < 1200) {
    return { ok: false, error: 'Submission too fast. Please try again.' };
  }

  cleanupUsedChallenges();
  if (usedChallenges.has(challengeId)) {
    return { ok: false, error: 'Security verification already used. Please refresh challenge.' };
  }

  const cleanAnswer = userAnswer.trim()
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  if (cleanAnswer !== expectedAnswer) {
    return { ok: false, error: 'Incorrect security answer. Please check and try again.' };
  }

  usedChallenges.set(challengeId, expiresAt);
  return { ok: true };
}

async function verifyTurnstileIfConfigured(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || secret.includes('placeholder') || secret.includes('your_turnstile') || secret.trim() === '') {
    return { configured: false, success: true };
  }
  if (!token || typeof token !== 'string') {
    return { configured: true, success: false };
  }
  try {
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, remoteip: ip })
    });
    const data = await resp.json();
    return { configured: true, success: Boolean(data.success) };
  } catch {
    return { configured: true, success: false };
  }
}

function cleanText(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function computePublicStats(db) {
  const agg = db.prepare(`
    SELECT
      COUNT(*) AS totalReviews,
      COALESCE(AVG(CAST(rating AS REAL)), 0) AS avgRating,
      COALESCE(SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END), 0) AS star5,
      COALESCE(SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END), 0) AS star4,
      COALESCE(SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END), 0) AS star3,
      COALESCE(SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END), 0) AS star2,
      COALESCE(SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END), 0) AS star1
    FROM reviews
    WHERE status = 'APPROVED'
  `).get();

  const total = agg ? Number(agg.totalReviews) : 0;
  const averageRating = total > 0 ? Math.round(Number(agg.avgRating) * 10) / 10 : 0;

  return {
    totalReviews: total,
    averageRating,
    distribution: {
      5: Number(agg?.star5 || 0),
      4: Number(agg?.star4 || 0),
      3: Number(agg?.star3 || 0),
      2: Number(agg?.star2 || 0),
      1: Number(agg?.star1 || 0)
    }
  };
}

function mapPublicReview(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerCity: row.customer_city,
    reviewText: row.review_text,
    rating: Number(row.rating),
    language: row.language,
    isFeatured: Boolean(row.is_featured),
    isVerified: Boolean(row.is_verified),
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    publishedAt: row.published_at || row.created_at
  };
}

function mapAdminReview(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerCity: row.customer_city,
    reviewText: row.review_text,
    rating: Number(row.rating),
    language: row.language,
    status: row.status,
    isFeatured: Boolean(row.is_featured),
    isDemo: Boolean(row.is_demo),
    isVerified: Boolean(row.is_verified),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at
  };
}

export function createReviewsRouter() {
  const router = express.Router();

  // =========================================================================
  // PUBLIC REVIEW ENDPOINTS
  // =========================================================================

  router.get('/api/reviews/public', (req, res) => {
    try {
      const db = getDb();
      const rows = db.prepare(`
        SELECT
          id, customer_name, customer_city, review_text, rating, language,
          is_featured, is_demo, is_verified, created_at, published_at
        FROM reviews
        WHERE status = 'APPROVED'
        ORDER BY is_featured DESC, COALESCE(published_at, created_at) DESC, created_at DESC
        LIMIT 100
      `).all();

      const stats = computePublicStats(db);
      return res.json({
        success: true,
        reviews: rows.map(mapPublicReview),
        stats
      });
    } catch (err) {
      console.error('[REVIEWS] Failed to fetch public reviews:', err);
      return res.status(500).json({ success: false, error: 'Failed to load reviews.' });
    }
  });

  router.get('/api/reviews/challenge', (req, res) => {
    const challenge = createChallenge();
    const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY || '';
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY || '';
    const turnstileEnabled = Boolean(
      turnstileSiteKey &&
      turnstileSecret &&
      !turnstileSecret.includes('placeholder') &&
      !turnstileSecret.includes('your_turnstile')
    );

    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      success: true,
      challenge: {
        a: challenge.a,
        b: challenge.b,
        token: challenge.token
      },
      turnstileEnabled,
      turnstileSiteKey: turnstileEnabled ? turnstileSiteKey : null
    });
  });

  router.post('/api/reviews', async (req, res) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();

    if (!checkSubmitRateLimit(clientIp)) {
      return res.status(429).json({
        success: false,
        error: 'Too many review submissions. Please wait a few minutes and try again.'
      });
    }

    const body = req.body || {};

    // Honeypot check
    if (body.website || body._gotcha) {
      return res.status(400).json({ success: false, error: 'Invalid submission.' });
    }

    // Anti-bot verification (Turnstile if configured, otherwise signed math challenge)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    const turnstileActive = Boolean(
      turnstileSecret &&
      !turnstileSecret.includes('placeholder') &&
      !turnstileSecret.includes('your_turnstile') &&
      turnstileSecret.trim() !== ''
    );

    if (turnstileActive && body.turnstileToken) {
      const tsRes = await verifyTurnstileIfConfigured(body.turnstileToken, clientIp);
      if (!tsRes.success) {
        return res.status(400).json({ success: false, error: 'CAPTCHA verification failed.' });
      }
    } else {
      const challengeCheck = verifyMathChallenge(body.challengeToken, body.challengeAnswer);
      if (!challengeCheck.ok) {
        return res.status(400).json({ success: false, error: challengeCheck.error });
      }
    }

    // Field validation
    const rating = Number(body.rating);
    const customerName = cleanText(body.customerName, 80);
    const customerCity = cleanText(body.customerCity || '', 80);
    const reviewText = cleanText(body.reviewText, 2000);
    const language = ALLOWED_LANGUAGES.has(body.language) ? body.language : 'nl';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: 'Please select a star rating between 1 and 5.' });
    }
    if (customerName.length < 2) {
      return res.status(400).json({ success: false, error: 'Please enter your name (at least 2 characters).' });
    }
    if (reviewText.length < 10) {
      return res.status(400).json({ success: false, error: 'Review text must be at least 10 characters.' });
    }

    try {
      const db = getDb();
      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      db.prepare(`
        INSERT INTO reviews (
          id, customer_name, customer_city, review_text, rating, language,
          status, is_featured, is_demo, is_verified,
          created_at, updated_at, published_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'PENDING', 0, 0, 0, ?, ?, NULL)
      `).run(id, customerName, customerCity, reviewText, rating, language, now, now);

      return res.status(201).json({
        success: true,
        status: 'PENDING',
        reviewId: id,
        message: 'Thank you for sharing your experience! Your review has been submitted and is awaiting approval.'
      });
    } catch (err) {
      console.error('[REVIEWS] Failed to save review:', err);
      return res.status(500).json({ success: false, error: 'Unable to save review right now.' });
    }
  });

  // =========================================================================
  // ADMIN AUTHENTICATION ENDPOINTS
  // =========================================================================

  router.get('/api/admin/auth/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const needsInitialSetup = isInitialSetupRequired();
    const session = getSessionFromRequest(req);
    if (!session) {
      return res.json({
        success: true,
        authenticated: false,
        needsInitialSetup,
        initialUsername: INITIAL_ADMIN_USERNAME
      });
    }
    return res.json({
      success: true,
      authenticated: true,
      needsInitialSetup: false,
      admin: session.admin,
      csrfToken: session.csrfToken
    });
  });

  router.post('/api/admin/auth/setup', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const { password } = req.body || {};
    const result = claimInitialAdminPassword(password);
    if (!result.ok) {
      return res.status(result.status).json({ success: false, error: result.error });
    }
    const loginRes = authenticateAdmin(INITIAL_ADMIN_USERNAME, password, req);
    if (!loginRes.ok) {
      return res.status(loginRes.status).json({ success: false, error: loginRes.error });
    }
    setSessionCookie(req, res, loginRes.rawToken);
    return res.json({
      success: true,
      admin: loginRes.admin,
      csrfToken: loginRes.csrfToken
    });
  });

  router.post('/api/admin/auth/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();

    if (!checkLoginRateLimit(clientIp)) {
      return res.status(429).json({
        success: false,
        error: 'Too many login attempts from this network. Please try again in 15 minutes.'
      });
    }

    if (isInitialSetupRequired()) {
      return res.status(409).json({
        success: false,
        needsInitialSetup: true,
        error: 'Administrator password has not been initialized yet.'
      });
    }

    const { username, password } = req.body || {};
    if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Username and password are required.' });
    }

    const auth = authenticateAdmin(username, password, req);
    if (!auth.ok) {
      return res.status(auth.status).json({ success: false, error: auth.error });
    }

    setSessionCookie(req, res, auth.rawToken);
    return res.json({
      success: true,
      admin: auth.admin,
      csrfToken: auth.csrfToken
    });
  });

  router.post('/api/admin/auth/logout', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const session = getSessionFromRequest(req);
    if (session) {
      req.adminSession = session;
      return requireCsrf(req, res, () => {
        destroySession(req);
        clearSessionCookie(req, res);
        return res.json({ success: true });
      });
    }
    clearSessionCookie(req, res);
    return res.json({ success: true });
  });

  // =========================================================================
  // ADMIN CMS ENDPOINTS (PROTECTED)
  // =========================================================================

  router.get('/api/admin/reviews/stats', requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const db = getDb();
      const summary = db.prepare(`
        SELECT
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END), 0) AS published,
          COALESCE(SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END), 0) AS pending,
          COALESCE(SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END), 0) AS rejected,
          COALESCE(SUM(CASE WHEN status = 'HIDDEN' THEN 1 ELSE 0 END), 0) AS hidden,
          COALESCE(SUM(CASE WHEN status = 'APPROVED' AND rating = 5 THEN 1 ELSE 0 END), 0) AS fiveStarPublished,
          COALESCE(SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END), 0) AS fiveStarTotal,
          COALESCE(SUM(CASE WHEN is_demo = 1 THEN 1 ELSE 0 END), 0) AS demoCount,
          COALESCE(SUM(CASE WHEN is_featured = 1 AND status = 'APPROVED' THEN 1 ELSE 0 END), 0) AS featuredCount,
          COALESCE(AVG(CASE WHEN status = 'APPROVED' THEN CAST(rating AS REAL) END), 0) AS averagePublishedRating
        FROM reviews
      `).get();

      const recent = db.prepare(`
        SELECT
          id, customer_name, customer_city, review_text, rating, language,
          status, is_featured, is_demo, is_verified,
          created_at, updated_at, published_at
        FROM reviews
        ORDER BY created_at DESC
        LIMIT 5
      `).all();

      const publishedCount = Number(summary?.published || 0);
      const averageRating = publishedCount > 0 ? Math.round(Number(summary.averagePublishedRating || 0) * 10) / 10 : 0;

      return res.json({
        success: true,
        stats: {
          total: Number(summary?.total || 0),
          published: publishedCount,
          pending: Number(summary?.pending || 0),
          rejected: Number(summary?.rejected || 0),
          hidden: Number(summary?.hidden || 0),
          fiveStarPublished: Number(summary?.fiveStarPublished || 0),
          fiveStarTotal: Number(summary?.fiveStarTotal || 0),
          demoCount: Number(summary?.demoCount || 0),
          featuredCount: Number(summary?.featuredCount || 0),
          averageRating
        },
        recentSubmissions: recent.map(mapAdminReview)
      });
    } catch (err) {
      console.error('[ADMIN] Failed to load dashboard stats:', err);
      return res.status(500).json({ success: false, error: 'Failed to load dashboard statistics.' });
    }
  });

  router.get('/api/admin/reviews', requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const db = getDb();
      const {
        q = '',
        rating = '',
        language = '',
        status = '',
        isDemo = '',
        dateFrom = '',
        dateTo = '',
        sort = 'newest',
        page = '1',
        limit = '12'
      } = req.query;

      const conditions = [];
      const params = [];

      const search = String(q).trim();
      if (search) {
        conditions.push('(customer_name LIKE ? OR customer_city LIKE ? OR review_text LIKE ?)');
        const like = `%${search}%`;
        params.push(like, like, like);
      }

      const ratingNum = Number(rating);
      if (rating !== '' && Number.isInteger(ratingNum) && ratingNum >= 1 && ratingNum <= 5) {
        conditions.push('rating = ?');
        params.push(ratingNum);
      }

      if (language && ALLOWED_LANGUAGES.has(String(language))) {
        conditions.push('language = ?');
        params.push(String(language));
      }

      if (status && ALLOWED_STATUSES.has(String(status))) {
        conditions.push('status = ?');
        params.push(String(status));
      }

      if (isDemo === '1' || isDemo === 'true') {
        conditions.push('is_demo = 1');
      } else if (isDemo === '0' || isDemo === 'false') {
        conditions.push('is_demo = 0');
      }

      if (dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(String(dateFrom))) {
        conditions.push('created_at >= ?');
        params.push(`${dateFrom}T00:00:00.000Z`);
      }

      if (dateTo && /^\d{4}-\d{2}-\d{2}$/.test(String(dateTo))) {
        conditions.push('created_at <= ?');
        params.push(`${dateTo}T23:59:59.999Z`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      let orderBy = 'created_at DESC';
      if (sort === 'oldest') orderBy = 'created_at ASC';
      else if (sort === 'highest') orderBy = 'rating DESC, created_at DESC';
      else if (sort === 'lowest') orderBy = 'rating ASC, created_at DESC';

      const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
      const limitNum = Math.max(1, Math.min(50, parseInt(String(limit), 10) || 12));
      const offset = (pageNum - 1) * limitNum;

      const countRow = db.prepare(`SELECT COUNT(*) AS total FROM reviews ${whereClause}`).get(...params);
      const total = Number(countRow?.total || 0);
      const totalPages = Math.max(1, Math.ceil(total / limitNum));

      const rows = db.prepare(`
        SELECT
          id, customer_name, customer_city, review_text, rating, language,
          status, is_featured, is_demo, is_verified,
          created_at, updated_at, published_at
        FROM reviews
        ${whereClause}
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
      `).all(...params, limitNum, offset);

      return res.json({
        success: true,
        reviews: rows.map(mapAdminReview),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages
        }
      });
    } catch (err) {
      console.error('[ADMIN] Failed to list reviews:', err);
      return res.status(500).json({ success: false, error: 'Failed to load reviews.' });
    }
  });

  router.get('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const db = getDb();
    const row = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ success: false, error: 'Review not found.' });
    }
    return res.json({ success: true, review: mapAdminReview(row) });
  });

  router.patch('/api/admin/reviews/:id', requireAdmin, requireCsrf, (req, res) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Review not found.' });
    }

    const body = req.body || {};
    const customerName = body.customerName !== undefined ? cleanText(body.customerName, 80) : existing.customer_name;
    const customerCity = body.customerCity !== undefined ? cleanText(body.customerCity, 80) : existing.customer_city;
    const reviewText = body.reviewText !== undefined ? cleanText(body.reviewText, 2000) : existing.review_text;
    const rating = body.rating !== undefined ? Number(body.rating) : Number(existing.rating);
    const language = body.language !== undefined ? String(body.language) : existing.language;
    const status = body.status !== undefined ? String(body.status) : existing.status;

    const parseBoolInt = (val, fallback) => {
      if (val === undefined) return fallback;
      if (val === true || val === 1 || val === '1' || val === 'true') return 1;
      if (val === false || val === 0 || val === '0' || val === 'false') return 0;
      return fallback;
    };

    const isFeatured = parseBoolInt(body.isFeatured, existing.is_featured);
    const isVerified = parseBoolInt(body.isVerified, existing.is_verified);

    if (customerName.length < 2) {
      return res.status(400).json({ success: false, error: 'Customer name must be at least 2 characters.' });
    }
    if (reviewText.length < 5) {
      return res.status(400).json({ success: false, error: 'Review text must be at least 5 characters.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: 'Rating must be an integer between 1 and 5.' });
    }
    if (!ALLOWED_LANGUAGES.has(language)) {
      return res.status(400).json({ success: false, error: 'Invalid language.' });
    }
    if (!ALLOWED_STATUSES.has(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status.' });
    }

    const now = new Date().toISOString();
    let publishedAt = existing.published_at;
    if (status === 'APPROVED' && !publishedAt) {
      publishedAt = now;
    }

    try {
      withTransaction(db, () => {
        db.prepare(`
          UPDATE reviews
          SET
            customer_name = ?,
            customer_city = ?,
            review_text = ?,
            rating = ?,
            language = ?,
            status = ?,
            is_featured = ?,
            is_verified = ?,
            updated_at = ?,
            published_at = ?
          WHERE id = ?
        `).run(
          customerName,
          customerCity,
          reviewText,
          rating,
          language,
          status,
          isFeatured,
          isVerified,
          now,
          publishedAt,
          existing.id
        );
      });

      const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(existing.id);
      return res.json({ success: true, review: mapAdminReview(updated) });
    } catch (err) {
      console.error('[ADMIN] Failed to update review:', err);
      return res.status(500).json({ success: false, error: 'Failed to update review.' });
    }
  });

  router.post('/api/admin/reviews/:id/approve', requireAdmin, requireCsrf, (req, res) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Review not found.' });

    const now = new Date().toISOString();
    const publishedAt = existing.published_at || now;
    db.prepare(`UPDATE reviews SET status = 'APPROVED', published_at = ?, updated_at = ? WHERE id = ?`)
      .run(publishedAt, now, existing.id);

    const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(existing.id);
    return res.json({ success: true, review: mapAdminReview(updated) });
  });

  router.post('/api/admin/reviews/:id/reject', requireAdmin, requireCsrf, (req, res) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Review not found.' });

    const now = new Date().toISOString();
    db.prepare(`UPDATE reviews SET status = 'REJECTED', is_featured = 0, updated_at = ? WHERE id = ?`)
      .run(now, existing.id);

    const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(existing.id);
    return res.json({ success: true, review: mapAdminReview(updated) });
  });

  router.post('/api/admin/reviews/:id/hide', requireAdmin, requireCsrf, (req, res) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Review not found.' });

    const now = new Date().toISOString();
    db.prepare(`UPDATE reviews SET status = 'HIDDEN', updated_at = ? WHERE id = ?`)
      .run(now, existing.id);

    const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(existing.id);
    return res.json({ success: true, review: mapAdminReview(updated) });
  });

  router.post('/api/admin/reviews/:id/feature', requireAdmin, requireCsrf, (req, res) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Review not found.' });

    const nextFeatured = req.body && req.body.isFeatured !== undefined
      ? (req.body.isFeatured ? 1 : 0)
      : (existing.is_featured ? 0 : 1);

    const now = new Date().toISOString();
    db.prepare(`UPDATE reviews SET is_featured = ?, updated_at = ? WHERE id = ?`)
      .run(nextFeatured, now, existing.id);

    const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(existing.id);
    return res.json({ success: true, review: mapAdminReview(updated) });
  });

  router.delete('/api/admin/reviews/:id', requireAdmin, requireCsrf, (req, res) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Review not found.' });

    withTransaction(db, () => {
      db.prepare('DELETE FROM reviews WHERE id = ?').run(existing.id);
    });

    return res.json({ success: true, deletedId: existing.id });
  });

  return router;
}
