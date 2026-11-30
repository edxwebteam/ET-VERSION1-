/**
 * About Page Interactions — Klaproos Interieur
 * Refined Luxury Editorial Architecture: Services Carousel, Accordion, 3D Business Card, Scroll Reveal
 * Full LTR & RTL support across all browsers
 */

(function() {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Services Carousel — Architectural Editorial Carousel with true RTL & LTR support
   * On mobile, the carousel is hidden and replaced with a vertical stack.
   * This function gracefully handles both layouts.
   */
  function initServicesCarousel() {
    const carousel = document.querySelector('.services-carousel');
    if (!carousel) return;

    const prevBtn = document.querySelector('.carousel-btn--prev');
    const nextBtn = document.querySelector('.carousel-btn--next');

    // Allow carousel navigation on mobile for horizontal accordion/scrolling
    // if (window.innerWidth <= 768) return;

    if (!prevBtn || !nextBtn) return;

    const cards = Array.from(carousel.querySelectorAll('.service-card'));
    if (cards.length === 0) return;

    function isRTL() {
      return document.documentElement.dir === 'rtl' || getComputedStyle(carousel).direction === 'rtl';
    }

    function getCardStep() {
      if (cards.length > 1) {
        const rect0 = cards[0].getBoundingClientRect();
        const rect1 = cards[1].getBoundingClientRect();
        const dist = Math.abs(rect1.left - rect0.left);
        if (dist > 50) return dist;
      }
      return cards[0].offsetWidth + 24;
    }

    function updateButtons() {
      const carouselRect = carousel.getBoundingClientRect();
      const rtl = isRTL();

      // Check visibility of first and last card relative to carousel container
      const firstCard = cards[0];
      const lastCard = cards[cards.length - 1];

      const firstRect = firstCard.getBoundingClientRect();
      const lastRect = lastCard.getBoundingClientRect();

      let isAtStart = false;
      let isAtEnd = false;

      if (!rtl) {
        // LTR: First card on left, Last card on right
        isAtStart = firstRect.left >= carouselRect.left - 8;
        isAtEnd = lastRect.right <= carouselRect.right + 8;
      } else {
        // RTL: First card on right, Last card on left
        isAtStart = firstRect.right <= carouselRect.right + 8;
        isAtEnd = lastRect.left >= carouselRect.left - 8;
      }

      prevBtn.disabled = isAtStart;
      nextBtn.disabled = isAtEnd;

      prevBtn.setAttribute('aria-disabled', isAtStart ? 'true' : 'false');
      nextBtn.setAttribute('aria-disabled', isAtEnd ? 'true' : 'false');
    }

    function scrollByDirection(direction) {
      // direction: +1 for forward/next, -1 for backward/prev
      const step = getCardStep();
      const rtl = isRTL();

      // In LTR: Next = scroll right (+step), Prev = scroll left (-step)
      // In RTL: Next = scroll visually left (toward end), Prev = scroll visually right (toward start)
      let scrollOffset = direction * step;

      // In modern browsers with RTL scrollBy, negative offset moves towards subsequent cards
      if (rtl) {
        scrollOffset = -scrollOffset;
      }

      carousel.scrollBy({
        left: scrollOffset,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    }

    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scrollByDirection(-1);
    });

    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scrollByDirection(1);
    });

    // Throttled scroll listener for button state
    let scrollTimeout;
    carousel.addEventListener('scroll', () => {
      if (scrollTimeout) cancelAnimationFrame(scrollTimeout);
      scrollTimeout = requestAnimationFrame(updateButtons);
    }, { passive: true });

    window.addEventListener('resize', () => {
      updateButtons();
    }, { passive: true });

    // Keyboard navigation
    carousel.addEventListener('keydown', (e) => {
      const rtl = isRTL();
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollByDirection(rtl ? -1 : 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollByDirection(rtl ? 1 : -1);
      }
    });

    // Drag / Touch physics
    let isDown = false;
    let startX = 0;
    let initialScrollLeft = 0;
    let hasDragged = false;

    carousel.addEventListener('mousedown', (e) => {
      // Only main click
      if (e.button !== 0) return;
      isDown = true;
      hasDragged = false;
      carousel.classList.add('is-dragging');
      startX = e.pageX;
      initialScrollLeft = carousel.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      carousel.classList.remove('is-dragging');
      setTimeout(updateButtons, 120);
    });

    carousel.addEventListener('mouseleave', () => {
      if (!isDown) return;
      isDown = false;
      carousel.classList.remove('is-dragging');
      setTimeout(updateButtons, 120);
    });

    carousel.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const walk = e.pageX - startX;
      if (Math.abs(walk) > 4) {
        hasDragged = true;
      }
      carousel.scrollLeft = initialScrollLeft - walk;
    });

    // Prevent accidental clicks on child links if user was dragging
    carousel.addEventListener('click', (e) => {
      if (hasDragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    // Initial update
    setTimeout(updateButtons, 150);
  }

  /**
   * FAQ Accordion — Minimal Architectural Accordion
   */
  function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length === 0) return;

    faqItems.forEach((item, index) => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      if (!question || !answer) return;

      // Ensure proper unique ids and aria connections
      const answerId = answer.id || `faq-answer-${index + 1}`;
      answer.id = answerId;
      question.setAttribute('aria-controls', answerId);

      const isInitiallyOpen = question.getAttribute('aria-expanded') === 'true';
      if (!isInitiallyOpen) {
        answer.hidden = true;
        answer.style.maxHeight = '0px';
      } else {
        answer.hidden = false;
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }

      function toggleItem(open) {
        if (open) {
          question.setAttribute('aria-expanded', 'true');
          item.classList.add('is-open');
          answer.hidden = false;
          // Trigger layout reflow for animation
          answer.style.maxHeight = '0px';
          requestAnimationFrame(() => {
            answer.style.maxHeight = answer.scrollHeight + 'px';
          });
        } else {
          question.setAttribute('aria-expanded', 'false');
          item.classList.remove('is-open');
          answer.style.maxHeight = answer.scrollHeight + 'px';
          requestAnimationFrame(() => {
            answer.style.maxHeight = '0px';
          });
          const onTransitionEnd = (e) => {
            if (e.propertyName === 'max-height' && question.getAttribute('aria-expanded') === 'false') {
              answer.hidden = true;
              answer.removeEventListener('transitionend', onTransitionEnd);
            }
          };
          answer.addEventListener('transitionend', onTransitionEnd);
        }
      }

      question.addEventListener('click', () => {
        const expanded = question.getAttribute('aria-expanded') === 'true';
        toggleItem(!expanded);
      });

      // Accessible keyboard support
      question.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const expanded = question.getAttribute('aria-expanded') === 'true';
          toggleItem(!expanded);
        }
      });
    });
  }

  /**
   * 3D Business Card — Physics Flip Card
   * Click to flip · Drag to turn by hand · Cursor tilt · Glare sheen · Spring settle
   * Mobile-optimized: touch-friendly, swipe gestures, larger hit targets
   */
  function initBusinessCardFlip() {
    const card = document.querySelector('.business-card-3d');
    if (!card) return;

    const cardInner = card.querySelector('.card-inner');
    const glares = card.querySelectorAll('.card-glare');
    if (!cardInner) return;

    const isMobile = window.innerWidth <= 768;
    const TILT_MAX = isMobile ? 6 : 12;       // deg, lean toward the cursor — reduced on touch
    const FLICK = 0.16;                        // flick velocity carry
    const SLOP = isMobile ? 12 : 8;            // px before a press counts as a drag — larger on touch
    let deg = 0;                               // current rotation (0 = front, 180 = back)
    let target = 0;                            // snapped target
    let animId = null;                         // spring rAF handle
    let grip = null;                           // active pointer grip
    let vel = 0;                               // angular velocity (deg/s)
    let lastT = 0, lastDeg = 0;
    let touchStartX = 0;                       // for swipe detection
    let touchStartTime = 0;

    const isBack = d => Math.round(Math.abs(d) / 180) % 2 === 1;
    const snap = d => Math.round(d / 180) * 180;
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    function apply(tiltX = 0, tiltY = 0, lift = 1) {
      cardInner.style.transform =
        'rotateX(' + tiltX.toFixed(2) + 'deg) rotateY(' + (deg + tiltY).toFixed(2) + 'deg) scale(' + lift.toFixed(3) + ')';
    }

    // Spring physics toward the target angle
    function springLoop(now) {
      const dt = Math.min((now - lastT) / 1000, 0.064) || 0.016;
      lastT = now;
      const k = 170, c = 20; // stiffness, damping
      const force = (target - deg) * k - vel * c;
      vel += force * dt;
      deg += vel * dt;
      if (Math.abs(target - deg) < 0.08 && Math.abs(vel) < 4) {
        deg = target; vel = 0;
        apply();
        syncState();
        animId = null;
        return;
      }
      apply(card._tiltX || 0, card._tiltY || 0, card._lift || 1);
      animId = requestAnimationFrame(springLoop);
    }

    function settle(to, velocity) {
      target = to;
      vel = velocity || 0;
      if (prefersReducedMotion) {
        deg = to; vel = 0; apply(); syncState(); return;
      }
      lastT = performance.now();
      if (animId) cancelAnimationFrame(animId);
      animId = requestAnimationFrame(springLoop);
    }

    function syncState() {
      const flipped = isBack(deg) || isBack(target);
      cardInner.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      // Update flip hint for screen readers and visual feedback
      const hint = card.parentElement.querySelector('.card-flip-hint');
      if (hint) {
        if (isMobile) {
          hint.textContent = flipped ? 'Tap to flip back' : 'Tap to flip';
        } else {
          hint.textContent = flipped ? 'Click or drag to flip back' : 'Click or drag to flip';
        }
      }
    }

    function flip(instant) {
      const base = snap(target);
      settle(isBack(base) ? base - 180 : base + 180, 0);
      if (instant) { /* keyboard flip */ }
    }

    function restTilt() {
      card._tiltX = 0; card._tiltY = 0; card._lift = 1;
      card.classList.remove('is-tilting');
      glares.forEach(g => g.style.setProperty('--glare-o', '0'));
      if (!animId) apply();
    }

    // Pointer: press = grip, move = drag or tilt, release = spring to face
    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || grip) return;
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
      grip = {
        id: e.pointerId,
        x: e.clientX,
        base: deg,
        moved: false,
        isTouch: e.pointerType === 'touch'
      };
      // Track swipe start time for velocity detection on touch
      if (grip.isTouch) {
        touchStartX = e.clientX;
        touchStartTime = performance.now();
      }
      if (!prefersReducedMotion) {
        card._lift = isMobile ? 1.02 : 1.03; // gentler lift on touch
        if (!animId) apply();
      }
    });

    card.addEventListener('pointermove', (e) => {
      if (grip && grip.id === e.pointerId) {
        // Drag rotation
        const d = e.clientX - grip.x;
        if (!grip.moved) {
          if (Math.abs(d) < SLOP || prefersReducedMotion) return;
          grip.moved = true;
          card.classList.add('is-dragging');
          card._tiltX = 0; card._tiltY = 0;
          if (animId) { cancelAnimationFrame(animId); animId = null; }
        }
        const span = card.offsetWidth || 460;
        deg = grip.base + (d / span) * 180;
        vel = (deg - lastDeg) / 0.016; lastDeg = deg;
        apply(0, 0, card._lift || 1);
        syncState();
        return;
      }
      // Hover tilt + glare
      if (prefersReducedMotion || grip || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const px = clamp((e.clientX - r.left) / r.width, 0, 1);
      const py = clamp((e.clientY - r.top) / r.height, 0, 1);
      card._tiltX = (0.5 - py) * 2 * TILT_MAX;
      card._tiltY = (px - 0.5) * 2 * TILT_MAX;
      card._lift = 1.03;
      card.classList.add('is-tilting');
      glares.forEach(g => {
        g.style.setProperty('--glare-x', (px * 100).toFixed(1) + '%');
        g.style.setProperty('--glare-y', (py * 100).toFixed(1) + '%');
        g.style.setProperty('--glare-o', '1');
      });
      if (!animId) apply(card._tiltX, card._tiltY, card._lift);
    });

    function release(e, cancelled) {
      if (!grip || grip.id !== e.pointerId) return;
      const g = grip; grip = null;
      card.classList.remove('is-dragging');
      try { if (card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!g.moved) {
        if (!cancelled) flip(false);
        else settle(target, 0);
        return;
      }
      // Enhanced flick-aware snap for touch: calculate swipe velocity
      let finalVel = vel;
      if (g.isTouch) {
        const touchDuration = performance.now() - touchStartTime;
        const touchDist = e.clientX - touchStartX;
        if (touchDuration > 0) {
          // Convert px/ms to deg/s based on card width
          const span = card.offsetWidth || 460;
          const pxPerSec = (touchDist / touchDuration) * 1000;
          finalVel = (pxPerSec / span) * 180 * 2; // amplify for touch flick
        }
      }
      // Flick-aware snap: land on nearest face, carry velocity
      const here = snap(deg);
      let to = clamp(snap(deg + finalVel * FLICK), here - 180, here + 180);
      if (cancelled) to = snap(g.base);
      settle(to, finalVel * 0.6);
    }

    card.addEventListener('pointerup', (e) => release(e, false));
    card.addEventListener('pointercancel', (e) => release(e, true));

    card.addEventListener('pointerleave', () => {
      if (!grip) restTilt();
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) flip(true);
      }
    });

    // Keyboard-initiated click (detail === 0) support
    card.addEventListener('click', (e) => {
      if (e.detail === 0) flip(true);
    });

    // Block native drag ghost
    card.addEventListener('dragstart', (e) => e.preventDefault());

    // Initialize state
    card.setAttribute('aria-pressed', 'false');
    apply();
  }

  /**
   * Dual-Image Accordion Flip Interaction
   * DEPRECATED — This is no longer used on mobile after the redesign.
   * The accordion has been replaced with a single 3D flip card.
   * Kept for backward compatibility in case the markup is still present.
   */
  function initDualImageAccordion() {
    const items = document.querySelectorAll('.accordion-image-item');
    if (items.length === 0) return;

    items.forEach(item => {
      item.addEventListener('click', function() {
        // Toggle is-flipped class for flip animation
        this.classList.toggle('is-flipped');
      });

      // Keyboard accessibility
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', 'Klik om de kaart te flippen');

      item.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.classList.toggle('is-flipped');
        }
      });
    });
  }

  /**
   * Scroll Reveal Animation
   */
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('[data-reveal]');
    if (revealElements.length === 0) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  /**
   * Founder Story Double-Image Auto Slider
   */
  function initFounderStorySlider() {
    const slider = document.querySelector('.founder-slider');
    if (!slider) return;

    const slides = Array.from(slider.querySelectorAll('.founder-slider__slide'));
    const dots = Array.from(slider.querySelectorAll('.founder-slider__dot'));
    const prevBtn = slider.querySelector('.founder-slider__btn--prev');
    const nextBtn = slider.querySelector('.founder-slider__btn--next');

    if (slides.length <= 1) return;

    let currentIndex = 0;
    let timer = null;
    const intervalTime = 4500; // 4.5 seconds auto switch

    function isRTL() {
      return document.documentElement.dir === 'rtl' || getComputedStyle(slider).direction === 'rtl';
    }

    function goToSlide(index) {
      slides[currentIndex].classList.remove('is-active');
      if (dots[currentIndex]) dots[currentIndex].classList.remove('is-active');

      currentIndex = (index + slides.length) % slides.length;

      slides[currentIndex].classList.add('is-active');
      if (dots[currentIndex]) dots[currentIndex].classList.add('is-active');
    }

    function nextSlide() {
      goToSlide(currentIndex + 1);
    }

    function prevSlide() {
      goToSlide(currentIndex - 1);
    }

    function startTimer() {
      stopTimer();
      timer = setInterval(nextSlide, intervalTime);
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isRTL() ? prevSlide() : nextSlide();
        startTimer();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isRTL() ? nextSlide() : prevSlide();
        startTimer();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        goToSlide(idx);
        startTimer();
      });
    });

    slider.addEventListener('mouseenter', stopTimer);
    slider.addEventListener('mouseleave', startTimer);

    // Touch Swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    slider.addEventListener('touchstart', (e) => {
      stopTimer();
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diffX = touchEndX - touchStartX;
      if (Math.abs(diffX) > 35) {
        if (diffX < 0) {
          isRTL() ? prevSlide() : nextSlide();
        } else {
          isRTL() ? nextSlide() : prevSlide();
        }
      }
      startTimer();
    }, { passive: true });

    startTimer();
  }

  /**
   * Services Stack Mobile Enhancement
   * Add touch ripple and keyboard support for service cards on mobile
   */
  function enhanceMobileServiceCards() {
    const cards = document.querySelectorAll('.service-card');
    cards.forEach(card => {
      // Make cards focusable for keyboard navigation
      if (!card.hasAttribute('tabindex')) {
        card.setAttribute('tabindex', '0');
      }

      // Add keyboard support (Enter/Space to activate)
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });

      // Add touch ripple effect
      card.addEventListener('touchstart', function(e) {
        const touch = e.touches[0];
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = touch.clientX - rect.left - size / 2;
        const y = touch.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('service-card__ripple');
        this.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
      }, { passive: true });
    });
  }

  /**
   * Init
   */
  function init() {
    initFounderStorySlider();
    initServicesCarousel();
    initFAQAccordion();
    initBusinessCardFlip();
    initDualImageAccordion();
    initScrollReveal();
    enhanceMobileServiceCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
