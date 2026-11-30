/* ==========================================================================
   KLAPROOS INTERIEUR — Customer Reviews Public Module (NL / EN / FA)
   Safe DOM construction (no unsafe HTML injection of user content),
   dynamic API stats, responsive 3/2/1 carousel, RTL support, and upload preview.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.getElementById('klaproos-reviews-section');
  if (!root) return;

  function detectLang() {
    const htmlLang = (document.documentElement.lang || '').toLowerCase();
    const p = window.location.pathname.toLowerCase();
    if (htmlLang.startsWith('fa') || document.documentElement.dir === 'rtl' || p.startsWith('/fa')) return 'fa';
    if (htmlLang.startsWith('en') || p.startsWith('/en')) return 'en';
    return 'nl';
  }

  const LANG = detectLang();
  const IS_RTL = LANG === 'fa';

  const I18N = {
    en: {
      reviewsLabel: 'Reviews',
      basedOn: (n) => (n === 1 ? 'Based on 1 review' : `Based on ${n} reviews`),
      starsLabel: (n) => (n === 1 ? '1 Star' : `${n} Stars`),
      featured: 'Featured Review',
      verified: 'Verified',
      emptyTitle: 'No published reviews yet',
      emptyBody: 'Be the first client to share your experience with Klaproos Interieur.',
      ratingPrompts: [
        'Select your rating *',
        '1 / 5 — Needs improvement',
        '2 / 5 — Fair experience',
        '3 / 5 — Good experience',
        '4 / 5 — Very satisfied',
        '5 / 5 — Exceptional experience'
      ],
      securityQuestion: (a, b) => `Security check: What is ${a} + ${b}?`,
      errRating: 'Please select a star rating from 1 to 5.',
      errText: 'Please write at least 10 characters in your review.',
      errName: 'Please enter your name (at least 2 characters).',
      errSecurity: 'Please answer the security check question.',
      errSubmit: 'Unable to submit your review. Please check your details and try again.',
      submitting: 'Submitting…',
      submitDefault: 'Submit Review',
      successMsg: 'Thank you for sharing your experience! Your review has been submitted and is awaiting approval.',
      charsSuffix: 'characters',
      dateLocale: 'en-GB'
    },
    nl: {
      reviewsLabel: 'Beoordelingen',
      basedOn: (n) => (n === 1 ? 'Gebaseerd op 1 beoordeling' : `Gebaseerd op ${n} beoordelingen`),
      starsLabel: (n) => (n === 1 ? '1 ster' : `${n} sterren`),
      featured: 'Uitgelichte review',
      verified: 'Geverifieerd',
      emptyTitle: 'Nog geen gepubliceerde beoordelingen',
      emptyBody: 'Deel als eerste uw ervaring met Klaproos Interieur.',
      ratingPrompts: [
        'Selecteer uw beoordeling *',
        '1 / 5 — Kan beter',
        '2 / 5 — Matig',
        '3 / 5 — Goed',
        '4 / 5 — Zeer tevreden',
        '5 / 5 — Uitstekende ervaring'
      ],
      securityQuestion: (a, b) => `Beveiligingscontrole: Hoeveel is ${a} + ${b}?`,
      errRating: 'Selecteer alstublieft een sterrenbeoordeling van 1 tot 5.',
      errText: 'Schrijf alstublieft minimaal 10 tekens in uw beoordeling.',
      errName: 'Vul alstublieft uw naam in (minimaal 2 tekens).',
      errSecurity: 'Beantwoord alstublieft de beveiligingsvraag.',
      errSubmit: 'Het verzenden is niet gelukt. Controleer uw gegevens en probeer het opnieuw.',
      submitting: 'Verzenden…',
      submitDefault: 'Beoordeling versturen',
      successMsg: 'Bedankt voor het delen van uw ervaring! Uw beoordeling is ontvangen en wacht op goedkeuring.',
      charsSuffix: 'tekens',
      dateLocale: 'nl-NL'
    },
    fa: {
      reviewsLabel: 'دیدگاه',
      basedOn: (n) => `بر اساس ${toFaDigits(n)} نظر ثبت‌شده`,
      starsLabel: (n) => `${toFaDigits(n)} ستاره`,
      featured: 'نظر ویژه',
      verified: 'تاییدشده',
      emptyTitle: 'هنوز نظری منتشر نشده است',
      emptyBody: 'اولین نفری باشید که تجربه همکاری با استودیو کلاپروس را به اشتراک می‌گذارد.',
      ratingPrompts: [
        'امتیاز خود را انتخاب کنید *',
        '۱ از ۵ — نیازمند بهبود',
        '۲ از ۵ — متوسط',
        '۳ از ۵ — خوب',
        '۴ از ۵ — بسیار راضی',
        '۵ از ۵ — تجربه عالی'
      ],
      securityQuestion: (a, b) => `تأیید امنیتی: حاصل ${toFaDigits(a)} + ${toFaDigits(b)} چند می‌شود؟`,
      errRating: 'لطفاً امتیاز خود را بین ۱ تا ۵ ستاره انتخاب کنید.',
      errText: 'لطفاً متن نظر خود را با حداقل ۱۰ کاراکتر بنویسید.',
      errName: 'لطفاً نام خود را وارد کنید (حداقل ۲ حرف).',
      errSecurity: 'لطفاً پاسخ پرسش امنیتی را وارد کنید.',
      errSubmit: 'ارسال نظر با خطا مواجه شد. لطفاً اطلاعات را بررسی کرده و دوباره تلاش کنید.',
      submitting: 'در حال ارسال…',
      submitDefault: 'ثبت نظر',
      successMsg: 'از اینکه تجربه خود را با ما به اشتراک گذاشتید سپاسگزاریم. نظر شما پس از بررسی منتشر خواهد شد.',
      charsSuffix: 'کاراکتر',
      dateLocale: 'fa-IR'
    }
  };

  const T = I18N[LANG];

  function toFaDigits(num) {
    return String(num).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  }

  function formatNumber(num) {
    return IS_RTL ? toFaDigits(num) : String(num);
  }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat(T.dateLocale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(d);
    } catch {
      return '';
    }
  }

  function createStarSvg(filled) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z'
    );
    if (filled) {
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.2');
    } else {
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.6');
      path.setAttribute('opacity', '0.42');
    }
    svg.appendChild(path);
    return svg;
  }

  function renderStarsContainer(container, rating) {
    container.textContent = '';
    const rounded = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    for (let i = 1; i <= 5; i += 1) {
      container.appendChild(createStarSvg(i <= rounded));
    }
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'K';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  const customerNameEl = document.getElementById('krCustomerName');
  const customerCityEl = document.getElementById('krCustomerCity');
  const challengeBoxEl = document.getElementById('krChallengeBox');
  const challengeLabelEl = document.getElementById('krChallengeLabel');
  const challengeInputEl = document.getElementById('krChallengeAnswer');
  const challengeRefreshBtn = document.getElementById('krChallengeRefresh');
  const turnstileWrapEl = document.getElementById('krTurnstileWrap');
  const submitBtn = document.getElementById('krSubmitBtn');
  const submitBtnLabelEl = document.getElementById('krSubmitBtnLabel');
  const errorAlertEl = document.getElementById('krFormError');
  const successAlertEl = document.getElementById('krFormSuccess');

  // State
  let reviews = [];
  let currentPage = 0;
  let totalPages = 1;
  let cardsPerView = 3;
  let selectedRating = 0;
  let challengeToken = '';
  let turnstileEnabled = false;
  let turnstileToken = '';

  function computeCardsPerView() {
    const w = window.innerWidth;
    if (w <= 640) return 1;
    if (w <= 1023) return 2;
    return 3;
  }

  function renderStats(stats, reviewList) {
    const total = Number(stats?.totalReviews || 0);
    const avg = total > 0 ? Number(stats.averageRating || 0).toFixed(1) : '0.0';

    if (inlineStarsEl) renderStarsContainer(inlineStarsEl, Math.round(Number(stats?.averageRating || 0)));
    if (inlineScoreEl) {
      inlineScoreEl.textContent = '';
      if (total > 0) {
        const val = document.createElement('span');
        val.className = 'kr-reviews-score-val';
        val.textContent = `${formatNumber(avg)} / ${formatNumber(5)}`;
        const sep = document.createElement('span');
        sep.className = 'kr-reviews-score-sep';
        sep.textContent = '·';
        const cnt = document.createElement('span');
        cnt.className = 'kr-reviews-score-count';
        cnt.textContent = `${formatNumber(total)} ${T.reviewsLabel}`;
        inlineScoreEl.append(val, sep, cnt);
      } else {
        const cnt = document.createElement('span');
        cnt.className = 'kr-reviews-score-count';
        cnt.textContent = T.emptyTitle;
        inlineScoreEl.appendChild(cnt);
      }
    }

    if (summaryBigEl) summaryBigEl.textContent = total > 0 ? formatNumber(avg) : formatNumber('0.0');
    if (summaryStarsEl) renderStarsContainer(summaryStarsEl, Math.round(Number(stats?.averageRating || 0)));
    if (summaryBasedEl) summaryBasedEl.textContent = T.basedOn(total);

    if (avatarStackEl) {
      avatarStackEl.textContent = '';
      const previewItems = reviewList.slice(0, 5);
      previewItems.forEach((rev) => {
        const item = document.createElement('span');
        item.className = 'kr-avatar-stack__item';
        item.title = rev.customerName;
        item.textContent = getInitials(rev.customerName);
        avatarStackEl.appendChild(item);
      });
      if (total > 5) {
        const more = document.createElement('span');
        more.className = 'kr-avatar-stack__item kr-avatar-stack__more';
        more.textContent = `+${formatNumber(total - 5)}`;
        avatarStackEl.appendChild(more);
      }
    }

    if (summaryBarsEl) {
      summaryBarsEl.textContent = '';
      const dist = stats?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      [5, 4, 3, 2, 1].forEach((star) => {
        const count = Number(dist[star] || 0);
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;

        const row = document.createElement('div');
        row.className = 'kr-bar-row';

        const label = document.createElement('span');
        label.className = 'kr-bar-label';
        label.textContent = T.starsLabel(star);

        const track = document.createElement('div');
        track.className = 'kr-bar-track';
        track.setAttribute('aria-hidden', 'true');

        const fill = document.createElement('div');
        fill.className = 'kr-bar-fill';
        fill.style.width = `${pct}%`;
        track.appendChild(fill);

        const cntEl = document.createElement('span');
        cntEl.className = 'kr-bar-count';
        cntEl.textContent = formatNumber(count);

        row.append(label, track, cntEl);
        summaryBarsEl.appendChild(row);
      });
    }
  }

  function buildReviewCard(rev) {
    const card = document.createElement('article');
    card.className = rev.isFeatured ? 'kr-review-card kr-review-card--featured' : 'kr-review-card';

    if (rev.isFeatured) {
      const feat = document.createElement('span');
      feat.className = 'kr-featured-label';
      feat.textContent = T.featured;
      card.appendChild(feat);
    }

    const bodyWrap = document.createElement('div');
    bodyWrap.style.display = 'flex';
    bodyWrap.style.flexDirection = 'column';
    bodyWrap.style.gap = '0.9rem';

    const top = document.createElement('div');
    top.className = 'kr-review-card__top';

    const avatar = document.createElement('div');
    avatar.className = 'kr-review-avatar';
    avatar.textContent = getInitials(rev.customerName);
    avatar.setAttribute('aria-hidden', 'true');

    const starsBox = document.createElement('div');
    starsBox.className = 'kr-review-card__stars';
    const stars = document.createElement('div');
    stars.className = 'kr-stars';
    stars.setAttribute('aria-label', `${rev.rating} / 5`);
    renderStarsContainer(stars, rev.rating);
    starsBox.appendChild(stars);

    top.append(avatar, starsBox);

    const quote = document.createElement('p');
    quote.className = 'kr-review-quote';
    quote.textContent = `“${rev.reviewText}”`;

    bodyWrap.append(top, quote);

    const footer = document.createElement('div');
    footer.className = 'kr-review-card__footer';

    const who = document.createElement('div');
    const author = document.createElement('div');
    author.className = 'kr-review-author';
    author.textContent = rev.customerName;
    who.appendChild(author);

    if (rev.customerCity) {
      const city = document.createElement('div');
      city.className = 'kr-review-city';
      city.textContent = rev.customerCity;
      who.appendChild(city);
    }

    const metaRight = document.createElement('div');
    metaRight.className = 'kr-review-meta-right';

    if (rev.isVerified) {
      const ver = document.createElement('div');
      ver.className = 'kr-verified-text';
      ver.textContent = `✓ ${T.verified}`;
      metaRight.appendChild(ver);
    }

    const dateEl = document.createElement('div');
    dateEl.textContent = formatDate(rev.publishedAt || rev.createdAt);
    metaRight.appendChild(dateEl);

    footer.append(who, metaRight);
    card.append(bodyWrap, footer);
    return card;
  }

  function updateCarouselTransform() {
    cardsPerView = computeCardsPerView();
    const maxStartIndex = Math.max(0, reviews.length - cardsPerView);
    totalPages = Math.max(1, Math.ceil(reviews.length / cardsPerView));
    if (currentPage >= totalPages) currentPage = totalPages - 1;
    if (currentPage < 0) currentPage = 0;

    let offsetIndex = currentPage * cardsPerView;
    if (offsetIndex > maxStartIndex) offsetIndex = maxStartIndex;

    const cards = carouselTrackEl.children;
    if (cards.length > 0) {
      const firstCard = cards[0];
      const gap = parseFloat(getComputedStyle(carouselTrackEl).columnGap || getComputedStyle(carouselTrackEl).gap || '20') || 20;
      const stepPx = firstCard.getBoundingClientRect().width + gap;
      const shiftPx = offsetIndex * stepPx;
      carouselTrackEl.style.transform = `translate3d(${IS_RTL ? shiftPx : -shiftPx}px, 0, 0)`;
    } else {
      carouselTrackEl.style.transform = 'translate3d(0, 0, 0)';
    }

    if (prevBtn) prevBtn.disabled = currentPage <= 0;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages - 1;

    if (carouselDotsEl) {
      carouselDotsEl.textContent = '';
      if (totalPages > 1) {
        for (let p = 0; p < totalPages; p += 1) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = p === currentPage ? 'kr-dot is-active' : 'kr-dot';
          dot.setAttribute('aria-label', `${formatNumber(p + 1)} / ${formatNumber(totalPages)}`);
          dot.addEventListener('click', () => {
            currentPage = p;
            updateCarouselTransform();
          });
          carouselDotsEl.appendChild(dot);
        }
      }
    }
  }

  function renderReviewsList(reviewList) {
    reviews = Array.isArray(reviewList) ? reviewList : [];
    carouselTrackEl.textContent = '';

    if (reviews.length === 0) {
      if (summaryCardEl) summaryCardEl.hidden = true;
      if (carouselWrapEl) carouselWrapEl.hidden = true;
      if (carouselDotsEl) carouselDotsEl.hidden = true;
      if (emptyStateEl) {
        emptyStateEl.hidden = false;
        const h3 = emptyStateEl.querySelector('h3');
        const p = emptyStateEl.querySelector('p');
        if (h3) h3.textContent = T.emptyTitle;
        if (p) p.textContent = T.emptyBody;
      }
      return;
    }

    if (summaryCardEl) summaryCardEl.hidden = false;
    if (carouselWrapEl) carouselWrapEl.hidden = false;
    if (carouselDotsEl) carouselDotsEl.hidden = false;
    if (emptyStateEl) emptyStateEl.hidden = true;

    reviews.forEach((rev) => {
      carouselTrackEl.appendChild(buildReviewCard(rev));
    });

    currentPage = 0;
    requestAnimationFrame(updateCarouselTransform);
  }

  async function loadPublicReviews() {
    try {
      const resp = await fetch('/api/reviews/public', { cache: 'no-store' });
      const data = await resp.json();
      if (!resp.ok || !data.success) return;
      renderStats(data.stats, data.reviews || []);
      renderReviewsList(data.reviews || []);
    } catch (err) {
      console.warn('[REVIEWS] Failed to load public reviews:', err);
    }
  }

  // Carousel controls
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 0) {
        currentPage -= 1;
        updateCarouselTransform();
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages - 1) {
        currentPage += 1;
        updateCarouselTransform();
      }
    });
  }

  // Touch swipe for carousel
  if (carouselWrapEl) {
    let startX = 0;
    carouselWrapEl.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });
    carouselWrapEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) < 40) return;
      const goNext = IS_RTL ? dx > 0 : dx < 0;
      if (goNext && currentPage < totalPages - 1) {
        currentPage += 1;
        updateCarouselTransform();
      } else if (!goNext && currentPage > 0) {
        currentPage -= 1;
        updateCarouselTransform();
      }
    }, { passive: true });
  }

  window.addEventListener('resize', () => {
    requestAnimationFrame(updateCarouselTransform);
  });

  if (jumpToFormBtn && formEl) {
    jumpToFormBtn.addEventListener('click', () => {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const firstStar = starButtons[0];
      if (firstStar) setTimeout(() => firstStar.focus(), 350);
    });
  }

  // Star Rating Selector
  function paintRatingStars(hoverVal) {
    const activeVal = hoverVal || selectedRating;
    starButtons.forEach((btn) => {
      const val = Number(btn.dataset.rating);
      btn.classList.toggle('is-selected', val <= selectedRating && !hoverVal);
      btn.classList.toggle('is-hovered', Boolean(hoverVal && val <= hoverVal));
      btn.setAttribute('aria-checked', String(val === selectedRating));
    });
    if (ratingHintEl) {
      ratingHintEl.textContent = T.ratingPrompts[activeVal] || T.ratingPrompts[0];
    }
  }

  starButtons.forEach((btn) => {
    btn.addEventListener('mouseenter', () => paintRatingStars(Number(btn.dataset.rating)));
    btn.addEventListener('mouseleave', () => paintRatingStars(0));
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.dataset.rating);
      if (ratingInput) ratingInput.value = String(selectedRating);
      paintRatingStars(0);
    });
    btn.addEventListener('keydown', (e) => {
      const curr = Number(btn.dataset.rating);
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        const nextVal = IS_RTL ? Math.max(1, curr - 1) : Math.min(5, curr + 1);
        const target = starButtons.find((b) => Number(b.dataset.rating) === nextVal);
        if (target) {
          selectedRating = nextVal;
          if (ratingInput) ratingInput.value = String(selectedRating);
          paintRatingStars(0);
          target.focus();
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextVal = IS_RTL ? Math.min(5, curr + 1) : Math.max(1, curr - 1);
        const target = starButtons.find((b) => Number(b.dataset.rating) === nextVal);
        if (target) {
          selectedRating = nextVal;
          if (ratingInput) ratingInput.value = String(selectedRating);
          paintRatingStars(0);
          target.focus();
        }
      }
    });
  });

  // Character Counter
  if (reviewTextEl && charCountEl) {
    reviewTextEl.addEventListener('input', () => {
      charCountEl.textContent = `${formatNumber(reviewTextEl.value.length)} / ${formatNumber(2000)} ${T.charsSuffix}`;
    });
  }

  // Challenge & Turnstile Loader
  async function loadChallenge() {
    try {
      const resp = await fetch('/api/reviews/challenge', { cache: 'no-store' });
      const data = await resp.json();
      if (!resp.ok || !data.success) return;

      if (data.turnstileEnabled && data.turnstileSiteKey && turnstileWrapEl) {
        turnstileEnabled = true;
        if (challengeBoxEl) challengeBoxEl.hidden = true;
        turnstileWrapEl.hidden = false;
        turnstileWrapEl.textContent = '';

        const widget = document.createElement('div');
        widget.className = 'cf-turnstile';
        widget.setAttribute('data-sitekey', data.turnstileSiteKey);
        widget.setAttribute('data-callback', 'krReviewsTurnstileCb');
        turnstileWrapEl.appendChild(widget);

        window.krReviewsTurnstileCb = (tok) => {
          turnstileToken = tok;
        };

        if (!document.querySelector('script[src*="turnstile"]')) {
          const s = document.createElement('script');
          s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
          s.async = true;
          s.defer = true;
          document.head.appendChild(s);
        }
      } else if (data.challenge) {
        turnstileEnabled = false;
        if (turnstileWrapEl) turnstileWrapEl.hidden = true;
        if (challengeBoxEl) challengeBoxEl.hidden = false;
        challengeToken = data.challenge.token;
        if (challengeLabelEl) {
          challengeLabelEl.textContent = T.securityQuestion(data.challenge.a, data.challenge.b);
        }
        if (challengeInputEl) challengeInputEl.value = '';
      }
    } catch (err) {
      console.warn('[REVIEWS] Failed to load security challenge:', err);
    }
  }

  if (challengeRefreshBtn) {
    challengeRefreshBtn.addEventListener('click', loadChallenge);
  }

  function hideAlerts() {
    if (errorAlertEl) {
      errorAlertEl.classList.remove('is-visible');
      errorAlertEl.textContent = '';
    }
    if (successAlertEl) {
      successAlertEl.classList.remove('is-visible');
      successAlertEl.textContent = '';
    }
  }

  function showError(msg) {
    if (successAlertEl) successAlertEl.classList.remove('is-visible');
    if (errorAlertEl) {
      errorAlertEl.textContent = msg;
      errorAlertEl.classList.add('is-visible');
    }
  }

  function showSuccess(msg) {
    if (errorAlertEl) errorAlertEl.classList.remove('is-visible');
    if (successAlertEl) {
      successAlertEl.textContent = msg;
      successAlertEl.classList.add('is-visible');
    }
  }

  // Form Submission
  if (formEl) {
    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlerts();

      const reviewText = (reviewTextEl?.value || '').trim();
      const customerName = (customerNameEl?.value || '').trim();
      const customerCity = (customerCityEl?.value || '').trim();
      const honeypot = document.getElementById('krWebsiteTrap')?.value || '';

      if (selectedRating < 1 || selectedRating > 5) {
        showError(T.errRating);
        starButtons[0]?.focus();
        return;
      }
      if (reviewText.length < 10) {
        showError(T.errText);
        reviewTextEl?.focus();
        return;
      }
      if (customerName.length < 2) {
        showError(T.errName);
        customerNameEl?.focus();
        return;
      }
      if (turnstileEnabled) {
        if (!turnstileToken) {
          showError(T.errSecurity);
          return;
        }
      } else if (!(challengeInputEl?.value || '').trim()) {
        showError(T.errSecurity);
        challengeInputEl?.focus();
        return;
      }

      const payload = {
        rating: selectedRating,
        reviewText,
        customerName,
        customerCity,
        language: LANG,
        website: honeypot
      };
      if (turnstileEnabled) {
        payload.turnstileToken = turnstileToken;
      } else {
        payload.challengeToken = challengeToken;
        payload.challengeAnswer = (challengeInputEl?.value || '').trim();
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnLabelEl) submitBtnLabelEl.textContent = T.submitting;

      try {
        const resp = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await resp.json();

        if (!resp.ok || !data.success) {
          showError(data.error || T.errSubmit);
          if (!turnstileEnabled) loadChallenge();
          return;
        }

        // Reset form and show localized confirmation (review stays PENDING until admin approves)
        formEl.reset();
        selectedRating = 0;
        if (ratingInput) ratingInput.value = '';
        paintRatingStars(0);
        if (charCountEl) charCountEl.textContent = `${formatNumber(0)} / ${formatNumber(2000)} ${T.charsSuffix}`;
        if (turnstileEnabled && window.turnstile && typeof window.turnstile.reset === 'function') {
          try { window.turnstile.reset(); turnstileToken = ''; } catch (_) {}
        } else {
          loadChallenge();
        }
        showSuccess(T.successMsg);
      } catch (err) {
        console.error('[REVIEWS] Submit failed:', err);
        showError(T.errSubmit);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnLabelEl) submitBtnLabelEl.textContent = T.submitDefault;
      }
    });
  }

  // Initialize
  paintRatingStars(0);
  loadPublicReviews();
  loadChallenge();
})();
