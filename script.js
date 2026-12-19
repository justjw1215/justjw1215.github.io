/* ==========================================
   HOO JIA WEI | SCST1133 E-PORTFOLIO
   Interactive features (no libraries needed)
   ========================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(selector, scope) { return (scope || document).querySelector(selector); }
  function $$(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }

  /* ---------- 1. LIGHT / DARK THEME ---------- */
  var themeButton = $(".theme-toggle");
  var themeMeta = document.createElement("meta");
  themeMeta.name = "theme-color";
  document.head.appendChild(themeMeta);

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeMeta.content = theme === "dark" ? "#101a28" : "#f7faff";
    if (themeButton) {
      themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      themeButton.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  applyTheme(root.getAttribute("data-theme") || "light");

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("portfolio-theme", next); } catch (e) {}
    });
  }

  /* ---------- 2. MOBILE MENU ---------- */
  var menuButton = $(".menu-toggle");
  var nav = $("#site-nav");

  function setMenu(open) {
    if (!menuButton || !nav) return;
    nav.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
    $$("a", nav).forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  /* ---------- 3. SCROLL: PROGRESS BAR, HEADER, BACK-TO-TOP ---------- */
  var progress = $(".scroll-progress span");
  var header = $(".site-header");
  var toTop = $(".to-top");
  var ticking = false;

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (progress) progress.style.transform = "scaleX(" + ratio + ")";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- 4. HIGHLIGHT THE CURRENT SECTION IN THE MENU ---------- */
  var navLinks = $$("#site-nav a");
  var spySections = navLinks
    .map(function (link) { return $(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    spySections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- 5. TYPING EFFECT ---------- */
  var typingTarget = $(".typing-text");
  if (typingTarget && !reduceMotion) {
    var phrases = ["Data Engineering Student.", "C++ & Java Learner.", "Problem Solver."];
    var phraseIndex = 0;
    var charIndex = phrases[0].length;
    var deleting = true;

    (function type() {
      var phrase = phrases[phraseIndex];
      var delay = deleting ? 30 : 55;

      if (!deleting && charIndex === phrase.length) {
        deleting = true;
        delay = 1500;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 350;
      } else {
        charIndex += deleting ? -1 : 1;
      }

      typingTarget.textContent = phrases[phraseIndex].slice(0, charIndex);
      setTimeout(type, delay);
    })();
  }

  /* ---------- 6. FADE-IN ON SCROLL ---------- */
  var revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealer = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealItems.forEach(function (item) { revealer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ---------- 7. LEARNING JOURNEY TABS ---------- */
  var tabs = $$(".journey-tab");
  var panels = $$(".journey-panel");

  function selectTab(tab, moveFocus) {
    tabs.forEach(function (item) {
      var active = item === tab;
      item.setAttribute("aria-selected", active ? "true" : "false");
      item.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== tab.getAttribute("aria-controls");
    });
    if (moveFocus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  });

  // Progress meter: counted from the data-status of each tab, so it never needs editing by hand
  var meterText = $("#meter-text");
  var meterFill = $("#meter-fill");
  if (tabs.length && meterText && meterFill) {
    var done = tabs.filter(function (tab) { return tab.getAttribute("data-status") === "done"; }).length;
    meterText.textContent = done + " of " + tabs.length;
    setTimeout(function () { meterFill.style.width = (done / tabs.length * 100) + "%"; }, 400);
  }

  /* ---------- 8. ARTIFACT FILTER ---------- */
  var filterButtons = $$(".filter-btn");
  var artifactCards = $$(".artifact-card");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");
      filterButtons.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      artifactCards.forEach(function (card) {
        card.hidden = !(filter === "all" || card.getAttribute("data-type") === filter);
      });
    });
  });

  // If a link points at a card hidden by the filter, show everything first
  function revealHiddenTarget(id) {
    var target = id ? document.getElementById(id) : null;
    if (target && target.classList.contains("artifact-card") && target.hidden) {
      var allButton = $('.filter-btn[data-filter="all"]');
      if (allButton) allButton.click();
    }
  }

  /* ---------- 9. PHOTO SLIDER + LIGHTBOX ---------- */
  var slider = $(".slider-container");
  if (slider) {
    var slides = $$(".slide", slider);
    var dots = $$(".dot", slider);
    var pauseButton = $(".slider-pause", slider);
    var slideIndex = 0;
    var timer = null;
    var userPaused = reduceMotion;

    var showSlide = function (index) {
      slideIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) { slide.classList.toggle("active", i === slideIndex); });
      dots.forEach(function (dot, i) { dot.classList.toggle("active", i === slideIndex); });
    };

    var stopAuto = function () { clearInterval(timer); timer = null; };
    var startAuto = function () {
      stopAuto();
      if (!userPaused && slides.length > 1) {
        timer = setInterval(function () { showSlide(slideIndex + 1); }, 4000);
      }
    };

    $(".slider-prev", slider).addEventListener("click", function () { showSlide(slideIndex - 1); startAuto(); });
    $(".slider-next", slider).addEventListener("click", function () { showSlide(slideIndex + 1); startAuto(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { showSlide(i); startAuto(); });
    });

    if (pauseButton) {
      pauseButton.textContent = userPaused ? "▶" : "❚❚";
      pauseButton.setAttribute("aria-label", userPaused ? "Play automatic slideshow" : "Pause automatic slideshow");
      pauseButton.addEventListener("click", function () {
        userPaused = !userPaused;
        pauseButton.textContent = userPaused ? "▶" : "❚❚";
        pauseButton.setAttribute("aria-label", userPaused ? "Play automatic slideshow" : "Pause automatic slideshow");
        startAuto();
      });
    }

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    slider.addEventListener("focusin", stopAuto);
    slider.addEventListener("focusout", startAuto);
    startAuto();

    // Lightbox
    var lightbox = $(".lightbox");
    if (lightbox && typeof lightbox.showModal === "function") {
      var lightboxImage = $("img", lightbox);
      var lightboxCaption = $(".lightbox-caption", lightbox);

      slides.forEach(function (slide) {
        var image = $("img", slide);
        image.addEventListener("click", function () {
          lightboxImage.src = image.currentSrc || image.src;
          lightboxImage.alt = image.alt;
          lightboxCaption.textContent = $(".slide-caption", slide).textContent;
          stopAuto();
          lightbox.showModal();
        });
      });

      lightbox.addEventListener("close", startAuto);
      $(".lightbox-close", lightbox).addEventListener("click", function () { lightbox.close(); });
      lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) lightbox.close();
      });
    }
  }

  // Other enlargeable images (e.g. the ORTECH poster)
  var posterLightbox = $(".lightbox");
  if (posterLightbox && typeof posterLightbox.showModal === "function") {
    $$("img.zoomable").forEach(function (image) {
      image.addEventListener("click", function () {
        $("img", posterLightbox).src = image.currentSrc || image.src;
        $("img", posterLightbox).alt = image.alt;
        $(".lightbox-caption", posterLightbox).textContent = image.alt;
        posterLightbox.showModal();
      });
    });
  }

  /* ---------- 10. VIDEO: LOAD YOUTUBE ONLY WHEN CLICKED ---------- */
  $$(".video-frame").forEach(function (frame) {
    var button = $(".video-play", frame);
    if (!button) return;
    button.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + frame.getAttribute("data-video-id") + "?autoplay=1&rel=0";
      iframe.title = "Data Engineering Lifecycle video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      frame.replaceChild(iframe, button);
    });
  });

  /* ---------- 11. OPEN A REFLECTION WHEN IT IS LINKED ---------- */
  function openFromHash() {
    var id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    revealHiddenTarget(id);
    var target = document.getElementById(id);
    if (target && target.tagName === "DETAILS") {
      target.open = true;
    }
  }

  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  // Same-page links: also make sure hidden cards are shown before scrolling
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function () {
      var id = link.getAttribute("href").slice(1);
      revealHiddenTarget(id);
      var target = id ? document.getElementById(id) : null;
      if (target && target.tagName === "DETAILS") target.open = true;
    });
  });

  /* ---------- 12. PRINT / SAVE AS PDF: SHOW EVERYTHING ---------- */
  var reflectionBoxes = $$("details.reflection");
  var openBefore = [];

  window.addEventListener("beforeprint", function () {
    openBefore = reflectionBoxes.map(function (box) { return box.open; });
    reflectionBoxes.forEach(function (box) { box.open = true; });
    artifactCards.forEach(function (card) { card.hidden = false; });
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  });

  window.addEventListener("afterprint", function () {
    reflectionBoxes.forEach(function (box, i) { box.open = openBefore[i]; });
  });

  /* ---------- 13. SUBTLE POINTER INTERACTIONS ---------- */
  // A soft light follows the pointer over work cards on desktop.
  // This is decorative only and is disabled for reduced-motion/touch users.
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".artifact-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", (event.clientX - rect.left) + "px");
        card.style.setProperty("--spot-y", (event.clientY - rect.top) + "px");
      });
      card.addEventListener("pointerleave", function () {
        card.style.removeProperty("--spot-x");
        card.style.removeProperty("--spot-y");
      });
    });

    // The hero glow responds gently to pointer movement.
    var hero = $(".hero");
    if (hero) {
      hero.addEventListener("pointermove", function (event) {
        var rect = hero.getBoundingClientRect();
        var x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        var y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        hero.style.setProperty("--hero-x", x.toFixed(1) + "%");
        hero.style.setProperty("--hero-y", y.toFixed(1) + "%");
      });
    }
  }

})();
