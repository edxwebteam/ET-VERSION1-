# Architecture Documentation

## System Overview

Klaproos Interieur is a **static frontend** with **serverless backend** architecture deployed on Vercel.

```
┌─────────────────┐
│   Client        │
│  (Browser)      │
└────────┬────────┘
         │
         ├─► Static Assets (HTML/CSS/JS)
         │   Served directly from Vercel CDN
         │
         └─► API Endpoint (/api/consultation)
             Vercel Serverless Function
             │
             ├─► Cloudflare Turnstile Verification
             │
             ├─► Rate Limiting (In-Memory)
             │
             ├─► Validation & Sanitization
             │
             └─► Resend Email API
                 └─► klaproosinterieur@gmail.com
```

---

## Frontend Architecture

### Technology Stack
- **HTML5** - Semantic markup
- **CSS3** - Custom design system with CSS variables
- **Vanilla JavaScript (ES6+)** - No framework dependencies
- **Bootstrap 5** - Grid system only (minimal usage)

### Pages
1. **`index.html`** - Homepage with portfolio, services, contact form
2. **`service.html`** - Detailed services breakdown
3. **`consultation.html`** - Dedicated consultation request page

### JavaScript Modules

#### Core Scripts
- **`js/main.js`** - Base site functionality (navigation, scroll reveal, portfolio filters)
- **`js/transitions.js`** - Page transition effects

#### Consultation System
- **`js/consultation-widget.js`** - Floating consultation button (appears on all pages)
- **`js/consultation-form.js`** - Consultation page form handler
- **`js/contact-form-integration.js`** - Contact form in homepage

#### Shared Data
- **`js/data/services.js`** - Single source of truth for service definitions (7 services)

### CSS Architecture
- **`css/style.css`** - Main design system (950+ lines)
- **`css/consultation.css`** - Consultation page specific styles
- **`css/vendor/bootstrap.min.css`** - Bootstrap 5 grid/utilities

### Design System

**Color Palette:**
```css
--putty: #E9E3D8       /* Primary background */
--warm-beige: #E9E2D7  /* Secondary background */
--charcoal: #3B342E    /* Primary text */
--brass: #C6A56A       /* Accent color */
--blush: #D9B9B0       /* Soft accent */
--stone: #7A7465       /* Secondary text */
--line: #DCD5CC        /* Borders */
```

**Typography:**
- **Display/Headings:** Cormorant Garamond (Google Fonts)
- **Body/UI:** Hanken Grotesk (Google Fonts)

**Breakpoints:**
```css
Mobile:  ≤ 900px
Tablet:  901px - 1200px
Desktop: > 1200px
```

---

## Backend Architecture

### Technology
- **Vercel Serverless Functions** (Node.js 18+)
- **Platform:** Edge-deployed, auto-scaling

### API Endpoint

**`/api/consultation.js`**

**Method:** `POST`  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "name": "string (2-100 chars)",
  "phone": "string (7-20 chars, validated)",
  "email": "string (valid email)",
  "service": "string (must be one of 7 allowed services)",
  "contactMethod": "email|phone|whatsapp (optional)",
  "budget": "string (optional)",
  "timing": "string (optional)",
  "projectDescription": "string (10-3000 chars)",
  "notes": "string (optional, max 3000 chars)",
  "source": "floating-widget|consultation-page|contact-form",
  "turnstileToken": "string (required)",
  "website": "" (honeypot, must be empty),
  "_gotcha": "" (honeypot, must be empty)
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Your consultation request has been received..."
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Error message",
  "errors": ["validation error 1", "..."] // if validation failed
}
```

---

## Security Architecture

### Frontend Security

#### 1. Cloudflare Turnstile (CAPTCHA)
- **Location:** Consultation form, Contact form
- **Implementation:** Widget loads on page, generates token on submit
- **Verification:** Server-side only

#### 2. Honeypot Fields
- **Hidden fields:** `website`, `_gotcha`
- **Rule:** Must be empty or submission is rejected
- **Detection:** Bots typically auto-fill hidden fields

#### 3. Client-Side Validation
- **Email regex:** `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- **Phone regex:** `/^[\d\s\+\-\(\)]{7,20}$/`
- **Length limits:** Enforced before submission
- **Real-time feedback:** Validation on blur and input

### Backend Security

#### 1. Turnstile Verification (Server-Side)
```javascript
POST https://challenges.cloudflare.com/turnstile/v0/siteverify
Body: {
  secret: process.env.TURNSTILE_SECRET_KEY,
  response: turnstileToken,
  remoteip: clientIP
}
```
- Validates token authenticity
- Prevents token reuse
- Checks IP address

#### 2. Rate Limiting
- **Strategy:** In-memory map (IP → request timestamps)
- **Window:** 60 seconds
- **Max requests:** 3 per IP per window
- **Response:** `429 Too Many Requests`
- **Note:** Resets on server restart (serverless nature)

#### 3. Input Validation & Sanitization
- **Validation:** Type checking, length limits, allowed values
- **Sanitization:** HTML escaping for email rendering
```javascript
sanitizeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\//g, '&#x2F;');
}
```

#### 4. Request Size Limits
- **Max body size:** 50KB
- **Protection:** Against payload flooding attacks

#### 5. Service Allowlist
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
```
- Only these exact strings accepted
- Prevents injection of fake services

#### 6. CORS Configuration
```javascript
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

