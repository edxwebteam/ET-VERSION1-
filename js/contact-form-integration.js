/* ==========================================================================
   KLAPROOS INTERIEUR — Contact Form Integration
   Updates the existing contact form to use the production backend
   Extends main.js functionality
   ========================================================================== */

(function() {
  'use strict';
  
  // Suppress unhandled cross-origin script errors (e.g. from third-party CDNs)
  window.addEventListener('error', function(e) {
    if (e && (e.message === 'Script error.' || !e.message)) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      return true;
    }
  });

  const CONFIG = {
    apiEndpoint: '/api/consultation',
    turnstileSiteKey: '0x4AAAAAAFZI2BSYdierHXo5',
    source: 'contact-form'
  };
  
  function isRealTurnstileKey(key) {
    return Boolean(key && typeof key === 'string' && key.startsWith('0x') && !key.includes('PLACEHOLDER'));
  }

  window.hasEnhancedContactForm = true;
  let isSubmitting = false;
  let turnstileToken = isRealTurnstileKey(CONFIG.turnstileSiteKey) ? null : 'dev-token';
  
  // Wait for main.js to load
  function initContactFormEnhanced() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    // Inject Turnstile only if real site key is provided
    if (isRealTurnstileKey(CONFIG.turnstileSiteKey)) {
      injectTurnstile();
    }
    
    // Inject Honeypot
    injectHoneypot();
    
    // Update Service Options
    updateServiceOptions();
    
    // Enhance form submission (override existing)
    if (typeof window.originalContactSubmit === 'function') {
      form.removeEventListener('submit', window.originalContactSubmit);
    }
    form.addEventListener('submit', handleEnhancedSubmit);
  }
  
  function injectTurnstile() {
    const form = document.getElementById('contactForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    if (!submitBtn || document.getElementById('contact-turnstile-widget')) return;
    
    // Create Turnstile container
    const turnstileContainer = document.createElement('div');
    turnstileContainer.style.cssText = 'margin: 1.5rem 0 1rem;';
    turnstileContainer.innerHTML = `
      <div class="cf-turnstile" 
           id="contact-turnstile-widget"
           data-sitekey="${CONFIG.turnstileSiteKey}"
           data-theme="light"
           data-size="normal"
           data-callback="contactTurnstileCallback"></div>
      <span class="form-error" id="contact-turnstile-error" role="alert"></span>
    `;
    
    submitBtn.parentElement.insertBefore(turnstileContainer, submitBtn);
    
    // Load Turnstile script if not loaded
    if (!document.querySelector('script[src*="turnstile"]')) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.onerror = function() {
        console.warn('[TURNSTILE] Failed to load external script, bypassing');
        turnstileToken = 'dev-token';
      };
      document.head.appendChild(script);
    }
    
    // Callback
    window.contactTurnstileCallback = function(token) {
      turnstileToken = token;
      const errorEl = document.getElementById('contact-turnstile-error');
      if (errorEl) errorEl.textContent = '';
    };
  }
  
  function isFaMode() {
    return document.documentElement.lang.startsWith('fa') || document.documentElement.dir === 'rtl' || window.location.pathname.includes('/fa');
  }

  function isNlMode() {
    return document.documentElement.lang.startsWith('nl') || (!isFaMode() && !window.location.pathname.includes('/en'));
  }

  function injectHoneypot() {
    const form = document.getElementById('contactForm');
    if (!form || document.getElementById('contact-website')) return;
    
    const honeypot = document.createElement('div');
    honeypot.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;';
    honeypot.setAttribute('aria-hidden', 'true');
    const labelText = isFaMode() ? 'وب‌سایت' : (isNlMode() ? 'Website' : 'Website');
    honeypot.innerHTML = `<label for="contact-website">${labelText}</label><input type="text" id="contact-website" name="website" tabindex="-1" autocomplete="off">`;
    
    form.appendChild(honeypot);
  }
  
  function updateServiceOptions() {
    const serviceSelect = document.getElementById('cf-type');
    if (!serviceSelect) return;
    
    if (isFaMode()) {
      serviceSelect.innerHTML = `
        <option value="">یک نوع خدمت انتخاب کنید…</option>
        <option value="Online Interior Advice">مشاوره آنلاین طراحی داخلی</option>
        <option value="Home Visit Advice">مشاوره حضوری در منزل</option>
        <option value="Room Refresh">بازآفرینی و تجدید اتاق</option>
        <option value="Complete Room">طراحی کامل یک اتاق</option>
        <option value="Whole Home">طراحی جامع کل خانه</option>
        <option value="Design & Shop">طراحی و خرید اختصاصی</option>
        <option value="Signature Home">خانه شاخص (طراحی جامع اختصاصی)</option>
      `;
    } else if (isNlMode()) {
      serviceSelect.innerHTML = `
        <option value="">Selecteer een dienst…</option>
        <option value="Online Interior Advice">Online Interieuradvies</option>
        <option value="Home Visit Advice">Interieuradvies aan Huis</option>
        <option value="Room Refresh">Room Refresh (Kamer Make-over)</option>
        <option value="Complete Room">Complete Ruimte</option>
        <option value="Whole Home">Gehele Woning</option>
        <option value="Design & Shop">Design & Shop</option>
        <option value="Signature Home">Signature Home</option>
      `;
    } else {
      serviceSelect.innerHTML = `
        <option value="">Select a service…</option>
        <option value="Online Interior Advice">Online Interior Advice</option>
        <option value="Home Visit Advice">Home Visit Advice</option>
        <option value="Room Refresh">Room Refresh</option>
        <option value="Complete Room">Complete Room</option>
        <option value="Whole Home">Whole Home</option>
        <option value="Design & Shop">Design & Shop</option>
        <option value="Signature Home">Signature Home</option>
      `;
    }
  }
  
  async function handleEnhancedSubmit(e) {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    const form = e.target;
    const success = document.getElementById('formSuccess');
    
    // Hide previous success
    if (success) success.classList.remove('show');
    
    // Validate (reuse existing validation)
    const fields = form.querySelectorAll('[required]');
    let valid = true;
    let firstBad = null;
    
    fields.forEach(field => {
      if (!validateContactField(field)) {
        valid = false;
        if (!firstBad) firstBad = field;
      }
    });
    
    // Extra phone validation
    const phoneField = form.querySelector('#cf-phone');
    if (phoneField && !validateContactField(phoneField)) {
      valid = false;
      if (!firstBad) firstBad = phoneField;
    }
    
    // Validate Turnstile
    if (isRealTurnstileKey(CONFIG.turnstileSiteKey)) {
      if (!turnstileToken) {
        const turnstileError = document.getElementById('contact-turnstile-error');
        if (turnstileError) {
          turnstileError.textContent = isFaMode() ? 'لطفاً اعتبارسنجی امنیتی را تکمیل کنید.' : (isNlMode() ? 'Voltooi de verificatie alstublieft.' : 'Please complete the CAPTCHA verification.');
        }
        valid = false;
      }
    } else {
      turnstileToken = 'dev-token';
    }
    
    if (!valid) {
      if (firstBad) firstBad.focus();
      return;
    }
    
    // Check honeypot
    const honeypot = document.getElementById('contact-website');
    if (honeypot && honeypot.value) {
      // Silent fail for bots
      console.warn('[FORM] Bot detected');
      setTimeout(() => {
        if (success) success.classList.add('show');
        form.reset();
      }, 800);
      return;
    }
    
    // Prepare data
    const formData = {
      name: form.querySelector('#cf-name').value.trim(),
      phone: form.querySelector('#cf-phone').value.trim(),
      email: form.querySelector('#cf-email').value.trim(),
      service: form.querySelector('#cf-type').value,
      projectDescription: form.querySelector('#cf-message').value.trim(),
      budget: (form.querySelector('#cf-budget') && form.querySelector('#cf-budget').value) || undefined,
      contactMethod: undefined,
      timing: undefined,
      notes: undefined,
      turnstileToken: turnstileToken,
      source: CONFIG.source
    };
    
    // Submit
    isSubmitting = true;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    const sendingText = isFaMode() ? 'در حال ارسال…' : (isNlMode() ? 'Verzenden…' : 'Sending…');
    submitBtn.innerHTML = `<svg class="spinner" style="width:16px;height:16px;animation:spin 0.8s linear infinite" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10" opacity="0.75"/></svg> ${sendingText}`;
    
    try {
      const response = await fetch(CONFIG.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        if (success) success.classList.add('show');
        form.reset();
        window.setTimeout(() => {
          if (success) success.classList.remove('show');
        }, 6000);
      } else {
        const defaultErr = isFaMode() ? 'خطایی رخ داد. لطفاً دوباره تلاش کنید.' : (isNlMode() ? 'Er is iets misgegaan. Probeer het opnieuw.' : 'Something went wrong. Please try again.');
        const errorMsg = data.error || defaultErr;
        const errEl = document.getElementById('contact-turnstile-error') || form.querySelector('.form-error');
        if (errEl) {
          errEl.textContent = errorMsg;
          errEl.style.display = 'block';
        }
        
        // Reset Turnstile
        if (window.turnstile && typeof window.turnstile.reset === 'function') {
          try {
            window.turnstile.reset();
            turnstileToken = isRealTurnstileKey(CONFIG.turnstileSiteKey) ? null : 'dev-token';
          } catch(e) {}
        }
      }
    } catch (error) {
      console.error('[FORM] Submit error:', error);
      const networkErr = isFaMode() ? 'خطای اتصال به شبکه. لطفاً دوباره تلاش کنید یا مستقیماً تماس بگیرید.' : (isNlMode() ? 'Netwerkfout. Probeer het opnieuw of neem contact op.' : 'Network error. Please try again or contact us directly.');
      const errEl = document.getElementById('contact-turnstile-error') || form.querySelector('.form-error');
      if (errEl) {
        errEl.textContent = networkErr;
        errEl.style.display = 'block';
      }
      
      // Reset Turnstile
      if (window.turnstile && typeof window.turnstile.reset === 'function') {
        try {
          window.turnstile.reset();
          turnstileToken = isRealTurnstileKey(CONFIG.turnstileSiteKey) ? null : 'dev-token';
        } catch(e) {}
      }
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }
  
  function validateContactField(field) {
    const val = (field.value || '').trim();
    const row = field.closest('.form-row') || field.parentElement;
    
    if (!row) return true;
    
    let ok = true;
    if (field.hasAttribute('required') && !val) {
      ok = false;
    } else if (field.type === 'email') {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(val)) ok = false;
    } else if (field.type === 'tel' || field.id === 'cf-phone') {
      const phoneRe = /^[\d\s\+\-\(\)]{7,20}$/;
      if (!phoneRe.test(val)) ok = false;
    } else if (field.id === 'cf-message' && val.length < 10) {
      ok = false;
    }
    
    row.classList.toggle('has-error', !ok);
    return ok;
  }
  
  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactFormEnhanced);
  } else {
    // Wait a bit for main.js to initialize
    setTimeout(initContactFormEnhanced, 100);
  }
  
})();
