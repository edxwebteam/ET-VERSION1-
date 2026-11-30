# لیستی از وظایف پیاده‌سازی (Tasks)

- [ ] Task 1: بررسی مسیر فایل‌های تصاویر و ساختار HTML بخش‌های 1 تا 4
  - [ ] SubTask 1.1: اطمینان از قرارگیری تصاویر `Klaproos Gold Foil Branding Tag.png` و `Elegant Klaproos Interieur Business Cards.png` در مسیر قابل دسترس پروژه.
  - [ ] SubTask 1.2: بررسی تگ‌های HTML در `about.html` برای بخش 1، بخش 2، بخش 3 و بخش 4 و اطمینان از وجود ساختار مناسب.

- [ ] Task 2: اصلاح استایل‌های CSS ریسپانسیو بخش‌های 1، 2 و 3 در `css/about-redesign.css`
  - [ ] SubTask 2.1: اعمال تنظیمات ریسپانسیو اختصاصی برای بخش 1 (`.ba-stage`) در کوئری `@media (max-width: 768px)` جهت جلوگیری از overflow افقی.
  - [ ] SubTask 2.2: اصلاح استایل‌های بخش 2 (`.ba-carousel-wrap` و `.ba-thumbs-track`) برای موبایل.
  - [ ] SubTask 2.3: بهینه‌سازی بخش 3 (`.services-carousel` و `.service-card`) برای نمایش مرتب در موبایل.

- [ ] Task 3: پیاده‌سازی و نهایی‌سازی کاروسل آکاردئونی دوتایی فلیپ‌فلاپ بخش 4 برای موبایل
  - [ ] SubTask 3.1: بروزرسانی کد HTML بخش 4 در `about.html` برای ساختار `.dual-image-accordion` و لینک صحیح دو تصویر درخواستی.
  - [ ] SubTask 3.2: تکمیل استایل‌های 3D Flip، border-radius، shadow و transition در `css/about-redesign.css` تحت کوئری `@media (max-width: 768px)`.
  - [ ] SubTask 3.3: بروزرسانی و تست جاوااسکریپت چرخش (Flip) در `js/about-interactions.js` برای پشتیبانی کامل از لمس و کلیک.

- [ ] Task 4: اعتبارسنجی نهایی عدم تغییر دسکتاپ و ریسپانسیو بودن کامل موبایل
  - [ ] SubTask 4.1: بررسی کد و اطمینان از عدم دستکاری استایل‌های دسکتاپ (`> 768px`).
  - [ ] SubTask 4.2: تست جامع بخش‌های 1 تا 4 در نمایشگر موبایل.

# وابستگی‌های وظایف (Task Dependencies)
- [Task 2] و [Task 3] وابسته به [Task 1] هستند.
- [Task 4] وابسته به [Task 2] و [Task 3] است.
