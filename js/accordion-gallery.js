/**
 * Klaproos Interieur - High-Performance Accordion Gallery
 * Senior Architect Edition
 *
 * Desktop: Dynamic 3D Horizontal GSAP Accordion
 * Mobile: Ultra-Smooth, Buttery 60fps Luxury Vertical Accordion Stack
 */

const GALLERY_DATA = {
  living: [
    { image: 'img/living-1.webp', category: 'living' },
    { image: 'img/living-2.webp', category: 'living' },
    { image: 'img/living-3.webp', category: 'living' },
    { image: 'img/living-4.webp', category: 'living' },
    { image: 'img/living-5.webp', category: 'living' }
  ],
  kitchen: [
    { image: 'img/kitchen-1.webp', category: 'kitchen' },
    { image: 'img/kitchen-2.webp', category: 'kitchen' },
    { image: 'img/kitchen-3.webp', category: 'kitchen' },
    { image: 'img/kitchen-4.webp', category: 'kitchen' },
    { image: 'img/kitchen-5.webp', category: 'kitchen' }
  ],
  bedroom: [
    { image: 'img/bedroom-1.webp', category: 'bedroom' },
    { image: 'img/bedroom-2.webp', category: 'bedroom' },
    { image: 'img/bedroom-3.webp', category: 'bedroom' },
    { image: 'img/bedroom-4.webp', category: 'bedroom' },
    { image: 'img/bedroom-5.webp', category: 'bedroom' }
  ],
  bath: [
    { image: 'img/bath-1.webp', category: 'bath' },
    { image: 'img/bath-2.webp', category: 'bath' },
    { image: 'img/bath-3.webp', category: 'bath' },
    { image: 'img/bath-4.webp', category: 'bath' },
    { image: 'img/bath-5.webp', category: 'bath' }
  ],
  workspace: [
    { image: 'img/workspace-1.webp', category: 'workspace' },
    { image: 'img/workspace-2.webp', category: 'workspace' },
    { image: 'img/workspace-3.webp', category: 'workspace' },
    { image: 'img/workspace-4.webp', category: 'workspace' },
    { image: 'img/workspace-5.webp', category: 'workspace' }
  ]
};

