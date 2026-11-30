/* ==========================================================================
   KLAPROOS INTERIEUR — Premium Mobile Botanical Consultation Medallion
   Refined floral consultation icon with drawer-style entrance from right
   ========================================================================== */

(function() {
  'use strict';
  
  // Only run on mobile (≤768px)
  if (window.innerWidth > 768) return;
  
  const CONFIG = {
    colors: {
      warmBeige: '#E9E2D7',
      brass: '#C6A56A',
      charcoal: '#3B342E',
      blush: '#D9B9B0'
    },
    scrollThreshold: 100,
    zIndex: 9997
  };
  
  let fab = null;
  let isVisible = false;
  let lastScroll = 0;
  let consultationOpen = false;
  let mobileMenuOpen = false;
  let rafPending = false;
  
  function createFAB() {
    fab = document.createElement('button');
    fab.id = 'mobile-botanical-fab';
    fab.className = 'mobile-fab';
    fab.setAttribute('aria-label', 'Request a Consultation');
    fab.setAttribute('type', 'button');
    
    // Refined premium poppy flower medallion (elegant minimal linework)
    fab.innerHTML = `
      <svg class="mobile-fab__icon" viewBox="0 0 58 58" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="fabGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${CONFIG.colors.blush}" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="${CONFIG.colors.brass}" stop-opacity="0.03"/>
          </radialGradient>
        </defs>
        
        <!-- Subtle background glow -->
        <circle cx="29" cy="29" r="26" fill="url(#fabGlow)"/>
        
        <!-- Outer delicate botanical ring -->
        <circle cx="29" cy="29" r="26" stroke="${CONFIG.colors.brass}" stroke-width="0.7" opacity="0.5" stroke-linecap="round"/>
        
        <!-- Inner refined ring -->
        <circle cx="29" cy="29" r="22.5" stroke="${CONFIG.colors.brass}" stroke-width="0.5" opacity="0.35" stroke-linecap="round"/>
        
        <!-- Minimal decorative botanical nodes on ring -->
        <circle cx="29" cy="3" r="0.8" fill="${CONFIG.colors.brass}" opacity="0.4"/>
        <circle cx="29" cy="55" r="0.8" fill="${CONFIG.colors.brass}" opacity="0.4"/>
        <circle cx="3" cy="29" r="0.8" fill="${CONFIG.colors.brass}" opacity="0.4"/>
        <circle cx="55" cy="29" r="0.8" fill="${CONFIG.colors.brass}" opacity="0.4"/>
        
        <!-- Elegant poppy flower (centered, delicate linework) -->
        <g transform="translate(29, 29)" stroke-linecap="round" stroke-linejoin="round">
          <!-- Back petals (subtle) -->
          <path d="M 0 0 C -9 -4 -14 -10 -12.5 -16 C -11 -19 -5 -17.5 -2 -12 C -0.5 -6 0 0 0 0 Z" 
                fill="rgba(198,165,106,0.06)" stroke="${CONFIG.colors.brass}" stroke-width="1" opacity="0.8"/>
          <path d="M 0 0 C 9 -4 14 -10 12.5 -16 C 11 -19 5 -17.5 2 -12 C 0.5 -6 0 0 0 0 Z" 
                fill="rgba(198,165,106,0.06)" stroke="${CONFIG.colors.brass}" stroke-width="1" opacity="0.8"/>
          
          <!-- Left and right main petals -->
          <path d="M 0 0 C -11 1 -16 -2 -16.5 -7 C -17 -12 -11 -11.5 -6 -8 C -2 -4.5 0 0 0 0 Z" 
                fill="rgba(198,165,106,0.08)" stroke="${CONFIG.colors.brass}" stroke-width="1"/>
          <path d="M 0 0 C 11 1 16 -2 16.5 -7 C 17 -12 11 -11.5 6 -8 C 2 -4.5 0 0 0 0 Z" 
                fill="rgba(198,165,106,0.08)" stroke="${CONFIG.colors.brass}" stroke-width="1"/>
          
          <!-- Front petal (most prominent) -->
          <path d="M -4.5 -4 C -5 1.5 -1 5 0 5 C 1 5 5 1.5 4.5 -4 C 2.5 -0.5 -2.5 -0.5 -4.5 -4 Z" 
                fill="rgba(198,165,106,0.1)" stroke="${CONFIG.colors.brass}" stroke-width="1"/>
          
          <!-- Delicate petal veins -->
          <path d="M -11 -9 C -7 -6 -3 -3 0 -1" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          <path d="M 11 -9 C 7 -6 3 -3 0 -1" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          <path d="M 0 2 C 0 0 0 -2 0 -4" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          
          <!-- Center seed capsule (refined) -->
          <circle cx="0" cy="-7" r="3.5" fill="rgba(217,185,176,0.25)" stroke="${CONFIG.colors.brass}" stroke-width="0.8"/>
          <line x1="0" y1="-10" x2="0" y2="-4" stroke="${CONFIG.colors.charcoal}" stroke-width="0.6" opacity="0.5"/>
          <line x1="-2.5" y1="-8.5" x2="2.5" y2="-5.5" stroke="${CONFIG.colors.charcoal}" stroke-width="0.6" opacity="0.5"/>
          <line x1="-2.5" y1="-5.5" x2="2.5" y2="-8.5" stroke="${CONFIG.colors.charcoal}" stroke-width="0.6" opacity="0.5"/>
          <circle cx="0" cy="-7" r="1" fill="${CONFIG.colors.charcoal}" opacity="0.6"/>
          
          <!-- Minimal stamens -->
          <line x1="0" y1="-7" x2="-1.5" y2="-11.5" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          <line x1="0" y1="-7" x2="1.5" y2="-11.5" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          <line x1="0" y1="-7" x2="0" y2="-12" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          <line x1="0" y1="-7" x2="-3.5" y2="-9" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          <line x1="0" y1="-7" x2="3.5" y2="-9" stroke="${CONFIG.colors.brass}" stroke-width="0.6" opacity="0.4"/>
          
          <!-- Tiny stamen dots -->
          <circle cx="-1.5" cy="-11.5" r="0.6" fill="${CONFIG.colors.brass}" opacity="0.5"/>
          <circle cx="1.5" cy="-11.5" r="0.6" fill="${CONFIG.colors.brass}" opacity="0.5"/>
          <circle cx="0" cy="-12" r="0.6" fill="${CONFIG.colors.brass}" opacity="0.5"/>
          <circle cx="-3.5" cy="-9" r="0.6" fill="${CONFIG.colors.brass}" opacity="0.5"/>
          <circle cx="3.5" cy="-9" r="0.6" fill="${CONFIG.colors.brass}" opacity="0.5"/>
          
          <!-- Small decorative leaf accents -->
          <path d="M -9 2 C -11 0.5 -11.5 -1.5 -9.5 -2.5 C -8 -1.8 -7.5 1 -9 2 Z" 
                stroke="${CONFIG.colors.brass}" stroke-width="0.7" fill="rgba(198,165,106,0.05)" opacity="0.6"/>
          <path d="M 9 2 C 11 0.5 11.5 -1.5 9.5 -2.5 C 8 -1.8 7.5 1 9 2 Z" 
                stroke="${CONFIG.colors.brass}" stroke-width="0.7" fill="rgba(198,165,106,0.05)" opacity="0.6"/>
        </g>
        
        <!-- Subtle rotating botanical ring animation layer -->
        <g class="mobile-fab__ring-anim">
          <circle cx="29" cy="29" r="24" stroke="${CONFIG.colors.brass}" stroke-width="0.4" opacity="0.2" 
                  stroke-dasharray="2 4" stroke-linecap="round"/>
        </g>
      </svg>
    `;
    
    document.body.appendChild(fab);
    injectStyles();
    
    // Event listeners
    fab.addEventListener('click', handleClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    
    // Observe consultation panel and mobile nav
    observeConsultationPanel();
    observeMobileMenu();
    
    // Initial check
    handleScroll();
  }
  
  function injectStyles() {
    if (document.getElementById('mobile-fab-styles')) return;
    
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const style = document.createElement('style');
    style.id = 'mobile-fab-styles';
    style.textContent = `
      @media (max-width: 768px) {
        .mobile-fab {
          position: fixed;
          bottom: calc(env(safe-area-inset-bottom, 0px) + 24px);
          right: 22px;
          width: 58px;
          height: 58px;
          min-width: 44px;
          min-height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(233, 226, 215, 0.97) 0%, rgba(233, 226, 215, 0.94) 100%);
          border: 1px solid rgba(198, 165, 106, 0.25);
          box-shadow: 
            0 2px 8px rgba(59, 52, 46, 0.08),
            0 8px 24px rgba(59, 52, 46, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
          cursor: pointer;
          z-index: ${CONFIG.zIndex};
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: 
            transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), 
            opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1),
            box-shadow 0.3s ease,
            background 0.3s ease;
          transform: translateX(140%) scale(0.92);
          opacity: 0;
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          will-change: transform, opacity;
          -webkit-tap-highlight-color: transparent;
        }
        
        .mobile-fab.is-visible {
          transform: translateX(0) scale(1);
          opacity: 1;
        }
        
        .mobile-fab:active {
          transform: translateX(0) scale(0.93);
          box-shadow: 
            0 1px 4px rgba(59, 52, 46, 0.12),
            0 4px 12px rgba(59, 52, 46, 0.15);
        }
        
        .mobile-fab:focus-visible {
          outline: 2px solid ${CONFIG.colors.brass};
          outline-offset: 4px;
          box-shadow: 
            0 2px 8px rgba(59, 52, 46, 0.08),
            0 8px 24px rgba(59, 52, 46, 0.12),
            0 0 0 4px rgba(198, 165, 106, 0.15);
        }
        
        .mobile-fab__icon {
          width: 100%;
          height: 100%;
          display: block;
          pointer-events: none;
        }
        
        @media (prefers-reduced-motion: no-preference) {
          .mobile-fab.is-visible {
            animation: fabBreathe 4.5s ease-in-out 1.2s infinite;
          }
          
          @keyframes fabBreathe {
            0%, 100% { 
              transform: translateX(0) scale(1); 
            }
            50% { 
              transform: translateX(0) scale(1.018); 
            }
          }
          
          .mobile-fab__ring-anim {
            transform-origin: 29px 29px;
            animation: ringRotate 24s linear infinite;
          }
          
          @keyframes ringRotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        }
        
        @media (prefers-reduced-motion: reduce) {
          .mobile-fab {
            transition: opacity 0.3s ease !important;
            animation: none !important;
          }
          
          .mobile-fab__ring-anim {
            animation: none !important;
          }
        }
        
        /* Ensure no overflow on small screens */
        @media (max-width: 360px) {
          .mobile-fab {
            right: 16px;
            bottom: calc(env(safe-area-inset-bottom, 0px) + 20px);
          }
        }
        
        @media (max-width: 320px) {
          .mobile-fab {
            width: 54px;
            height: 54px;
            right: 14px;
          }
        }
      }
      
      @media (min-width: 769px) {
        .mobile-fab {
          display: none !important;
        }
      }
    `;
    
    document.head.appendChild(style);
  }
  
  function onScroll() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(function() {
        handleScroll();
        rafPending = false;
      });
    }
  }
  
  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const goingDown = scrollY > lastScroll;
    
    // Hide if panel or mobile nav is open
    if (consultationOpen || mobileMenuOpen) {
      hideFAB();
      lastScroll = scrollY;
      return;
    }
    
    // Show after scrolling down past threshold
    if (scrollY > CONFIG.scrollThreshold && goingDown) {
      showFAB();
    } else if (scrollY < 40) {
      // Hide when near top
      hideFAB();
    }
    
    lastScroll = scrollY;
  }
  
  function showFAB() {
    if (!isVisible && !consultationOpen && !mobileMenuOpen) {
      isVisible = true;
      fab.classList.add('is-visible');
    }
  }
  
  function hideFAB() {
    if (isVisible) {
      isVisible = false;
      fab.classList.remove('is-visible');
    }
  }
  
  function handleClick() {
    if (window.kpOpenConsultation) {
      window.kpOpenConsultation();
    }
  }
  
  function onResize() {
    if (window.innerWidth > 768 && fab) {
      fab.style.display = 'none';
    } else if (window.innerWidth <= 768 && fab) {
      fab.style.display = 'flex';
    }
  }
  
  function observeConsultationPanel() {
    const panel = document.getElementById('kp-consultation-panel');
    if (!panel) {
      // Panel not yet in DOM — observe body for panel addition
      const mo = new MutationObserver(function() {
        const p = document.getElementById('kp-consultation-panel');
        if (p) {
          mo.disconnect();
          watchPanel(p);
        }
      });
      mo.observe(document.body, { childList: true });
    } else {
      watchPanel(panel);
    }
  }
  
  function watchPanel(panel) {
    const mo = new MutationObserver(function() {
      consultationOpen = panel.classList.contains('is-open');
      if (consultationOpen) {
        hideFAB();
      } else if (window.scrollY > CONFIG.scrollThreshold && !mobileMenuOpen) {
        showFAB();
      }
    });
    mo.observe(panel, { attributes: true, attributeFilter: ['class'] });
  }
  
  function observeMobileMenu() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;
    
    const mo = new MutationObserver(function() {
      mobileMenuOpen = nav.classList.contains('is-open');
      if (mobileMenuOpen) {
        hideFAB();
      } else if (window.scrollY > CONFIG.scrollThreshold && !consultationOpen) {
        showFAB();
      }
    });
    mo.observe(nav, { attributes: true, attributeFilter: ['class'] });
  }
  
  // Initialize when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createFAB);
  } else {
    createFAB();
  }
})();
