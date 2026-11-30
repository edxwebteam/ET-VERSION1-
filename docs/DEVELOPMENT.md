# Development Guide

## For AI Agents & Human Developers

This document explains how to safely modify and extend the Klaproos Interieur project.

---

## Golden Rules

### 1. Inspect Before Changing
**NEVER** blindly rewrite existing code.

Before modifying any file:
1. Read the entire file
2. Understand its dependencies
3. Check where it's imported/used
4. Identify existing patterns

**Example:**
```
Bad:  "Let's create a new consultation.js"
Good: "Let me first check if consultation-form.js already exists and what it does"
```

### 2. Reuse Existing Code
The project has shared utilities and data structures.

**Before creating new code, check:**
- `js/data/services.js` - Service definitions (SINGLE SOURCE OF TRUTH)
- `js/consultation-widget.js` - Shared widget functionality
- `css/style.css` - Design system variables and components

**Example:**
```javascript
// ❌ Bad: Hardcoded services
const services = ['Service 1', 'Service 2'];

// ✅ Good: Import from single source
import { SERVICES } from './data/services.js';
```

### 3. Maintain Design System Consistency
All colors, fonts, and spacing come from the design system.

**Use CSS variables:**
```css
/* ✅ Correct */
background-color: var(--charcoal);
color: var(--brass);

/* ❌ Wrong */
background-color: #3B342E;
color: #C6A56A;
```

### 4. Test After Changes
After ANY code modification:

**Frontend:**
```bash
# 1. Open in browser
vercel dev

# 2. Test these pages
- index.html
- service.html
- consultation.html

# 3. Test these features
- Navigation between pages
- Floating consultation widget
- Form submission
- Mobile layout (DevTools)
- Console errors (F12)
```

**Backend:**
```bash
# 1. Test API endpoint
curl -X POST http://localhost:3000/api/consultation \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","phone":"1234567890",...}'

# 2. Check Vercel function logs
vercel logs
```

### 5. Never Expose Secrets
**Absolute rules:**
- NEVER commit `.env` or `.env.local`
- NEVER put `TURNSTILE_SECRET_KEY` in frontend code
- NEVER put `EMAIL_API_KEY` in frontend code
- ONLY `TURNSTILE_SITE_KEY` can be public

**Check before committing:**
```bash
git status
git diff

# Look for:
- .env files
- Hardcoded API keys
- Secret keys in comments
```

---

## Project Structure

```
klaproos-interieur/
├── index.html              # Homepage
├── service.html            # Services page
├── consultation.html       # Consultation request page
│
├── css/
│   ├── style.css          # Main design system (950+ lines)
│   ├── consultation.css   # Consultation page styles
│   └── vendor/
│       └── bootstrap.min.css
│
├── js/
│   ├── main.js                       # Core site scripts
│   ├── transitions.js                # Page transitions
│   ├── consultation-widget.js        # Floating widget (all pages)
│   ├── consultation-form.js          # Consultation page handler
│   ├── contact-form-integration.js   # Homepage contact form
│   └── data/
│       └── services.js               # Service definitions
│
├── api/
│   └── consultation.js    # Serverless function
│
├── docs/
│   ├── ARCHITECTURE.md    # System architecture
│   ├── DEVELOPMENT.md     # This file
│   ├── SECURITY.md        # Security guidelines
│   └── SETUP.md           # Setup instructions
│
├── img/                   # Images
├── .env.example           # Environment template
├── .gitignore             # Git exclusions
├── package.json           # Minimal dependencies
├── vercel.json            # Deployment config
└── README.md              # Getting started
```

---

## Common Modification Tasks

### Adding a New Service

**1. Update single source of truth:**
```javascript
// js/data/services.js
export const SERVICES = [
  {
    id: 'new-service-id',
    value: 'New Service Name',
    label: 'New Service Name',
    edition: '08',
    shortDesc: 'Description of the new service...',
    category: 'design' // or 'advisory', 'comprehensive', 'premium'
  }
];
```

**2. Update backend validation:**
```javascript
// api/consultation.js
const ALLOWED_SERVICES = [
  'Online Interior Advice',
  // ... existing services
  'New Service Name'  // Add here
];
```

**3. Test:**
- Refresh consultation.html
- Check service appears in dropdown
- Submit form with new service
- Verify email contains correct service