// Multilingual labels, category names, tags, and CTA
const I18N_DATA = {
  nl: {
    cats: {
      living: 'Woonkamer',
      kitchen: 'Keuken',
      bedroom: 'Slaapkamer',
      bath: 'Badkamer',
      workspace: 'Werkruimte'
    },
    cta: 'Plan advies voor deze stijl',
    labels: {
      living: ['Moderne Eiken Woonkamer', 'Bouclé Lounge Salon', 'Fjord Woon- & Eetkamer', 'Grachtenpand Woonkamer', 'Minimalistische Galerij'],
      kitchen: ['Groene & Marmeren Keuken', 'Monolithisch Keukeneiland', 'Scandinavische Atelier Keuken', 'Klassieke Pantry Keuken', 'Tactiele Studio Keuken'],
      bedroom: ['Notenhout Slaapsuite', 'Japandi Slaapvertrek', 'Loft Slaapkamer Suite', 'Paviljoen Gastensuite', 'Warme Amber Slaapkamer'],
      bath: ['Travertin Badkamer Suite', 'Terrazzo Inloopdouche', 'Woonbeton Wellness Badkamer', 'Kalksteen & Eiken Badkamer', 'Monastieke Spa Suite'],
      workspace: ['Studio Loft Werkruimte', 'Architectonische Werkkamer', 'Akoestisch Houten Kantoor', 'Exclusieve Bibliotheek', 'Garden Studio Suite']
    },
    tags: {
      living: ['Eikenhout & Bouclé • Warm minimalistisch', 'Natuurlijk licht • Texturen in balans', 'Scandinavische esthetiek • Rust & ruimte', 'Historisch pand • Tijdloze architectuur', 'Galerij concept • Eigentijdse elegantie'],
      kitchen: ['Verde marmer • Handgemaakte eik', 'Monolithisch eiland • Naadloos design', 'Atelier stijl • Warme messing accenten', 'Klassiek & modern • Maatwerk kasten', 'Tactiele texturen • Pure ambacht'],
      bedroom: ['Notenhout suite • Zachte tinten', 'Japandi heiligdom • Eenvoud & rust', 'Loft architectuur • Open gevoel', 'Gastensuite • Hotel chique comfort', 'Warme amber tinten • Geborgen sfeer'],
      bath: ['Travertijn natuursteen • Spa suite', 'Terrazzo inloopdouche • Zuivere lijnen', 'Woonbeton & eik • Wellness oase', 'Kalksteen afwerking • Serene esthetiek', 'Monastieke eenvoud • Pure ontspanning'],
      workspace: ['Studio loft • Creatieve flow', 'Architectonische werkkamer • Focus', 'Akoestisch hout • Optimale rust', 'Exclusieve bibliotheek • Maatwerk', 'Tuinstudio • Verbinding met de natuur']
    }
  },
  en: {
    cats: {
      living: 'Living Room',
      kitchen: 'Kitchen',
      bedroom: 'Bedroom',
      bath: 'Bathroom',
      workspace: 'Workspace'
    },
    cta: 'Consult for this space',
    labels: {
      living: ['Modern Oak Living Room', 'Bouclé Lounge Salon', 'Fjord Living & Dining', 'Canal House Living', 'Minimalist Gallery Living'],
      kitchen: ['Verdant Marble Kitchen', 'Monolithic Kitchen Island', 'Scandinavian Atelier Kitchen', 'Classic Pantry Kitchen', 'Tactile Studio Kitchen'],
      bedroom: ['Walnut Bedroom Suite', 'Japandi Sleeping Sanctuary', 'Loft Bedroom Suite', 'Pavilion Guest Suite', 'Warm Amber Bedroom'],
      bath: ['Travertine Bathroom Suite', 'Terrazzo Walk-in Shower', 'Cast Concrete Wellness Bath', 'Limestone & Oak Bath', 'Monastic Spa Suite'],
      workspace: ['Studio Loft Workspace', 'Architectural Study', 'Acoustic Timber Office', 'Exclusive Library & Study', 'Garden Studio Suite']
    },
    tags: {
      living: ['Oak & Bouclé • Warm minimalism', 'Natural light • Balanced textures', 'Scandinavian aesthetic • Serene space', 'Historic canal house • Timeless architecture', 'Gallery concept • Contemporary elegance'],
      kitchen: ['Verdant marble • Bespoke oak', 'Monolithic island • Seamless craft', 'Atelier style • Warm brass accents', 'Classic & modern • Custom cabinetry', 'Tactile surfaces • Pure artisanal finish'],
      bedroom: ['Walnut suite • Soft palettes', 'Japandi sanctuary • Quiet simplicity', 'Loft architecture • Airy elevation', 'Guest pavilion • Boutique hotel comfort', 'Amber glow • Intimate warmth'],
      bath: ['Travertine stone • Spa suite', 'Terrazzo walk-in shower • Clean lines', 'Cast concrete & timber • Wellness oasis', 'Limestone textures • Serene aesthetic', 'Monastic purity • Ultimate relaxation'],
      workspace: ['Studio loft • Creative flow', 'Architectural study • Deep focus', 'Acoustic timber • Acoustic peace', 'Private library • Bespoke shelving', 'Garden studio • Nature-immersed office']
    }
  },
  fa: {
    cats: {
      living: 'نشیمن',
      kitchen: 'آشپزخانه',
      bedroom: 'اتاق خواب',
      bath: 'حمام و اسپا',
      workspace: 'فضای کار'
    },
    cta: 'مشاوره برای این طرح و فضا',
    labels: {
      living: ['اتاق نشیمن بلوط مدرن', 'سالن نشیمن با مبلمان بوکله', 'نشیمن و غذاخوری فیورد', 'نشیمن تاریخی کانال', 'نشیمن گالری مینیمال'],
      kitchen: ['آشپزخانه سنگ مرمر و سبز', 'جزیره آشپزخانه یکپارچه', 'آشپزخانه استودیو اسکاندیناوی', 'آشپزخانه کلاسیک پنسی', 'آشپزخانه استودیو لمسی'],
      bedroom: ['سوئیت اتاق خواب گردو', 'اتاق خواب سبک جاپندی', 'سوئیت خواب زیرشیروانی', 'سوئیت مهمان پاویون', 'اتاق خواب کهربایی گرم'],
      bath: ['سوئیت حمام تراورتن', 'دوش حمام سرامیک تراتزو', 'حمام بتنی ارگانیک اسپا', 'حمام سنگ آهک و چوب بلوط', 'سوئیت اسپا مینیمال'],
      workspace: ['فضای کاری استودیو لافت', 'اتاق مطالعه معماری', 'دفتر چوبی آکوستیک', 'کتابخانه و اتاق کار لوکس', 'سوئیت کاری مشرف به باغ']
    },
    tags: {
      living: ['چوب بلوط طبیعی و بوکله • مینیمالیسم گرم', 'نور طبیعی گسترده • هارمونی بافت‌ها', 'زیبایی‌شناسی اسکاندیناوی • آرامش فضا', 'معماری اصیل • تناسبات چشم‌نواز', 'کانسپت گالری مدرن • خطوط خالص'],
      kitchen: ['سنگ مرمر سبز • چوب بلوط دست‌ساز', 'جزیره یکپارچه مونولیتیک • طراحی پیوسته', 'طراحی استودیویی • یراق‌آلات برنجی مات', 'ترکیب مدرن و کلاسیک • کابینت سفارشی', 'بافت‌های لمسی لوکس • مهندسی دقیق'],
      bedroom: ['سوئیت مستر گردو • پالت رنگی خنثی', 'پناهگاه آرامش سبک جاپندی • سادگی اصیل', 'طراحی لافت زیرشیروانی • سقف مرتفع', 'پاویون مهمان • راحتی هتل‌های ۵ ستاره', 'تنالیته کهربایی گرم • نورپردازی لایه‌ای'],
      bath: ['سنگ طبیعی تراورتن • سوئیت اسپا خانگی', 'دوش توکار تراتزو • جزئیات دقیق', 'بتن ارگانیک و چوب بلوط • واحه سلامت', 'سنگ آهک مات • اتمسفر مینیمال آرامش‌بخش', 'سبک مونکس مدرن • آرامش خالص'],
      workspace: ['استودیو لافت مدرن • جریان خلاقیت', 'اتاق مطالعه معماری • تمرکز عمیق', 'چوب‌های آکوستیک • سکوت و انضباط', 'کتابخانه اختصاصی • قفسه‌بندی لوکس', 'استودیو مشرف به باغ • الهام از طبیعت']
    }
  }
};

