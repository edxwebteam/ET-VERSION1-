# Security Documentation

## Overview

This document outlines the security measures implemented in the Klaproos Interieur consultation request system.

---

## Threat Model

### Potential Threats
1. **Bot submissions** - Automated form spam
2. **Brute force** - Repeated submission attempts
3. **XSS injection** - Malicious scripts in form fields
4. **Email injection** - Header injection attacks
5. **Data exfiltration** - API key exposure
6. **DoS attacks** - Resource exhaustion

### Protection Layers
```
User Input
    ↓
[1] Client-Side Validation
    ↓
[2] Honeypot Detection
    ↓
[3] Cloudflare Turnstile (CAPTCHA)
    ↓
[4] Server-Side Validation
    ↓
[5] Turnstile Verification (Server)
    ↓
[6] Rate Limiting
    ↓
[7] Input Sanitization
    ↓
[8] Email API (Resend)
```

---

## Environment Variables

### Secret Management

**NEVER commit these to Git:**
```
TURNSTILE_SECRET_KEY
EMAIL_API_KEY
.env
.env.local
.env.production
```

**Safe to commit:**
```
.env.example (with placeholders only)
.gitignore (must include .env*)
```

### Required Variables

#### Public (Frontend)
```bash
# Can be exposed in client-side code
TURNSTILE_SITE_KEY=1x00000000000000000000AA
```

#### Private (Backend Only)
```bash
# NEVER expose these in frontend
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
EMAIL_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@klaproosinterieur.nl
CONTACT_TO_EMAIL=klaproosinterieur@gmail.com
```

### Storage Locations

**Local Development:**
```
.env.local (in project root, gitignored)
```

**Production (Vercel):**
```
Vercel Dashboard
→ Project Settings
→ Environment Variables
→ Add for: Production, Preview, Development
```

### Verification Checklist

Before every commit:
```bash
# 1. Check git status
git status

# 2. Look for .env files
ls -la | grep .env

# 3. Search code for hardcoded secrets
grep -r "re_" . --exclude-dir=node_modules
grep -r "TURNSTILE" . --exclude-dir=node_modules

# 4. Check .gitignore is correct
cat .gitignore | grep ".env"
```

---

## Frontend Security

### 1. Cloudflare Turnstile (Client-Side)

**Purpose:** Prevent bot submissions

**Implementation:**
```html
<!-- Load Turnstile script -->
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>

<!-- Widget container -->
<div class="cf-turnstile"
     data-sitekey="YOUR_SITE_KEY"
     data-callback="onTurnstileSuccess"
     data-error-callback="onTurnstileError">
</div>
```

**Security features:**
- Invisible challenge (unless suspicious behavior)
- IP reputation checking
- Browser fingerprinting
- Behavioral analysis

**Configuration:**
- **Site Key:** Public (safe in frontend code)
- **Domain allowlist:** Only verified domains can use the site key
- **Difficulty:** Managed (adjusts based on risk)

### 2. Honeypot Fields

**Purpose:** Catch simple bots

**Implementation:**
```html
<!-- Hidden fields bots typically fill -->
<input type="text" name="website" style="display:none" tabindex="-1" autocomplete="off">
<input type="text" name="_gotcha" class="visually-hidden" tabindex="-1">
```

```css
.visually-hidden {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
}
```

