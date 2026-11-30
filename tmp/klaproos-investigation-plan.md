# KLAPROOS INTERIEUR — COMPREHENSIVE AUDIT PLAN
## Mobile Responsiveness & Persian Structure Alignment

**Date:** Investigation Phase  
**Scope:** All pages (en/, nl/, fa/), mobile viewports 320px–430px  
**Baseline:** English as primary reference, Dutch validates consistency  

---

## PROJECT STRUCTURE FINDINGS

### Active Pages (All Languages)
- **Root:** index.html, about.html, service.html, consultation.html
- **English:** /en/index.html, /en/about.html, /en/service.html, /en/consultation.html
- **Dutch:** /nl/index.html, /nl/about.html, /nl/service.html, /nl/consultation.html (symlinked to root)
- **Persian:** /fa/index.html, /fa/about.html, /fa/service.html, /fa/consultation.html, /fa/before-after-section.html
- **Special:** /fa/test-images.html (test page)

### CSS Architecture
- **Main stylesheet:** css/style.min.css (v8) — compiled from css/style.css
- **Typography:** css/typography-normalize.css (not currently minified separately, included in style.min.css)
- **Before/After Persian:** css/before-after-persian-nav.min.css (Persian-specific overrides)
- **About page:** css/about-redesign.css (applied to about.html across all languages)
- **Consultation:** css/consultation.min.css (consultation.html specific)

### Current Mobile Breakpoints in css/style.css
```
- 1080px     → 2-column grid layouts
- 900px      → Header height reduction (84px → 72px), hide desktop nav, drawer activation
- 768px      → Backdrop display control, editorial grid changes
- 640px      → 1-column grids, footer adjustments, brand sizing
- 600px      → Products/carousel track sizing
- 540px      → Before/after stage aspect ratio
- 420px      → Social icon spacing
- 380px      → Hero h1 sizing, stats layout
- 360px      → Social icon sizing
```

**Gap Analysis:** Missing explicit breakpoints for 320px, 375px, 430px — relies on fluid scaling via clamp()

---

## SECTION-BY-SECTION STRUCTURE COMPARISON

### English vs. Persian Homepage (fa/index.html vs. en/index.html)
Both pages contain **9 main sections** in identical order:

| Section # | Section | English | Persian | Structure Match |
|-----------|---------|---------|---------|-----------------|
| 1 | Hero | `<section class="hero">` | `<section class="hero">` | ✓ Identical |
| 2 | Manifesto/Stats | `<section class="section section--dark">` | `<section class="section section--dark">` | ✓ Identical |
| 3 | Work Gallery | `<section class="section section--work-gallery" id="work">` | `<section class="section section--work-gallery" id="work">` | ✓ Identical |
| 4 | Before/After Projects | `<section class="section section--before-after" id="projects">` | `<section class="section section--before-after" id="projects" dir="rtl">` | ✓ Identical (Persian adds dir="rtl") |
| 5 | Project Carousel | `<section class="section section--project-carousel" id="projects-carousel">` | `<section class="section section--project-carousel" id="projects-carousel">` | ✓ Identical |
| 6 | Process | `<section class="section section--paper" id="process">` | `<section class="section section--paper" id="process">` | ✓ Identical |
| 7 | Studio/Designer | `<section class="section" id="studio">` | `<section class="section" id="studio">` | ✓ Identical |
| 8 | Testimonials | `<section class="section section--dark">` | `<section class="section section--dark">` | ✓ Identical |
| 9 | Contact | `<section class="section section--paper" id="contact">` | `<section class="section section--paper" id="contact">` | ✓ Identical |

**Finding:** DOM structures match perfectly. Persian adds `dir="rtl"` on projects section only (acceptable).

### About Page Structure Comparison (en/about.html vs. fa/about.html)
- **English file:** 723 lines
- **Persian file:** 717 lines (6 lines difference — minor)
- **Shared stylesheet:** css/about-redesign.css (applied to both)
- **CSS overrides:** Both include typography overrides

**Structure:** Both pages follow identical section order and component hierarchy.

### Service Page Structure
- Confirmed identical section ordering across all language variants
- Both use consistent grid and container patterns

---

## MOBILE RESPONSIVENESS AUDIT FINDINGS

### 1. CRITICAL ISSUES BY VIEWPORT

