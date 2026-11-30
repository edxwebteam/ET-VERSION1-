# ریسپانسیو کردن بخش Before/After (`#projects`) در صفحه اصلی Spec

## Why
بخش `section--before-after` با شناسه `#projects` در `index.html` شامل هدر (`ba-header`) و قاب مقایسه (`ba-stage`) است. به دلیل override های با عرض ثابت پیکسلی (`#baStage` با عرض 729px) و مارجین‌های منفی (`ba-header`)، این بخش در حالت موبایل از کادر خارج می‌شود و حاشیه استاندارد دو طرف را ندارد.

## What Changes
- حذف اثر override ثابت `#baStage { width: 729px; height: 490px; top: 45px; }` در حالت موبایل با بازنویسی آن در media query (فقط `max-width: 768px`).
- خنثی‌سازی مارجین‌های منفی `#projects > div.container-x > div.ba-header` در حالت موبایل و چیدمان عمودی هدر (intro بالای nav).
- کوچک‌سازی دکمه‌های ناوبری (`ba-nav-btn`) و counter در موبایل برای جا شدن کامل هدر.
- اطمینان از `box-sizing` و `max-width: 100%` در `ba-stage-wrap` و `ba-stage` تا حاشیه استاندارد `container-x` (از `padding-inline: clamp(1.25rem, 4vw, 3rem)`) در دو طرف حفظ شود.
- حفظ کامل حالت دسکتاپ (هیچ استایل موجودی که در media query موبایل نیست تغییر نمی‌کند). **BREAKING: ندارد.**

## Impact
- Affected specs:none (تغییر مستقل از spec قبلی `fix-mobile-responsive-sections` که مخصوص `about.html` بود).
- Affected code: `css/style.css` (سطحی — فقط افزودن قواعد داخل media query های موبایل موجود/جدید)، مرجع ساختار: `index.html` (خطوط 980 تا 1036) بدون تغییر.

## ADDED Requirements
### Requirement: نمایش کامل بخش قبل/بعد در موبایل
سیستم SHALL تمام اجزای `#projects` ( هدر +计数器 + دکمه‌ها + قاب مقایسه + badgeها + divider ) را در عرض نمایشگر موبایل بدون سرریز افقی نمایش دهد و فاصله استاندارد دو طرف از حاشیه صفحه حفظ شود.

#### Scenario: نمایش در موبایل
- **WHEN** کاربر صفحه اصلی را با عرض نمایش کوچک‌تر یا مساوی 768px باز می‌کند
- **THEN** `ba-header` به صورت عمودی (عنوان بالای ناوبری) بدون برهم‌خوردگی نمایش داده می‌شود
- **AND** `ba-stage` با عرض 100٪ والد خود و نسبت بُعد ثابت (`aspect-ratio` از media query‌های موجود) داخل حاشیه `container-x` جای می‌گیرد
- **AND** هیچ scroll افقی در سطح صفحه ایجاد نمی‌شود

#### Scenario: حفظ دسکتاپ
- **WHEN** کاربر صفحه را با عرض بزرگ‌تر از 768px مشاهده می‌کند
- **THEN** ظاهر بخش دقیقاً مانند قبل باقی می‌ماند (override پیکسلی `#baStage` فعال است)

## MODIFIED Requirements
### Requirement: ریسپانسیو بودن `#baStage` در موبایل
در حالت موبایل، `#baStage` SHALL از عرض/ارتفاع ثابت پیکسلی خارج شده و behavior کلاس پایه `.ba-stage` (عرض 100٪، `aspect-ratio`) را باز یابد.

## REMOVED Requirements
 ندارد.
