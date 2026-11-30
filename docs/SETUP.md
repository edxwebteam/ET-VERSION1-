# Setup Guide

Complete step-by-step instructions for setting up the Klaproos Interieur project from scratch.

---

## Prerequisites

### Required Software
- **Node.js** - Version 18 or higher
  - Download: https://nodejs.org/
  - Verify: `node --version`

- **Git** - Version control
  - Download: https://git-scm.com/
  - Verify: `git --version`

- **Code Editor** - VS Code recommended
  - Download: https://code.visualstudio.com/

### Required Accounts
1. **Cloudflare** (for Turnstile CAPTCHA)
   - Sign up: https://dash.cloudflare.com/sign-up

2. **Resend** (for email delivery)
   - Sign up: https://resend.com/signup

3. **Vercel** (for hosting)
   - Sign up: https://vercel.com/signup

---

## Step 1: Clone Repository

```bash
# Clone from GitHub
git clone https://github.com/YOUR_USERNAME/klaproos-interieur.git
cd klaproos-interieur

# Or if starting fresh with this directory
cd "c:\Users\Alibexar\Downloads\klaproos org"
```

---

## Step 2: Install Vercel CLI

```bash
npm install -g vercel
```

Verify installation:
```bash
vercel --version
```

---

## Step 3: Configure Cloudflare Turnstile

### 3.1 Create Turnstile Site

1. Go to: https://dash.cloudflare.com/
2. Select **Turnstile** from sidebar
3. Click **Add Site**
4. Fill in:
   - **Site name:** `Klaproos Interieur`
   - **Domain:** Your actual domain (e.g., `klaproosinterieur.nl`)
     - Or use `localhost` for development only
   - **Widget Mode:** `Managed` (recommended)
5. Click **Add**

### 3.2 Get API Keys

After creating site, you'll see:
- **Site Key** (Public) - Copy this
- **Secret Key** (Private) - Copy this

**Save these securely** - you'll need them in Step 5.

### 3.3 Development Test Keys

For local testing, you can use Cloudflare's test keys:

```
Site Key (always passes):
1x00000000000000000000AA

Secret Key (always passes):
1x0000000000000000000000000000000AA
```

**Note:** These ONLY work in development, not production.

---

## Step 4: Configure Resend Email

### 4.1 Create Resend Account

1. Go to: https://resend.com/signup
2. Sign up with your email
3. Verify your email address

### 4.2 Get API Key

