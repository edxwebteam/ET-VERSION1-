import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from './server/db.js';
import { seedInitialDemoReviews } from './server/seed.js';
import { ensureInitialAdmin } from './server/auth.js';
import { createReviewsRouter } from './server/reviews-router.js';
import { compressionMiddleware } from './server/compression.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Initialize SQLite database, run idempotent demo seed, and ensure initial admin record
getDb();
seedInitialDemoReviews();
ensureInitialAdmin();

// In-memory rate limiting
const requests = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

function rateLimit(ip) {
  const now = Date.now();
  const userRequests = requests.get(ip) || [];
  const recentRequests = userRequests.filter(time => now - time < RATE_LIMIT_WINDOW);
  
  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  
  recentRequests.push(now);
  requests.set(ip, recentRequests);
  return true;
}

const ALLOWED_SERVICES = [
  'Online Interior Advice',
  'Home Visit Advice',
  'Room Refresh',
  'Complete Room',
  'Whole Home',
  'Design & Shop',
  'Signature Home'
];

const ALLOWED_CONTACT_METHODS = ['email', 'phone', 'whatsapp'];
const ALLOWED_SOURCES = ['floating-widget', 'consultation-page', 'contact-form'];

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email) && email.length <= 254;
}

function validatePhone(phone) {
  const re = /^[\d\s\+\-\(\)]{7,20}$/;
  return re.test(phone);
}

function sanitizeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\//g, '&#x2F;');
}

function validateRequest(body) {
  const errors = [];
  
  if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }
  
  if (!body.phone || typeof body.phone !== 'string' || !validatePhone(body.phone)) {
    errors.push('Phone number format is invalid');
  }
  
  if (!body.email || typeof body.email !== 'string' || !validateEmail(body.email)) {
    errors.push('Email format is invalid');
  }
  
  if (!body.service || typeof body.service !== 'string' || !ALLOWED_SERVICES.includes(body.service)) {
    errors.push('Invalid service selection');
  }
  
  if (!body.projectDescription || typeof body.projectDescription !== 'string' || body.projectDescription.trim().length < 5) {
    errors.push('Project description must be at least 5 characters');
  }
  
  if (body.contactMethod && !ALLOWED_CONTACT_METHODS.includes(body.contactMethod)) {
    errors.push('Invalid contact method');
  }
  
  if (body.website || body._gotcha) {
    errors.push('Bot detected');
  }
  
  return errors;
}

function generateRequestId() {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `KL-${year}-${random}`;
}

async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || secret.includes('placeholder') || secret.includes('your_turnstile')) {
    // In development or when unconfigured, bypass verification
    return { success: true };
  }
  
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        response: token,
        remoteip: ip
      })
    });
    return await response.json();
  } catch (err) {
    console.error('[TURNSTILE] Verification error:', err);
    return { success: false, error: 'Verification error' };
  }
}

async function sendEmailNotification(data, requestId) {
  const apiKey = process.env.EMAIL_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || 'noreply@klaproosinterieur.nl';
  const toEmail = process.env.CONTACT_TO_EMAIL || 'klaproosinterieur@gmail.com';
  
  if (!apiKey || apiKey.includes('placeholder') || apiKey.includes('your_resend') || apiKey.trim() === '') {
    console.log(`[EMAIL] (Dev/Demo Mode) New consultation received:`, {
      requestId,
      client: data.name,
      email: data.email,
      phone: data.phone,
      service: data.service,
      description: data.projectDescription
    });
    return { id: 'mock-email-id' };
  }
  
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: toEmail,
        reply_to: data.email,
        subject: `New Interior Design Consultation — ${data.service} — ${data.name} (${requestId})`,
        html: `
          <h2>New Consultation Request (${requestId})</h2>
          <p><strong>Name:</strong> ${sanitizeHtml(data.name)}</p>
          <p><strong>Email:</strong> ${sanitizeHtml(data.email)}</p>
          <p><strong>Phone:</strong> ${sanitizeHtml(data.phone)}</p>
          <p><strong>Service:</strong> ${sanitizeHtml(data.service)}</p>
          <p><strong>Budget:</strong> ${sanitizeHtml(data.budget || 'Not specified')}</p>
          <p><strong>Timeline:</strong> ${sanitizeHtml(data.timing || 'Not specified')}</p>
          <p><strong>Description:</strong></p>
          <blockquote style="background:#f4f4f4;padding:12px;border-left:4px solid #C6A56A;">
            ${sanitizeHtml(data.projectDescription).replace(/\n/g, '<br>')}
          </blockquote>
          ${data.notes ? `<p><strong>Notes:</strong><br>${sanitizeHtml(data.notes).replace(/\n/g, '<br>')}</p>` : ''}
        `
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.warn('[EMAIL] Resend API notification:', response.status, errorText);
      console.log(`[EMAIL] Logged consultation request (${requestId}) for ${data.name}`);
      return { id: 'fallback-logged' };
    }
    
    return await response.json();
  } catch (err) {
    console.warn('[EMAIL] Network error communicating with email service:', err.message);
    return { id: 'fallback-logged' };
  }
}

// Middleware
app.use(compressionMiddleware());
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// CORS & Security headers (never use wildcard CORS on authenticated /api/admin endpoints)
app.use((req, res, next) => {
  if (!req.path.startsWith('/api/admin') && !req.path.startsWith('/admin')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  next();
});

// Reviews & Admin CMS API + secure upload delivery
app.use(createReviewsRouter());

// Consultation API endpoint
app.post('/api/consultation', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  
  if (!rateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: 'Too many requests. Please wait a minute.' });
  }
  
  const errors = validateRequest(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, error: errors.join(', ') });
  }
  
  // Turnstile check
  if (req.body.turnstileToken && process.env.TURNSTILE_SECRET_KEY) {
    const turnstileRes = await verifyTurnstile(req.body.turnstileToken, clientIp);
    if (!turnstileRes.success) {
      return res.status(400).json({ success: false, error: 'CAPTCHA verification failed.' });
    }
  }
  
  const requestId = generateRequestId();
  
  try {
    await sendEmailNotification(req.body, requestId);
    return res.status(200).json({
      success: true,
      message: 'Consultation request received successfully',
      requestId
    });
  } catch (err) {
    console.error('[API] Error processing request:', err);
    return res.status(500).json({ success: false, error: 'Server error processing consultation request.' });
  }
});

