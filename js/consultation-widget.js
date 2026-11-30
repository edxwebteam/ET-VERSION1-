/* ==========================================================================
   KLAPROOS INTERIEUR — Floating Consultation Widget
   Luxury, minimal, brand-aligned floating CTA with consultation hub
   ========================================================================== */

(function() {
  'use strict';
  
  const CONFIG = {
    colors: {
      putty: '#E9E3D8',
      warmBeige: '#E9E2D7',
      charcoal: '#3B342E',
      brass: '#C6A56A',
      blush: '#D9B9B0',
      stone: '#7A7465',
      line: '#DCD5CC'
    },
    breakpoints: {
      mobile: 900
    }
  };

  function getLang() {
    const htmlLang = (document.documentElement.lang || '').toLowerCase();
    const path = (window.location.pathname || '').toLowerCase();
    if (htmlLang.startsWith('fa') || path.includes('/fa/') || path.endsWith('/fa')) return 'fa';
    if (htmlLang.startsWith('en') || path.includes('/en/') || path.endsWith('/en')) return 'en';
    return 'nl';
  }

  const I18N = {
    fa: {
      btnTitle: 'مشاوره و پشتیبانی',
      btnSub: 'آتلیه کلاپروس',
      ariaLabel: 'درخواست مشاوره و پشتیبانی',
      panelTitle: 'مرکز مشاوره و ارتباط',
      reqTitle: 'درخواست مشاوره اختصاصی',
      reqDesc: 'درباره پروژه خود برای ما بنویسید تا در اسرع وقت با شما تماس بگیریم.',
      startReq: 'شروع درخواست مشاوره',
      widgetTextMain: 'درخواست',
      widgetTextSub: 'مشاوره حضوری',
      faqTitle: 'پرسش‌های متداول',
      faq1Q: 'پس از ارسال درخواست چه مراحلی طی می‌شود؟',
      faq1A: 'ما درخواست شما را به دقت بررسی کرده و ظرف ۲ روز کاری جهت هماهنگی و بررسی پروژه با شما تماس می‌گیریم.',
      faq2Q: 'چه خدماتی ارائه می‌دهید؟',
      faq2A: 'ما ۷ سطح خدمات ارائه می‌دهیم: مشاوره آنلاین، بازدید حضوری، بازآفرینی فضا، طراحی کامل اتاق، طراحی کل خانه، خرید و چیدمان، و طراحی اختصاصی.',
      faq3Q: 'آیا برای کل خانه طراحی انجام می‌دهید؟',
      faq3A: 'بله، خدمات طراحی جامع و سفارشی ما کلیه فضاهای مسکونی را از ایده تا چیدمان نهایی پوشش می‌دهد.',
      contactTitle: 'ارتباط مستقیم با آتلیه',
      consultationUrl: '/fa/consultation.html',
      brandMain: 'INTERIEUR',
      brandSub: 'KLAPROOS'
    },
    en: {
      btnTitle: 'Support & Advice',
      btnSub: 'Klaproos Atelier',
      ariaLabel: 'Request a Consultation and Support',
      panelTitle: 'Consultation Hub',
      reqTitle: 'Request a Consultation',
      reqDesc: "Tell us about your project and we'll get back to you.",
      startReq: 'Start Your Request',
      widgetTextMain: 'REQUEST A',
      widgetTextSub: 'CONSULTATION',
      faqTitle: 'Frequently Asked Questions',
      faq1Q: 'What happens after I submit a request?',
      faq1A: "We'll review your request and respond within 2 working days via your preferred contact method to discuss your project and next steps.",
      faq2Q: 'Which services do you offer?',
      faq2A: 'We offer 7 service tiers: Online Interior Advice, Home Visit Advice, Room Refresh, Complete Room, Whole Home, Design & Shop, and Signature Home.',
      faq3Q: 'Do you work on entire homes?',
      faq3A: 'Yes, our Whole Home, Design & Shop, and Signature Home services cover complete residential interior design from concept to final styling.',
      contactTitle: 'Contact Us Directly',
      consultationUrl: '/en/consultation.html',
      brandMain: 'KLAPROOS',
      brandSub: 'INTERIEUR'
    },
    nl: {
      btnTitle: 'Advies & Support',
      btnSub: 'Klaproos Atelier',
      ariaLabel: 'Vraag advies of ondersteuning aan',
      panelTitle: 'Consultatie Hub',
      reqTitle: 'Vraag een Consultatie aan',
      reqDesc: 'Vertel ons over uw project en wij nemen spoedig contact op.',
      startReq: 'Start uw aanvraag',
      widgetTextMain: 'VRAAG EEN',
      widgetTextSub: 'CONSULTATIE AAN',
      faqTitle: 'Veelgestelde Vragen',
      faq1Q: 'Wat gebeurt er na het indienen van een aanvraag?',
      faq1A: 'Wij beoordelen uw aanvraag en nemen binnen 2 werkdagen contact met u op via uw gewenste contactmethode.',
      faq2Q: 'Welke diensten bieden jullie aan?',
      faq2A: 'Wij bieden 7 serviceniveaus: Online Interieuradvies, Aan Huis Advies, Room Refresh, Complete Kamer, Heel Huis, Design & Shop en Signature Home.',
      faq3Q: 'Werken jullie aan complete woningen?',
      faq3A: 'Ja, onze Heel Huis en Signature Home diensten dekken complete residentiële interieurontwerpen van concept tot styling.',
      contactTitle: 'Direct Contact',
      consultationUrl: '/consultation.html',
      brandMain: 'KLAPROOS',
      brandSub: 'INTERIEUR'
    }
  };
  
  let isOpen = false;
  let widget = null;
  let panel = null;
  let floatingBtn = null;
  let lastScrollY = 0;
  let isVisible = false;
  let isDesktopWidgetVisible = false;
  let ticking = false;
  const SCROLL_THRESHOLD = 70;
  const SCROLL_DELTA = 6;
  let heroHeight = 0;
  let isConsultationPage = false;
  
  function isMobile() {
    return window.innerWidth <= CONFIG.breakpoints.mobile;
  }
  
  function detectConsultationPage() {
    const path = (window.location.pathname || '').toLowerCase();
    return path.includes('/consultation') || path.endsWith('/consultation.html');
  }
  
  function calculateHeroHeight() {
    const hero = document.querySelector('.hero');
    if (hero) {
      heroHeight = hero.offsetHeight;
    } else {
      // Fallback: assume 100vh as default hero height
      heroHeight = window.innerHeight;
    }
  }
  
  function createWidget() {
    // Check if we're on a consultation page
    isConsultationPage = detectConsultationPage();
    
    // If on consultation page, don't create the widget at all
    if (isConsultationPage) {
      return;
    }
    const lang = getLang();
    const t = I18N[lang] || I18N.nl;

    // Desktop button (existing rectangular design)
    widget = document.createElement('div');
    widget.id = 'kp-consultation-widget';
    widget.className = 'kp-widget';
    widget.setAttribute('role', 'button');
    widget.setAttribute('aria-label', t.ariaLabel);
    widget.setAttribute('aria-expanded', 'false');
    
    widget.innerHTML = `
      <div class="kp-widget__inner">
        <svg class="kp-widget__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 2C12 2 9 6 9 10C9 12.2091 10.3431 14 12 14C13.6569 14 15 12.2091 15 10C15 6 12 2 12 2Z"/>
          <path d="M12 14C12 14 9 18 9 22"/>
          <path d="M12 14C12 14 15 18 15 22"/>
          <path d="M5 10C5 10 7 12 9 12"/>
          <path d="M19 10C19 10 17 12 15 12"/>
        </svg>
        <span class="kp-widget__text">
          <span class="kp-widget__text-main">${t.widgetTextMain}</span>
          <span class="kp-widget__text-sub">${t.widgetTextSub}</span>
        </span>
      </div>
    `;
    
    // Mobile floating button (3D Floating Card - Luxe, Minimal, Tactile Paper-Stone Surface)
    floatingBtn = document.createElement('button');
    floatingBtn.id = 'kp-floating-medallion';
    floatingBtn.className = 'kp-floating kp-floating--card';
    floatingBtn.setAttribute('aria-label', t.ariaLabel);
    floatingBtn.setAttribute('type', 'button');
    
    floatingBtn.innerHTML = `
      <div class="kp-card-surface">
        <div class="kp-card-media" aria-hidden="true">
          <svg class="kp-card-poppy" viewBox="0 0 24 24" fill="none" stroke="#3D352F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="3" fill="#FCF8F2" stroke="#3D352F" stroke-width="1.5"/>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" stroke="#3D352F" stroke-width="1.5"/>
          </svg>
          <span class="kp-card-status" aria-hidden="true" title="Online"></span>
        </div>
        <div class="kp-card-text">
          <span class="kp-card-title">${t.btnTitle}</span>
          <span class="kp-card-sub">${t.btnSub}</span>
        </div>
        <div class="kp-card-arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 3.5L10.5 8L6 12.5" />
          </svg>
        </div>
      </div>
    `;
    
    // Create panel/hub
    panel = document.createElement('div');
    panel.id = 'kp-consultation-panel';
    panel.className = 'kp-panel';
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML = createPanelContent();
    
    // Add to DOM
    document.body.appendChild(widget);
    document.body.appendChild(floatingBtn);
    document.body.appendChild(panel);
    
    // Add styles
    injectStyles();
    
    // Event listeners
    widget.addEventListener('click', togglePanel);
    floatingBtn.addEventListener('click', togglePanel);
    
    // Scroll handling for mobile floating button
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    
    // Calculate hero height on load
    calculateHeroHeight();
    window.addEventListener('load', calculateHeroHeight);
    
    // Initial visibility check
    handleResize();
    
    // Close button in panel
    const closeBtn = panel.querySelector('.kp-panel__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closePanel);
    }
    
    // Backdrop click
    const backdrop = panel.querySelector('.kp-panel__backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', closePanel);
    }
    
    // ESC key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        closePanel();
      }
    });
    
    // Monitor nav menu state for z-index changes
    const navToggle = document.getElementById('navToggle');
    const mainNav = document.getElementById('mainNav');
    if (navToggle && mainNav) {
      const checkNavState = () => {
        setTimeout(() => {
          const navOpen = mainNav.classList.contains('is-open');
          
          // Lower z-index when nav is open
          if (navOpen) {
            widget.style.zIndex = '999';  // Lower than nav (z-index: 1200)
            floatingBtn.style.zIndex = '999';
          } else {
            widget.style.zIndex = '9998';  // Normal z-index
            floatingBtn.style.zIndex = '9998';
          }
          
          if (isMobile()) {
            updateFloatingVisibility();
          } else {
            updateDesktopWidgetVisibility();
          }
        }, 50);
      };
      
      navToggle.addEventListener('click', checkNavState);
    }
    
    // Monitor backdrop for nav menu
    const navBackdrop = document.getElementById('navBackdrop');
    if (navBackdrop) {
      const observer = new MutationObserver(() => {
        if (isMobile()) {
          updateFloatingVisibility();
        }
      });
      observer.observe(navBackdrop, { attributes: true, attributeFilter: ['hidden'] });
    }
    
    // Initialize FAQ accordions
    initAccordions();
  }
  
  function createPanelContent() {
    const lang = getLang();
    const t = I18N[lang] || I18N.nl;

    return `
      <div class="kp-panel__backdrop"></div>
      <div class="kp-panel__content">
        <div class="kp-panel__header">
          <h2 class="kp-panel__title">${t.panelTitle}</h2>
          <button class="kp-panel__close" aria-label="Close panel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="kp-panel__body">
          <!-- Request Section -->
          <section class="kp-section kp-section--primary">
            <div class="kp-section__brand">
              <span class="kp-brand-mark">
                <img src="/img/klaproos-logo.webp" alt="Klaproos" width="40" height="40">
              </span>
              <div class="kp-brand-text">
                <span class="kp-brand-name">${t.brandMain}</span>
                <span class="kp-brand-sub">${t.brandSub}</span>
              </div>
            </div>
            <h3 class="kp-section__title">${t.reqTitle}</h3>
            <p class="kp-section__desc">${t.reqDesc}</p>
            <a href="${t.consultationUrl}" class="kp-btn kp-btn--primary">
              ${t.startReq}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6"/>
              </svg>
            </a>
          </section>
          
          <!-- FAQ Section -->
          <section class="kp-section">
            <h3 class="kp-section__title kp-section__title--small">${t.faqTitle}</h3>
            <div class="kp-faq">
              <div class="kp-faq__item">
                <button class="kp-faq__question" aria-expanded="false">
                  <span>${t.faq1Q}</span>
                  <svg class="kp-faq__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <div class="kp-faq__answer" hidden>
                  <p>${t.faq1A}</p>
                </div>
              </div>
              
              <div class="kp-faq__item">
                <button class="kp-faq__question" aria-expanded="false">
                  <span>${t.faq2Q}</span>
                  <svg class="kp-faq__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <div class="kp-faq__answer" hidden>
                  <p>${t.faq2A}</p>
                </div>
              </div>
              
              <div class="kp-faq__item">
                <button class="kp-faq__question" aria-expanded="false">
                  <span>${t.faq3Q}</span>
                  <svg class="kp-faq__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <div class="kp-faq__answer" hidden>
                  <p>${t.faq3A}</p>
                </div>
              </div>
            </div>
          </section>
          
          <!-- Contact Section -->
          <section class="kp-section">
            <h3 class="kp-section__title kp-section__title--small">${t.contactTitle}</h3>
            <div class="kp-contact">
              <a href="mailto:klaproosinterieur@gmail.com" class="kp-contact__item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                  <rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 7 9 6 9-6"/>
                </svg>
                <span>klaproosinterieur@gmail.com</span>
              </a>
              
              <a href="https://instagram.com/klaproosinterieur" class="kp-contact__item" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                  <rect x="3" y="3" width="18" height="18" rx="5"/>
                  <circle cx="12" cy="12" r="4"/>
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                </svg>
                <span>Instagram</span>
              </a>
            </div>
          </section>
        </div>
        
        <div class="kp-panel__footer">
          <div class="kp-footer-brand">
            <span class="kp-footer-brand-mark">
              <img src="/img/klaproos-logo.webp" alt="Klaproos" width="32" height="32">
            </span>
            <div class="kp-footer-brand-text">
              <span class="kp-footer-brand-name">Klaproos</span>
              <span class="kp-footer-brand-sub">${t.brandSub}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  function handleScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (isMobile()) {
          updateFloatingVisibility();
        } else {
          updateDesktopWidgetVisibility();
        }
        ticking = false;
      });
      ticking = true;
    }
  }
  
  function handleResize() {
    const mobile = isMobile();
    widget.style.display = mobile ? 'none' : '';
    floatingBtn.style.display = mobile ? 'inline-flex' : 'none';
    
    // Recalculate hero height on resize
    calculateHeroHeight();
    
    if (mobile) {
      updateFloatingVisibility();
    } else {
      updateDesktopWidgetVisibility();
    }
  }
  
  function updateDesktopWidgetVisibility() {
    const currentScrollY = Math.max(0, window.pageYOffset || window.scrollY || 0);
    const navMenu = document.getElementById('mainNav');
    const navOpen = navMenu && navMenu.classList.contains('is-open');
    
    // When consultation panel is open, keep hidden
    if (isOpen) {
      hideDesktopWidget();
      lastScrollY = currentScrollY;
      return;
    }
    
    // Hide when in hero section (below hero height threshold)
    if (currentScrollY < heroHeight - 100) {
      hideDesktopWidget();
      lastScrollY = currentScrollY;
      return;
    }
    
    const diff = currentScrollY - lastScrollY;
    
    // Show on scrolling DOWN past hero (diff > SCROLL_DELTA)
    // Hide on scrolling UP (diff < -SCROLL_DELTA)
    if (diff > SCROLL_DELTA) {
      showDesktopWidget();
    } else if (diff < -SCROLL_DELTA) {
      hideDesktopWidget();
    }
    
    lastScrollY = currentScrollY;
  }
  
  function showDesktopWidget() {
    if (!isDesktopWidgetVisible) {
      isDesktopWidgetVisible = true;
      widget.classList.add('is-visible');
      widget.classList.remove('is-hidden');
    }
  }
  
  function hideDesktopWidget() {
    if (isDesktopWidgetVisible) {
      isDesktopWidgetVisible = false;
      widget.classList.remove('is-visible');
      widget.classList.add('is-hidden');
    }
  }
  
  function updateFloatingVisibility() {
    const currentScrollY = Math.max(0, window.pageYOffset || window.scrollY || 0);
    const navMenu = document.getElementById('mainNav');
    const navOpen = navMenu && navMenu.classList.contains('is-open');
    
    // When consultation panel or main navigation is open, keep hidden
    if (isOpen || navOpen) {
      hideFloating();
      lastScrollY = currentScrollY;
      return;
    }
    
    // When near top of the page (< 70px), disappear
    if (currentScrollY <= SCROLL_THRESHOLD) {
      hideFloating();
      lastScrollY = currentScrollY;
      return;
    }
    
    const diff = currentScrollY - lastScrollY;
    
    // Disappears on scrolling UP (diff < -SCROLL_DELTA)
    // Appears on scrolling DOWN (diff > SCROLL_DELTA)
    if (diff > SCROLL_DELTA) {
      showFloating();
    } else if (diff < -SCROLL_DELTA) {
      hideFloating();
    }
    
    lastScrollY = currentScrollY;
  }
  
  function showFloating() {
    if (!isVisible) {
      isVisible = true;
      floatingBtn.classList.add('is-visible');
      floatingBtn.classList.remove('is-hidden');
    }
  }
  
  function hideFloating() {
    if (isVisible) {
      isVisible = false;
      floatingBtn.classList.remove('is-visible');
    }
  }
  
  function initAccordions() {
    const questions = panel.querySelectorAll('.kp-faq__question');
    questions.forEach(btn => {
      btn.addEventListener('click', function() {
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        const answer = btn.nextElementSibling;
        
        // Close all others
        questions.forEach(q => {
          if (q !== btn) {
            q.setAttribute('aria-expanded', 'false');
            q.parentElement.classList.remove('is-open');
            q.nextElementSibling.hidden = true;
          }
        });
        
        // Toggle current
        btn.setAttribute('aria-expanded', !isExpanded);
        btn.parentElement.classList.toggle('is-open');
        answer.hidden = isExpanded;
      });
    });
  }
  
  function togglePanel() {
    if (isOpen) {
      closePanel();
    } else {
      openPanel();
    }
  }
  
  function openPanel() {
    isOpen = true;
    widget.setAttribute('aria-expanded', 'true');
    widget.classList.add('is-active');
    floatingBtn.setAttribute('aria-expanded', 'true');
    floatingBtn.classList.add('is-hidden');
    panel.setAttribute('aria-hidden', 'false');
    panel.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    
    // Focus first focusable element
    setTimeout(() => {
      const firstBtn = panel.querySelector('a, button');
      if (firstBtn) firstBtn.focus();
    }, 100);
  }
  
  function closePanel() {
    isOpen = false;
    widget.setAttribute('aria-expanded', 'false');
    widget.classList.remove('is-active');
    floatingBtn.setAttribute('aria-expanded', 'false');
    floatingBtn.classList.remove('is-hidden');
    panel.setAttribute('aria-hidden', 'true');
    panel.classList.remove('is-open');
    document.body.style.overflow = '';
    
    // Return focus
    if (isMobile() && floatingBtn.style.display !== 'none') {
      floatingBtn.focus();
    } else {
      widget.focus();
    }
    
    // Re-check visibility for floating button
    if (isMobile()) {
      setTimeout(updateFloatingVisibility, 100);
    }
  }
  
  function injectStyles() {
    if (document.getElementById('kp-widget-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'kp-widget-styles';
    style.textContent = `
      /* Widget Button */
      .kp-widget {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9998;
        background: ${CONFIG.colors.charcoal};
        color: ${CONFIG.colors.putty};
        border: 1px solid rgba(198, 165, 106, 0.3);
        border-radius: 4px;
        padding: 14px 18px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.22, 0.61, 0.36, 1);
        box-shadow: 0 6px 30px rgba(59, 52, 46, 0.2);
        user-select: none;
        display: flex;
        opacity: 0;
        transform: translateX(120px);
        pointer-events: none;
      }
      
      .kp-widget.is-visible {
        opacity: 1;
        transform: translateX(0);
        pointer-events: auto;
      }
      
      .kp-widget.is-hidden {
        opacity: 0 !important;
        transform: translateX(120px) !important;
        pointer-events: none !important;
      }
      
      .kp-widget:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 40px rgba(59, 52, 46, 0.3);
        border-color: ${CONFIG.colors.brass};
      }
      
      .kp-widget.is-visible:hover {
        transform: translateX(0) translateY(-2px);
      }
      
      .kp-widget.is-active {
        opacity: 0.6;
      }
      
      .kp-widget__inner {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      
      .kp-widget__icon {
        width: 22px;
        height: 22px;
        flex-shrink: 0;
        color: ${CONFIG.colors.brass};
      }
      
      .kp-widget__text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
      }
      
      .kp-widget__text-main {
        font-family: var(--sans, 'Hanken Grotesk', sans-serif);
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: ${CONFIG.colors.blush};
      }
      
      .kp-widget__text-sub {
        font-family: var(--sans, 'Hanken Grotesk', sans-serif);
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: ${CONFIG.colors.putty};
      }
      
      /* Mobile Floating Support & Consultation Button - 3D Floating Card */
      .kp-floating {
        position: fixed;
        bottom: calc(18px + env(safe-area-inset-bottom, 0px));
        right: 16px;
        inset-inline-end: 16px;
        z-index: 9998;
        display: none;
        align-items: center;
        background: transparent;
        border: none;
        cursor: pointer;
        padding: 0;
        margin: 0;
        opacity: 0;
        transform: translateY(26px) scale(0.97);
        transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1), transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
        pointer-events: none;
        user-select: none;
        text-decoration: none;
      }
      
      .kp-floating.is-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      
      .kp-floating.is-hidden {
        opacity: 0 !important;
        transform: translateY(26px) scale(0.97) !important;
        pointer-events: none !important;
      }
      
      /* 3D Tactile Surface Card */
      .kp-card-surface {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 7px 14px 7px 8px;
        background-image: linear-gradient(to bottom, rgba(46, 38, 33, 0.55), rgba(30, 24, 20, 0.75)), url('/img/studio.webp');
        background-size: cover;
        background-position: center;
        border: 1px solid rgba(255, 255, 255, 0.3);
        outline: 1px solid rgba(198, 165, 106, 0.4);
        outline-offset: -1px;
        border-radius: 10px;
        box-shadow: 
          inset 0 1px 1px rgba(255, 255, 255, 0.3),
          0 4px 12px rgba(0, 0, 0, 0.25),
          0 10px 24px rgba(0, 0, 0, 0.2);
        transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.25, 1), 
                    box-shadow 0.28s cubic-bezier(0.2, 0.8, 0.25, 1), 
                    border-color 0.25s ease;
        overflow: hidden;
      }
      
      [dir="rtl"] .kp-card-surface,
      html[lang^="fa"] .kp-card-surface {
        padding: 7px 8px 7px 14px;
        gap: 10px;
      }
      
      /* Hover State: Gentle lift and deepened physical shadow */
      .kp-floating:hover .kp-card-surface {
        transform: translateY(-2.5px);
        background-image: linear-gradient(to bottom, rgba(46, 38, 33, 0.45), rgba(30, 24, 20, 0.65)), url('/img/studio.webp');
        border-color: rgba(255, 255, 255, 0.5);
        outline-color: rgba(198, 165, 106, 0.7);
        box-shadow: 
          inset 0 1px 1px rgba(255, 255, 255, 0.4),
          0 8px 18px rgba(0, 0, 0, 0.3),
          0 16px 32px rgba(0, 0, 0, 0.25);
      }
      
      /* Active / Pressed State: Tactile depression */
      .kp-floating:active .kp-card-surface {
        transform: translateY(1px);
        box-shadow: 
          inset 0 2px 4px rgba(0, 0, 0, 0.3),
          0 2px 6px rgba(0, 0, 0, 0.2);
        background-image: linear-gradient(to bottom, rgba(46, 38, 33, 0.65), rgba(30, 24, 20, 0.85)), url('/img/studio.webp');
      }
      
      .kp-floating:focus-visible {
        outline: none;
      }
      .kp-floating:focus-visible .kp-card-surface {
        outline: 2px solid ${CONFIG.colors.brass};
        outline-offset: 2px;
      }
      
      /* Delicate botanical icon frame */
      .kp-card-media {
        position: relative;
        width: 34px;
        height: 34px;
        border-radius: 6px;
        background: #FFFFFF;
        border: 1px solid rgba(74, 66, 61, 0.1);
        box-shadow: 0 1px 2px rgba(46, 38, 33, 0.05);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      
      .kp-card-poppy {
        width: 24px;
        height: 24px;
        display: block;
      }
      
      /* Subtle status dot */
      .kp-card-status {
        position: absolute;
        top: -2px;
        right: -2px;
        inset-inline-end: -2px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #22C55E;
        border: 1.5px solid #FFFFFF;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
      }
      
      /* Typography */
      .kp-card-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
        text-align: start;
      }
      
      .kp-card-title {
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.01em;
        color: #FAF4ED;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
        white-space: nowrap;
      }
      
      .kp-card-sub {
        font-family: inherit;
        font-size: 9px;
        font-weight: 500;
        letter-spacing: 0.05em;
        color: #E8D8C8;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
        text-transform: uppercase;
        white-space: nowrap;
        margin-top: 1px;
      }
      
      /* Linear Action Arrow */
      .kp-card-arrow {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 14px;
        height: 14px;
        color: ${CONFIG.colors.brass};
        margin-inline-start: 2px;
        flex-shrink: 0;
        transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.25, 1), color 0.25s ease;
      }
      
      .kp-card-arrow svg {
        width: 13px;
        height: 13px;
        display: block;
      }
      
      .kp-floating:hover .kp-card-arrow {
        transform: translateX(3px);
        color: #B38F52;
      }
      
      [dir="rtl"] .kp-card-arrow svg,
      html[lang^="fa"] .kp-card-arrow svg {
        transform: scaleX(-1);
      }
      
      [dir="rtl"] .kp-floating:hover .kp-card-arrow,
      html[lang^="fa"] .kp-floating:hover .kp-card-arrow {
        transform: translateX(-3px);
      }
      
      /* Panel/Hub */
      .kp-panel {
        position: fixed;
        inset: 0;
        z-index: 9999;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      
      .kp-panel.is-open {
        pointer-events: all;
        opacity: 1;
      }
      
      .kp-panel__backdrop {
        position: absolute;
        inset: 0;
        background: rgba(59, 52, 46, 0.7);
        backdrop-filter: blur(4px);
      }
      
      .kp-panel__content {
        position: absolute;
        right: 0;
        top: 0;
        bottom: 0;
        width: min(440px, 100vw);
        background: ${CONFIG.colors.putty};
        box-shadow: -8px 0 40px rgba(59, 52, 46, 0.3);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.4s cubic-bezier(0.22, 0.61, 0.36, 1);
      }
      
      .kp-panel.is-open .kp-panel__content {
        transform: translateX(0);
      }
      
      .kp-panel__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 24px 24px 20px;
        border-bottom: 1px solid ${CONFIG.colors.line};
      }
      
      .kp-panel__title {
        font-family: var(--serif, 'Cormorant Garamond', serif);
        font-size: 26px;
        font-weight: 600;
        color: ${CONFIG.colors.charcoal};
        margin: 0;
      }
      
      .kp-panel__close {
        width: 36px;
        height: 36px;
        border: 1px solid ${CONFIG.colors.line};
        background: transparent;
        border-radius: 50%;
        display: grid;
        place-items: center;
        cursor: pointer;
        transition: all 0.25s ease;
        color: ${CONFIG.colors.charcoal};
        flex-shrink: 0;
      }
      
      .kp-panel__close:hover {
        background: ${CONFIG.colors.charcoal};
        color: ${CONFIG.colors.putty};
        border-color: ${CONFIG.colors.charcoal};
      }
      
      .kp-panel__close svg {
        width: 16px;
        height: 16px;
      }
      
      .kp-panel__body {
        flex: 1;
        overflow-y: auto;
        padding: 20px 24px 24px;
      }
      
      .kp-panel__footer {
        padding: 16px 24px;
        border-top: 1px solid ${CONFIG.colors.line};
        text-align: center;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: ${CONFIG.colors.stone};
        font-family: var(--sans);
      }
      
      /* Sections */
      .kp-section {
        margin-bottom: 28px;
        padding-bottom: 24px;
        border-bottom: 1px solid ${CONFIG.colors.line};
      }
      
      .kp-section:last-child {
        border-bottom: none;
        margin-bottom: 0;
      }
      
      .kp-section--primary {
        background: ${CONFIG.colors.warmBeige};
        border: 1px solid ${CONFIG.colors.line};
        border-radius: 4px;
        padding: 24px;
        margin-bottom: 32px;
      }
      
      .kp-section__icon {
        width: 40px;
        height: 40px;
        border: 1px solid ${CONFIG.colors.brass};
        border-radius: 4px;
        display: grid;
        place-items: center;
        color: ${CONFIG.colors.brass};
        margin-bottom: 16px;
      }
      
      .kp-section__icon svg {
        width: 20px;
        height: 20px;
      }
      
      /* Brand Lockup in Section */
      .kp-section__brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
      }
      
      .kp-brand-mark {
        width: 40px;
        height: 40px;
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: #ffffff;
        padding: 2px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      }
      
      .kp-brand-mark img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 50%;
        display: block;
      }
      
      .kp-brand-text {
        display: flex;
        flex-direction: column;
        gap: 0;
      }
      
      .kp-brand-name {
        font-family: var(--serif, 'Cormorant Garamond', serif);
        font-size: 1.35rem;
        font-weight: 700;
        letter-spacing: -0.01em;
        color: ${CONFIG.colors.charcoal};
        line-height: 1;
      }
      
      .kp-brand-sub {
        font-family: var(--sans, 'Hanken Grotesk', sans-serif);
        font-size: 0.5rem;
        font-weight: 600;
        letter-spacing: 0.28em;
        text-transform: uppercase;
        color: ${CONFIG.colors.brass};
        line-height: 1;
        margin-top: 2px;
      }
      
      /* Footer Brand */
      .kp-footer-brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
      }
      
      .kp-footer-brand-mark {
        width: 32px;
        height: 32px;
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: #ffffff;
        padding: 2px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      }
      
      .kp-footer-brand-mark img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 50%;
        display: block;
      }
      
      .kp-footer-brand-text {
        display: flex;
        flex-direction: column;
        gap: 0;
      }
      
      .kp-footer-brand-name {
        font-family: var(--serif, 'Cormorant Garamond', serif);
        font-size: 1.1rem;
        font-weight: 700;
        letter-spacing: -0.01em;
        color: ${CONFIG.colors.charcoal};
        line-height: 1;
      }
      
      .kp-footer-brand-sub {
        font-family: var(--sans, 'Hanken Grotesk', sans-serif);
        font-size: 0.45rem;
        font-weight: 600;
        letter-spacing: 0.28em;
        text-transform: uppercase;
        color: ${CONFIG.colors.brass};
        line-height: 1;
        margin-top: 2px;
      }
      
      .kp-section__title {
        font-family: var(--serif, 'Cormorant Garamond', serif);
        font-size: 22px;
        font-weight: 600;
        color: ${CONFIG.colors.charcoal};
        margin: 0 0 8px;
      }
      
      .kp-section__title--small {
        font-size: 16px;
        margin-bottom: 14px;
      }
      
      .kp-section__desc {
        font-family: var(--sans);
        font-size: 14px;
        line-height: 1.5;
        color: ${CONFIG.colors.stone};
        margin: 0 0 18px;
      }
      
      /* Button */
      .kp-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: var(--sans);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 12px 20px;
        border-radius: 3px;
        text-decoration: none;
        transition: all 0.28s ease;
      }
      
      .kp-btn--primary {
        background: ${CONFIG.colors.charcoal};
        color: ${CONFIG.colors.putty};
      }
      
      .kp-btn--primary:hover {
        background: ${CONFIG.colors.brass};
        color: ${CONFIG.colors.charcoal};
        transform: translateY(-2px);
      }
      
      .kp-btn svg {
        width: 14px;
        height: 14px;
      }
      
      /* FAQ */
      .kp-faq__item {
        border-bottom: 1px solid ${CONFIG.colors.line};
      }
      
      .kp-faq__item:last-child {
        border-bottom: none;
      }
      
      .kp-faq__question {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 0;
        background: none;
        border: none;
        cursor: pointer;
        text-align: left;
        font-family: var(--sans);
        font-size: 13px;
        font-weight: 500;
        color: ${CONFIG.colors.charcoal};
        line-height: 1.4;
      }
      
      .kp-faq__icon {
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        color: ${CONFIG.colors.brass};
        transition: transform 0.3s ease;
      }
      
      .kp-faq__item.is-open .kp-faq__icon {
        transform: rotate(180deg);
      }
      
      .kp-faq__answer {
        padding: 0 0 14px;
        font-family: var(--sans);
        font-size: 13px;
        line-height: 1.6;
        color: ${CONFIG.colors.stone};
      }
      
      .kp-faq__answer p {
        margin: 0;
      }
      
      /* Contact */
      .kp-contact {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      
      .kp-contact__item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 14px;
        background: ${CONFIG.colors.warmBeige};
        border: 1px solid ${CONFIG.colors.line};
        border-radius: 3px;
        text-decoration: none;
        font-family: var(--sans);
        font-size: 13px;
        color: ${CONFIG.colors.charcoal};
        transition: all 0.25s ease;
      }
      
      .kp-contact__item:hover {
        border-color: ${CONFIG.colors.brass};
        background: #FBF9F3;
      }
      
      .kp-contact__item svg {
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        color: ${CONFIG.colors.brass};
      }
      
      /* Mobile adjustments - Hide desktop rectangular widget on mobile */
      @media (max-width: 900px) {
        .kp-widget {
          display: none !important;
        }
        
        .kp-floating {
          display: inline-flex;
        }
        
        .kp-panel__content {
          width: 100vw;
        }
        
        .kp-panel__body {
          padding-bottom: calc(24px + env(safe-area-inset-bottom));
        }
      }
      
      @media (max-width: 360px) {
        .kp-card-surface {
          padding: 5px 10px 5px 6px;
          gap: 8px;
        }
        [dir="rtl"] .kp-card-surface,
        html[lang^="fa"] .kp-card-surface {
          padding: 5px 6px 5px 10px;
        }
        .kp-card-media {
          width: 30px;
          height: 30px;
        }
        .kp-card-poppy {
          width: 24px;
          height: 24px;
        }
        .kp-card-title {
          font-size: 11px;
        }
        .kp-card-sub {
          font-size: 8px;
        }
      }
      
      @media (prefers-reduced-motion: reduce) {
        .kp-widget,
        .kp-panel,
        .kp-panel__content,
        .kp-btn,
        .kp-faq__icon,
        .kp-floating {
          transition: none !important;
          animation: none !important;
        }
        
        .kp-floating.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `;
    
    document.head.appendChild(style);
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
  
  // Expose API for cross-script calls
  window.kpOpenConsultation = openPanel;
  window.kpCloseConsultation = closePanel;
  window.kpIsConsultationOpen = function() { return isOpen; };
  
})();