### Modifying Form Validation

**Frontend validation:**
```javascript
// js/consultation-form.js or js/contact-form-integration.js

// Find validation functions:
function validateEmail(email) { ... }
function validatePhone(phone) { ... }
function validateField(field) { ... }

// Modify regex or rules
// Example: Accept international phone format
const phoneRegex = /^\+?[\d\s\-\(\)]{7,20}$/;
```

**Backend validation:**
```javascript
// api/consultation.js

// Find:
function validateEmail(email) { ... }
function validatePhone(phone) { ... }
function validateRequest(body) { ... }

// Keep frontend and backend validation synchronized!
```

### Changing Email Destination

**Option A: Environment variable (recommended)**
```bash
# .env.local
CONTACT_TO_EMAIL=new-email@example.com
```

**Option B: Hardcoded fallback**
```javascript
// api/consultation.js (line ~219)
const toEmail = process.env.CONTACT_TO_EMAIL || 'new-email@example.com';
```

**Test:**
```bash
vercel env add CONTACT_TO_EMAIL production
vercel --prod
```

### Customizing Email Template

**Location:** `api/consultation.js` → `generateEmailHtml()`

**Modify:**
```javascript
function generateEmailHtml(data) {
  // Change colors, layout, content
  // Keep sanitizeHtml() calls!
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        /* Your custom styles */
        body { background: #FFFFFF; }
        .header { background: #3B342E; }
        /* ... */
      </style>
    </head>
    <body>
      <!-- Your custom template -->
    </body>
    </html>
  `;
}
```

**Test:**
- Submit form
- Check received email in inbox
- Test on mobile email client
- Test dark mode rendering

### Adding a New Page

**1. Create HTML file:**
```html
<!-- new-page.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Page — Klaproos Interieur</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <!-- Copy header from index.html -->
  <header class="site-header">...</header>
  
  <!-- Your content -->
  <main>
    ...
  </main>
  
  <!-- Copy footer from index.html -->
  <footer class="site-footer">...</footer>
  
  <!-- Scripts -->
  <script src="js/main.js"></script>
  <script src="js/consultation-widget.js"></script>
</body>
</html>
```

**2. Update navigation:**
```html
<!-- In all pages: index.html, service.html, etc. -->
<nav class="main-nav">
  <a href="#work">Work</a>
  <a href="service.html">Services</a>
  <a href="consultation.html">Request Consultation</a>
  <a href="new-page.html">New Page</a> <!-- Add here -->
</nav>
```

**3. Test:**
- Navigation links work
- Page transitions work
- Widget appears
- Mobile responsive
- Header/Footer consistent

### Modifying the Floating Widget

**Location:** `js/consultation-widget.js`

**Common modifications:**

**Change position:**
```javascript
// In injectStyles()
.kp-widget {
  position: fixed;
  bottom: 25px;  // Change this
  right: 25px;   // Change this
}
```

**Change content:**
```javascript
// In createPanelContent()
return `
  <div class="kp-panel__header">
    <h3>Your Custom Title</h3>
    <p>Your custom intro text...</p>
  </div>
  <!-- Modify FAQ, links, etc. -->
`;
```

**Disable on specific pages:**
```javascript
// At top of createWidget()
const currentPage = window.location.pathname;
if (currentPage.includes('no-widget-page.html')) {
  return; // Don't create widget
}
```

---

## Debugging Guide

### Frontend Issues

**Console errors:**
```javascript
// Open DevTools (F12)
// Check Console tab
// Common errors:

// 1. Module not found
// Solution: Check import path
import { SERVICES } from './data/services.js'; // ✅ Correct
import { SERVICES } from '/js/data/services.js'; // ❌ Wrong

// 2. Undefined variable
// Solution: Check if script loaded
console.log('Script loaded');

// 3. Event listener not working
// Solution: Check element exists before adding listener
const button = document.getElementById('myButton');
if (button) {
  button.addEventListener('click', handleClick);
}
```

**Network errors:**
```javascript
// DevTools → Network tab
// Check:
// - API request sent? (look for /api/consultation)
// - Status code? (200 = success, 400 = validation, 500 = server error)
// - Response body? (JSON with error message)
// - Request payload? (form data sent correctly?)
```

**Styling issues:**
```css
/* DevTools → Elements tab → Styles panel */
/* Check: */
/* - Which styles applied? */
/* - Any overrides? */
/* - CSS variables resolving? */

