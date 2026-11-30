# Checklist

## Mobile Layout (≤768px)
- [ ] Services section displays as vertical stack, not carousel
- [ ] Each service card shows number, title, and description clearly
- [ ] Business card section shows single 3D flip card
- [ ] Dual-image accordion is completely removed from mobile
- [ ] No horizontal overflow or text clipping
- [ ] Cards are full-width with appropriate spacing
- [ ] Touch targets are at least 44x44px

## Desktop Layout (≥769px)
- [ ] Services section displays as horizontal carousel (unchanged)
- [ ] Business card section shows 3D flip card and dual-image accordion (unchanged)
- [ ] No visual regressions from mobile changes
- [ ] Desktop interactions (hover, drag) still work

## Language Versions
- [ ] NL (about.html) has identical structural changes
- [ ] EN (en/about.html) has identical structural changes
- [ ] FA (fa/about.html) has identical structural changes with RTL support
- [ ] All ARIA labels are in the correct language
- [ ] Content translations are preserved

## Interactions
- [ ] 3D flip card flips on click/tap
- [ ] 3D flip card flips on keyboard (Enter/Space)
- [ ] Drag to flip works on desktop
- [ ] Swipe gestures work on mobile (if applicable)
- [ ] Carousel navigation works on desktop
- [ ] Accordion toggle works on desktop

## Accessibility
- [ ] All interactive elements have ARIA labels
- [ ] Keyboard navigation is fully functional
- [ ] Focus states are visible
- [ ] `prefers-reduced-motion` is respected
- [ ] Screen reader announces flip card state

## Performance
- [ ] CSS changes are minimal and targeted
- [ ] JS changes don't block initial render
- [ ] Images are lazy-loaded (loading="lazy")
- [ ] No layout thrashing or forced reflows

## Brand Consistency
- [ ] Colors match brand palette (Putty, Paper, Espresso Ink, Brass)
- [ ] Typography uses brand fonts (serif/sans)
- [ ] Spacing and borders are consistent with existing design
- [ ] Shadows and glows match brand aesthetic

## Cross-Browser
- [ ] Works on iOS Safari (mobile)
- [ ] Works on Android Chrome (mobile)
- [ ] Works on desktop Chrome
- [ ] Works on desktop Firefox
- [ ] Works on desktop Safari