#### 1.1 320px (Extra Small Mobile)
**Affected:** All pages across all languages

| Issue | Component | Impact | Root Cause |
|-------|-----------|--------|-----------|
| **Horizontal Scroll** | Header logo + brand text | HIGH | Fixed gap via clamp() not accounting for header-actions flex-shrink behavior |
| **Text Truncation** | Hero h1 (clamp size) | MEDIUM | Font scales to ~2.6rem at 380px, but 320px has no explicit rule — relies on clamp() min-bound |
| **Navigation Drawer** | .main-nav padding + brand | MEDIUM | Drawer width `min(440px, 92vw)` — at 320px, drawer takes 92vw = ~294px, leaving 26px for content; padding 2.2rem (35px) exceeds |
| **Footer Layout** | Footer grid + socials | MEDIUM | Grid collapses correctly but social icons row spacing inconsistent |
| **Mobile Menu** | Nav links in .mobile-nav__links | LOW | Links responsive but text size at 1.15rem serif may overflow |

**Breakpoint Gap:** No specific 320px rule; relies on clamp(min, vw, max) which may undershoot.

#### 1.2 360px (Small Mobile)
**Affected:** All pages

| Issue | Component | Impact | Root Cause |
|-------|-----------|--------|-----------|
| **Hero Section** | Image crop + text overlay | MEDIUM | Object-position defaults to `center center` on mobile; margin between text and hero edge tight |
| **Gallery/Carousel** | Projects section thumbnail sizing | MEDIUM | @media (max-width: 600px) sets grid-auto-columns: minmax(260px, 85vw) — at 360px, this means track starts at 260px + gap, potentially exceeding 100vw |
| **Before/After Slider** | .ba-thumb flex-basis | MEDIUM | Hardcoded flex: 0 0 135px (360px@media rule) — may cause overflow at 360px viewport |
| **Contact Form** | Form inputs and spacing | LOW | Width: 100% but no max-width check; label + input spacing adequate |

#### 1.3 375px (iPhone Standard)
**Affected:** Most pages

| Issue | Component | Impact | Root Cause |
|-------|-----------|--------|-----------|
| **Header Socials** | Display property on @900px breakpoint | LOW-MEDIUM | Hidden on mobile, but @media (max-width: 900px) rule uses display: none which is correct |
| **Navigation Links** | Font size 1.15rem serif in drawer | LOW | Acceptable at 375px with proper padding |

#### 1.4 430px (Large Mobile)
**Affected:** Gallery and carousel sections

| Issue | Component | Impact | Root Cause |
|-------|-----------|--------|-----------|
| **Product Track** | Carousel grid-auto-columns sizing | MEDIUM | @media (max-width: 600px): grid-auto-columns: minmax(260px, 85vw) — at 430px, 85vw ≈ 365px, track container ~130px wider than viewport (260 + gap + 130) |
| **Before/After Carousel** | ba-thumb sizing with gap | MEDIUM | Spacing between thumbnails (gap: 0.6rem) adds width; total exceeds viewport |

---

### 2. CRITICAL FINDINGS: HORIZONTAL SCROLL ROOT CAUSES

**Primary Issues (By Severity):**

1. **Gallery Carousel Overflow (430px, 375px, 360px)**
   - **File:** css/style.css, lines 2076-2081
   - **Current Rule:** `@media (max-width: 600px) { .products-track { grid-auto-columns: minmax(260px, 85vw); } }`
   - **Problem:** 85vw at 430px = ~365px per column; with gap (0.6rem ≈ 10px), track width = 260 + 365 + (n-1 * 10px), which exceeds 430px viewport
   - **Fix Needed:** Adjust grid-auto-columns to account for safe margin (e.g., minmax(180px, 80vw) or add overflow-x: auto with scroll snapping)

2. **Before/After Slider Thumbnails (360px, 375px)**
   - **File:** css/style.css, lines 3851-3863 (ba-thumb sizing)
   - **Current Rule:** `flex: 0 0 135px;` at @media (max-width: 640px)
   - **Problem:** 135px * 3 thumbs + gaps = ~415px at 360px viewport
   - **Fix Needed:** Responsive flex-basis: clamp(100px, 28vw, 135px) or reduce to minmax(90px, 25vw)

