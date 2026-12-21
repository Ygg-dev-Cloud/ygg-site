/* ======================================================================
   YGG v2 — main.js
   Boot · relógio HUD · nav · menu · GSAP reveals · contadores · barras
   · node-graph do método · marquee · validação de formulário.
   Reveals animados via .to() a partir do estado oculto do CSS (sem
   empilhar .from() na mesma propriedade).
   ====================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var staticMode = /[?&]static\b/.test(window.location.search);
  var reduceMotion = staticMode || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = typeof window.gsap !== "undefined";

  /* ---------------- Relógio HUD ---------------- */
  var clock = document.getElementById("clock");
  function tick() {
    if (!clock) return;
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    clock.textContent = p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()) + " BRT";
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- Ano ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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
    menu.classList.remove("is-open"); menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("menu-open");
  }
  function openMenu() {
    menu.classList.add("is-open"); menu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true"); burger.setAttribute("aria-label", "Fechar menu");
    document.body.classList.add("menu-open");
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.contains("is-open") ? closeMenu() : openMenu();
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) closeMenu();
    });
  }

  /* ---------------- Barras (preenchimento) ---------------- */
  function fillBars(scope) {
    (scope || document).querySelectorAll("[data-fill]").forEach(function (el) {
      var pct = Math.max(0, Math.min(100, parseFloat(el.getAttribute("data-fill")) || 0));
      if (reduceMotion || !hasGSAP) { el.style.width = pct + "%"; return; }
      gsap.to(el, {
        width: pct + "%", duration: 1.1, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 95%" }
      });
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

  /* ---------------- Boot overlay ---------------- */
  var boot = document.getElementById("boot");
  var bootBar = document.getElementById("bootBar");
  var bootLog = document.getElementById("bootLog");
  var bootPct = document.getElementById("bootPct");
  var bootLines = [
    "> INICIALIZANDO YGG.OS",
    "> MONTANDO RAIZ // YGGDRASIL",
    "> CARREGANDO MÓDULOS: FORGE · CLOUD · FLOW",
    "> CALIBRANDO TERRENO",
    "> SISTEMA <b>ONLINE</b>"
  ];

  var siteStarted = false;
  function startSite() {
    if (siteStarted) return;
    siteStarted = true;
    if (boot) boot.classList.add("is-done");
    runReveals();
    fillBars(document);
    initCounters();
    initMarquee();
    drawMethodGraph();
  }

  if (boot && hasGSAP && !reduceMotion) {
    gsap.ticker.lagSmoothing(0); // tempo consistente (evita congelar sob headless/abas)
    // failsafe: nunca deixar o site preso na tela de boot
    var bootFailsafe = setTimeout(startSite, 4000);
    var bt = gsap.timeline({
      onComplete: function () {
        clearTimeout(bootFailsafe);
        startSite();
      }
    });
    bootLines.forEach(function (line, i) {
      bt.add(function () { bootLog.innerHTML = line; }, i * 0.42);
    });
    bt.to({ v: 0 }, {
      v: 100, duration: bootLines.length * 0.42, ease: "none",
      onUpdate: function () {
        var v = Math.round(this.targets()[0].v);
        bootBar.style.width = v + "%";
        bootPct.textContent = (v < 10 ? "00" : v < 100 ? "0" : "") + v + "%";
      }
    }, 0);
    bt.to({}, { duration: 0.35 }); // respiro
  } else {
    if (boot) boot.classList.add("is-done");
    startSite();
  }

  /* ---------------- Reveals ---------------- */
  function runReveals() {
    if (!hasGSAP || reduceMotion) {
      document.querySelectorAll(".reveal, .reveal-line > span").forEach(function (el) {
        el.style.opacity = "1"; el.style.transform = "none";
      });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);

    // Hero: linhas do título + blocos reveal acima da dobra
    var heroLines = document.querySelectorAll(".hero .reveal-line > span");
    gsap.to(heroLines, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.12, delay: 0.1 });

    var heroReveals = gsap.utils.toArray(".hero .reveal");
    gsap.to(heroReveals, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1, delay: 0.45 });

    // Demais reveals por scroll (um .to por elemento — sem empilhar)
    gsap.utils.toArray(".reveal").forEach(function (el) {
      if (el.closest(".hero")) return; // já tratado
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
  }

  /* ---------------- Contadores (scroll) ---------------- */
  function initCounters() {
    var counters = document.querySelectorAll(".count");
    if (hasGSAP && !reduceMotion) {
      counters.forEach(function (el) {
        ScrollTrigger.create({
          trigger: el, start: "top 92%", once: true,
          onEnter: function () { animateCount(el); }
        });
      });
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------------- Marquee ---------------- */
  function initMarquee() {
    var track = document.querySelector(".marquee__track");
    if (!track || !hasGSAP || reduceMotion) return;
    var half = track.scrollWidth / 2;
    gsap.to(track, { x: -half, duration: 24, ease: "none", repeat: -1 });
  }

  /* ---------------- Node-graph do método ---------------- */
  function drawMethodGraph() {
    var svg = document.getElementById("methodSvg");
    var grid = svg && svg.parentElement;
    if (!svg || !grid) return;

    function render() {
      var steps = grid.querySelectorAll(".step");
      if (steps.length < 2) return;
      var gb = grid.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + gb.width + " " + gb.height);
      var d = "";
      for (var i = 0; i < steps.length - 1; i++) {
        var a = steps[i].querySelector(".step__node").getBoundingClientRect();
        var b = steps[i + 1].querySelector(".step__node").getBoundingClientRect();
        var ax = a.left - gb.left + a.width / 2, ay = a.top - gb.top + a.height / 2;
        var bx = b.left - gb.left + b.width / 2, by = b.top - gb.top + b.height / 2;
        d += "M" + ax + " " + ay + " L" + bx + " " + by + " ";
      }
      svg.innerHTML = '<path d="' + d + '"></path>';

      if (hasGSAP && !reduceMotion) {
        var path = svg.querySelector("path");
        var len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.6 });
        gsap.to(path, {
          strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut",
          scrollTrigger: { trigger: grid, start: "top 78%" }
        });
      }
    }
    render();
    var ro;
    window.addEventListener("resize", function () {
      clearTimeout(ro); ro = setTimeout(render, 200);
    });
  }

  /* ---------------- Lista de verbos do hero (ciclo) ---------------- */
  (function verbCycle() {
    var items = document.querySelectorAll("#heroVerbs li");
    if (!items.length) return;
    var i = 0;
    function step() {
      items.forEach(function (el, k) { el.classList.toggle("on", k === i); });
      i = (i + 1) % items.length;
    }
    step();
    if (!reduceMotion) setInterval(step, 1800);
    else items.forEach(function (el) { el.classList.add("on"); });
  })();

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
      var f = fields[key], wrap = f.el.closest(".field");
      var err = form.querySelector('[data-for="' + key + '"]');
      if (message) {
        wrap.classList.add("has-error"); f.el.setAttribute("aria-invalid", "true");
        if (err) err.textContent = message;
      } else {
        wrap.classList.remove("has-error"); f.el.removeAttribute("aria-invalid");
        if (err) err.textContent = "";
      }
    }
    function validate(key) {
      var val = fields[key].el.value.trim();
      if (key === "email") {
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        setError("email", ok ? "" : fields.email.msg); return ok;
      }
      var ok2 = val.length > 0;
      setError(key, ok2 ? "" : fields[key].msg); return ok2;
    }
    Object.keys(fields).forEach(function (key) {
      fields[key].el.addEventListener("blur", function () { validate(key); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allOk = true, firstInvalid = null;
      Object.keys(fields).forEach(function (key) {
        var ok = validate(key);
        if (!ok && !firstInvalid) firstInvalid = fields[key].el;
        allOk = allOk && ok;
      });
      if (!allOk) {
        status.textContent = "> FALHA NA TRANSMISSÃO — CORRIJA OS CAMPOS";
        status.style.color = "#E0716B";
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      status.style.color = ""; status.textContent = "> TRANSMITINDO...";
      var btn = form.querySelector(".form__submit");
      btn.disabled = true; btn.style.opacity = ".7";
      setTimeout(function () {
        status.textContent = "> UPLINK ESTABELECIDO — RETORNAMOS EM ATÉ 1 DIA ÚTIL.";
        form.reset(); btn.disabled = false; btn.style.opacity = "1";
      }, 900);
    });
  }
})();