---

## Email Flow

### Service: Resend
**API:** `https://api.resend.com/emails`

### Email Configuration
```javascript
From: process.env.EMAIL_FROM || 'noreply@klaproosinterieur.nl'
To: process.env.CONTACT_TO_EMAIL || 'klaproosinterieur@gmail.com'
Reply-To: [customer email from form]
Subject: "New Consultation Request — [Service] — [Name]"
Format: HTML (professional template)
```

### Email Template Structure
1. **Header** - Klaproos branding, "New Consultation Request"
2. **Client Info** - Name, Phone, Email, Preferred Contact Method
3. **Request Details** - Service, Budget, Timing
4. **Project Description** - Full text
5. **Additional Notes** - Optional notes
6. **CTA** - "Reply to Client" button (mailto: link)
7. **Footer** - Metadata (source, timestamp)

### Template Features
- Fully responsive (mobile/desktop)
- Brand colors
- HTML escaping (XSS prevention)
- Accessible structure

---

## Data Flow Diagrams

### Consultation Request Flow

```
User fills form
    ↓
Client-side validation
    ↓
Turnstile widget generates token
    ↓
Submit → POST /api/consultation
    ↓
[SERVER] Check honeypot
    ↓
[SERVER] Rate limit check
    ↓
[SERVER] Validate all fields
    ↓
[SERVER] Verify Turnstile token
    ↓
[SERVER] Generate HTML email
    ↓
[SERVER] Call Resend API
    ↓
[SERVER] Send response to client
    ↓
Client shows success/error message
```

### Floating Widget Flow

```
Page loads → Widget script executes
    ↓
Widget button rendered (bottom-right)
    ↓
User clicks → Panel opens
    ↓
User sees:
  - Mini intro
  - FAQ accordion
  - Contact methods
  - "Start Your Request" CTA
    ↓
User clicks CTA → Navigate to consultation.html
```

---

## Deployment Architecture

### Platform: Vercel

**Deployment Type:** Git-based continuous deployment

**Build Configuration:**
```json
{
  "build": {
    "env": {
      "NODE_VERSION": "18.x"
    }
  }
}
```

**Serverless Functions:**
```json
{
  "functions": {
    "api/**/*.js": {
      "maxDuration": 10  // 10 seconds timeout
    }
  }
}
```

**Environment Variables (Production):**
- Set in: Vercel Dashboard → Project Settings → Environment Variables
- Required for all environments: Production, Preview, Development

**CDN Behavior:**
- Static assets cached globally
- Edge functions run close to user
- Automatic HTTPS
- Custom domain support

---

## External Dependencies

### CDN Resources
1. **Google Fonts**
   - Cormorant Garamond
   - Hanken Grotesk
   - Preconnected for performance

2. **Cloudflare Turnstile**
   - Script: `https://challenges.cloudflare.com/turnstile/v0/api.js`
   - Loaded async

### API Services
1. **Cloudflare Turnstile**
   - CAPTCHA verification
   - Free tier sufficient for most traffic

2. **Resend**
   - Transactional email delivery
   - 100 emails/day free tier
   - Domain verification required for production

---

## Performance Considerations

### Frontend Optimizations
- CSS minified (vendor files)
- Minimal JavaScript (no frameworks)
- Lazy-loaded images (via native `loading="lazy"`)
- Preconnect to Google Fonts
- `font-display: swap` for FOFT prevention

### Backend Optimizations
- Serverless auto-scaling
- Global edge deployment
- In-memory caching where applicable
- Minimal external API calls

### Page Load Strategy
- Critical CSS inline (future improvement)
- Deferred non-critical scripts
- Image optimization (future: WebP conversion)

---

## Scalability

### Current Limits
- **Rate limiting:** 3 requests/min per IP (in-memory)
- **Email:** 100/day (Resend free tier)
- **Serverless function:** 10s timeout, auto-scaled

### Scaling Recommendations
- **High traffic:** Upgrade Resend to paid plan
- **Better rate limiting:** Use Vercel KV or Redis
- **Analytics:** Add Vercel Analytics or Plausible
- **Form submissions:** Consider database logging

---

## Browser Support

### Minimum Requirements
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6 JavaScript support
- CSS Grid / Flexbox
- Fetch API

### Graceful Degradation
- No JS: Forms won't work, but content readable
- Old browsers: Polyfills not included (recommend upgrade prompt)

---

## Monitoring & Debugging

### Logs
- **Vercel Functions:** Real-time logs in Vercel Dashboard
- **Resend:** Email delivery logs at resend.com/logs
- **Turnstile:** Analytics at Cloudflare Dashboard

### Error Tracking
- Currently: Console logging
- Recommended: Sentry integration for production

---

## Future Architecture Improvements

### Potential Enhancements
1. **Database** - Log all submissions (Vercel Postgres / Supabase)
2. **Better rate limiting** - Redis/KV store
3. **Email queue** - Background jobs for reliability
4. **Admin dashboard** - View submissions
5. **CMS integration** - Dynamic content management
6. **Multi-language** - i18n support
7. **A/B testing** - Conversion optimization

### Migration Considerations
- Architecture designed to remain static-first
- Backend can be expanded without frontend rewrite
- Service-oriented for easy external integrations