// Google AI Studio - Gemini API Chat Endpoint
async function callGeminiAPI(prompt, systemInstruction, history = [], model = 'gemini-2.0-flash-exp') {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  
  const contents = [
    ...history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    })),
    {
      role: 'user',
      parts: [{ text: prompt }]
    }
  ];

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents,
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
  }

  return await response.json();
}

app.post('/api/chat', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  
  if (!rateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: 'Too many requests. Please wait a minute.' });
  }

  const { prompt, systemInstruction, history, model } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ success: false, error: 'Prompt is required' });
  }

  try {
    const result = await callGeminiAPI(prompt, systemInstruction, history, model);
    return res.status(200).json({
      success: true,
      response: result.candidates?.[0]?.content?.parts?.[0]?.text || 'No response',
      model: model || 'gemini-2.0-flash-exp'
    });
  } catch (err) {
    console.error('[GEMINI API] Error:', err);
    return res.status(500).json({ 
      success: false, 
      error: err.message || 'Failed to process AI request' 
    });
  }
});

// Streaming chat endpoint for Google AI Studio
app.post('/api/chat/stream', async (req, res) => {
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  
  if (!rateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: 'Too many requests. Please wait a minute.' });
  }

  const { prompt, systemInstruction, history, model } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ success: false, error: 'Prompt is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ success: false, error: 'GEMINI_API_KEY not configured' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash-exp'}:streamGenerateContent?key=${apiKey}&alt=sse`;
    
    const contents = [
      ...history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      })),
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ];

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.write(`data: ${JSON.stringify({ error: `API error: ${response.status}` })}\n\n`);
      res.end();
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          try {
            const parsed = JSON.parse(data);
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (text) {
              res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('[GEMINI STREAM] Error:', err);
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

// Directory routes helper
app.get(['/nl', '/nl/'], (req, res) => {
  res.sendFile(path.join(__dirname, 'nl', 'index.html'));
});

app.get(['/en', '/en/'], (req, res) => {
  res.sendFile(path.join(__dirname, 'en', 'index.html'));
});

app.get(['/fa', '/fa/'], (req, res) => {
  res.sendFile(path.join(__dirname, 'fa', 'index.html'));
});

// Dutch primary subpages (served at root and /nl/)
app.get(['/about', '/about.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'about.html'));
});
app.get(['/nl/about', '/nl/about.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'nl', 'about.html'));
});

app.get(['/service', '/service.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'service.html'));
});
app.get(['/nl/service', '/nl/service.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'nl', 'service.html'));
});

app.get(['/consultation', '/consultation.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'consultation.html'));
});
app.get(['/nl/consultation', '/nl/consultation.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'nl', 'consultation.html'));
});

// English subpages
app.get(['/en/about', '/en/about.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'en', 'about.html'));
});

app.get(['/en/service', '/en/service.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'en', 'service.html'));
});

app.get(['/en/consultation', '/en/consultation.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'en', 'consultation.html'));
});

// Persian subpages
app.get(['/fa/about', '/fa/about.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'fa', 'about.html'));
});

app.get(['/fa/service', '/fa/service.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'fa', 'service.html'));
});

app.get(['/fa/consultation', '/fa/consultation.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'fa', 'consultation.html'));
});

// Admin CMS route (/admin)
app.get(['/admin', '/admin/'], (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

// Block direct static access to backend code, database files, dot-files, uploads dir, and node_modules
app.use((req, res, next) => {
  const p = req.path.toLowerCase();
  if (
    p === '/server.js' ||
    p.startsWith('/server/') ||
    p.startsWith('/data/') ||
    p === '/data' ||
    p.startsWith('/uploads/') ||
    p === '/uploads' ||
    p.startsWith('/node_modules/') ||
    p.startsWith('/.env') ||
    p.startsWith('/.git') ||
    p === '/package.json' ||
    p === '/package-lock.json' ||
    p.endsWith('.db') ||
    p.endsWith('.db-wal') ||
    p.endsWith('.db-shm') ||
    p.endsWith('.sqlite')
  ) {
    return res.status(404).end();
  }
  next();
});

// Serve static assets with html extension support and optimal browser caching
app.use(express.static(__dirname, {
  extensions: ['html'],
  index: 'index.html',
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    } else if (/\.(css|js|webp|avif|png|jpg|jpeg|svg|ico|woff2|woff)$/i.test(ext)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  }
}));

// Fallback for HTML5 client routing if necessary
app.use((req, res) => {
  if (req.path === '/admin' || req.path.startsWith('/admin/')) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
  } else if (req.path.startsWith('/en/')) {
    res.sendFile(path.join(__dirname, 'en', 'index.html'));
  } else if (req.path.startsWith('/fa/')) {
    res.sendFile(path.join(__dirname, 'fa', 'index.html'));
  } else if (req.path.startsWith('/nl/')) {
    res.sendFile(path.join(__dirname, 'nl', 'index.html'));
  } else {
    res.sendFile(path.join(__dirname, 'index.html'));
  }
});

app.listen(PORT, HOST, () => {
  console.log(`[Klaproos Interieur] Server running at http://${HOST}:${PORT}`);
});
