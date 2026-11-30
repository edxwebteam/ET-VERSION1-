# Spec: Mobile-First Redesign of About Page Sections

## Overview

The previous responsive fix did not adequately solve the mobile layout issues. This spec defines a complete mobile-first redesign of the `services-section` and `business-card-section` on the About page, applied across all three language versions (NL, EN, FA). Desktop layout remains unchanged.

## User Intent

> "خوب اوکی نشد در نقش یه طراح ارشد فرانت اند صفحه درباره ما رو برای حالت موبایل در هر 3 زبان یه بازطراحی کن بجز هیروسکشن چون یه ریسپانسیو کردن مشکل رو حل نکرد باید تمامی المان ها و سکشن ها در این صفحه برای موبایل کامل بازطراحی بشه تا تمیز و دقیق نمایش داده شه"

The user wants a deep, mobile-first redesign—not just responsive tweaks. The two problematic sections are:
1. `section.services-section` (7-service horizontal carousel)
2. `section.business-card-section` (3D flip card + dual-image accordion)

## Target Files

- `about.html` (NL, root)
- `en/about.html`
- `fa/about.html`
- `css/about-redesign.css`
- `js/about-interactions.js`

## Requirements

1. **Mobile-First Redesign**: Complete redesign for ≤768px. Desktop (≥769px) unchanged.
2. **Services Section**: Replace horizontal scroll carousel with a clean vertical stack of cards, each showing number, title, and description. Add subtle hover/focus states.
3. **Business Card Section**: Replace dual-image accordion with a single, elegant 3D flip card optimized for touch. Remove the accordion entirely.
4. **Three Languages**: Apply identical structural changes to NL, EN, FA versions.
5. **Accessibility**: Maintain ARIA labels, keyboard navigation, and focus management.
6. **Performance**: Keep CSS/JS changes minimal and targeted.
7. **Visual Consistency**: Match the existing brand aesthetic (Putty, Paper, Espresso Ink, Brass).

## Detailed Design

### Services Section (Mobile)

**Current Problem**: Horizontal carousel with 7 cards requires constant swiping. Cards are cramped, text is small, and the navigation arrows are unclear.

**New Design**:
- Vertical stack of 7 service cards
- Each card: large number (01-07), service title, short description, and subtle brass accent line
- Card background: Paper (#F4F0E8) with soft shadow
- Tap/click toggles an expanded state showing full description (optional, if space permits)
- Alternatively: Show all descriptions directly in a clean vertical list

**Structure**:
```html
<div class="services-stack">
  <div class="service-stack-card">
    <span class="service-stack-num">01</span>
    <div class="service-stack-info">
      <h3>Service Title</h3>
      <p>Description...</p>
    </div>
  </div>
  ... 6 more cards
</div>
```

### Business Card Section (Mobile)

**Current Problem**: Dual-image accordion with two flip items is confusing on touch devices. The flip animation doesn't feel natural on mobile.

**New Design**:
- Single 3D flip card, centered, optimized for touch
- Card dimensions: wider aspect ratio (e.g., 16:9) for better mobile viewing
- Touch-friendly: larger tap target, clear flip hint
- Remove the accordion entirely

**Structure**:
```html
<div class="business-card-3d-mobile">
  <div class="business-card-3d" tabindex="0" role="button" aria-label="...">
    <div class="card-inner">
      <div class="card-front">...</div>
      <div class="card-back">...</div>
    </div>
  </div>
  <p class="card-flip-hint">Tap to flip</p>
</div>
```

## Implementation Plan

1. Update `css/about-redesign.css` with new mobile styles
2. Update `js/about-interactions.js` to handle new mobile interactions
3. Update `about.html` (NL) with new mobile markup
4. Update `en/about.html` with new mobile markup
5. Update `fa/about.html` with new mobile markup
6. Validate desktop layout remains unchanged

## Acceptance Criteria

- [ ] Mobile layout (≤768px) shows vertical service stack, not carousel
- [ ] Mobile layout shows single 3D flip card, not dual accordion
- [ ] Desktop layout (≥769px) is unchanged
- [ ] All three language versions (NL, EN, FA) have identical structural changes
- [ ] Interactions work on touch and keyboard
- [ ] No layout overflow or text clipping
- [ ] Brand colors and typography are consistent