1. Go to: https://resend.com/api-keys
2. Click **Create API Key**
3. Name: `Klaproos Production`
4. Permission: **Sending access**
5. Click **Create**
6. **Copy the API key** (you won't see it again)

### 4.3 Verify Domain (Important for Production)

**Option A: Use Your Own Domain (Recommended)**

1. Go to: https://resend.com/domains
2. Click **Add Domain**
3. Enter your domain: `klaproosinterieur.nl`
4. Follow DNS setup instructions:
   - Add TXT record for verification
   - Add MX, SPF, DKIM records
5. Wait for verification (usually 5-30 minutes)
6. Once verified, you can send from: `noreply@klaproosinterieur.nl`

**Option B: Quick Start (Development Only)**

Resend provides `onboarding@resend.dev` for testing.
- No domain verification needed
- Limited to 100 emails
- **DO NOT use in production**

### 4.4 Set Email Destination

Decide where consultation requests should be sent:
- **Recommended:** `klaproosinterieur@gmail.com`
- Or any email you control

---

## Step 5: Create Environment Variables

### 5.1 Create Local Environment File

```bash
# Copy template
cp .env.example .env.local
```

### 5.2 Edit .env.local

Open `.env.local` in your editor and fill in:

```bash
# Cloudflare Turnstile
TURNSTILE_SITE_KEY=your_actual_site_key_from_step_3
TURNSTILE_SECRET_KEY=your_actual_secret_key_from_step_3

# Resend Email
EMAIL_API_KEY=re_your_actual_resend_api_key_from_step_4
EMAIL_FROM=noreply@klaproosinterieur.nl
CONTACT_TO_EMAIL=klaproosinterieur@gmail.com
```

**For Development Testing:**
```bash
TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
EMAIL_API_KEY=re_your_actual_resend_api_key
EMAIL_FROM=onboarding@resend.dev
CONTACT_TO_EMAIL=your-test-email@example.com
```

### 5.3 Verify .env.local is Gitignored

```bash
git status

# .env.local should NOT appear in the list
# If it does, check .gitignore file
```

---

## Step 6: Update Frontend with Site Key

**IMPORTANT:** The Turnstile Site Key must be added to the frontend code.

### 6.1 Update consultation.html

Open `consultation.html` and find (around line 220):

```html
<div class="cf-turnstile" 
     data-sitekey="YOUR_ACTUAL_SITE_KEY_HERE"
     ...
</div>
```

Replace `YOUR_ACTUAL_SITE_KEY_HERE` with your actual Site Key:

```html
<div class="cf-turnstile" 
     data-sitekey="1x00000000000000000000AA"
     ...
</div>
```

### 6.2 Update consultation-form.js

Open `js/consultation-form.js` and find (around line 8):

```javascript
turnstileSiteKey: 'YOUR_ACTUAL_SITE_KEY_HERE'
```

Replace with:

```javascript
turnstileSiteKey: '1x00000000000000000000AA'
```

### 6.3 Update contact-form-integration.js

Open `js/contact-form-integration.js` and find (around line 8):

```javascript
turnstileSiteKey: 'YOUR_ACTUAL_SITE_KEY_HERE'
```

Replace with:

```javascript
turnstileSiteKey: '1x00000000000000000000AA'
```

**Save all files.**

---

## Step 7: Run Development Server

```bash
vercel dev
```

This will:
1. Start local development server
2. Load environment variables from `.env.local`
3. Simulate Vercel Serverless Functions
4. Open at `http://localhost:3000`

**Expected output:**
```
Vercel CLI 28.x.x
> Ready! Available at http://localhost:3000
```

---

## Step 8: Test Locally

### 8.1 Open in Browser

Navigate to: `http://localhost:3000`

### 8.2 Test Homepage
- [ ] Page loads without errors
- [ ] Navigation works
- [ ] Floating widget appears (bottom-right)
- [ ] Widget opens when clicked

### 8.3 Test Consultation Page

Navigate to: `http://localhost:3000/consultation.html`

- [ ] Page loads without errors
- [ ] Form fields render correctly
- [ ] Service dropdown has 7 options
- [ ] Turnstile widget appears

### 8.4 Test Form Submission

1. Fill out consultation form:
   - Name: `Test User`
   - Phone: `1234567890`
   - Email: `test@example.com`
   - Service: Select any
   - Project Description: `This is a test submission`

2. Complete Turnstile challenge (click checkbox)

3. Click **Submit Request**

4. Check console (F12 → Console) for:
   - No JavaScript errors
   - API request to `/api/consultation`
   - Response with `success: true`

5. Check your email inbox (the address in `CONTACT_TO_EMAIL`)
   - Should receive email within 1-2 minutes
   - Subject: "New Consultation Request — [Service] — Test User"
   - Email should contain all form data

### 8.5 Test Validation

Try submitting with:
- [ ] Empty required fields → Should show errors
- [ ] Invalid email → Should show error
- [ ] Short project description → Should show error
- [ ] Without completing Turnstile → Should show error

### 8.6 Test Rate Limiting

Submit form 4 times rapidly:
- [ ] First 3 submissions succeed
- [ ] 4th submission fails with "Too many requests"
- [ ] Wait 60 seconds, then submit again → Should succeed

---

## Step 9: Deploy to Vercel

### 9.1 Login to Vercel

```bash
vercel login
```

Follow prompts to authenticate.

### 9.2 Link Project

```bash
vercel link
```

This will ask:
- **Set up and deploy?** `Y`
- **Which scope?** Select your account
- **Link to existing project?** `N` (first time) or `Y` (if exists)
- **Project name?** `klaproos-interieur` (or your preference)

### 9.3 Set Environment Variables

```bash
vercel env add TURNSTILE_SITE_KEY production
# Paste your Site Key when prompted

vercel env add TURNSTILE_SECRET_KEY production
# Paste your Secret Key when prompted

vercel env add EMAIL_API_KEY production
# Paste your Resend API Key when prompted

vercel env add EMAIL_FROM production
# Enter: noreply@klaproosinterieur.nl

vercel env add CONTACT_TO_EMAIL production
# Enter: klaproosinterieur@gmail.com
```

**Repeat for Preview and Development environments:**
```bash
vercel env add TURNSTILE_SITE_KEY preview
vercel env add TURNSTILE_SITE_KEY development
# ... (repeat for all variables)
```

**Or use Vercel Dashboard:**
1. Go to: https://vercel.com/dashboard
2. Select your project
3. Go to **Settings** → **Environment Variables**
4. Add each variable for all environments

### 9.4 Deploy

```bash
vercel --prod
```

This will:
1. Build the project
2. Deploy to production
3. Provide a deployment URL

**Expected output:**
```
🔍  Inspect: https://vercel.com/...
✅  Production: https://klaproos-interieur.vercel.app
```

---

## Step 10: Test Production

### 10.1 Open Production URL

Visit the URL from previous step.

### 10.2 Run Full Test Suite

Repeat all tests from Step 8, but on production URL.

**Important differences:**
- Use your REAL Turnstile keys (not test keys)
- Turnstile will actually verify (not auto-pass)
- Emails will be sent from your verified domain

### 10.3 Monitor Logs

```bash
# Real-time logs
vercel logs --follow

# Or view in dashboard
https://vercel.com/dashboard → Your Project → Logs
```

Look for:
- Successful API calls
- No error messages
- Turnstile verifications passing

---

## Step 11: Custom Domain (Optional)

### 11.1 Add Domain in Vercel

1. Go to: Vercel Dashboard → Your Project → Settings → Domains
2. Click **Add**
3. Enter your domain: `klaproosinterieur.nl`
4. Click **Add**

### 11.2 Configure DNS

Vercel will show DNS records to add. In your domain registrar:

**Option A: CNAME (recommended)**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

**Option B: A Record**
```
Type: A
Name: @
Value: 76.76.21.21
```

### 11.3 Wait for DNS Propagation

- Usually 5-30 minutes
- Can take up to 48 hours
- Check status in Vercel Dashboard

### 11.4 Update Turnstile Domain

1. Go to: Cloudflare Dashboard → Turnstile → Your Site
2. Update domain from `localhost` to `klaproosinterieur.nl`
3. Save

---

## Step 12: Final Verification

### 12.1 Production Checklist

Test on production domain:

- [ ] Homepage loads (HTTPS)
- [ ] Service page loads
- [ ] Consultation page loads
- [ ] Navigation works
- [ ] Floating widget works
- [ ] Form submission works
- [ ] Email received
- [ ] Turnstile works
- [ ] Rate limiting works
- [ ] Mobile responsive (test on real device)
- [ ] No console errors
- [ ] SSL certificate valid

### 12.2 Browser Testing

Test in multiple browsers:
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### 12.3 Device Testing

- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

---

## Troubleshooting

### Issue: Vercel CLI not found

**Solution:**
```bash
npm install -g vercel
# Or
npm install -g vercel@latest
```

### Issue: "Module not found" errors

**Solution:**
```bash
# Check Node version
node --version
# Must be 18+

# If not, update Node.js
# Download from https://nodejs.org/
```

### Issue: Turnstile not appearing

**Solutions:**
1. Check Site Key is correct in code
2. Check domain is allowed in Cloudflare dashboard
3. Check browser console for errors
4. Check ad-blocker not blocking Turnstile script

### Issue: Email not received

**Solutions:**
1. Check spam folder
2. Check Resend logs: https://resend.com/logs
3. Check `EMAIL_API_KEY` is set in Vercel
4. Check domain is verified in Resend
5. Check Vercel function logs for errors

### Issue: "Rate limit" error immediately

**Solution:**
```bash
# Wait 60 seconds and try again
# Or restart Vercel dev server
vercel dev
```

### Issue: Environment variables not loading

**Solution:**
```bash
# Verify .env.local exists
ls -la | grep .env

# Verify variables set in Vercel
vercel env ls

# Pull environment variables
vercel env pull .env.local
```

### Issue: Deployment fails

**Solution:**
```bash
# Check build logs
vercel logs

# Common fixes:
# 1. Verify Node version in vercel.json
# 2. Check no syntax errors
# 3. Verify all required files committed
# 4. Check Vercel project settings
```

---

## Next Steps

After successful setup:

1. **Customize Content**
   - Update services in `js/data/services.js`
   - Update page content
   - Replace images

2. **Add Analytics** (optional)
   - Google Analytics
   - Vercel Analytics
   - Plausible

3. **Improve Performance**
   - Optimize images (WebP conversion)
   - Add lazy loading
   - Minify CSS/JS

4. **Add Features**
   - Multi-language support
   - Project portfolio database
   - Customer testimonials
   - Blog/News section

5. **Monitor & Maintain**
   - Check Vercel logs regularly
   - Monitor email delivery rates
   - Update dependencies monthly
   - Backup environment variables securely

---

## Support

If you encounter issues not covered here:

1. Check `docs/DEVELOPMENT.md` for development guidelines
2. Check `docs/SECURITY.md` for security-related issues
3. Check Vercel documentation: https://vercel.com/docs
4. Check Resend documentation: https://resend.com/docs
5. Check Turnstile documentation: https://developers.cloudflare.com/turnstile/

---

## Summary

You now have:
- ✅ Development environment running locally
- ✅ Cloudflare Turnstile configured
- ✅ Resend email configured
- ✅ Environment variables set
- ✅ Production deployment on Vercel
- ✅ Custom domain (optional)
- ✅ All features tested and working

**Your consultation request system is ready for production!** 🎉

---

Last Updated: 2026-10-04  
Version: 1.0
