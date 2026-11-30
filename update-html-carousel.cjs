const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

// Projects data definitions for 12 projects
const projectsData = {
  nl: [
    { num: '01', cat: 'WOONKAMER', title: 'Woonkamer Transformatie', meta: 'Amsterdam · 2024', desc: 'Een complete transformatie van de woonkamer — verfijnde indeling, zachte kalkstucwanden, minimalistische haard en een op maat ontworpen curved bouclé zithoek.', altBefore: 'Woonkamer voor renovatie', altAfter: 'Woonkamer na Klaproos Interieur renovatie' },
    { num: '02', cat: 'SLAAPKAMER', title: 'Serene Slaapkamer Zolder', meta: 'Rotterdam · 2024', desc: 'Een rustgevend toevluchtsoord onder de kap met blootgelegde lichte eiken balken, een zacht verlichte gewelfde hoofdbordnis en naadloze maatkasten.', altBefore: 'Zolder slaapkamer voor renovatie', altAfter: 'Zolder slaapkamer na Klaproos Interieur renovatie' },
    { num: '03', cat: 'THUISKANTOOR', title: 'Maatwerk Thuiskantoor', meta: 'Utrecht · 2023', desc: 'Een architectonische werkruimte met een zwevend massief eiken bureau, geïntegreerde wandkasten met indirecte LED-verlichting en uitzicht op de binnentuin.', altBefore: 'Thuiskantoor voor renovatie', altAfter: 'Thuiskantoor na Klaproos Interieur renovatie' },
    { num: '04', cat: 'KEUKEN & EETRUIMTE', title: 'Travertin Keuken & Eetkamer', meta: 'Den Haag · 2024', desc: 'Een open leefkeuken gecentreerd rond een monolithisch kookeiland van travertin, ambachtelijk eiken kastenwerk en royale glazen deuren naar de binnentuin.', altBefore: 'Keuken voor renovatie', altAfter: 'Keuken na Klaproos Interieur renovatie' },
    { num: '05', cat: 'WOONKAMER', title: 'Minimalistische Galerij Woonkamer', meta: 'Haarlem · 2024', desc: 'Hoge plafonds, subtiele betonstuc en maatwerk wandpanelen creëren een serene galerij-ambiance voor kunst en comfort.', altBefore: 'Woonkamer voor renovatie', altAfter: 'Woonkamer na Klaproos Interieur renovatie' },
    { num: '06', cat: 'KEUKEN', title: 'Groene & Marmeren Keuken', meta: 'Groningen · 2023', desc: 'Diepgroene maatwerkfronten gecombineerd met geciseleerd marmer en geborsteld messing accenten.', altBefore: 'Keuken voor renovatie', altAfter: 'Keuken na Klaproos Interieur renovatie' },
    { num: '07', cat: 'KEUKEN', title: 'Monolithisch Keukeneiland', meta: 'Eindhoven · 2024', desc: 'Strakke architectonische lijnen met geolied walnoothout en geïntegreerde indirecte nisverlichting.', altBefore: 'Keuken voor renovatie', altAfter: 'Keuken na Klaproos Interieur renovatie' },
    { num: '08', cat: 'SLAAPKAMER', title: 'Notenhout Slaapsuite', meta: 'Leiden · 2024', desc: 'Warme notenhouten wandbekleding, linnen gordijnen en een op maat gemaakt zwevend nachtkastje.', altBefore: 'Slaapkamer voor renovatie', altAfter: 'Slaapkamer na Klaproos Interieur renovatie' },
    { num: '09', cat: 'SLAAPKAMER', title: 'Japandi Slaapvertrek', meta: 'Breda · 2023', desc: 'Combinatie van Scandinavische functionaliteit en Japanse rust met bamboe details en natuurstenen elementen.', altBefore: 'Slaapkamer voor renovatie', altAfter: 'Slaapkamer na Klaproos Interieur renovatie' },
    { num: '10', cat: 'BADKAMER', title: 'Terrazzo Inloopdouche', meta: 'Maastricht · 2024', desc: 'Ambachtelijk gegoten terrazzo tegels, inbouw messing kranen en een op maat gemaakt microcement wastafelmeubel.', altBefore: 'Badkamer voor renovatie', altAfter: 'Badkamer na Klaproos Interieur renovatie' },
    { num: '11', cat: 'BADKAMER', title: 'Woonbeton Wellness Badkamer', meta: 'Arnhem · 2023', desc: 'Vrijstaand ligbad, naadloze betonlook afwerking en warm sfeervol gestreken lichtaccenten.', altBefore: 'Badkamer voor renovatie', altAfter: 'Badkamer na Klaproos Interieur renovatie' },
    { num: '12', cat: 'WERKRUIMTE', title: 'Exclusieve Bibliotheek & Kantoor', meta: 'Zwolle · 2024', desc: 'Kamerhoge maatwerk vakkenkasten met geïntegreerde leesnis, donker eiken afwerking en akoestisch vilt.', altBefore: 'Kantoor voor renovatie', altAfter: 'Kantoor na Klaproos Interieur renovatie' }
  ],
  en: [
    { num: '01', cat: 'LIVING ROOM', title: 'Living Room Transformation', meta: 'Amsterdam · 2024', desc: 'A complete transformation of the living area — refined spatial flow, soft lime plaster walls, a minimalist fireplace, and a custom curved bouclé seating nook.', altBefore: 'Living room before renovation', altAfter: 'Living room after Klaproos Interieur renovation' },
    { num: '02', cat: 'BEDROOM', title: 'Serene Attic Bedroom', meta: 'Rotterdam · 2024', desc: 'A peaceful attic sanctuary with exposed light oak beams, a softly illuminated arched headboard alcove, and seamless built-in wardrobes.', altBefore: 'Attic bedroom before renovation', altAfter: 'Attic bedroom after Klaproos Interieur renovation' },
    { num: '03', cat: 'HOME OFFICE', title: 'Bespoke Home Office', meta: 'Utrecht · 2023', desc: 'An architectural workspace featuring a floating solid oak desk, integrated cabinetry with indirect LED lighting, and serene garden views.', altBefore: 'Home office before renovation', altAfter: 'Home office after Klaproos Interieur renovation' },
    { num: '04', cat: 'KITCHEN & DINING', title: 'Travertine Kitchen & Dining', meta: 'The Hague · 2024', desc: 'An open-plan living kitchen centered around a monolithic travertine island, handcrafted oak cabinetry, and grand glass doors leading to the garden.', altBefore: 'Kitchen before renovation', altAfter: 'Kitchen after Klaproos Interieur renovation' },
    { num: '05', cat: 'LIVING ROOM', title: 'Minimalist Gallery Living Room', meta: 'Haarlem · 2024', desc: 'Soaring ceilings, subtle microcement finish, and custom wall panelling creating a serene gallery atmosphere.', altBefore: 'Living room before renovation', altAfter: 'Living room after Klaproos Interieur renovation' },
    { num: '06', cat: 'KITCHEN', title: 'Forest Green & Marble Kitchen', meta: 'Groningen · 2023', desc: 'Deep green custom fronts paired with honed marble countertops and brushed brass detailing.', altBefore: 'Kitchen before renovation', altAfter: 'Kitchen after Klaproos Interieur renovation' },
    { num: '07', cat: 'KITCHEN', title: 'Monolithic Kitchen Island', meta: 'Eindhoven · 2024', desc: 'Clean architectural lines featuring oiled walnut wood and concealed atmospheric niche lighting.', altBefore: 'Kitchen before renovation', altAfter: 'Kitchen after Klaproos Interieur renovation' },
    { num: '08', cat: 'BEDROOM', title: 'Walnut Bedroom Suite', meta: 'Leiden · 2024', desc: 'Warm walnut panelling, tactile linen drapery, and custom floating bedside tables.', altBefore: 'Bedroom before renovation', altAfter: 'Bedroom after Klaproos Interieur renovation' },
    { num: '09', cat: 'BEDROOM', title: 'Japandi Bedroom Retreat', meta: 'Breda · 2023', desc: 'Blending Nordic functionality with Japanese tranquility through bamboo accents and natural stone.', altBefore: 'Bedroom before renovation', altAfter: 'Bedroom after Klaproos Interieur renovation' },
    { num: '10', cat: 'BATHROOM', title: 'Terrazzo Walk-in Shower', meta: 'Maastricht · 2024', desc: 'Hand-poured terrazzo tiles, concealed brass fittings, and a custom microcement vanity unit.', altBefore: 'Bathroom before renovation', altAfter: 'Bathroom after Klaproos Interieur renovation' },
    { num: '11', cat: 'BATHROOM', title: 'Wellness Concrete Bathroom', meta: 'Arnhem · 2023', desc: 'Freestanding bathtub, seamless microcement surfaces, and warm ambient backlighting.', altBefore: 'Bathroom before renovation', altAfter: 'Bathroom after Klaproos Interieur renovation' },
    { num: '12', cat: 'WORKSPACE', title: 'Executive Library & Office', meta: 'Zwolle · 2024', desc: 'Floor-to-ceiling bespoke shelving with built-in reading nook, dark oak finish, and acoustic felt.', altBefore: 'Office before renovation', altAfter: 'Office after Klaproos Interieur renovation' }
  ],
  fa: [
    { num: '۰۱', cat: 'نشیمن', title: 'بازسازی کامل سالن پذیرایی', meta: 'آمستردام · ۲۰۲۴', desc: 'بازطراحی کامل سالن نشیمن — سیرکولاسیون بهینه، دیوارهای پلاستر آهکی نرم، شومینه مینیمال و مبلمان منحنی بوکله سفارشی.', altBefore: 'سالن قبل از بازسازی', altAfter: 'سالن بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۲', cat: 'اتاق خواب', title: 'سوئیت خواب آرامش‌بخش شیروانی', meta: 'روتردام · ۲۰۲۴', desc: 'پناهگاهی آرام در طبقه شیروانی با تیرهای چوب بلوط روشن، طاق‌نمای نورپردازی‌شده بالای تخت و کمد دیواری‌های یکپارچه.', altBefore: 'اتاق خواب قبل از بازسازی', altAfter: 'اتاق خواب بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۳', cat: 'اتاق کار', title: 'دفتر کار خانگی سفارشی', meta: 'اوترخت · ۲۰۲۳', desc: 'فضای کاری معماری با میز معلق چوب بلوط، کمد دیواری‌های سفارشی با نور مخفی LED و چشم‌انداز حیاط خلوت.', altBefore: 'اتاق کار قبل از بازسازی', altAfter: 'اتاق کار بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۴', cat: 'آشپزخانه', title: 'آشپزخانه و غذاخوری تراورتن', meta: 'لاهه · ۲۰۲۴', desc: 'آشپزخانه مدرن گرد جزیره تک‌سنگ تراورتن، کابینت‌های چوب بلوط دست‌ساز و درهای شیشه‌ای رو به باغ.', altBefore: 'آشپزخانه قبل از بازسازی', altAfter: 'آشپزخانه بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۵', cat: 'نشیمن', title: 'سالن پذیرایی گالری مینیمال', meta: 'هارلم · ۲۰۲۴', desc: 'سقف‌های بلند، پوشش بتن‌اکسپوز ظریف و پنل‌های دیواری سفارشی برای ایجاد حس گالری هنری.', altBefore: 'نشیمن قبل از بازسازی', altAfter: 'نشیمن بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۶', cat: 'آشپزخانه', title: 'آشپزخانه سبز زمردی و مرمر', meta: 'گرونینگن · ۲۰۲۳', desc: 'کابینت‌های سبز تیره سفارشی همراه با سنگ مرمر صیقل‌خورده و جزئیات برنجی.', altBefore: 'آشپزخانه قبل از بازسازی', altAfter: 'آشپزخانه بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۷', cat: 'آشپزخانه', title: 'جزیره آشپزخانه یکپارچه', meta: 'آیندهوون · ۲۰۲۴', desc: 'خطوط معماری شفاف با چوب گردوی روغن‌خورده و نورپردازی مخفی در شلف‌ها.', altBefore: 'آشپزخانه قبل از بازسازی', altAfter: 'آشپزخانه بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۸', cat: 'اتاق خواب', title: 'سوئیت خواب چوب گردو', meta: 'لایدن · ۲۰۲۴', desc: 'دیوارپوش‌های گرم چوب گردو، پرده‌های کتانی طبیعی و میزهای پاتختی معلق.', altBefore: 'اتاق خواب قبل از بازسازی', altAfter: 'اتاق خواب بعد از بازسازی کلابروز اینتریور' },
    { num: '۰۹', cat: 'اتاق خواب', title: 'اتاق خواب سبک ژاپندی', meta: 'بردا · ۲۰۲۳', desc: 'تلفیق کارآمدی اسکاندیناوی و آرامش ژاپنی با جزئیات بامبو و سنگ طبیعی.', altBefore: 'اتاق خواب قبل از بازسازی', altAfter: 'اتاق خواب بعد از بازسازی کلابروز اینتریور' },
    { num: '۱۰', cat: 'حمام', title: 'دوش توکار با کاشی تراتزو', meta: 'ماستریخت · ۲۰۲۴', desc: 'کاشی‌های موزاییکی تراتزو دست‌ساز، شیرآلات برنجی توکار و روشویی میکروسمنت.', altBefore: 'حمام قبل از بازسازی', altAfter: 'حمام بعد از بازسازی کلابروز اینتریور' },
    { num: '۱۱', cat: 'حمام', title: 'حمام ولنس بتن‌اکسپوز', meta: 'آرنهم · ۲۰۲۳', desc: 'وان ایستاده مدرن، سطح یکپارچه میکروسمنت و نورپردازی محیطی ملایم.', altBefore: 'حمام قبل از بازسازی', altAfter: 'حمام بعد از بازسازی کلابروز اینتریور' },
    { num: '۱۲', cat: 'اتاق کار', title: 'کتابخانه و دفتر کار لوکس', meta: 'زفوله · ۲۰۲۴', desc: 'قفسه‌بندی سرتاسری سفارشی با شاه‌نشین مطالعه، چوب گردوی تیره و نمد آکوستیک.', altBefore: 'اتاق کار قبل از بازسازی', altAfter: 'اتاق کار بعد از بازسازی کلابروز اینتریور' }
  ]
};

