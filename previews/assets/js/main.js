/* ======================================================================
   YGG — main.js
   Tema · menu mobile · GSAP reveals (ScrollTrigger) · contadores · marquee
   · validação de formulário. Acessível e com prefers-reduced-motion.
   ====================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* ---------------- Tema (persistido) ---------------- */
  var THEME_KEY = "ygg-theme";
  var toggle = document.getElementById("themeToggle");
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    if (toggle) toggle.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }
  (function initTheme() {
    var m = window.location.search.match(/[?&]theme=(dark|light)\b/);
    if (m) { setTheme(m[1]); return; }
    var saved;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (saved) { setTheme(saved); return; }
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(prefersDark ? "dark" : "light");
  })();
  if (toggle) {
    toggle.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* ---------------- Nav: sombra ao rolar ---------------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 8) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Menu mobile ---------------- */
  var burger = document.getElementById("navBurger");
  var menu = document.getElementById("mobileMenu");
  function closeMenu() {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("menu-open");
  }
  function openMenu() {
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Fechar menu");
    document.body.classList.add("menu-open");
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.contains("is-open") ? closeMenu() : openMenu();
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) closeMenu();
    });
  }

  /* ---------------- Ano no footer ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- GSAP ---------------- */
  var staticMode = /[?&]static\b/.test(window.location.search);
  var reduceMotion = staticMode || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = typeof window.gsap !== "undefined";

  if (hasGSAP && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0); // tempo consistente (evita congelar sob tabs/headless)

    // Hero: entrada orquestrada
    var heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTl
      .to(".hero__eyebrow", { opacity: 1, y: 0, duration: 0.6 })
      .to(".hero__title .reveal-line", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, "-=0.3")
      .to(".hero__lede", { opacity: 1, y: 0, duration: 0.7 }, "-=0.45")
      .to(".hero__actions", { opacity: 1, y: 0, duration: 0.6 }, "-=0.4")
      .to(".hero__stats", { opacity: 1, y: 0, duration: 0.6 }, "-=0.4");

    // Reveals por scroll (batch) — fade + y, stagger
    ScrollTrigger.batch(".reveal:not(.hero .reveal)", {
      start: "top 86%",
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: true });
      }
    });

    // Section heads / cards genéricos
    gsap.utils.toArray([
      ".section__head", ".cap", ".step", ".metric", ".quote",
      ".manifesto__head", ".manifesto__body", ".footer__grid"
    ]).forEach(function (el) {
      gsap.from(el, {
        opacity: 0, y: 28, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });

    // Stagger das listas de braços / capacidades
    gsap.utils.toArray(".bracos__grid").forEach(function (grid) {
      gsap.from(grid.querySelectorAll(".braco"), {
        opacity: 0, y: 36, duration: 0.7, stagger: 0.12, ease: "power3.out",
        scrollTrigger: { trigger: grid, start: "top 82%" }
      });
    });

    // Marquee infinito (ease none, loop)
    var track = document.querySelector(".marquee__track");
    if (track) {
      var half = track.scrollWidth / 2;
      gsap.to(track, { x: -half, duration: 22, ease: "none", repeat: -1 });
    }
  } else {
    // Sem animação: garante visibilidade
    document.querySelectorAll(".reveal, .reveal-line").forEach(function (el) {
      el.style.opacity = "1"; el.style.transform = "none";
    });
  }

  /* ---------------- Contadores ---------------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion || !hasGSAP) { el.textContent = target + suffix; return; }
    var obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: "power2.out",
      onUpdate: function () { el.textContent = Math.round(obj.v) + suffix; }
    });
  }
  var counters = document.querySelectorAll(".count");
  if (hasGSAP && !reduceMotion) {
    counters.forEach(function (el) {
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function () { animateCount(el); }
      });
    });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------------- Validação do formulário ---------------- */
  var form = document.getElementById("contactForm");
  if (form) {
    var status = document.getElementById("formStatus");
    var fields = {
      name: { el: form.name, msg: "Informe seu nome." },
      email: { el: form.email, msg: "Informe um e-mail válido." },
      msg: { el: form.msg, msg: "Conte rapidamente o desafio." }
    };

    function setError(key, message) {
      var f = fields[key];
      var wrap = f.el.closest(".field");
      var err = form.querySelector('[data-for="' + key + '"]');
      if (message) {
        wrap.classList.add("has-error");
        f.el.setAttribute("aria-invalid", "true");
        if (err) err.textContent = message;
      } else {
        wrap.classList.remove("has-error");
        f.el.removeAttribute("aria-invalid");
        if (err) err.textContent = "";
      }
    }

    function validate(key) {
      var val = fields[key].el.value.trim();
      if (key === "email") {
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        setError("email", ok ? "" : fields.email.msg);
        return ok;
      }
      var ok2 = val.length > 0;
      setError(key, ok2 ? "" : fields[key].msg);
      return ok2;
    }

    // valida no blur (não a cada tecla)
    Object.keys(fields).forEach(function (key) {
      fields[key].el.addEventListener("blur", function () { validate(key); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allOk = true;
      var firstInvalid = null;
      Object.keys(fields).forEach(function (key) {
        var ok = validate(key);
        if (!ok && !firstInvalid) firstInvalid = fields[key].el;
        allOk = allOk && ok;
      });
      if (!allOk) {
        status.textContent = "> CORRIJA OS CAMPOS DESTACADOS";
        status.style.color = "#f0a0a0";
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      // simulação de envio (preview estático)
      status.style.color = "";
      status.textContent = "> ENVIANDO...";
      var btn = form.querySelector(".cta__submit");
      btn.disabled = true; btn.style.opacity = ".7";
      setTimeout(function () {
        status.textContent = "> MENSAGEM RECEBIDA — RETORNAMOS EM ATÉ 1 DIA ÚTIL.";
        form.reset();
        btn.disabled = false; btn.style.opacity = "1";
      }, 900);
    });
  }
})();
