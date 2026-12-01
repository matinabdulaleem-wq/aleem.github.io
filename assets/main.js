/* ==========================================================================
   Abdul Aleem Matin — interaction layer
   Theme, language, navigation, reveals, canvas dust, skills, contact.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     Contact channels.
     WhatsApp and Instagram are live. Add your email address and LinkedIn
     handle below and their cards appear automatically.
     e.g. email: "hello@example.com", linkedin: "abdul-aleem-matin"
     --------------------------------------------------------------------- */
  var CONTACT = {
    whatsapp: "93795093449",
    instagram: "matinabdulaleem",
    email: "abdulaleemmatin@mail.uk",
    linkedin: "https://www.linkedin.com/in/abdul-aleem-matin-ba7258386/"
  };

  var LANG_KEY = "aam.lang";
  var THEME_KEY = "aam.theme";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentLang = document.documentElement.lang === "fa" ? "fa" : "en";
  /* fa.html pins its own language so the URL and the content always agree */
  var forcedLang = root.getAttribute("data-force-lang") || "";
  if (forcedLang) currentLang = forcedLang;

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  };

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  /* ------------------------------ Contact ------------------------------ */
  function resolveContactLinks() {
    var links = {
      whatsapp: CONTACT.whatsapp ? "https://wa.me/" + CONTACT.whatsapp.replace(/[^\d]/g, "") : "",
      instagram: CONTACT.instagram ? "https://www.instagram.com/" + CONTACT.instagram.replace(/^@/, "") + "/" : "",
      email: CONTACT.email ? "mailto:" + CONTACT.email : "",
      linkedin: CONTACT.linkedin
        ? (/^https?:\/\//.test(CONTACT.linkedin)
            ? CONTACT.linkedin
            : "https://www.linkedin.com/in/" + CONTACT.linkedin.replace(/^@/, "").replace(/\/$/, ""))
        : ""
    };

    Object.keys(links).forEach(function (key) {
      var href = links[key];
      $$('[data-contact="' + key + '"]').forEach(function (el) {
        if (!href) { el.hidden = true; return; }
        el.hidden = false;
        el.setAttribute("href", href);
        if (/^https?:/.test(href)) {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        }
      });

      var value = $('[data-contact-value="' + key + '"]');
      if (value && href && key === "email") value.textContent = CONTACT.email;
    });
  }

  /* ------------------------------ Language ----------------------------- */
  function dictionary(lang) {
    return (window.I18N && window.I18N[lang]) || (window.I18N && window.I18N.en) || {};
  }

  function applyLanguage(lang) {
    currentLang = window.I18N && window.I18N[lang] ? lang : "en";
    var dict = dictionary(currentLang);

    root.lang = currentLang === "fa" ? "fa" : "en";
    root.dir = currentLang === "fa" ? "rtl" : "ltr";

    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] != null) el.textContent = dict[key];
    });

    $$("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (dict[key] != null) el.innerHTML = dict[key];
    });

    $$("[data-i18n-alt]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-alt");
      if (dict[key] != null) el.setAttribute("alt", dict[key]);
    });

    $$("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (dict[key] != null) el.setAttribute("aria-label", dict[key]);
    });

    if (dict["meta.title"]) document.title = dict["meta.title"];
    var metaDesc = $('meta[name="description"]');
    if (metaDesc && dict["meta.desc"]) metaDesc.setAttribute("content", dict["meta.desc"]);

    $$("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === currentLang ? "true" : "false");
    });

    var menuBtn = $("#menuBtn");
    if (menuBtn) {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-label", dict[open ? "nav.close" : "nav.menu"] || "");
    }

    if (!forcedLang) store(LANG_KEY, currentLang);
    syncReadout();
    updateThemeLabel();
  }

  /* ------------------------------- Theme ------------------------------- */
  function updateThemeLabel() {
    var btn = $("#themeToggle");
    if (!btn) return;
    var dict = dictionary(currentLang);
    var next = root.getAttribute("data-theme") === "light" ? "nav.themeDark" : "nav.themeLight";
    btn.setAttribute("aria-label", dict[next] || (next === "nav.themeDark" ? "Switch to dark theme" : "Switch to light theme"));
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f4f0e9" : "#060607");
    store(THEME_KEY, theme);
    updateThemeLabel();
  }

  function initTheme() {
    var stored = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch (e) { /* noop */ }
    var prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    setTheme(stored === "light" || stored === "dark" ? stored : (prefersLight ? "light" : "dark"));

    var toggle = $("#themeToggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        setTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
      });
    }
  }

  /* ----------------------------- Navigation ---------------------------- */
  function initNav() {
    var nav = $("#nav");
    var bar = $("#progressBar");
    var ticking = false;

    function onScroll() {
      var y = window.pageYOffset || 0;
      if (nav) nav.classList.toggle("is-scrolled", y > 24);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(y / max, 1) : 0;
        bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    // Active section highlighting
    var links = $$(".nav-links a");
    var sections = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            var active = a.getAttribute("href") === "#" + entry.target.id;
            a.classList.toggle("is-active", active);
            if (active) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      sections.forEach(function (s) { spy.observe(s); });
    }

    // Mobile menu
    var menu = $("#mobileMenu");
    var menuBtn = $("#menuBtn");

    function setMenu(open) {
      if (!menu || !menuBtn) return;
      menu.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
      var d = dictionary(currentLang);
      menuBtn.setAttribute("aria-label", d[open ? "nav.close" : "nav.menu"] || "");
      if (open) {
        var first = menu.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      }
    }

    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
      });
    }
    if (menu) {
      $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !menu) return;
      var wasOpen = menu.classList.contains("is-open");
      setMenu(false);
      if (wasOpen && menuBtn) menuBtn.focus();
    });
  }

  /* ------------------------------ Reveals ------------------------------ */
  function initReveals() {
    var items = $$("[data-reveal]");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* --------------------------- Profile tilt ---------------------------- */
  function initTilt() {
    var stage = $(".panel-stage");
    var panel = $("#tiltPanel");
    if (!stage || !panel) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || reduceMotion) return;

    var frame = null;

    stage.addEventListener("pointermove", function (event) {
      if (frame) return;
      var rect = stage.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width;
      var py = (event.clientY - rect.top) / rect.height;
      frame = window.requestAnimationFrame(function () {
        frame = null;
        panel.style.setProperty("--ry", ((px - 0.5) * 9).toFixed(2) + "deg");
        panel.style.setProperty("--rx", ((0.5 - py) * 7).toFixed(2) + "deg");
        panel.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        panel.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
    });

    stage.addEventListener("pointerleave", function () {
      panel.style.setProperty("--rx", "0deg");
      panel.style.setProperty("--ry", "0deg");
    });
  }

  /* ------------------------------- Skills ------------------------------ */
  var CAT_KEYS = {
    front: "skills.catFront",
    back: "skills.catBack",
    data: "skills.catData",
    platform: "skills.catPlatform"
  };

  function syncReadout() {
    var grid = $("#skillGrid");
    if (!grid) return;
    var card = $(".skill.is-active", grid) || $(".skill", grid);
    if (!card) return;

    var name = $(".skill-name", card);
    var desc = $(".skill-desc", card);
    var dict = dictionary(currentLang);
    var catKey = CAT_KEYS[card.getAttribute("data-cat")];

    var nameEl = $("#readoutName");
    var descEl = $("#readoutDesc");
    var catEl = $("#readoutCat");

    if (nameEl) nameEl.textContent = name ? name.textContent : "";
    if (descEl) descEl.textContent = desc ? desc.textContent : "";
    if (catEl && catKey && dict[catKey]) catEl.textContent = dict[catKey];
  }

  function initSkills() {
    var grid = $("#skillGrid");
    if (!grid) return;
    var cards = $$(".skill", grid);

    function select(card) {
      cards.forEach(function (c) { c.classList.toggle("is-active", c === card); });
      syncReadout();
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () { select(card); });
    });

    grid.addEventListener("pointermove", function (event) {
      var card = event.target.closest ? event.target.closest(".skill") : null;
      if (!card) return;
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (event.clientX - rect.left).toFixed(0) + "px");
      card.style.setProperty("--my", (event.clientY - rect.top).toFixed(0) + "px");
    });

    var chips = $$(".chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
        var filter = chip.getAttribute("data-filter");
        grid.classList.toggle("is-filtered", filter !== "all");

        cards.forEach(function (card) {
          card.classList.toggle("is-match", filter === "all" || card.getAttribute("data-cat") === filter);
        });

        var active = $(".skill.is-active", grid);
        if (filter !== "all" && (!active || !active.classList.contains("is-match"))) {
          var first = cards.filter(function (c) { return c.getAttribute("data-cat") === filter; })[0];
          if (first) select(first);
        }
      });
    });

    syncReadout();
  }

  /* ------------------------------ Marquee ------------------------------ */
  function initMarquee() {
    var track = $("#marquee");
    if (!track) return;
    track.innerHTML += track.innerHTML;
  }

  /* ---------------------------- Hero dust ------------------------------ */
  function initDust() {
    var canvas = $("#dust");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var width = 0, height = 0, particles = [], frame = 0, resizeTimer = null;

    function build() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var total = Math.min(70, Math.max(18, Math.round(width / 26)));
      particles = [];
      for (var i = 0; i < total; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.3 + 0.35,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -(Math.random() * 0.2 + 0.04),
          a: Math.random() * 0.4 + 0.12
        });
      }
    }

    function paint() {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < particles.length; i += 1) {
        var p = particles[i];
        ctx.beginPath();
        ctx.fillStyle = "rgba(230, 201, 162, " + p.a.toFixed(3) + ")";
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick() {
      for (var i = 0; i < particles.length; i += 1) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) { p.y = height + 12; p.x = Math.random() * width; }
        if (p.x < -12) p.x = width + 12;
        else if (p.x > width + 12) p.x = -12;
      }
      paint();
      frame = window.requestAnimationFrame(tick);
    }

    var onScreen = true;

    function start() {
      window.cancelAnimationFrame(frame);
      paint();
      if (!reduceMotion && onScreen && !document.hidden) frame = window.requestAnimationFrame(tick);
    }

    build();
    start();

    // Stop painting once the hero scrolls away — nothing to see, no wasted frames.
    var hero = document.querySelector(".hero");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start();
        else window.cancelAnimationFrame(frame);
      }, { threshold: 0.01 }).observe(hero);
    }

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () { build(); start(); }, 200);
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) window.cancelAnimationFrame(frame);
      else start();
    });
  }

  /* ------------------------------- Clock ------------------------------- */
  function initClock() {
    var el = $("#clock");
    if (!el) return;

    function tick() {
      var text;
      try {
        text = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kabul",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).format(new Date());
      } catch (e) {
        text = new Date().toLocaleTimeString();
      }
      el.textContent = text;
      el.setAttribute("datetime", new Date().toISOString());
    }

    tick();
    window.setInterval(tick, 30000);
  }

  /* ------------------------------- Boot -------------------------------- */
  function init() {
    resolveContactLinks();
    initTheme();
    initNav();
    initReveals();
    initTilt();
    initSkills();
    initMarquee();
    initDust();
    initClock();

    $$("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-lang");
        if (forcedLang && next !== forcedLang) {
          location.href = next === "fa" ? "fa.html" : "./";
          return;
        }
        applyLanguage(next);
      });
    });

    applyLanguage(currentLang);

    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