function formatProjectIndex(idx, lang) {
  const num = (idx + 1).toString().padStart(2, '0');
  if (lang === 'fa') {
    const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return num.replace(/\d/g, d => faDigits[parseInt(d, 10)]);
  }
  return num;
}

class AccordionGallery {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) return;

    this.options = Object.assign({
      defaultIndex: 0,
      accentColor: '#c9a227',
      overlayColor: '#060010',
      textColor: '#ffffff',
      height: 500,
      gap: 12,
      radius: 16,
      expandRatio: 0.52,
      duration: 0.55,
      ease: 'power3.out',
      parallax: 0.45,
      tilt: 7,
      stagger: 0.05,
      trigger: 'hover',
      showLabels: true,
      grayscale: true
    }, options);

    this.active = this.options.defaultIndex;
    this.items = [];
    this.panels = [];
    this.medias = [];
    this.bars = [];
    this.texts = [];
    this.currentCategory = 'all';

    // Detect language and path prefix
    const path = location.pathname;
    const isSubdir = path.includes('/fa/') || path.includes('/en/') || path.includes('/nl/');
    this.pathPrefix = isSubdir ? '../' : '';

    let detectedLang = 'nl';
    const htmlLang = (document.documentElement.lang || '').toLowerCase();

    if (path.includes('/fa/') || htmlLang.startsWith('fa')) {
      detectedLang = 'fa';
    } else if (path.includes('/en/') || htmlLang.startsWith('en')) {
      detectedLang = 'en';
    } else if (path.includes('/nl/') || htmlLang.startsWith('nl')) {
      detectedLang = 'nl';
    }

    this.lang = I18N_DATA[detectedLang] ? detectedLang : 'nl';
    this.consultationUrl = 'consultation.html';

    this.init();
  }

  getItemsForCategory(category) {
    const cats = ['living', 'kitchen', 'bedroom', 'bath', 'workspace'];
    const i18n = I18N_DATA[this.lang];
    let result = [];

    if (category === 'all') {
      cats.forEach((cat, catIdx) => {
        const list = GALLERY_DATA[cat];
        const randomIndex = catIdx % list.length;
        const item = list[randomIndex];
        result.push({
          image: this.pathPrefix + item.image,
          label: i18n.labels[cat][randomIndex],
          tag: i18n.tags[cat][randomIndex],
          category: cat,
          catName: i18n.cats[cat],
          ctaText: i18n.cta,
          formattedIndex: formatProjectIndex(catIdx, this.lang)
        });
      });
    } else if (GALLERY_DATA[category]) {
      result = GALLERY_DATA[category].map((item, idx) => ({
        image: this.pathPrefix + item.image,
        label: i18n.labels[category][idx],
        tag: i18n.tags[category][idx],
        category: category,
        catName: i18n.cats[category],
        ctaText: i18n.cta,
        formattedIndex: formatProjectIndex(idx, this.lang)
      }));
    }

    return result;
  }

  setupSwipeNavigation() {
    if (!this.container) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    this.container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    this.container.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;

      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      // Ensure horizontal swipe is dominant and above threshold (50px)
      if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
        const categories = ['all', 'living', 'kitchen', 'bedroom', 'bath', 'workspace'];
        const currentIndex = categories.indexOf(this.currentCategory);
        if (currentIndex === -1) return;

        let nextIndex = currentIndex;
        // Swipe Left -> next category; Swipe Right -> previous category
        if (diffX < 0) {
          nextIndex = (currentIndex + 1) % categories.length;
        } else {
          nextIndex = (currentIndex - 1 + categories.length) % categories.length;
        }

        const nextCategory = categories[nextIndex];

        // Update filter button UI
        const filters = document.getElementById('projectFilters');
        if (filters) {
          const targetBtn = filters.querySelector(`[data-filter="${nextCategory}"]`);
          if (targetBtn) {
            filters.querySelectorAll('.filter-btn').forEach(b => {
              const isActive = b === targetBtn;
              b.classList.toggle('is-active', isActive);
              b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });

            // Scroll button into view in filters track
            const btnOffsetLeft = targetBtn.offsetLeft;
            const desiredScroll = btnOffsetLeft - (filters.clientWidth / 2) + (targetBtn.offsetWidth / 2);
            filters.scrollTo({
              left: Math.max(0, desiredScroll),
              behavior: 'smooth'
            });
          }
        }

        this.render(nextCategory);
      }
    }, { passive: true });
  }

  init() {
    this.render();
    this.setupFilters();
    this.setupSwipeNavigation();
    this.setupResizeObserver();
  }

  render(category = 'all') {
    this.currentCategory = category;
    this.items = this.getItemsForCategory(category);
    
    // Always open first panel on load or category change (mobile & desktop)
    const isMobile = window.innerWidth <= 768;
    this.active = 0; // Always open first item

    const height = isMobile ? 'auto' : `${this.options.height}px`;

    // Kill any running GSAP animations before re-render
    if (this.tl) {
      this.tl.kill();
      this.tl = null;
    }

    this.container.innerHTML = `
      <div class="accordion-gallery" style="
        --ag-accent: ${this.options.accentColor};
        --ag-overlay: ${this.options.overlayColor};
        --ag-text: ${this.options.textColor};
        --ag-gap: ${this.options.gap}px;
        --ag-radius: ${this.options.radius}px;
        height: ${height};
      " role="list" aria-label="Interactive portfolio gallery">
        ${this.items.map((item, i) => `
          <div class="ag-panel${i === this.active ? ' ag-panel--active' : ''}"
               data-index="${i}"
               role="listitem"
               tabindex="0"
               aria-expanded="${i === this.active ? 'true' : 'false'}"
               aria-label="${item.label}">

            <!-- MOBILE ACCORDION CARD -->
            <div class="ag-panel__mobile-header" role="button" tabindex="0" aria-label="${item.label}">
              <div class="ag-mobile-left">
                <span class="ag-mobile-num">${item.formattedIndex}</span>
                <div class="ag-mobile-text">
                  <span class="ag-mobile-cat">${item.catName}</span>
                  <h4 class="ag-mobile-title">${item.label}</h4>
                </div>
              </div>
              <div class="ag-mobile-toggle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>

            <div class="ag-panel__mobile-drawer">
              <div class="ag-panel__mobile-drawer-inner">
                <div class="ag-mobile-media-box">
                  <img src="${item.image}" alt="${item.label}" loading="lazy" decoding="async" draggable="false" />
                  <div class="ag-mobile-media-overlay" aria-hidden="true"></div>
                </div>
                <div class="ag-mobile-details">
                  <div class="ag-mobile-tags-box">
                    <svg class="ag-mobile-tags-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                    <span>${item.tag}</span>
                  </div>
                  <a href="${this.consultationUrl}" class="ag-mobile-cta">
                    <span>${item.ctaText}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            <!-- DESKTOP 3D ACCORDION CARD -->
            <span class="ag-panel__frame" aria-hidden="true">
              <span class="ag-panel__media">
                <img src="${item.image}" alt="${item.label}" draggable="false" loading="lazy" decoding="async" />
              </span>
              <span class="ag-panel__overlay" aria-hidden="true"></span>
            </span>
            ${this.options.showLabels ? `
              <span class="ag-panel__label" aria-hidden="true">
                <span class="ag-panel__label-row">
                  <span class="ag-panel__bar"></span>
                  <span class="ag-panel__text">${item.label}</span>
                </span>
                <span class="ag-panel__tags">${item.tag}</span>
              </span>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;

    this.root = this.container.querySelector('.accordion-gallery');
    this.panels = Array.from(this.root.querySelectorAll('.ag-panel'));
    this.medias = Array.from(this.root.querySelectorAll('.ag-panel__media'));
    this.bars = Array.from(this.root.querySelectorAll('.ag-panel__bar'));
    this.texts = Array.from(this.root.querySelectorAll('.ag-panel__text'));

    this.bindEvents();
    this.measureAndApply(false);
  }

  bindEvents() {
    this.panels.forEach((panel, i) => {
      const isMobile = () => window.innerWidth <= 768;

      // Desktop Hover
      if (this.options.trigger === 'hover') {
        panel.addEventListener('mouseenter', () => {
          if (!isMobile()) this.setActive(i);
        });
      }

      // Mobile & Desktop Click Handler
      const handleClick = (e) => {
        // If clicking on the CTA link, let normal navigation occur
        if (e.target.closest('.ag-mobile-cta')) return;

        e.preventDefault();
        e.stopPropagation();

        if (isMobile()) {
          // Mobile: Toggle behavior (but always keep at least one open)
          if (this.active === i) {
            // If trying to close the only open panel, do nothing (keep it open)
            return;
          } else {
            // Open clicked panel
            this.setActive(i);
            // Smooth scroll to panel after animation
            setTimeout(() => {
              const rect = panel.getBoundingClientRect();
              const offset = 80;
              if (rect.top < offset) {
                window.scrollBy({ 
                  top: rect.top - offset, 
                  behavior: 'smooth' 
                });
              }
            }, 200);
          }
        } else {
          // Desktop: Just activate
          this.setActive(i);
        }
      };

      panel.addEventListener('click', handleClick);

      // Keyboard Accessibility
      panel.addEventListener('focus', () => {
        if (!isMobile()) this.setActive(i);
      });

      panel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = (i + 1) % this.items.length;
          this.setActive(next);
          this.panels[next]?.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = (i - 1 + this.items.length) % this.items.length;
          this.setActive(prev);
          this.panels[prev]?.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e);
        }
      });
    });
  }

  setActive(index) {
    // Allow -1 to close all panels on mobile
    const isMobile = window.innerWidth <= 768;
    if (this.active === index && !isMobile) return;
    
    this.active = index;
    this.applyLayout(true);
  }

  measureAndApply(animate = true) {
    if (!this.root) return;
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
      this.applyLayout(false);
      return;
    }

    const rect = this.root.getBoundingClientRect();
    const total = rect.width;
    const gap = this.options.gap;
    const count = this.items.length;
    const usable = Math.max(total - gap * (count - 1), 120);
    const size = Math.max(140, usable * Math.min(Math.max(this.options.expandRatio, 0.2), 0.9) * 1.22);
    this.mediaSize = size;
    this.root.style.setProperty('--ag-media-size', `${size}px`);
    this.applyLayout(animate);
  }

  applyLayout(animate = true) {
    if (!this.panels.length) return;
    const count = this.items.length;
    const r = Math.min(Math.max(this.options.expandRatio, 0.2), 0.9);
    const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
    const isMobile = window.innerWidth <= 768;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = animate && !prefersReduced ? this.options.duration : 0;
    const hasGsap = typeof gsap !== 'undefined';

    if (hasGsap && !isMobile) {
      if (this.tl) this.tl.kill();
      this.tl = gsap.timeline();
    }

    this.panels.forEach((panel, i) => {
      const isActive = i === this.active;
      const media = this.medias[i];
      const bar = this.bars[i];
      const text = this.texts[i];
      const rot = isActive ? 0 : (i < this.active ? this.options.tilt : -this.options.tilt);

      if (isActive) {
        panel.classList.add('ag-panel--active');
        panel.setAttribute('aria-expanded', 'true');
        panel.setAttribute('aria-current', 'true');
      } else {
        panel.classList.remove('ag-panel--active');
        panel.setAttribute('aria-expanded', 'false');
        panel.removeAttribute('aria-current');
      }

      if (isMobile) {
        // Mobile: NUCLEAR RESET - Clear ALL possible GSAP and transform properties
        panel.style.cssText = '';
        panel.style.transform = '';
        panel.style.translate = '';
        panel.style.rotate = '';
        panel.style.scale = '';
        panel.style.flexGrow = '';
        panel.style.rotateY = '';
        panel.style.filter = '';
        
        // Reset media styles if they exist - clear EVERYTHING
        if (media) {
          media.style.cssText = '';
          media.style.transform = '';
          media.style.translate = '';
          media.style.xPercent = '';
          media.style.yPercent = '';
          media.style.x = '';
          media.style.y = '';
          media.style.filter = '';
        }
        
        // Clear bar and text inline styles too
        if (bar) bar.style.cssText = '';
        if (text) text.style.cssText = '';
        
        // Mobile uses pure CSS - no JS manipulation
        return;
      }

      // Desktop GSAP Animations
      if (hasGsap) {
        this.tl.to(panel, {
          flexGrow: isActive ? grow : 1,
          rotateY: rot,
          duration: dur,
          ease: this.options.ease
        }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, this.active - i));
          const shift = drift * this.options.parallax * this.mediaSize * 0.06;
          const gray = this.options.grayscale ? (isActive ? 0 : 1) : 0;
          this.tl.to(media, {
            xPercent: -50,
            yPercent: -50,
            x: isActive ? 0 : shift,
            '--ag-gray': gray,
            '--ag-dim': isActive ? 0 : 0.35,
            duration: dur,
            ease: this.options.ease
          }, 0);
        }

        if (this.options.showLabels && bar && text) {
          if (isActive) {
            this.tl.to([bar, text], {
              opacity: 1,
              x: 0,
              duration: dur,
              ease: this.options.ease,
              stagger: prefersReduced ? 0 : this.options.stagger
            }, 0);
          } else {
            this.tl.to([bar, text], {
              opacity: 0,
              x: -14,
              duration: dur * 0.6,
              ease: this.options.ease
            }, 0);
          }
        }
      } else {
        // Non-GSAP desktop fallback
        panel.style.transition = `flex-grow ${dur}s ease, transform ${dur}s ease`;
        panel.style.flexGrow = isActive ? grow : 1;
        panel.style.transform = `rotateY(${rot}deg)`;
        if (media) {
          media.style.filter = this.options.grayscale ? (isActive ? 'grayscale(0)' : 'grayscale(1)') : 'none';
        }
        if (bar && text) {
          bar.style.opacity = isActive ? 1 : 0;
          text.style.opacity = isActive ? 1 : 0;
        }
      }
    });
  }

  setupFilters() {
    const filters = document.getElementById('projectFilters');
    if (!filters) return;

    filters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      e.preventDefault();
      e.stopPropagation();

      const filter = btn.dataset.filter || 'all';
      
      // Update filter buttons
      filters.querySelectorAll('.filter-btn').forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      // Scroll the selected filter pill into view within the filters container only,
      // without affecting the page-level horizontal scroll position.
      const isMobile = window.innerWidth <= 768;
      if (isMobile && filters.scrollWidth > filters.clientWidth) {
        const btnOffsetLeft = btn.offsetLeft;
        const desiredScroll = btnOffsetLeft - (filters.clientWidth / 2) + (btn.offsetWidth / 2);
        filters.scrollTo({
          left: Math.max(0, desiredScroll),
          behavior: 'smooth'
        });
      }

      // Re-render gallery with new category
      this.render(filter);
    });
  }

  setupResizeObserver() {
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      const currentWidth = window.innerWidth;
      // Only recalculate layout on meaningful horizontal resize
      if (Math.abs(currentWidth - lastWidth) > 20) {
        lastWidth = currentWidth;
        this.measureAndApply(false);
      }
    }, { passive: true });
  }
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('accordionGalleryContainer');
  if (container) {
    window.accordionGalleryInstance = new AccordionGallery(container, {
      height: 520,
      gap: 12,
      radius: 16,
      expandRatio: 0.5,
      accentColor: '#c9a227',
      overlayColor: '#0a0806',
      trigger: 'hover',
      grayscale: true
    });
  }
});
