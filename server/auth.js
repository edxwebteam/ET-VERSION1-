import crypto from 'node:crypto';
import { getDb, withTransaction } from './db.js';

export const INITIAL_ADMIN_USERNAME = 'klaproos0011';
const SESSION_COOKIE_NAME = 'klaproos_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

// Ephemeral in-memory fallback secret for challenge HMAC if KLAPROOS_SESSION_SECRET is not set
const RUNTIME_SIGNING_SECRET = process.env.KLAPROOS_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Login rate limit per IP (sliding window: max 8 attempts per 15 minutes)
const loginIpAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_PER_IP = 8;

export function getSigningSecret() {
  return RUNTIME_SIGNING_SECRET;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function ensureInitialAdmin() {
  const db = getDb();
  const envPassword = process.env.KLAPROOS_ADMIN_PASSWORD;
  const hasEnvPassword = typeof envPassword === 'string' && envPassword.trim().length > 0;
  const now = new Date().toISOString();

  withTransaction(db, () => {
    const existing = db.prepare('SELECT id, password_hash FROM admins WHERE username = ?').get(INITIAL_ADMIN_USERNAME);

    if (!existing) {
      const passwordHash = hasEnvPassword ? hashPassword(envPassword) : null;
      db.prepare(`
        INSERT INTO admins (id, username, password_hash, role, is_active, failed_attempts, locked_until, created_at, updated_at)
        VALUES (?, ?, ?, 'super_admin', 1, 0, NULL, ?, ?)
      `).run(crypto.randomUUID(), INITIAL_ADMIN_USERNAME, passwordHash, now, now);
    } else if (hasEnvPassword) {
      // Environment secret always takes precedence and stays synchronized securely
      const passwordHash = hashPassword(envPassword);
      db.prepare(`
        UPDATE admins
        SET password_hash = ?, is_active = 1, failed_attempts = 0, locked_until = NULL, updated_at = ?
        WHERE id = ?
      `).run(passwordHash, now, existing.id);
    }
  });
}

export function isInitialSetupRequired() {
  const envPassword = process.env.KLAPROOS_ADMIN_PASSWORD;
  if (typeof envPassword === 'string' && envPassword.trim().length > 0) {
    return false;
  }
  const db = getDb();
  const row = db.prepare('SELECT password_hash FROM admins WHERE username = ?').get(INITIAL_ADMIN_USERNAME);
  return !row || !row.password_hash;
}

export function claimInitialAdminPassword(newPassword) {
  if (!isInitialSetupRequired()) {
    return { ok: false, status: 403, error: 'Initial administrator password is already configured.' };
  }
  if (typeof newPassword !== 'string' || newPassword.length < 10 || newPassword.length > 128) {
    return { ok: false, status: 400, error: 'Password must be between 10 and 128 characters.' };
  }

  const db = getDb();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(newPassword);

  const updated = withTransaction(db, () => {
    const row = db.prepare('SELECT id, password_hash FROM admins WHERE username = ?').get(INITIAL_ADMIN_USERNAME);
    if (!row) {
      db.prepare(`
        INSERT INTO admins (id, username, password_hash, role, is_active, failed_attempts, locked_until, created_at, updated_at)
        VALUES (?, ?, ?, 'super_admin', 1, 0, NULL, ?, ?)
      `).run(crypto.randomUUID(), INITIAL_ADMIN_USERNAME, passwordHash, now, now);
      return true;
    }
    if (row.password_hash) {
      return false;
    }
    const res = db.prepare(`
      UPDATE admins
      SET password_hash = ?, is_active = 1, failed_attempts = 0, locked_until = NULL, updated_at = ?
      WHERE id = ? AND password_hash IS NULL
    `).run(passwordHash, now, row.id);
    return res.changes > 0;
  });

  if (!updated) {
    return { ok: false, status: 403, error: 'Initial administrator password is already configured.' };
  }
  return { ok: true };
}

export function checkLoginRateLimit(ip) {
  const key = String(ip || 'unknown');
  const now = Date.now();
  const list = (loginIpAttempts.get(key) || []).filter(ts => now - ts < LOGIN_WINDOW_MS);
  if (list.length >= LOGIN_MAX_PER_IP) {
    loginIpAttempts.set(key, list);
    return false;
  }
  list.push(now);
  loginIpAttempts.set(key, list);
  return true;
}

export function parseCookies(req) {
  const header = req.headers.cookie;
  const cookies = {};
  if (!header || typeof header !== 'string') return cookies;
  const pairs = header.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

function isSecureRequest(req) {
  if (req.secure) return true;
  const xfProto = req.headers['x-forwarded-proto'];
  if (typeof xfProto === 'string' && xfProto.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  return process.env.NODE_ENV === 'production';
}

export function setSessionCookie(req, res, rawToken) {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSec}`
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

// Dummy hash used to perform constant-time verification when username is unknown
const DUMMY_HASH = hashPassword('klaproos-constant-time-padding-secret');

export function authenticateAdmin(username, password, req) {
  const db = getDb();
  const cleanUsername = typeof username === 'string' ? username.trim() : '';
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(cleanUsername);

  if (!admin || !admin.password_hash) {
    verifyPassword(String(password || ''), DUMMY_HASH);
    return { ok: false, status: 401, error: 'Invalid credentials.' };
  }

  if (!admin.is_active) {
    verifyPassword(String(password || ''), DUMMY_HASH);
    return { ok: false, status: 403, error: 'Administrator account is disabled.' };
  }

  if (admin.locked_until && new Date(admin.locked_until).getTime() > Date.now()) {
    return { ok: false, status: 429, error: 'Too many failed login attempts. Please try again later.' };
  }

  const valid = verifyPassword(String(password || ''), admin.password_hash);
  const nowIso = new Date().toISOString();

  if (!valid) {
    const attempts = (admin.failed_attempts || 0) + 1;
    const lockedUntil = attempts >= MAX_FAILED_ATTEMPTS
      ? new Date(Date.now() + LOCKOUT_MS).toISOString()
      : null;
    db.prepare(`
      UPDATE admins
      SET failed_attempts = ?, locked_until = ?, updated_at = ?
      WHERE id = ?
    `).run(attempts, lockedUntil, nowIso, admin.id);

    if (lockedUntil) {
      return { ok: false, status: 429, error: 'Too many failed login attempts. Account temporarily locked.' };
    }
    return { ok: false, status: 401, error: 'Invalid credentials.' };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').slice(0, 100);
  const ua = String(req.headers['user-agent'] || '').slice(0, 250);

  withTransaction(db, () => {
    db.prepare(`
      UPDATE admins
      SET failed_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ?
      WHERE id = ?
    `).run(nowIso, nowIso, admin.id);

    // Purge expired sessions
    db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowIso);

    db.prepare(`
      INSERT INTO admin_sessions (id, admin_id, token_hash, csrf_token, ip_address, user_agent, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(sessionId, admin.id, tokenHash, csrfToken, ip, ua, expiresAt, nowIso);
  });

  return {
    ok: true,
    rawToken,
    csrfToken,
    admin: {
      id: admin.id,
      username: admin.username,
      role: admin.role,
      lastLoginAt: nowIso
    }
  };
}

export function getSessionFromRequest(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const nowIso = new Date().toISOString();

  const row = db.prepare(`
    SELECT
      s.id AS session_id,
      s.csrf_token,
      s.expires_at,
      a.id AS admin_id,
      a.username,
      a.role,
      a.is_active,
      a.last_login_at
    FROM admin_sessions s
    JOIN admins a ON a.id = s.admin_id
    WHERE s.token_hash = ?
  `).get(tokenHash);

  if (!row) return null;
  if (!row.is_active || row.expires_at <= nowIso) {
    db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(row.session_id);
    return null;
  }

  return {
    sessionId: row.session_id,
    csrfToken: row.csrf_token,
    admin: {
      id: row.admin_id,
      username: row.username,
      role: row.role,
      lastLoginAt: row.last_login_at
    }
  };
}

export function destroySession(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return;
  const db = getDb();
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(rawToken));
}

export function requireAdmin(req, res, next) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Authentication required.' });
  }
  req.adminSession = session;
  req.adminUser = session.admin;
  next();
}

export function requireCsrf(req, res, next) {
  if (!req.adminSession) {
    return res.status(401).json({ success: false, error: 'Authentication required.' });
  }

  // Verify Origin header if present matches expected host
  const origin = req.headers.origin;
  if (origin) {
    const expectedHost = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (expectedHost && originHost !== expectedHost) {
        return res.status(403).json({ success: false, error: 'Cross-origin request blocked.' });
      }
    } catch {
      return res.status(403).json({ success: false, error: 'Invalid origin header.' });
    }
  }

  const provided = req.headers['x-csrf-token'];
  if (!provided || typeof provided !== 'string') {
    return res.status(403).json({ success: false, error: 'Missing CSRF token.' });
  }

  const a = Buffer.from(provided);
  const b = Buffer.from(req.adminSession.csrfToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ success: false, error: 'Invalid CSRF token.' });
  }

  next();
}
