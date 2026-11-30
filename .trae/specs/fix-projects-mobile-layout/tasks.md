# لیست وظایف پیاده‌سازی

- [ ] Task 1: بازنویسی `#baStage` در موبایل (رفع عرض ثابت پیکسلی)
  - [ ] SubTask 1.1: در `css/style.css` اضافه کردن قواعد داخل یک بلوک `@media (max-width: 768px)` اختصاصی برای بخش projects: بازنویسی `#baStage` با `width: 100%; height: auto; top: auto;` و `max-width: 100%`.
  - [ ] SubTask 1.2: اطمینان از `box-sizing: border-box` برای `.ba-stage-wrap` و `#baStage` تا سرریز از حاشیه‌ی `container-x` رخ ندهد.

- [ ] Task 2: ریسپانسیو کردن هدر سکشن (`ba-header`) در موبایل
  - [ ] SubTask 2.1: در همان media query، چیدمان `.ba-header` را به `flex-direction: column` با `align-items: flex-start` و gap مناسب تغییر دادن (عنوان و لید بالای شمارنده/دکمه‌ها).
  - [ ] SubTask 2.2: خنثی‌سازی `#projects > div.container-x > div.ba-header { margin-top/bottom: -24px }` با مقادیر مثبت مناسب در موبایل تا مارجین منفی باعث بیرون‌زدگی نشود.
  - [ ] SubTask 2.3: کوچک‌سازی ` .ba-nav-btn` (مثلاً 40×40) و آرکی‌تایپ‌های مربوط در موبایل با فونت کوچک‌تر `ba-counter` .

- [ ] Task 3: تنظیمات ظاهری اجزای داخلی قاب مقایسه در موبایل کوچک
  - [ ] SubTask 3.1: بررسی `@media (max-width: 540px)` موجود (aspect-ratio یک‌به‌یک و باج‌ها) و حفظ آن؛ در صورت نیاز هم‌ترازی با قواعد جدید موبایل.
  - [ ] SubTask 3.2: اطمینان از `overflow-x: hidden` نبودن محتج بر محتوای ضروری و اینکه هیچ المان دیگری از سکشن (مثل `ba-hint` و `ba-divider__handle`) از حاشیه دو طرف بیرون نزند.

- [ ] Task 4: اعتبارسنجی
  - [ ] SubTask 4.1: تست رندر با عرض‌های 360 ،414 و 768 پیکسل و اطمینان از نبود اسکرول افقی در سکشن `#projects`.
  - [ ] SubTask 4.2: تست در عرض‌های بالای 768px (دسکتاپ) و مقایسه بصری با قبل، بدون هیچ تفاوت.

# وابستگی‌ها
- Task 2 و Task 3 مستقل از هم اما هر دو وابسته به Task 1 (چون یک media query مشترک می‌سازند).
- Task 4 بعد از ۱ تا ۳.
