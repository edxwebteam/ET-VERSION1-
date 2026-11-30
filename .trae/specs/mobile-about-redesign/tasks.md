# Tasks

## Task 1: Update mobile CSS for services section
- [ ] Add vertical stack styles for `.services-stack` and `.service-stack-card`
- [ ] Style service number, title, and description layout
- [ ] Add subtle brass accent line and hover/focus states
- [ ] Hide desktop carousel navigation on mobile
- [ ] Ensure responsive behavior at 768px breakpoint

## Task 2: Update mobile CSS for business card section
- [ ] Style single 3D flip card for mobile (`.business-card-3d-mobile`)
- [ ] Set wider aspect ratio (16:9) for better mobile viewing
- [ ] Optimize touch interactions with larger tap targets
- [ ] Remove dual-image accordion styles from mobile
- [ ] Add clear flip hint text styling

## Task 3: Update JavaScript for mobile interactions
- [ ] Skip carousel initialization on mobile (≤768px)
- [ ] Enhance 3D flip card for touch devices
- [ ] Add swipe support for touch devices
- [ ] Ensure keyboard navigation works
- [ ] Add `prefers-reduced-motion` support

## Task 4: Update NL (about.html) mobile markup
- [ ] Replace services carousel with vertical stack HTML
- [ ] Replace business card section with single 3D flip card
- [ ] Maintain all existing content and ARIA labels
- [ ] Ensure semantic HTML structure

## Task 5: Update EN (en/about.html) mobile markup
- [ ] Apply identical structural changes as NL version
- [ ] Use English content and ARIA labels
- [ ] Maintain consistent markup structure

## Task 6: Update FA (fa/about.html) mobile markup
- [ ] Apply identical structural changes with RTL support
- [ ] Use Persian/Farsi content and ARIA labels
- [ ] Ensure `dir="rtl"` works correctly with new layout

## Task 7: Verify desktop layout unchanged
- [ ] Test at ≥769px viewport
- [ ] Confirm carousel and accordion still work on desktop
- [ ] Verify no visual regressions

## Task 8: Cross-browser and accessibility validation
- [ ] Test on real mobile devices (iOS Safari, Android Chrome)
- [ ] Verify keyboard navigation
- [ ] Check ARIA labels and roles
- [ ] Validate touch interactions

# Task Dependencies
- Task 3 depends on Task 1 and Task 2 (JS needs correct CSS classes)
- Task 4, 5, 6 depend on Task 1, 2, 3 (markup needs CSS and JS)
- Task 7 depends on all implementation tasks
- Task 8 depends on all implementation tasks