/* ==========================================================================
   KLAPROOS INTERIEUR — Page Transition System v3
   Overlay-based · No body transforms · Scroll-safe · GPU-accelerated

   Architecture:
   ─ A fixed full-screen overlay (colour: --putty #E9E3D8) covers the page.
   ─ Entry:  overlay fades OUT fast (220ms) — content is already rendered,
             user sees it almost immediately with no delay.
   ─ Exit:   overlay fades IN (200ms), then window.location.assign() fires.
   ─ Progress bar: ultra-thin #C6A56A strip, starts immediately on click.
   ─ NO transform/opacity on <body> → scroll is never affected.
   ─ NO visibility:hidden on <html> → page always accessible without JS.
   ─ prefers-reduced-motion: overlay skipped, navigation instant.
   ========================================================================== */

(function () {
  "use strict";

  /* ── Config ───────────────────────────────────────────────────────────── */
  var OVERLAY_BG  = "#E9E3D8";   /* matches --putty (site canvas colour) */
  var ACCENT      = "#C6A56A";   /* matches --brass-soft */
  var EASE        = "cubic-bezier(.22,.61,.36,1)";
  var EXIT_MS     = 200;         /* overlay fade-in before navigation */
  var ENTRY_MS    = 240;         /* overlay fade-out after page loads  */

  var isNavigating = false;
  var overlay      = null;
  var bar          = null;
  var barTimer     = null;

  var prefersReduced = !!(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  /* ── Overlay ──────────────────────────────────────────────────────────── */

  function buildOverlay() {
    overlay = document.createElement("div");
    overlay.id            = "kpt-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText =
      "position:fixed;inset:0;background:" + OVERLAY_BG + ";" +
      "z-index:8000;pointer-events:none;" +
      "opacity:1;will-change:opacity;transition:none;";
    document.body.insertBefore(overlay, document.body.firstChild);
    return overlay;
  }

  function overlayIn(done) {
    /* Fade overlay TO solid (exit page) */
    var ov = overlay || buildOverlay();
    ov.style.pointerEvents = "none";
    ov.style.transition    = "opacity " + EXIT_MS + "ms " + EASE;

    requestAnimationFrame(function () {
      ov.style.opacity = "1";
      setTimeout(done, EXIT_MS);
    });
  }

  function overlayOut() {
    /* Fade overlay FROM solid to transparent (entry page) */
    if (!overlay) return;
    var ov = overlay;

    /* Make sure it's solid first (no flash) */
    ov.style.transition    = "none";
    ov.style.opacity       = "1";
    ov.style.pointerEvents = "none";

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        ov.style.transition    = "opacity " + ENTRY_MS + "ms " + EASE;
        ov.style.opacity       = "0";
        ov.style.pointerEvents = "none";

        setTimeout(function () {
          if (ov && ov.parentNode) {
            ov.style.display = "none";
          }
        }, ENTRY_MS + 60);
      });
    });
  }

  /* ── Progress bar ─────────────────────────────────────────────────────── */

  function buildBar() {
    bar = document.createElement("div");
    bar.id            = "kpt-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.style.cssText =
      "position:fixed;top:0;left:0;height:2px;width:0%;" +
      "background:" + ACCENT + ";z-index:9000;pointer-events:none;" +
      "opacity:0;will-change:width,opacity;transition:none;";
    document.body.appendChild(bar);
    return bar;
  }

  function barStart() {
    clearTimeout(barTimer);
    var b = bar || buildBar();

    /* Instant reset */
    b.style.transition = "none";
    b.style.width      = "0%";
    b.style.opacity    = "1";
    b.getBoundingClientRect(); /* force reflow */

    /* Quick sprint to 65% */
    requestAnimationFrame(function () {
      b.style.transition = "width 0.38s " + EASE;
      b.style.width      = "65%";
    });

    /* Slow creep after 400ms so it never freezes visibly */
    barTimer = setTimeout(function () {
      b.style.transition = "width 2.5s linear";
      b.style.width      = "86%";
    }, 420);
  }

  function barFinish() {
    if (!bar) return;
    clearTimeout(barTimer);
    var b = bar;

    b.style.transition = "width 0.15s " + EASE;
    b.style.width      = "100%";

    barTimer = setTimeout(function () {
      b.style.transition = "opacity 0.3s " + EASE;
      b.style.opacity    = "0";
      barTimer = setTimeout(function () {
        b.style.transition = "none";
        b.style.width      = "0%";
      }, 320);
    }, 150);
  }

  /* ── Link guard ───────────────────────────────────────────────────────── */

  function shouldIntercept(anchor) {
    if (!anchor || !anchor.href) return null;
    var href = anchor.getAttribute("href") || "";

    /* Pure anchor, special schemes, other targets, downloads */
    if (href.charAt(0) === "#") return null;
    if (/^(mailto:|tel:|javascript:|data:|blob:)/i.test(href)) return null;
    if (anchor.target && anchor.target !== "_self") return null;
    if (anchor.hasAttribute("download")) return null;

    try {
      var dest = new URL(anchor.href, window.location.href);

      /* Must be same origin */
      if (dest.origin !== window.location.origin) return null;

      /* Must point to an .html page (or bare / or language roots) */
      var p = dest.pathname.replace(/\/$/, "");
      if (!p) p = "/";
      if (!p.endsWith(".html") && p !== "/" && p !== "/en" && p !== "/fa" && p !== "/nl") return null;

      /* Normalize pathnames without trailing slashes */
      var destNorm = dest.pathname.replace(/\/$/, "");
      if (!destNorm) destNorm = "/";
      var curNorm = window.location.pathname.replace(/\/$/, "");
      if (!curNorm) curNorm = "/";

      /* Also treat /en and /en/index.html as same page */
      var isSamePage = (destNorm === curNorm) ||
        (destNorm === "/en" && curNorm === "/en/index.html") || (destNorm === "/en/index.html" && curNorm === "/en") ||
        (destNorm === "/fa" && curNorm === "/fa/index.html") || (destNorm === "/fa/index.html" && curNorm === "/fa") ||
        (destNorm === "/" && (curNorm === "/index.html" || curNorm === "/nl")) ||
        (destNorm === "/nl" && curNorm === "/");

      /* Same page + hash → browser / in-page smooth scroll handles scrolling */
      if (isSamePage && dest.hash) return null;

      /* Same page, no hash → nothing to do */
      if (isSamePage && !dest.hash) return null;

      return anchor.href;
    } catch (e) {
      return null;
    }
  }

  /* ── Navigate ─────────────────────────────────────────────────────────── */

  function navigate(url) {
    if (isNavigating) return;
    isNavigating = true;

    barStart();

    /* Safety fallback timer to prevent permanently locked navigation state */
    setTimeout(function () {
      isNavigating = false;
      if (overlay) {
        overlay.style.opacity = "0";
        overlay.style.pointerEvents = "none";
      }
    }, 1500);

    if (prefersReduced) {
      window.location.assign(url);
      return;
    }

    overlayIn(function () {
      window.location.assign(url);
    });
  }

  /* ── Click interception ───────────────────────────────────────────────── */

  function initClicks() {
    document.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var anchor = e.target.closest("a");
      var dest   = shouldIntercept(anchor);
      if (!dest) return;
      e.preventDefault();
      navigate(dest);
    });
  }

  /* ── Entry (runs on every page load) ─────────────────────────────────── */

  function initEntry() {
    barFinish();

    if (prefersReduced) return;

    /* If page loaded with a hash, smoothly scroll to it; otherwise start at top */
    if (window.location.hash) {
      setTimeout(function () {
        try {
          var target = document.querySelector(window.location.hash);
          if (target) {
            var y = target.getBoundingClientRect().top + window.pageYOffset - 72;
            window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
          }
        } catch (err) {}
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }

    /* Start overlay solid, then fade it out */
    buildOverlay();
    overlayOut();
  }

  /* ── Boot ─────────────────────────────────────────────────────────────── */

  function boot() {
    initEntry();
    initClicks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