/* Common fixes: */
/* 1. Specificity issue */
.button { } /* Loses to... */
.widget .button { } /* ...more specific selector */

/* 2. !important overuse */
/* Avoid !important, increase specificity instead */

/* 3. CSS variable not defined */
color: var(--my-color); /* Check :root definition */
```

### Backend Issues

**Vercel function logs:**
```bash
# Real-time logs
vercel logs --follow

# Last 100 logs
vercel logs

# Filter by function
vercel logs --filter="/api/consultation"
```

**Common backend errors:**

**1. Environment variable not set:**
```
Error: EMAIL_API_KEY not configured
```
Solution:
```bash
vercel env add EMAIL_API_KEY production
# Enter value when prompted
vercel --prod
```

**2. Turnstile verification failed:**
```
[TURNSTILE] Verification failed: { success: false, ... }
```
Solutions:
- Check TURNSTILE_SECRET_KEY is correct
- Check TURNSTILE_SITE_KEY matches in frontend
- Check token not expired (submit quickly after page load)
- Check Cloudflare dashboard for domain whitelist

**3. Email send failed:**
```
[EMAIL] Send failed: 403 Forbidden
```
Solutions:
- Verify EMAIL_API_KEY is valid
- Check domain verified in Resend dashboard
- Check EMAIL_FROM uses verified domain
- Check Resend logs at resend.com/logs

**4. Rate limit hit:**
```
429 Too Many Requests
```
Solutions:
- Wait 60 seconds
- Check if legitimate traffic
- Adjust MAX_REQUESTS_PER_WINDOW if needed
- Consider IP-based exemptions for testing

---

## Testing Checklist

### Before Committing Code

- [ ] Code runs without console errors
- [ ] All pages load correctly
- [ ] Navigation works
- [ ] Forms submit successfully
- [ ] Validation works (test invalid inputs)
- [ ] Mobile responsive (320px, 375px, 768px, 1024px)
- [ ] Desktop responsive (1200px, 1440px, 1920px)
- [ ] No secrets in code
- [ ] No `.env` in git status
- [ ] Existing functionality not broken

### Before Deploying

- [ ] `vercel dev` runs without errors
- [ ] All environment variables set in Vercel
- [ ] Test submission in staging/preview
- [ ] Email received at correct address
- [ ] Email template renders correctly
- [ ] Turnstile works in production
- [ ] Rate limiting works
- [ ] Mobile layout verified on real device
- [ ] Cross-browser tested (Chrome, Firefox, Safari, Edge)

---

## Performance Best Practices

### Images
```html
<!-- ✅ Lazy load -->
<img src="image.jpg" loading="lazy" alt="Description">

<!-- ✅ Responsive images -->
<picture>
  <source media="(max-width: 768px)" srcset="image-mobile.jpg">
  <img src="image-desktop.jpg" alt="Description">
</picture>

<!-- ✅ Optimized formats (future) -->
<source srcset="image.webp" type="image/webp">
<img src="image.jpg" alt="Description">
```

### JavaScript
```javascript
// ✅ Defer non-critical scripts
<script src="analytics.js" defer></script>

// ✅ Use event delegation
document.addEventListener('click', (e) => {
  if (e.target.matches('.button')) {
    // Handle click
  }
});

// ❌ Avoid attaching listeners to many elements
document.querySelectorAll('.button').forEach(btn => {
  btn.addEventListener('click', ...); // Avoid in loops
});
```

### CSS
```css
/* ✅ Use CSS variables */
:root {
  --spacing-sm: 8px;
  --spacing-md: 16px;
}

/* ✅ Prefer transforms over position changes */
.element {
  transform: translateX(10px); /* GPU accelerated */
}

/* ❌ Avoid expensive properties in animations */
.element {
  animation: move 1s;
}
@keyframes move {
  from { left: 0; } /* Causes reflow */
  to { left: 100px; }
}
```

---

## Code Style Guidelines

### JavaScript
```javascript
// Use const/let, not var
const API_ENDPOINT = '/api/consultation';
let formData = {};

// Use descriptive names
function validateEmail(email) { ... }  // ✅ Clear
function ve(e) { ... }                 // ❌ Unclear

// Use early returns
function validate(input) {
  if (!input) return false;
  if (input.length < 3) return false;
  return true;
}

