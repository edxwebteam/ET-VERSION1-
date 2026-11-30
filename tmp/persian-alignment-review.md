# Persian Page Structure Alignment Review

This review examines the alignment of Persian language pages (fa/ directory) with their English and Dutch counterparts on the Klaproos Interieur website. The changes target DOM structure consistency, heading hierarchy corrections, and font loading optimization.

**Watch for:** Heading hierarchy upgrades (h4→h3) in portfolio cards aligns Persian with baseline structure. Font loading changes remove Vazirmatn direct request in favor of CSS-only fallback with Vazirmatn applied via body style. Language selector changed from mixed span/link structure to consistent markup with relative path links. These are structural corrections toward baseline, not regressions.

**Verdict**: APPROVED

---

## High-level view

All Persian pages are being corrected to match the English baseline structure. The primary changes cluster around three areas: heading hierarchy in portfolio cards (changing h4 to h3 to match baseline taxonomy), font-loading patterns (standardizing on lazy-loaded generic fonts with Vazirmatn applied in body styles), and language selector navigation (converting to consistent link-based structure with relative paths). No sections are being added, removed, or reordered—only structural consistency applied within existing components. RTL direction is preserved across all pages.

---

<details>
<summary>Issues (3)</summary>

1. **Font loading asymmetry across Persian pages** — fa/consultation.html adds Vazirmatn to body style but loads generic fonts; fa/service.html retains !important cascade; fa/index.html and fa/about.html align with baseline. Consider verifying font stack consistency across all pages in QA.

2. **Language selector markup changed** — fa/ pages now use relative paths (`../` and `../en/`) instead of root-relative paths (`/en/`). Verify these resolve correctly on all deployment environments, especially when pages are served from subdomains or CDNs.

3. **Baseline deviation not documented** — The verification document claims "no structural changes were necessary" but the diff shows h4→h3 conversions and language selector restructuring. Consider updating the verification to reflect these intentional baseline-alignment corrections.

</details>

---

<details>
<summary>Details</summary>

### Heading Hierarchy Alignment in Portfolio Cards

The fa/index.html diff shows approximately 28 changes converting `<h4 class="cylinder-card__name">` to `<h3 class="cylinder-card__name">` across all portfolio gallery cards. The baseline (main branch index.html) uses h3 for these card titles. The Persian version was using h4, creating a structural divergence.

This upgrade restores the correct heading hierarchy and ensures screen reader navigation treats portfolio items consistently across language versions. The CSS class and layout remain unchanged—only the semantic tag is corrected. This is the right fix.

### Font Loading Optimization

Font requests are being standardized. The pattern across all Persian pages shifts from:
```
<link href="...Vazirmatn:wght@400;500;600;700&display=swap" rel="stylesheet">
```

to:

```
<link href="...Cormorant+Garamond...&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="...Cormorant+Garamond...&display=swap" rel="stylesheet"></noscript>
```

With Vazirmatn applied in a body style:
```css
body {
  font-family: 'Vazirmatn', var(--sans);
}
```

This defers the Google Fonts load and applies the Persian font via CSS fallback, matching the optimization pattern in the English baseline (index.html). However, fa/consultation.html adds an inline body style while fa/service.html uses !important in a scoped style, creating minor inconsistency in how the font is injected.

### Language Selector Restructuring

Persian pages' language selector markup is changing from a mixed structure (some spans, some links) to consistent relative-path links:

**Before (fa/index.html):**
```html
<span class="lang-item active" data-lang="nl">NL</span>
<a href="/en/" class="lang-item" data-lang="en">EN</a>
<a href="/fa/" class="lang-item" data-lang="fa">FA</a>
```

**After:**
```html
<a href="/" class="lang-item" data-lang="nl">NL</a>
<a href="/en/" class="lang-item" data-lang="en">EN</a>
<span class="lang-item active" data-lang="fa">FA</span>
```

**In fa/about.html, paths change to relative:**
```html
<a href="../about.html" class="lang-item" data-lang="nl">NL</a>
<a href="../en/about.html" class="lang-item" data-lang="en">EN</a>
<span class="lang-item active" data-lang="fa">FA</span>
```

The active language is marked with a `<span>` while other languages are `<a>` tags with nav links. This is consistent with the English baseline pattern (index.html shows `<span class="lang-item active">` for active language, `<a>` for others). Relative paths in about.html are correct for the nested directory structure but should be verified on production to ensure they resolve correctly when served via reverse proxy or subdomain routing.

### About Page Stylesheet Path Correction

fa/about.html changes from `/css/about-redesign.css` to `../css/about-redesign.css`, matching the nested directory structure. This is necessary and correct.

### DOM Structure Consistency

The verification document claims all section counts and order are identical. The diff confirms this is accurate—no sections are being added, removed, or reordered. Changes are confined to:
- Heading tag upgrades within cards (semantic correction)
- Font loading mechanics (optimization pattern, not structure)
- Language navigation links (markup standardization)

The hero, manifesto, gallery, carousel, process, studio, testimonials, and contact sections remain in the same order with the same class structure.

### RTL and Persian Typography Preserved

All Persian pages maintain `dir="rtl"` and explicit Persian font handling. The changes do not affect text directionality or the application of Vazirmatn to Persian content. The body font-family override ensures Persian text renders in Vazirmatn consistently.

</details>

---

## File map

```
fa/index.html (64 changes)
  - h4→h3 upgrades in all ~16 portfolio card titles
  - Font loading defer pattern (media="print" + onload)
  - Vazirmatn moved to body inline style
  - Lang selector markup standardized (relative paths)

fa/about.html (11 changes)
  - Font loading optimization
  - Stylesheet path corrected to relative (../css/)
  - Language selector updated with relative paths
  
fa/service.html (3 changes)
  - Font loading optimization
  
fa/consultation.html (8 changes)
  - Font loading with Vazirmatn in body style
  - Stylesheet path corrected to relative
  
about.html (46 changes - English baseline)
  - Responsive refinements (CSS changes, not structure)
```

Full diff: `git diff main persian-structure-alignment`

</details>
