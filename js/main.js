/* ==========================================================================
   HABITAT — main.js
   Vanilla JS only. Each feature is a guard-claused init function.
   ========================================================================== */
(function () {
  "use strict";

  // Suppress cross-origin external script error noise
  window.addEventListener("error", function (e) {
    if (e && (e.message === "Script error." || !e.message)) {
      if (typeof e.preventDefault === "function") e.preventDefault();
      return true;
    }
  });

  var prefersReduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: solid background after scroll & Active nav state ---------- */
  function initHeader() {
    var header = document.getElementById("siteHeader");
    if (!header) return;

    // Check if we're on a consultation page
    var currentPath = window.location.pathname.toLowerCase();
    var isConsultationPage = currentPath.includes('/consultation') || currentPath.endsWith('/consultation.html');

    // If on consultation page, always keep header in scrolled state (no animation)
    if (isConsultationPage) {
      header.classList.add("is-scrolled");
      // Don't add scroll listener for consultation pages
    } else {
      // Normal scroll behavior for other pages
      var toggle = function () {
        if (window.scrollY > 40) header.classList.add("is-scrolled");
        else header.classList.remove("is-scrolled");
      };
      toggle();
      window.addEventListener("scroll", toggle, { passive: true });
    }

    // Active link highlighting & Scrollspy for Desktop Navigation and Dropdown Drawer
    var currentPath = window.location.pathname.replace(/\/$/, "");
    if (!currentPath) currentPath = "/";

    var isHomepage = (currentPath === "/" || currentPath === "/en" || currentPath === "/fa" || currentPath === "/nl" || currentPath.endsWith("/index.html") || currentPath === "");

    var desktopLinks = document.querySelectorAll(".desktop-nav a");
    var drawerLinks = document.querySelectorAll(".mobile-nav__links a");

    function clearActive() {
      desktopLinks.forEach(function (link) {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      });
      drawerLinks.forEach(function (link) {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      });
    }

    if (!isHomepage) {
      // Subpage state (e.g. /en/about.html, /en/service.html, /en/consultation.html)
      clearActive();

      var matchLink = function (link) {
        var href = link.getAttribute("href") || "";
        var cleanHref = href.split("?")[0].split("#")[0].replace(/\/$/, "");
        if (!cleanHref) return false;

        return (
          cleanHref === currentPath ||
          (cleanHref !== "/" && cleanHref !== "/en" && cleanHref !== "/fa" && cleanHref !== "/nl" &&
            (currentPath.endsWith(cleanHref) || currentPath + ".html" === cleanHref || cleanHref + ".html" === currentPath))
        );
      };

      desktopLinks.forEach(function (link) {
        if (matchLink(link)) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        }
      });

      drawerLinks.forEach(function (link) {
        if (matchLink(link)) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        }
      });
      return;
    }

    // Homepage in-page Scrollspy
    var sectionConfigs = [
      { id: "top",      targetId: "top" },
      { id: "work",     targetId: "work" },
      { id: "projects", targetId: "projects" },
      { id: "process",  targetId: "process" },
      { id: "studio",   targetId: "studio" },
      { id: "contact",  targetId: "contact" }
    ];

    var sectionElements = [];
    sectionConfigs.forEach(function (cfg) {
      var el = document.getElementById(cfg.id);
      if (el) sectionElements.push({ id: cfg.id, targetId: cfg.targetId, el: el });
    });

    // Check whether a link corresponds to the active homepage section
    function isLinkForSection(link, sectionId) {
      var href = link.getAttribute("href") || "";
      var hashIdx = href.indexOf("#");
      var anchor = hashIdx !== -1 ? href.substring(hashIdx + 1) : "";
      var cleanPath = href.split("?")[0].split("#")[0].replace(/\/$/, "");

      if (sectionId === "top") {
        // Exclude subpage links (e.g. any .html link such as /en/service.html or /en/about.html)
        if (href.indexOf(".html") !== -1) return false;
        return anchor === "top" || href === "#top" || href === "#" ||
          (cleanPath === currentPath && hashIdx === -1);
      }

      return anchor === sectionId;
    }

    function updateActiveSection() {
      var scrollPos = window.scrollY + 140;
      var activeId = "top";

      for (var i = sectionElements.length - 1; i >= 0; i--) {
        var item = sectionElements[i];
        if (scrollPos >= item.el.offsetTop) {
          activeId = item.targetId;
          break;
        }
      }

      clearActive();

      // Desktop nav has 4 items: Home, Services, Contact, About Us
      // On homepage: Home matches "top", Contact matches "contact", Services/About Us are subpages and never active
      desktopLinks.forEach(function (link) {
        if (isLinkForSection(link, activeId)) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        }
      });

      // Drawer has all 8 items: Home, Portfolio, Services, About Us, Projects, Process, Studio, Contact
      drawerLinks.forEach(function (link) {
        if (isLinkForSection(link, activeId)) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        }
      });
    }

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();
  }

  /* ---------- Mobile & Desktop Slide-Over Navigation Drawer ---------- */
  function initMobileNav() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("mainNav");
    var backdrop = document.getElementById("navBackdrop");
    var closeBtn = document.getElementById("navClose");
    var collapseBtn = document.getElementById("navCollapseBottom");
    if (!toggle || !nav) return;

    var open = function () {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      if (backdrop) {
        backdrop.hidden = false;
        requestAnimationFrame(function () {
          backdrop.classList.add("is-open");
        });
      }
      document.body.style.overflow = "hidden";
    };

    var close = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.style.overflow = "";
      if (backdrop) {
        backdrop.classList.remove("is-open");
        window.setTimeout(function () {
          backdrop.hidden = true;
        }, 340);
      }
    };

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (nav.classList.contains("is-open")) close();
      else open();
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        close();
        toggle.focus();
      });
    }

    if (collapseBtn) {
      collapseBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        close();
        toggle.focus();
      });
    }

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        close();
        toggle.focus();
      });
    }

    // Close on clicking links inside the drawer
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        close();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });

    // Close when clicking outside on desktop
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) {
        close();
      }
    });
  }

  /* ---------- Smooth Anchor Scrolling for Internal Links ---------- */
  function initSmoothScroll() {
    var links = document.querySelectorAll("a[href*=\"#\"]");
    if (!links.length) return;

    links.forEach(function (link) {
      link.addEventListener("click", function (e) {
        var href = link.getAttribute("href") || "";
        var hashIdx = href.indexOf("#");
        if (hashIdx === -1) return;

        var targetId = href.substring(hashIdx + 1);
        if (!targetId || targetId === "!") return;

        var pathPart = href.substring(0, hashIdx).replace(/\/$/, "");
        var curPath = window.location.pathname.replace(/\/$/, "");
        if (!pathPart) pathPart = curPath;

        var isSamePage = (pathPart === curPath) ||
          (pathPart === "" && curPath === "") ||
          (pathPart === "/en" && (curPath === "/en" || curPath === "/en/index.html")) ||
          (pathPart === "/fa" && (curPath === "/fa" || curPath === "/fa/index.html")) ||
          (pathPart === "/nl" && (curPath === "/nl" || curPath === "/nl/index.html" || curPath === "/")) ||
          (pathPart === "/" && (curPath === "" || curPath === "/index.html" || curPath === "/nl"));

        if (isSamePage) {
          if (targetId === "top") {
            e.preventDefault();
            window.scrollTo({
              top: 0,
              behavior: prefersReduced ? "auto" : "smooth"
            });
            if (window.history && window.history.pushState) {
              window.history.pushState(null, null, "#top");
            }
            return;
          }

          var target = document.getElementById(targetId);
          if (!target) return;
          e.preventDefault();

          var topY = target.getBoundingClientRect().top + window.pageYOffset - 72;
          window.scrollTo({
            top: Math.max(0, topY),
            behavior: prefersReduced ? "auto" : "smooth"
          });

          if (window.history && window.history.pushState) {
            window.history.pushState(null, null, "#" + targetId);
          }
        }
      });
    });
  }

  /* ---------- 3D Cylindrical Accordion Gallery ---------- */
  function initCylindricalGallery() {
    var gallery = document.getElementById("cylinderGallery");
    var stage = document.getElementById("cylinderStage");
    var filterGroup = document.getElementById("projectFilters");
    if (!gallery || !stage) {
      // Legacy fallback if cylinder markup is absent
      initPortfolioFilter();
      return;
    }

    var cards = Array.from(stage.querySelectorAll(".cylinder-card"));
    if (!cards.length) return;

    var prevBtn = document.getElementById("galleryPrev");
    var nextBtn = document.getElementById("galleryNext");
    var infoTitle = document.getElementById("infoTitle");
    var infoNo = document.getElementById("infoNo");
    var infoTag = document.getElementById("infoTag");
    var infoMeta = document.getElementById("infoMeta");
    var infoCurr = document.getElementById("infoCurr");
    var infoTotal = document.getElementById("infoTotal");
    var infoProgress = document.getElementById("infoProgress");
    var infoPrimary = document.querySelector(".cylinder-info__primary");
    var emptyMsg = document.getElementById("filterEmpty");

    var isRTL = document.documentElement.dir === "rtl" || document.documentElement.lang === "fa";

    var currentFilter = "all";
    var activeFilteredIndex = 0;
    var visibleCards = [];
    var isDraggingState = false;

    // Filter cards based on category
    function applyFilter(category) {
      currentFilter = category;
      visibleCards = cards.filter(function (card) {
        var match = category === "all" || card.getAttribute("data-category") === category;
        if (match) {
          card.classList.remove("is-filtered-out");
          card.removeAttribute("hidden");
        } else {
          card.classList.add("is-filtered-out");
          card.setAttribute("hidden", "true");
        }
        return match;
      });

      if (emptyMsg) {
        emptyMsg.hidden = visibleCards.length > 0;
      }

      activeFilteredIndex = 0;
      updateGallery(true);
    }

    // Calculate 3D transforms and positioning
    function updateGallery(immediate) {
      var count = visibleCards.length;
      if (count === 0) return;

      if (activeFilteredIndex < 0) activeFilteredIndex = count - 1;
      if (activeFilteredIndex >= count) activeFilteredIndex = 0;

      var stageWidth = stage.getBoundingClientRect().width || window.innerWidth;
      var isMobile = window.innerWidth <= 640;
      var isTablet = window.innerWidth > 640 && window.innerWidth <= 1024;

      // Spacing constants based on viewport width
      var baseOffset = isMobile ? stageWidth * 0.58 : (isTablet ? 310 : 370);
      var secondOffset = isMobile ? stageWidth * 0.95 : (isTablet ? 500 : 590);
      var thirdOffset = isMobile ? stageWidth * 1.3 : (isTablet ? 660 : 780);

      var rotAngle1 = isMobile ? 18 : 24;
      var rotAngle2 = isMobile ? 32 : 42;
      var rotAngle3 = isMobile ? 45 : 55;

      visibleCards.forEach(function (card, idx) {
        // Calculate wrapped signed distance for circular cylinder feel
        var d = idx - activeFilteredIndex;
        if (count > 2) {
          if (d > count / 2) d -= count;
          if (d < -count / 2) d += count;
        }

        var absD = Math.abs(d);
        var sign = d === 0 ? 0 : (d > 0 ? 1 : -1);

        if (isRTL) {
          sign = -sign;
        }

        var tx = 0;
        var tz = 0;
        var rotY = 0;
        var scale = 1;
        var opacity = 1;
        var zIndex = 10;
        var shade = 0;
        var isVisible = true;

        if (absD === 0) {
          // Active Center Hero
          tx = 0;
          tz = 0;
          rotY = 0;
          scale = 1;
          opacity = 1;
          zIndex = 20;
          shade = 0;
          card.classList.add("is-active");
          card.setAttribute("aria-selected", "true");
          card.setAttribute("tabindex", "0");
        } else {
          card.classList.remove("is-active");
          card.setAttribute("aria-selected", "false");
          card.setAttribute("tabindex", "-1");

          if (absD === 1) {
            tx = sign * baseOffset;
            tz = -85;
            rotY = -sign * rotAngle1;
            scale = isMobile ? 0.82 : 0.85;
            opacity = isMobile ? 0.45 : 0.84;
            zIndex = 15;
            shade = 0.28;
          } else if (absD === 2) {
            tx = sign * secondOffset;
            tz = -190;
            rotY = -sign * rotAngle2;
            scale = isMobile ? 0.65 : 0.72;
            opacity = isMobile ? 0 : 0.48;
            zIndex = 10;
            shade = 0.55;
            if (isMobile) isVisible = false;
          } else if (absD === 3) {
            tx = sign * thirdOffset;
            tz = -300;
            rotY = -sign * rotAngle3;
            scale = 0.58;
            opacity = isTablet ? 0.15 : 0.22;
            zIndex = 5;
            shade = 0.75;
            if (isTablet || isMobile) isVisible = false;
          } else {
            tx = sign * (thirdOffset + 120);
            tz = -400;
            rotY = -sign * 65;
            scale = 0.45;
            opacity = 0;
            zIndex = 1;
            shade = 0.9;
            isVisible = false;
          }
        }

        if (prefersReduced) {
          tz = 0;
          rotY = 0;
          scale = absD === 0 ? 1 : 0.8;
        }

        if (!isVisible) {
          card.style.visibility = "hidden";
          card.style.pointerEvents = "none";
          card.style.opacity = "0";
        } else {
          card.style.visibility = "visible";
          card.style.pointerEvents = "auto";
          card.style.opacity = opacity.toString();
        }

        card.style.zIndex = zIndex;
        card.style.transform = "translate(-50%, -50%) translate3d(" + tx + "px, 0, " + tz + "px) rotateY(" + rotY + "deg) scale(" + scale + ")";

        var shadeEl = card.querySelector(".cylinder-card__shade");
        if (shadeEl) {
          shadeEl.style.opacity = shade.toString();
        }
      });

      updateInfoPanel();
    }

    // Update editorial info panel & counters
    function updateInfoPanel() {
      var activeCard = visibleCards[activeFilteredIndex];
      if (!activeCard) return;

      var no = activeCard.querySelector(".data-no") ? activeCard.querySelector(".data-no").textContent.trim() : "";
      var name = activeCard.querySelector(".data-name") ? activeCard.querySelector(".data-name").textContent.trim() : "";
      var meta = activeCard.querySelector(".data-meta") ? activeCard.querySelector(".data-meta").textContent.trim() : "";
      var tag = activeCard.querySelector(".data-tag") ? activeCard.querySelector(".data-tag").textContent.trim() : "";

      if (infoPrimary) {
        infoPrimary.classList.add("is-updating");
        setTimeout(function () {
          if (infoNo) infoNo.textContent = no;
          if (infoTitle) infoTitle.textContent = name;
          if (infoMeta) infoMeta.textContent = meta;
          if (infoTag) infoTag.textContent = tag;
          infoPrimary.classList.remove("is-updating");
        }, 150);
      } else {
        if (infoNo) infoNo.textContent = no;
        if (infoTitle) infoTitle.textContent = name;
        if (infoMeta) infoMeta.textContent = meta;
        if (infoTag) infoTag.textContent = tag;
      }

      var pad = function (num) { return (num < 10 ? "0" : "") + num; };
      if (infoCurr) infoCurr.textContent = pad(activeFilteredIndex + 1);
      if (infoTotal) infoTotal.textContent = pad(visibleCards.length);

      if (infoProgress) {
        var pct = ((activeFilteredIndex + 1) / visibleCards.length) * 100;
        infoProgress.style.width = pct + "%";
      }
    }

    function goTo(index) {
      if (visibleCards.length === 0) return;
      activeFilteredIndex = (index + visibleCards.length) % visibleCards.length;
      updateGallery(false);
    }

    function moveVisualLeft() {
      if (isRTL) {
        goTo(activeFilteredIndex + 1);
      } else {
        goTo(activeFilteredIndex - 1);
      }
    }

    function moveVisualRight() {
      if (isRTL) {
        goTo(activeFilteredIndex - 1);
      } else {
        goTo(activeFilteredIndex + 1);
      }
    }

    function next() {
      moveVisualRight();
    }

    function prev() {
      moveVisualLeft();
    }

    // Click on neighboring card to rotate it into center
    stage.addEventListener("click", function (e) {
      if (isDraggingState) return;
      var clickedCard = e.target.closest(".cylinder-card");
      if (!clickedCard) return;

      var cardIndex = visibleCards.indexOf(clickedCard);
      if (cardIndex !== -1 && cardIndex !== activeFilteredIndex) {
        goTo(cardIndex);
      }
    });

    // Prev / Next buttons (physical left and right navigation)
    if (prevBtn) {
      prevBtn.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
      });
      prevBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        moveVisualLeft();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
      });
      nextBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        moveVisualRight();
      });
    }

    // Keyboard navigation
    gallery.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        moveVisualLeft();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        moveVisualRight();
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(visibleCards.length - 1);
      }
    });

    // Drag and Swipe pointer interactions
    var startX = 0;
    var currentX = 0;
    var isPointerDown = false;
    var startTime = 0;

    gallery.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".cylinder-arrow") || e.target.closest(".cylinder-nav-controls") || e.target.closest(".filter-btn")) return;
      isPointerDown = true;
      isDraggingState = false;
      startX = e.clientX;
      currentX = e.clientX;
      startTime = Date.now();
      try {
        gallery.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    gallery.addEventListener("pointermove", function (e) {
      if (!isPointerDown) return;
      currentX = e.clientX;
      var deltaX = currentX - startX;
      if (Math.abs(deltaX) > 8) {
        isDraggingState = true;
      }
    });

    var endPointer = function (e) {
      if (!isPointerDown) return;
      isPointerDown = false;
      var deltaX = currentX - startX;
      var duration = Date.now() - startTime;
      var velocity = Math.abs(deltaX) / (duration || 1);

      if (Math.abs(deltaX) > 40 || velocity > 0.45) {
        if (deltaX < 0) {
          moveVisualRight();
        } else {
          moveVisualLeft();
        }
      }

      setTimeout(function () {
        isDraggingState = false;
      }, 50);
    };

    gallery.addEventListener("pointerup", endPointer);
    gallery.addEventListener("pointercancel", endPointer);

    // Trackpad / Wheel horizontal swipe
    var wheelDebounce = false;
    gallery.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > 30) {
        if (wheelDebounce) return;
        wheelDebounce = true;
        if (e.deltaX > 0) {
          moveVisualRight();
        } else {
          moveVisualLeft();
        }
        setTimeout(function () {
          wheelDebounce = false;
        }, 350);
      }
    }, { passive: true });

    // Filter Buttons
    if (filterGroup) {
      var filterBtns = filterGroup.querySelectorAll(".filter-btn");
      filterGroup.addEventListener("click", function (e) {
        var btn = e.target.closest(".filter-btn");
        if (!btn) return;
        filterBtns.forEach(function (b) {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");
        var filterVal = btn.getAttribute("data-filter") || "all";
        applyFilter(filterVal);
      });
    }

    // Handle window resize with debounce
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        updateGallery(true);
      }, 100);
    });

    // Initial setup
    applyFilter("all");
  }

  /* ---------- Legacy Portfolio filter fallback ---------- */
  function initPortfolioFilter() {
    var group = document.getElementById("projectFilters");
    var grid = document.getElementById("projectsGrid");
    if (!group || !grid) return;

    var buttons = group.querySelectorAll(".filter-btn");
    var items = grid.querySelectorAll(".project");
    var empty = document.getElementById("filterEmpty");

    group.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;

      buttons.forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

      var filter = btn.getAttribute("data-filter");
      var shown = 0;

      items.forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-category") === filter;
        if (match) {
          item.classList.remove("is-hidden");
          shown++;
        } else {
          item.classList.add("is-hidden");
        }
      });

      if (empty) empty.hidden = shown !== 0;
    });
  }

  /* ---------- Before & After Spaces: arrow controls & hover zoom ---------- */
  /* ---------- Premium Before & After Interactive Comparison Gallery ---------- */
  function initBeforeAfterGallery() {
    var stage = document.getElementById("baStage");
    var section = document.getElementById("projects");
    if (!stage || !section) return;

    var divider = document.getElementById("baDivider");
    var imgBefore = document.getElementById("baImgBefore");
    var imgAfter = document.getElementById("baImgAfter");
    var catEl = document.getElementById("baCat");
    var titleEl = document.getElementById("baTitle");
    var metaEl = document.getElementById("baMeta");
    var descEl = document.getElementById("baDesc");
    var currEl = document.getElementById("baCounterCurr");
    var totalEl = document.getElementById("baCounterTotal");
    var prevBtn = document.getElementById("baPrevBtn");
    var nextBtn = document.getElementById("baNextBtn");
    var track = document.getElementById("baThumbsTrack") || document.getElementById("baThumbs");
    var thumbs = Array.from(document.querySelectorAll(".ba-thumb"));
    var hint = document.getElementById("baHint");
    var isRTL = document.documentElement.dir === "rtl" || document.documentElement.lang === "fa" || section.getAttribute("dir") === "rtl";

    var currentIdx = 0;
    var currentPos = 50;
    var isDragging = false;
    var hasInteracted = false;

    // Parse projects from thumbnail buttons
    var projects = thumbs.map(function (thumb, idx) {
      return {
        index: idx,
        before: thumb.getAttribute("data-before") || "",
        after: thumb.getAttribute("data-after") || "",
        cat: thumb.getAttribute("data-cat") || "",
        title: thumb.getAttribute("data-title") || "",
        meta: thumb.getAttribute("data-meta") || "",
        desc: thumb.getAttribute("data-desc") || "",
        altBefore: thumb.getAttribute("data-alt-before") || "Before renovation",
        altAfter: thumb.getAttribute("data-alt-after") || "After renovation"
      };
    });

    if (totalEl && projects.length) {
      totalEl.textContent = (projects.length < 10 ? "0" : "") + projects.length;
    }

    function setPosition(pct) {
      pct = Math.max(0, Math.min(100, pct));
      currentPos = pct;
      stage.style.setProperty("--ba-pos", pct + "%");
      if (divider) {
        divider.setAttribute("aria-valuenow", Math.round(pct));
      }
      if (!hasInteracted && hint) {
        hasInteracted = true;
        hint.classList.add("is-hidden");
      }
    }

    function getPointerPercentage(e) {
      var rect = stage.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var pct = (x / rect.width) * 100;
      if (isRTL) {
        pct = 100 - pct;
      }
      return pct;
    }

    function onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      if (divider) divider.classList.add("is-dragging");
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (err) {}
      setPosition(getPointerPercentage(e));
    }

    function onPointerMove(e) {
      if (!isDragging) return;
      setPosition(getPointerPercentage(e));
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      if (divider) divider.classList.remove("is-dragging");
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);

    // Keyboard support on divider
    if (divider) {
      divider.addEventListener("keydown", function (e) {
        var step = e.shiftKey ? 10 : 3;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setPosition(isRTL ? currentPos + step : currentPos - step);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setPosition(isRTL ? currentPos - step : currentPos + step);
        } else if (e.key === "Home") {
          e.preventDefault();
          setPosition(0);
        } else if (e.key === "End") {
          e.preventDefault();
          setPosition(100);
        }
      });
    }

    function scrollToActiveThumb(index) {
      if (!thumbs[index] || !track) return;
      var targetThumb = thumbs[index];
      var trackRect = track.getBoundingClientRect();
      var thumbRect = targetThumb.getBoundingClientRect();
      var scrollLeft = track.scrollLeft + (thumbRect.left - trackRect.left) - (trackRect.width / 2) + (thumbRect.width / 2);
      track.scrollTo({
        left: scrollLeft,
        behavior: "smooth"
      });
    }

    /**
     * Dynamic Height Calculation Algorithm:
     * Calculates the maximum height required among ALL 12 projects inside #baEditorial
     * and reserves it via CSS min-height. This ensures zero vertical layout shifts or jumping
     * when switching projects with different text lengths.
     */
    function adjustEditorialHeight() {
      var editorial = document.getElementById("baEditorial");
      if (!editorial || !projects.length) return;

      var currentWidth = editorial.getBoundingClientRect().width;
      if (!currentWidth) return;

      // Create an off-screen clone matching exact container layout
      var clone = editorial.cloneNode(true);
      clone.style.position = "absolute";
      clone.style.visibility = "hidden";
      clone.style.height = "auto";
      clone.style.minHeight = "0px";
      clone.style.maxHeight = "none";
      clone.style.width = currentWidth + "px";
      clone.style.pointerEvents = "none";
      clone.style.zIndex = "-9999";
      document.body.appendChild(clone);

      var cloneCat = clone.querySelector("#baCat") || clone.querySelector(".ba-editorial__cat");
      var cloneTitle = clone.querySelector("#baTitle") || clone.querySelector(".ba-editorial__title");
      var cloneMeta = clone.querySelector("#baMeta") || clone.querySelector(".ba-editorial__meta");
      var cloneDesc = clone.querySelector("#baDesc") || clone.querySelector(".ba-editorial__desc");

      var maxHeight = 0;

      projects.forEach(function (p) {
        if (cloneCat) cloneCat.textContent = p.cat;
        if (cloneTitle) cloneTitle.textContent = p.title;
        if (cloneMeta) cloneMeta.textContent = p.meta;
        if (cloneDesc) cloneDesc.textContent = p.desc;

        var h = clone.offsetHeight;
        if (h > maxHeight) maxHeight = h;
      });

      document.body.removeChild(clone);

      if (maxHeight > 0) {
        editorial.style.minHeight = Math.ceil(maxHeight) + "px";
      }
    }

    // Debounced window resize handler for mobile rotation and browser scaling
    var resizeDebounceTimer;
    function handleEditorialResize() {
      clearTimeout(resizeDebounceTimer);
      resizeDebounceTimer = setTimeout(adjustEditorialHeight, 100);
    }
    window.addEventListener("resize", handleEditorialResize);

    if (window.ResizeObserver) {
      var editorialObserver = new ResizeObserver(function () {
        handleEditorialResize();
      });
      var editorialEl = document.getElementById("baEditorial");
      if (editorialEl) editorialObserver.observe(editorialEl.parentElement || section);
    }

    // Smooth project switching with 350ms cross-fade animation
    function switchProject(idx) {
      if (!projects.length) return;
      var total = projects.length;
      currentIdx = ((idx % total) + total) % total;
      var p = projects[currentIdx];
      var editorial = document.getElementById("baEditorial");

      // Phase 1: Fade out & slight slide
      if (editorial) editorial.classList.add("is-updating");

      // Reset divider smoothly to center
      setPosition(50);

      // Preload images
      var tempBefore = new Image();
      var tempAfter = new Image();
      tempBefore.src = p.before;
      tempAfter.src = p.after;

      // Phase 2: Update content at midpoint of transition (150ms)
      setTimeout(function () {
        if (imgBefore) {
          imgBefore.src = p.before;
          imgBefore.alt = p.altBefore;
        }
        if (imgAfter) {
          imgAfter.src = p.after;
          imgAfter.alt = p.altAfter;
        }
        if (catEl) catEl.textContent = p.cat;
        if (titleEl) titleEl.textContent = p.title;
        if (metaEl) metaEl.textContent = p.meta;
        if (descEl) descEl.textContent = p.desc;
        if (currEl) currEl.textContent = (currentIdx + 1 < 10 ? "0" : "") + (currentIdx + 1);

        thumbs.forEach(function (t, i) {
          var active = i === currentIdx;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });

        scrollToActiveThumb(currentIdx);

        // Phase 3: Fade back in smoothly
        setTimeout(function () {
          if (editorial) editorial.classList.remove("is-updating");
        }, 50);
      }, 150);
    }

    function moveLeft() {
      switchProject(isRTL ? currentIdx + 1 : currentIdx - 1);
    }

    function moveRight() {
      switchProject(isRTL ? currentIdx - 1 : currentIdx + 1);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function (e) {
        e.preventDefault();
        moveLeft();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function (e) {
        e.preventDefault();
        moveRight();
      });
    }

    var carouselPrevBtn = document.getElementById("baCarouselPrev");
    var carouselNextBtn = document.getElementById("baCarouselNext");

    if (carouselPrevBtn) {
      carouselPrevBtn.addEventListener("click", function (e) {
        e.preventDefault();
        moveLeft();
      });
    }

    if (carouselNextBtn) {
      carouselNextBtn.addEventListener("click", function (e) {
        e.preventDefault();
        moveRight();
      });
    }

    thumbs.forEach(function (thumb, i) {
      thumb.addEventListener("click", function (e) {
        e.preventDefault();
        switchProject(i);
      });
    });

    // Touch swipe gesture support on main comparison stage
    var touchStartX = 0;
    var touchStartY = 0;
    var touchStartTime = 0;

    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
      }
    }, { passive: true });

    stage.addEventListener("touchend", function (e) {
      if (e.changedTouches.length === 1) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        var dt = Date.now() - touchStartTime;
        if (dt < 300 && Math.abs(dx) > 80 && Math.abs(dy) < 50) {
          dx < 0 ? moveRight() : moveLeft();
        }
      }
    }, { passive: true });

    // Initialize: always default to project 1 (index 0)
    switchProject(0);
    setPosition(50);
    // Initial dynamic height reservation for #baEditorial
    adjustEditorialHeight();
  }

  /* ---------- Testimonial slider ---------- */
  function initTestimonials() {
    var viewport = document.getElementById("tstViewport");
    var dotsWrap = document.getElementById("tstDots");
    var prev = document.getElementById("tstPrev");
    var next = document.getElementById("tstNext");
    if (!viewport) return;

    var slides = Array.prototype.slice.call(viewport.querySelectorAll(".tst__slide"));
    if (slides.length < 2) return;

    var index = 0;
    var timer = null;

    // Build dots
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.className = "tst__dot" + (i === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
        dot.addEventListener("click", function () { go(i, true); });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function go(i, userAction) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, si) { s.classList.toggle("is-active", si === index); });
      dots.forEach(function (d, di) { d.classList.toggle("is-active", di === index); });
      if (userAction) restart();
    }

    function nextSlide() { go(index + 1); }

    function restart() {
      if (prefersReduced) return;
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(nextSlide, 6500);
    }

    if (prev) prev.addEventListener("click", function () { go(index - 1, true); });
    if (next) next.addEventListener("click", function () { go(index + 1, true); });

    // Pause on hover
    viewport.addEventListener("mouseenter", function () { if (timer) window.clearInterval(timer); });
    viewport.addEventListener("mouseleave", restart);

    restart();
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Contact form validation ---------- */
  function initContactForm() {
    var form = document.getElementById("contactForm");
    if (!form || window.hasEnhancedContactForm) return;

    var success = document.getElementById("formSuccess");
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setError(field, on) {
      var row = field.closest(".form-row") || field.parentElement;
      if (!row) return;
      row.classList.toggle("has-error", on);
    }

    function validateField(field) {
      var val = (field.value || "").trim();
      var ok = true;
      if (field.hasAttribute("required") && !val) ok = false;
      else if (field.type === "email" && !emailRe.test(val)) ok = false;
      else if (field.id === "cf-message" && val.length < 10) ok = false;
      setError(field, !ok);
      return ok;
    }

    var fields = form.querySelectorAll("[required]");

    fields.forEach(function (field) {
      field.addEventListener("blur", function () { validateField(field); });
      field.addEventListener("input", function () {
        var row = field.closest(".form-row");
        if (row && row.classList.contains("has-error")) validateField(field);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      var firstBad = null;
      fields.forEach(function (field) {
        if (!validateField(field)) {
          valid = false;
          if (!firstBad) firstBad = field;
        }
      });

      if (!valid) {
        if (firstBad) firstBad.focus();
        if (success) success.classList.remove("show");
        return;
      }

      if (success) success.classList.add("show");
      form.reset();
      window.setTimeout(function () {
        if (success) success.classList.remove("show");
      }, 6000);
    });
  }

  /* ---------- Newsletter (footer) ---------- */
  function initNewsletter() {
    var form = document.getElementById("newsForm");
    if (!form) return;
    var input = form.querySelector("input[type='email']");
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input) return;
      var val = (input.value || "").trim();
      if (!emailRe.test(val)) {
        input.focus();
        input.style.borderColor = "#C6A56A";
        return;
      }
      input.value = "";
      var isFa = document.documentElement.lang.startsWith("fa") || document.documentElement.dir === "rtl";
      var isNl = document.documentElement.lang.startsWith("nl") || (!isFa && !window.location.pathname.includes("/en"));
      input.placeholder = isFa ? "سپاسگزاریم — ایمیل شما ثبت شد" : (isNl ? "Bedankt voor uw aanmelding!" : "Thank you — you're on the list");
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initHeader();
    initMobileNav();
    initSmoothScroll();
    initCylindricalGallery();
    initBeforeAfterGallery();
    initTestimonials();
    initReveal();
    initContactForm();
    initNewsletter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