// Use template literals
const message = `Hello, ${name}!`;  // ✅
const message = 'Hello, ' + name + '!';  // ❌ Harder to read

// Use async/await over .then()
async function submitForm() {
  try {
    const response = await fetch('/api/consultation', {...});
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error:', error);
  }
}
```

### HTML
```html
<!-- Use semantic elements -->
<header>...</header>
<nav>...</nav>
<main>...</main>
<article>...</article>
<footer>...</footer>

<!-- Use ARIA labels -->
<button aria-label="Close modal">X</button>

<!-- Use meaningful alt text -->
<img src="room.jpg" alt="Modern living room with oak furniture">
```

### CSS
```css
/* Use BEM naming (where appropriate) */
.widget { }
.widget__button { }
.widget__button--active { }

/* Group related properties */
.element {
  /* Positioning */
  position: fixed;
  top: 0;
  left: 0;
  
  /* Display & Box Model */
  display: flex;
  width: 100%;
  padding: 20px;
  
  /* Typography */
  font-size: 16px;
  color: var(--charcoal);
  
  /* Visual */
  background: var(--putty);
  border: 1px solid var(--line);
  
  /* Animation */
  transition: all 0.3s ease;
}
```

---

## Git Workflow

### Commit Messages
```bash
# Format: <type>: <description>

# Types:
feat: new feature
fix: bug fix
docs: documentation
style: formatting
refactor: code restructuring
test: add tests
chore: maintenance

# Examples:
git commit -m "feat: add new service option to consultation form"
git commit -m "fix: resolve mobile navigation z-index issue"
git commit -m "docs: update API endpoint documentation"
```

### Before Pushing
```bash
# 1. Check what's changed
git status
git diff

# 2. Review each file
git diff css/style.css
git diff js/consultation-form.js

# 3. Check for secrets
git diff | grep -i "api_key"
git diff | grep -i "secret"

# 4. Stage and commit
git add css/style.css js/consultation-form.js
git commit -m "feat: improve form validation"

# 5. Push
git push origin main
```

---

## Troubleshooting Common Issues

### "Module not found" Error
**Problem:** `Uncaught TypeError: Failed to resolve module specifier`

**Solution:**
```html
<!-- ❌ Wrong -->
<script src="js/main.js"></script>

<!-- ✅ Correct -->
<script type="module" src="js/main.js"></script>
```

### Widget Not Appearing
**Problem:** Floating widget doesn't show

**Solutions:**
1. Check script loaded:
```html
<script src="js/consultation-widget.js"></script>
```

2. Check console for errors
3. Check z-index conflicts
4. Check if page is in exclusion list

### Form Submission Fails
**Problem:** "Network request failed" or no response

**Solutions:**
1. Check API endpoint URL (must be `/api/consultation`, not relative)
2. Check CORS headers in API
3. Check Turnstile token generated
4. Check honeypot fields empty
5. Check network tab for actual error

### Styles Not Applying
**Problem:** CSS changes don't show

**Solutions:**
1. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
2. Check CSS file linked correctly
3. Check selector specificity
4. Check CSS variables defined
5. Check browser cache

---

## When to Ask for Help

**Ask if:**
- Security concern arises
- Major architectural change needed
- Breaking existing functionality unavoidable
- External service integration required
- Performance degradation occurs

**Don't ask if:**
- Simple text change
- Adding new service
- Styling adjustment
- Content update
- Translation needed

---

## Resources

### Internal Documentation
- `docs/ARCHITECTURE.md` - System design
- `docs/SECURITY.md` - Security guidelines
- `docs/SETUP.md` - Setup instructions
- `README.md` - Quick start

### External Resources
- **Vercel Docs:** https://vercel.com/docs
- **Resend Docs:** https://resend.com/docs
- **Turnstile Docs:** https://developers.cloudflare.com/turnstile/
- **MDN Web Docs:** https://developer.mozilla.org/

---

## Summary

1. **Inspect before changing** - Understand existing code
2. **Reuse shared code** - Don't duplicate
3. **Follow design system** - Use CSS variables
4. **Test thoroughly** - Every modification
5. **Never expose secrets** - Check before committing
6. **Document changes** - Update relevant docs
7. **Ask when uncertain** - Better safe than sorry

Happy coding! 🚀