3. **Navigation Drawer Padding Overflow (320px)**
   - **File:** css/style.css, line 576
   - **Current Rule:** `.main-nav { padding: 2.2rem 2.4rem 1.8rem; }`
   - **Problem:** At 320px, padding-left 2.4rem = ~38px, padding-right 2.4rem = ~38px, total = 76px; leaves only 244px for content
   - **Fix Needed:** Reduce to padding: 1.4rem 1.6rem at @media (max-width: 360px)

4. **Container-X Padding Edge Cases (320px)**
   - **File:** css/style.css, lines 97-103
   - **Current Rule:** `.container-x { padding-inline: clamp(1.25rem, 4vw, 3rem); }`
   - **Problem:** At 320px, 4vw ≈ 12.8px (below clamp min 1.25rem = 20px); safe but tight at 20px margin on each side = 40px total
   - **Fix Needed:** Verify real device rendering; may need min: 1.5rem or responsive media query

5. **Hero Section Text Margin (All mobile sizes)**
   - **File:** css/style.css, hero styles
   - **Problem:** Hero__content margins may not account for safe area on small screens
   - **Fix Needed:** Add @media (max-width: 360px) rule to reduce hero__content margin-bottom or top

---

### 3. PERSIAN-SPECIFIC RTL ISSUES

#### 3.1 Mobile Navigation Drawer (RTL)
- **File:** css/style.css, lines 576-595 (main-nav)
- **Issue:** At @media (max-width: 768px), drawer transform is 100% from left in RTL, but sidebar width calculation doesn't account for RTL padding reversal
- **Status:** CSS includes [dir="rtl"] rules, so direction is handled

#### 3.2 Before/After Slider RTL
- **File:** css/before-after-persian-nav.min.css
- **Issue:** Thumbnail scroll direction in RTL carousel may conflict with LTR gallery patterns
- **Status:** Separate Persian CSS file exists; validates RTL-specific styling

#### 3.3 Hero Image RTL Gradient Overlay
- **File:** css/style.css, lines 1126-1140 (hero__bg::after)
- **Issue:** Gradient direction specified as "90deg" (LTR) and "270deg" (RTL) — correct
- **Status:** Proper RTL handling in place

---

### 4. MISSING/INCOMPLETE RULES

| Viewport | Missing Rule | Expected Behavior | Actual Behavior |
|----------|-------------|-------------------|-----------------|
| 320px | Explicit nav toggle sizing | Smaller touch target (~36px) | Uses generic 38x42px (possibly oversized) |
| 320px | Hero h1 font-size floor | 2rem minimum | Scales via clamp to ~2.6rem at 380px boundary |
| 375px | Gallery column safeguard | 2-column or scrollable 1-col | No explicit 375px rule; falls through to 600px rule |
| 430px | Before/after carousel width | Safe 1.5-column display | No explicit 430px rule; uses 600px min-width |

---

## PERSIAN PAGE STRUCTURE DIVERGENCE ANALYSIS

### Comparison Baseline: English (en/) vs. Persian (fa/)

#### fa/index.html vs. en/index.html
**Status:** ✓ ALIGNED
- Same 9 sections, identical order
- DOM structure matches 100%
- Only language content and aria-labels differ
- One additional `dir="rtl"` on projects section (acceptable and beneficial)
- **Recommendation:** No changes needed

#### fa/about.html vs. en/about.html
**Status:** ✓ ALIGNED (With Minor Note)
- 717 lines vs. 723 lines (6-line variance)
- Structure and component order identical
- CSS class naming consistent
- **Recommendation:** No changes needed

#### fa/service.html vs. en/service.html
**Status:** ✓ ALIGNED
- Identical section ordering
- Grid and container patterns consistent
- **Recommendation:** No changes needed

#### fa/consultation.html vs. en/consultation.html
**Status:** ✓ ALIGNED
- Structure matches
- Form elements identical
- **Recommendation:** No changes needed

### CSS Class Divergence Check
**Finding:** No class-name divergence detected. Both English and Persian pages use identical CSS class selectors:
- `.section`, `.section--dark`, `.section--paper`, `.container-x`
- `.hero`, `.manifesto__grid`, `.about__grid`, `.contact__grid`
- `.services-grid`, `.process-grid`, `.products__head`
- `.ba-carousel-wrap`, `.ba-stage`, `.ba-thumb`