function generateCarouselSectionHtml(lang) {
  const pList = projectsData[lang] || projectsData.nl;
  const isRtl = lang === 'fa';
  const prevLabel = lang === 'fa' ? 'پروژه قبلی' : (lang === 'en' ? 'Previous project' : 'Vorig project');
  const nextLabel = lang === 'fa' ? 'پروژه بعدی' : (lang === 'en' ? 'Next project' : 'Volgend project');
  const sectionLabel = lang === 'fa' ? 'انتخاب پروژه‌ها' : (lang === 'en' ? 'Project Carousel Selection' : 'Projectselectie carrousel');

  const thumbsHtml = pList.map((p, i) => {
    const idx = i + 1;
    const beforeSrc = `img/عکس قبل پروژه/project-${idx}/before.webp`;
    const afterSrc = `img/عکس بعد پروژه/project-${idx}/after.webp`;
    const isActive = i === 0 ? ' is-active' : '';
    const ariaSel = i === 0 ? 'true' : 'false';

    return `<button class="ba-thumb${isActive}" role="tab" aria-selected="${ariaSel}" aria-label="Project ${idx}: ${p.title}"
            data-index="${i}"
            data-before="${beforeSrc}"
            data-after="${afterSrc}"
            data-cat="${p.cat}"
            data-title="${p.title}"
            data-meta="${p.meta}"
            data-desc="${p.desc}"
            data-alt-before="${p.altBefore}"
            data-alt-after="${p.altAfter}">
            <div class="ba-thumb__media">
              <img src="${afterSrc}" alt="${p.title}" class="ba-thumb__img" loading="lazy" decoding="async" width="188" height="250">
            </div>
            <div class="ba-thumb__info">
              <span class="ba-thumb__num">${p.num} · ${p.cat}</span>
              <span class="ba-thumb__title">${p.title}</span>
            </div>
          </button>`;
  }).join('\n          ');

  return `<!-- ================= PROJECT CAROUSEL SECTION ================= -->
    <section class="section section--project-carousel" id="projects-carousel" aria-label="${sectionLabel}">
      <div class="container-x">
        <div class="ba-carousel-wrap" data-reveal data-delay="1">
          <button class="ba-carousel-btn ba-carousel-btn--prev" id="baCarouselPrev" aria-label="${prevLabel}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${isRtl ? 'M9 18l6-6-6-6' : 'M15 18l-6-6 6-6'}"/></svg>
          </button>
          <div class="ba-thumbs-track" id="baThumbsTrack" role="tablist" aria-label="Projectselectie">
            ${thumbsHtml}
          </div>
          <button class="ba-carousel-btn ba-carousel-btn--next" id="baCarouselNext" aria-label="${nextLabel}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${isRtl ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'}"/></svg>
          </button>
        </div>
      </div>
    </section>`;
}