**Rules:**
- Must remain empty
- If filled → submission rejected
- No validation errors shown (bot doesn't know it failed)

### 3. Client-Side Validation

**Purpose:** Quick feedback, reduce invalid submissions

**Not for security:** Can be bypassed, always verify server-side

**Implementation:**
```javascript
// Email validation
function validateEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email) && email.length <= 254;
}

// Phone validation
function validatePhone(phone) {
  const regex = /^[\d\s\+\-\(\)]{7,20}$/;
  return regex.test(phone);
}

// Length checks
function validateLength(value, min, max) {
  const length = value.trim().length;
  return length >= min && length <= max;
}
```

**What it catches:**
- Empty required fields
- Invalid email format
- Invalid phone format
- Text too short/long

**What it doesn't catch:**
- Malicious content (handled server-side)
- Injection attempts (handled server-side)

### 4. CORS Handling

**Configured in:** `api/consultation.js`

```javascript
// Allow requests from any origin (public API)
res.setHeader('Access-Control-Allow-Origin', '*');
res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
```

**Rationale:**
- API is public by design
- Real protection is Turnstile + rate limiting
- Alternative: Restrict to specific domain if needed

---

## Backend Security

### 1. Turnstile Verification (Server-Side)

**Purpose:** Verify CAPTCHA token authenticity

**Flow:**
```javascript
async function verifyTurnstile(token, ip) {
  const response = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: ip
      })
    }
  );
  
  return await response.json();
}
```

**What it verifies:**
- Token is valid
- Token not expired (tokens expire after ~5 minutes)
- Token not already used (prevents replay attacks)
- IP matches original request

**Failure handling:**
```javascript
if (!turnstileResult.success) {
  return res.status(400).json({
    success: false,
    error: 'Please verify that you are human and try again.'
  });
}
```

### 2. Rate Limiting

**Purpose:** Prevent abuse, DoS attacks

**Implementation:**
```javascript
const requests = new Map(); // IP → [timestamps]
const RATE_LIMIT_WINDOW = 60 * 1000; // 60 seconds
const MAX_REQUESTS_PER_WINDOW = 3;

function rateLimit(ip) {
  const now = Date.now();
  const userRequests = requests.get(ip) || [];
  
  // Remove old requests outside window
  const recentRequests = userRequests.filter(
    time => now - time < RATE_LIMIT_WINDOW
  );
  
  // Check limit
  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false; // Rate limited
  }
  
  // Add current request
  recentRequests.push(now);
  requests.set(ip, recentRequests);
  return true; // Allowed
}
```

**Limitations:**
- In-memory (resets on function restart)
- Per-IP only (shared IPs may hit limit faster)
- No persistent storage

**Improvements (if needed):**
- Use Vercel KV or Redis for persistence
- Implement token bucket algorithm
- Add per-user tracking (requires auth)

**Response:**
```javascript
if (!rateLimit(ip)) {
  return res.status(429).json({
    success: false,
    error: 'Too many requests. Please try again later.'
  });
}
```

### 3. Input Validation

**Purpose:** Reject invalid/malicious data

**Validation rules:**
```javascript
function validateRequest(body) {
  const errors = [];
  
  // Name: 2-100 chars
  if (!body.name || body.name.trim().length < 2 || body.name.length > 100) {
    errors.push('Invalid name');
  }
  
  // Phone: 7-20 chars, specific characters only
  if (!body.phone || !validatePhone(body.phone)) {
    errors.push('Invalid phone number');
  }
  
  // Email: standard format, max 254 chars
  if (!body.email || !validateEmail(body.email)) {
    errors.push('Invalid email');
  }
  
  // Service: must be in allowlist
  if (!ALLOWED_SERVICES.includes(body.service)) {
    errors.push('Invalid service');
  }
  
  // Project description: 10-3000 chars
  const desc = body.projectDescription?.trim() || '';
  if (desc.length < 10 || desc.length > 3000) {
    errors.push('Invalid project description length');
  }
  
  // Turnstile token: required
  if (!body.turnstileToken) {
    errors.push('CAPTCHA verification required');
  }
  
  // Honeypot: must be empty
  if (body.website || body._gotcha) {
    errors.push('Bot detected');
  }
  
  return errors;
}
```

**Response:**
```javascript
const errors = validateRequest(req.body);
if (errors.length > 0) {
  return res.status(400).json({
    success: false,
    errors: errors
  });
}
```

### 4. Input Sanitization

**Purpose:** Prevent XSS in email HTML

**Implementation:**
```javascript
function sanitizeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\//g, '&#x2F;');
}
```

**Usage:**
```javascript
// Sanitize ALL user input before inserting into email HTML
const safeData = {
  name: sanitizeHtml(data.name),
  phone: sanitizeHtml(data.phone),
  email: sanitizeHtml(data.email),
  projectDescription: sanitizeHtml(data.projectDescription),
  // ... sanitize everything
};
```

**What it prevents:**
- `<script>` tags executing
- `<img onerror>` attacks
- HTML injection
- Event handler injection

### 5. Request Size Limits

**Purpose:** Prevent payload flooding

**Implementation:**
```javascript
const bodySize = JSON.stringify(req.body).length;
if (bodySize > 50000) { // 50KB
  return res.status(413).json({
    success: false,
    error: 'Request body too large'
  });
}
```

**Rationale:**
- Legitimate form data < 5KB typically
- 50KB allows for long text fields
- Prevents memory exhaustion

### 6. Service Allowlist

**Purpose:** Prevent injection of fake services

**Implementation:**
```javascript
const ALLOWED_SERVICES = [
  'Online Interior Advice',
  'Home Visit Advice',
  'Room Refresh',
  'Complete Room',
  'Whole Home',
  'Design & Shop',
  'Signature Home'
];

if (!ALLOWED_SERVICES.includes(body.service)) {
  errors.push('Invalid service selection');
}
```

**Why it matters:**
- Prevents attacker from submitting fake services
- Ensures email template doesn't break
- Maintains data integrity

---

## Email Security

### 1. API Key Protection

**Resend API key:**
```javascript
const apiKey = process.env.EMAIL_API_KEY;

if (!apiKey) {
  throw new Error('EMAIL_API_KEY not configured');
}
```

**NEVER:**
- Hardcode API key
- Commit to Git
- Expose in frontend
- Log to console (in production)

### 2. Email Injection Prevention

**Sanitization applied to ALL fields:**
```javascript
const safeData = {
  name: sanitizeHtml(data.name),
  email: sanitizeHtml(data.email),
  // ... etc
};
```

**What it prevents:**
- Header injection
- BCC injection
- HTML injection
- Script execution in email clients

### 3. Reply-To Header

**Safe usage:**
```javascript
{
  from: 'noreply@klaproosinterieur.nl', // Verified domain
  to: 'klaproosinterieur@gmail.com',   // Business email
  reply_to: data.email,                 // Customer email (sanitized)
  subject: `New Consultation Request — ${sanitizeHtml(data.service)}`,
  html: generateEmailHtml(data)         // Fully sanitized
}
```

**Why reply_to is safe:**
- Resend validates email format
- Cannot inject headers
- Customer replies go to business
- Business replies go to customer

---

## Git Security

### .gitignore Configuration

**Must include:**
```
# Secrets
.env
.env.local
.env.*.local
.env.production

# Vercel
.vercel

# Dependencies
node_modules/

# System files
.DS_Store
Thumbs.db
```

### Pre-Commit Checklist

Before EVERY commit:
```bash
# 1. Check status
git status

# 2. Look for secrets
git diff | grep -i "secret"
git diff | grep -i "api_key"
git diff | grep "re_"

# 3. Check .env files
ls -la | grep ".env"
# Should only see .env.example

# 4. Review changes
git diff

# 5. If all clear, commit
git add .
git commit -m "your message"
```

### If Secrets Committed

**Immediate action:**
```bash
# 1. DO NOT just remove from next commit
# The secret is in Git history!

# 2. Rotate ALL exposed secrets immediately
# - Generate new Turnstile keys
# - Generate new Resend API key
# - Update environment variables

# 3. Remove from Git history
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# 4. Force push (if already pushed)
git push origin --force --all

# 5. Verify secrets rotated everywhere
```

---

## Deployment Security

### Vercel Configuration

**Environment variables:**
```
Dashboard → Project Settings → Environment Variables

Required:
- TURNSTILE_SITE_KEY (Production, Preview, Development)
- TURNSTILE_SECRET_KEY (Production, Preview, Development)
- EMAIL_API_KEY (Production, Preview, Development)
- EMAIL_FROM (Production, Preview, Development)
- CONTACT_TO_EMAIL (Production, Preview, Development)
```

**Security settings:**
```json
// vercel.json
{
  "functions": {
    "api/**/*.js": {
      "maxDuration": 10  // Prevent long-running attacks
    }
  }
}
```

### HTTPS

**Automatic:**
- Vercel provides HTTPS automatically
- Custom domains get free SSL
- No configuration needed

**Verify:**
```bash
# Check certificate
curl -I https://your-domain.com

# Look for:
# Strict-Transport-Security header
```

---

## Monitoring & Incident Response

### Monitoring

**Vercel Logs:**
```bash
# Real-time
vercel logs --follow

# Search
vercel logs | grep "error"
vercel logs | grep "429"  # Rate limit hits
```

**Resend Logs:**
```
https://resend.com/logs

Check for:
- Failed deliveries
- Bounces
- Spam reports
```

**Turnstile Analytics:**
```
Cloudflare Dashboard → Turnstile

Check for:
- Challenge pass/fail rate
- Suspicious patterns
- Geographic distribution
```

### Incident Response

**If bot attack detected:**
```
1. Check Turnstile challenge rate
2. Adjust difficulty if needed:
   Cloudflare Dashboard → Turnstile → Settings → Widget Mode
3. Monitor rate limiting effectiveness
4. Consider adding IP blocklist (manual for now)
```

**If API key compromised:**
```
1. Rotate key immediately:
   - Turnstile: Generate new keys
   - Resend: Revoke old, create new
2. Update environment variables:
   - Vercel Dashboard
   - Local .env.local
3. Redeploy:
   vercel --prod
4. Monitor logs for unauthorized usage
```

**If email spam reported:**
```
1. Check Resend logs for pattern
2. Increase Turnstile difficulty
3. Add additional validation
4. Consider adding email verification step
```

---

## Security Audit Checklist

### Weekly
- [ ] Review Vercel function logs for errors
- [ ] Check Resend delivery rates
- [ ] Monitor Turnstile pass rates
- [ ] Check for failed submissions

### Monthly
- [ ] Review rate limiting effectiveness
- [ ] Update dependencies (`npm audit`)
- [ ] Test security features (honeypot, rate limit, Turnstile)
- [ ] Verify environment variables still valid

### Quarterly
- [ ] Full security audit
- [ ] Penetration testing (if budget allows)
- [ ] Review and update this documentation
- [ ] Train team on security best practices

---

## Known Limitations

### 1. Rate Limiting (In-Memory)
- **Issue:** Resets on function restart (serverless)
- **Impact:** Attacker can bypass by triggering cold starts
- **Mitigation:** Turnstile provides primary protection
- **Future:** Implement Redis/KV-based rate limiting

### 2. No Request Logging
- **Issue:** Submissions not logged to database
- **Impact:** Cannot analyze patterns or recover lost emails
- **Mitigation:** Resend logs provide some visibility
- **Future:** Add Vercel Postgres or similar

### 3. Simple Honeypot
- **Issue:** Sophisticated bots can detect and avoid
- **Impact:** Some bots may bypass
- **Mitigation:** Turnstile is primary defense
- **Future:** Add more sophisticated detection

### 4. No IP Blocklist
- **Issue:** Cannot permanently block known bad actors
- **Impact:** Repeat offenders can keep trying
- **Mitigation:** Rate limiting + Turnstile
- **Future:** Implement IP blocklist (manual or automated)

---

## Security Best Practices Summary

### ✅ DO
- Use environment variables for secrets
- Validate input on client AND server
- Sanitize all user input before using
- Use HTTPS (automatic on Vercel)
- Keep dependencies updated
- Monitor logs regularly
- Rotate secrets periodically
- Use Turnstile for CAPTCHA
- Implement rate limiting
- Use honeypot fields

### ❌ DON'T
- Hardcode secrets in code
- Commit .env files
- Trust client-side validation alone
- Expose API keys in frontend
- Skip input sanitization
- Ignore failed requests in logs
- Use weak validation regex
- Disable security features
- Allow unlimited requests
- Trust user input

---

## Contact Security Issues

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. **DO NOT** discuss publicly
3. **DO** email: (set up security email if needed)
4. **DO** provide details: steps to reproduce, impact, suggested fix

We will respond within 48 hours and work with you to resolve the issue.

---

## Compliance Notes

### GDPR Considerations

**Data collected:**
- Name, phone, email, project description (submitted via form)

**Data retention:**
- Not stored in database (email only)
- Email provider (Gmail) retention policies apply

**Data processing:**
- Sent via Resend (GDPR-compliant)
- Encrypted in transit (HTTPS)

**User rights:**
- Right to deletion: Contact via email
- Right to access: Contact via email

**Future:**
- Add privacy policy page
- Add cookie consent (if analytics added)
- Consider GDPR-compliant analytics

---

Last Updated: 2026-10-04  
Version: 1.0