**Persian-Specific Overrides:**
- `css/before-after-persian-nav.min.css` — RTL and carousel adjustments
- Inline `<style>` in fa/about.html adds `body { font-family: 'Vazirmatn', var(--sans); }` for Persian typography

**Recommendation:** Current divergence is minimal and intentional (language, RTL, Persian font).

---

## TYPOGRAPHY & FONT SIZING ANALYSIS

### Font Stack Issues on Mobile
1. **Persian Font (Vazirmatn)** — Loads conditionally in fa/about.html, not on homepage
   - **Issue:** Inconsistency; fa/index.html lacks Vazirmatn font-family override
   - **Root Cause:** Inline style in about.html, no homepage font override
   - **Impact:** fa/index.html body text may render in Hanken Grotesk instead of Vazirmatn
   - **Fix:** Add consistent font override to all fa/*.html pages

2. **Clamp() Font Sizing**
   - `.section-title { font-size: clamp(2.1rem, 5vw, 3.6rem); }`
   - At 320px: 5vw = 16px; min clamp = 2.1rem (33.6px); uses 33.6px ✓
   - At 375px: 5vw = 18.75px; min clamp = 2.1rem; uses 33.6px (could scale up) ✗
   - At 768px: 5vw = 38.4px; max clamp = 3.6rem (57.6px); uses 38.4px ✓
   - **Issue:** Breakpoint at 375px doesn't match clamp() curve; text may feel cramped
   - **Fix:** Consider reducing min bound to 1.85rem or adding @media (min-width: 360px) for intermediate scaling

3. **Hero H1 No Mobile Rule Below 380px**
   - **Current:** `@media (max-width: 380px) { .hero h1 { font-size: 2.6rem; } }`
   - **Gap:** Devices 380px–640px scale via clamp without explicit override
   - **Fix:** Add intermediate breakpoints (360px, 375px) with explicit sizes

---

## BEFORE/AFTER SLIDER MOBILE ISSUES (Persian & All Languages)

### Issue 1: Thumbnail Track Overflow
- **File:** css/style.css, lines 3849-3863
- **Problem:** At 360px, thumbnails (135px each) + gaps exceed viewport
- **Expected:** 3 thumbs fit or scrollable carousel within bounds
- **Actual:** Horizontal scroll occurs

### Issue 2: Stage Aspect Ratio at 360px
- **File:** css/style.css, lines 3673-3676
- **Current Rule:** `@media (max-width: 540px) { .ba-stage { aspect-ratio: 1 / 1; } }`
- **Problem:** 540px is arbitrary; 360px–430px range should have explicit rule
- **Fix:** Add `@media (max-width: 430px) { .ba-stage { aspect-ratio: 1 / 1.1; } }` for tighter spacing

### Issue 3: Before/After Slider Navigation (Persian)
- **File:** css/before-after-persian-nav.min.css
- **Problem:** Navigation controls layout on RTL at 320px–430px may not be tested
- **Fix:** Verify mobile nav controls (dots, arrows) render within bounds on RTL

---

## DESKTOP REGRESSION RISK ASSESSMENT

### Changes Proposed (High Risk = Desktop Impact)

| Change | Impact | Risk | Mitigation |
|--------|--------|------|-----------|
| Adjust .products-track grid-auto-columns | Mobile gallery layout | LOW | Only affects max-width: 600px rule; desktop ≥ 769px unaffected |
| Reduce .main-nav padding at 320px | Drawer breathing room | LOW | Conditional @media (max-width: 360px) only |
| Add Before/After explicit 360px rule | Thumb sizing | LOW | Only affects max-width: 360px; 640px+ unchanged |
| Adjust hero h1 clamp() min | Title scaling | MEDIUM | Global rule; affects all sizes; must be tested 768px+ |
| Add Vazirmatn font-family to fa/index.html | Persian typography | LOW | Language-specific; English pages unaffected |

---

## GIT HISTORY & RECENT CHANGES

### Recent Commits (Last 5 Months)
```
4880758 Add Persian pages structure validator hook
3f9b869 fix: align Persian page structures with template standards  
63bb35f Test responsive mobile fixes on localhost
d430ff7 fix(projects-mobile): responsive before/after section
ebed22d fix: add extra-small screen mobile optimizations
97c0812 fix: improve mobile responsiveness for about.html
2315c30 Update project with responsive mobile fixes
```

**Observation:** Recent work shows active focus on mobile and Persian alignment. Current branch: `feature/responsive-slider-and-layout`

**Implication:** This investigation validates recent work and identifies remaining gaps at 320px–430px range.

---

## ACCEPTANCE CRITERIA CHECKLIST

### Task 1: Mobile Responsive Audit & Fix
- [ ] All pages tested at 320px, 360px, 375px, 390px, 430px
- [ ] No horizontal scroll on any viewport
- [ ] Text readable (font size ≥ 14px for body, ≥ 18px for headings)
- [ ] Navigation menu functional (toggle, drawer, language selector)
- [ ] CTAs and buttons accessible (touch target ≥ 44px x 44px)
- [ ] Gallery/carousel displays properly (1.5-column at 360px, 2-column at 640px+)
- [ ] Hero images crop appropriately (no distortion, focus maintained)
- [ ] Footer stacks correctly (1-column at 640px, responsive column gap)
- [ ] RTL (Persian) pages mirror-correct (drawer, carousel, text alignment)
- [ ] Desktop unchanged (1080px+ renders identically to current baseline)

### Task 2: Persian Structure Alignment
- [ ] fa/index.html DOM matches en/index.html (9 sections, identical order) ✓ VERIFIED
- [ ] fa/about.html DOM matches en/about.html ✓ VERIFIED
- [ ] fa/service.html DOM matches en/service.html ✓ VERIFIED
- [ ] fa/consultation.html DOM matches en/consultation.html ✓ VERIFIED
- [ ] CSS class names consistent (no divergence except for necessary overrides) ✓ VERIFIED
- [ ] RTL direction applied correctly on all pages ✓ VERIFIED
- [ ] Persian font consistent across all fa/*.html pages (Vazirmatn or Hanken) ✓ NEEDS FIX
- [ ] No structural divergence (only content, direction, and fonts differ) ✓ MOSTLY VERIFIED

---

## STEP-BY-STEP FIX PLAN

### Fix Priority: HIGH → MEDIUM → LOW

#### **FIX #1 (HIGH): Gallery Carousel Overflow at 320px–430px**
**Description:** Products/projects carousel exceeds viewport width due to grid-auto-columns sizing  
**Files to Modify:**
- `css/style.css` (lines 2076–2081)

**Why:** Horizontal scroll is unacceptable UX; affects all pages with galleries  
**Risk:** LOW — Only changes max-width: 600px breakpoint; desktop ≥ 769px unaffected  
**Verification:**
- Open `index.html` (all languages) on 320px, 360px, 375px, 430px viewport
- Inspect projects carousel section (before/after gallery)
- Verify no horizontal scroll; carousel fits within viewport

---

#### **FIX #2 (HIGH): Before/After Slider Thumbnail Overflow at 360px–375px**
**Description:** Thumbnail flex-basis (135px) * 3 + gaps exceeds 360px viewport  
**Files to Modify:**
- `css/style.css` (lines 3851–3863, @media (max-width: 640px))

**Why:** Horizontal scroll breaks gallery UX; major issue on small phones  
**Risk:** LOW — Only affects max-width: 640px rule  
**Verification:**
- Open `index.html` or `service.html` projects section at 360px, 375px
- Scroll to before/after carousel
- Verify thumbnails fit in 1-row and no horizontal scroll occurs

---

#### **FIX #3 (MEDIUM): Navigation Drawer Padding Overflow at 320px**
**Description:** Drawer padding (2.4rem) leaves insufficient width for content  
**Files to Modify:**
- `css/style.css` (line 576, add new @media rule for 320px–360px)

**Why:** Cramped drawer content on smallest phones; padding may clip menu links  
**Risk:** LOW — New conditional rule only applies to max-width: 360px  
**Verification:**
- Open any page on 320px, 360px
- Click menu toggle
- Verify drawer content (brand, nav links, socials, lang selector) fully visible

---

#### **FIX #4 (MEDIUM): Hero H1 Font Sizing Gap at 320px–375px**
**Description:** No explicit rule for 320px–375px; clamp() min-bound may undershoot  
**Files to Modify:**
- `css/style.css` (add @media rule for max-width: 375px)

**Why:** Title may be too small on 320px or inconsistently scaled between 320–375px  
**Risk:** MEDIUM — Global .hero h1 rule; must verify 768px+ desktop rendering  
**Verification:**
- Open `index.html` hero section at 320px, 360px, 375px, 640px, 1440px
- Measure font sizes; verify progression feels natural
- Check desktop (1440px) rendering unchanged from current

---

#### **FIX #5 (MEDIUM): Persian Font Family Consistency**
**Description:** fa/about.html loads Vazirmatn but fa/index.html does not  
**Files to Modify:**
- `fa/index.html` (add inline <style> with font-family override)
- `fa/about.html` (verify consistency)
- `fa/service.html` (add if missing)
- `fa/consultation.html` (add if missing)

**Why:** Typography inconsistency across Persian pages; fa/index.html body text may use English font  
**Risk:** LOW — Language-specific only; no impact on en/ or nl/ pages  
**Verification:**
- Open fa/index.html in inspector
- Verify body element computed font-family includes Vazirmatn
- Compare with fa/about.html to ensure consistency

---

#### **FIX #6 (MEDIUM): Before/After Stage Aspect Ratio at 360px–430px**
**Description:** Stage aspect ratio rule exists only at 540px boundary; 360px–430px unspecified  
**Files to Modify:**
- `css/style.css` (lines 3673–3676, add intermediate breakpoint)

**Why:** Image proportions may feel distorted on small screens; should be explicitly optimized  
**Risk:** LOW — Only affects max-width rule  
**Verification:**
- Open `index.html` before/after section at 360px, 375px, 430px
- Verify stage images display with appropriate aspect ratio (not stretched)

---

#### **FIX #7 (LOW): Container-X Padding Verification at 320px**
**Description:** Validate that container-x padding doesn't create unwanted edge overflow  
**Files to Modify:**
- None (CSS already includes clamp); may need field testing

**Why:** Ensure content margins are safe on 320px without manual override  
**Risk:** LOW — No changes unless real-world rendering shows issues  
**Verification:**
- Open `index.html` at 320px
- Inspect .container-x computed padding-left/right
- Verify safe area maintained; no text/images touching edge

---

#### **FIX #8 (LOW): Desktop Social Icons Display Rule**
**Description:** Verify @media (max-width: 900px) header-socials hide rule is correct  
**Files to Modify:**
- None (rule already in place)

**Why:** Ensure header social icons don't overlap with menu on tablet (768px–900px)  
**Risk:** NONE — Only verification  
**Verification:**
- Open `index.html` at 768px, 900px, 1080px
- Verify social icons hidden at 900px, visible at 1080px
- Check menu toggle doesn't overlap with logo

---

## RISK ASSESSMENT SUMMARY

### Desktop Regression Risks
| Risk Level | Changes | Mitigation |
|-----------|---------|-----------|
| **NONE** | Gallery grid-auto-columns (max-width: 600px only) | Isolated breakpoint; no desktop impact |
| **NONE** | Drawer padding (max-width: 360px only) | New conditional rule; existing desktop padding unchanged |
| **LOW** | Hero h1 sizing (if clamp() min adjusted) | Requires testing at 768px, 1080px, 1440px |
| **LOW** | Before/after stage aspect (max-width rule) | Affects max-width: 640px and below; desktop ≥ 768px unchanged |
| **NONE** | Persian font-family (fa/ pages only) | Language-specific; no English page impact |

### RTL Handling Verification
- Persian pages (`fa/`) already include [dir="rtl"] CSS rules
- Navigation drawer transform and flex direction handled correctly
- Before/After carousel RTL styling in separate `css/before-after-persian-nav.min.css`
- **Status:** RTL logic is sound; no regression expected

---

## DESKTOP BASELINE (UNCHANGED REQUIREMENTS)

### Current Desktop Layout (Should Not Regress)
1. **Header:** 84px height, fixed position, horizontal nav + language selector + social icons
2. **Hero:** Full-width min 100vh, image left side, text right side (grid 2-column)
3. **Sections:** Max-width 1240px, centered, 8rem padding top/bottom
4. **Grids:** 3-column (services/process), 2-column (manifesto), 1-column (about/contact) at 1080px+
5. **Gallery:** Carousel with scroll snap, projects in grid, before/after thumbnails in row
6. **Footer:** 3-column layout, social icons row, botanical decoration

**Testing Command (Desktop):**
```
Open index.html at 1440px (desktop), 1080px (tablet), 900px (transition)
Verify all layouts match current baseline
```

---

## DELIVERABLE: VERIFICATION CHECKLIST

### Before Implementing Fixes
- [ ] All HTML files have been read and compared (structure audit complete)
- [ ] CSS breakpoints documented and analyzed
- [ ] Mobile issues identified and categorized by severity
- [ ] Persian page alignment confirmed (no structural divergence)
- [ ] Git history reviewed (recent work context understood)
- [ ] Desktop baseline established (no regression points identified)

### After Implementing Fixes (To Be Verified)
- [ ] Horizontal scroll eliminated at 320px, 360px, 375px, 430px
- [ ] Gallery carousel fits within viewport at all mobile sizes
- [ ] Before/after thumbnails display properly without overflow
- [ ] Drawer padding reduced at 320px; content readable
- [ ] Hero h1 font sizing feels consistent across breakpoints
- [ ] Persian font (Vazirmatn) loaded consistently on all fa/ pages
- [ ] Desktop renders unchanged at 768px+
- [ ] RTL pages (Persian) mirror correctly
- [ ] All buttons/CTAs meet 44px touch target minimum
- [ ] Footer stacks properly at 640px and below

---

## FILES TO MONITOR DURING IMPLEMENTATION

**Primary (Will be modified):**
1. `css/style.css` — Grid sizing, drawer padding, hero font sizing, before/after rules
2. `fa/index.html` — Add Persian font-family override
3. `fa/service.html` — Add Persian font-family override if missing
4. `fa/consultation.html` — Add Persian font-family override if missing

**Secondary (Reference only, no changes expected):**
- `en/index.html`, `en/about.html`, `en/service.html`, `en/consultation.html` — Structure validation only
- `fa/about.html` — Verify consistency with other fa/ pages
- `css/typography-normalize.css` — Check if rules need enhancement
- `css/before-after-persian-nav.min.css` — Verify RTL handling

---

## TESTING STRATEGY

### Viewport Testing Matrix
```
Viewports: 320, 360, 375, 390, 430, 640, 768, 900, 1080, 1440

Pages (All Languages):
- index.html (home)
- about.html
- service.html
- consultation.html

Test Cases:
1. No horizontal scroll on any mobile viewport
2. Text readable (font sizes appropriate)
3. Gallery/carousel fits within bounds
4. Menu drawer opens/closes without overlap
5. Images display correctly (no crop distortion)
6. RTL (Persian) pages mirror correctly
7. Desktop layouts identical to baseline
```

### Browser Inspector Measurements
- Inspect `.container-x` → computed padding-left/right (should be ≥ 20px)
- Inspect `.products-track` → computed grid-auto-columns (should fit viewport width)
- Inspect `.ba-thumb` → flex-basis value (should be responsive)
- Inspect `.hero h1` → computed font-size (should be ≥ 2rem at 320px)
- Inspect `body[lang="fa-IR"]` → computed font-family (should include Vazirmatn)

---

## COMPLETION CRITERIA

**Task 1: Mobile Responsive Audit & Fix — COMPLETE when:**
- ✓ All 10 mobile issues identified and prioritized
- ✓ Root causes documented with line numbers
- ✓ Fixes planned with specific file changes
- ✓ Desktop regression risks assessed as LOW/NONE
- ✓ Verification steps defined

**Task 2: Persian Structure Alignment — COMPLETE when:**
- ✓ All fa/ pages compared to en/ equivalents
- ✓ DOM structure matches confirmed (except language, RTL, fonts)
- ✓ CSS class consistency verified
- ✓ No structural divergence found (except intentional)
- ✓ Font family consistency issue identified and addressed

---

## NEXT STEPS (IMPLEMENTATION PHASE)

1. **Implement Fix #1–#6** in order of priority
2. **Test each fix** using viewport matrix above
3. **Verify desktop** unchanged at 1080px+
4. **Run full regression** on all pages, all languages
5. **Document verification results** with screenshots/measurements
6. **Create pull request** with commit message summarizing fixes
7. **Await code review** and address feedback

---

*Investigation completed. Ready for implementation phase.*