const files = [
  { path: 'index.html', lang: 'nl' },
  { path: 'nl/index.html', lang: 'nl' },
  { path: 'en/index.html', lang: 'en' },
  { path: 'fa/index.html', lang: 'fa' },
  { path: 'dist/index.html', lang: 'nl' },
  { path: 'dist/nl/index.html', lang: 'nl' },
  { path: 'dist/en/index.html', lang: 'en' },
  { path: 'dist/fa/index.html', lang: 'fa' }
];

files.forEach(fObj => {
  const fullPath = path.join(ROOT, fObj.path);
  if (!fs.existsSync(fullPath)) return;

  let html = fs.readFileSync(fullPath, 'utf8');

  // Match #projects section
  const sectionStart = html.indexOf('id="projects"');
  if (sectionStart === -1) return;

  // Find where section ends
  const sectionEnd = html.indexOf('</section>', sectionStart);
  if (sectionEnd === -1) return;

  // Remove carousel from inside #projects if present
  let projectsSectionContent = html.slice(sectionStart, sectionEnd);
  
  const carouselIdx = projectsSectionContent.indexOf('<div class="ba-carousel-wrap"');
  if (carouselIdx !== -1) {
    projectsSectionContent = projectsSectionContent.slice(0, carouselIdx) + '</div>\n    ';
  }

  // Generate new carousel section
  const newCarouselSection = generateCarouselSectionHtml(fObj.lang);

  // Reconstruct full HTML with two separate sections
  const newHtml = html.slice(0, sectionStart) + 
                  projectsSectionContent + 
                  '</section>\n\n    ' + 
                  newCarouselSection + 
                  html.slice(sectionEnd + '</section>'.length);

  fs.writeFileSync(fullPath, newHtml, 'utf8');
  console.log(`Successfully separated sections in ${fObj.path}`);
});
