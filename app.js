// ============================================================
// SALTY STUDIO — Style 6: Full-Bleed Immersive Showreel Logic
// ============================================================

(function () {
  "use strict";

  const DATA = window.SALTY_DATA;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const CHAPTERS = [
    { id: 0, caseId: "02-pond-villa", label: "Вилла у пруда", duration: "00:39" },
    { id: 1, caseId: "03-fachwerk", label: "Фахверк", duration: "00:18" },
    { id: 2, caseId: "15-craft-zapah", label: "Бани и кело", duration: "00:34" },
    { id: 3, caseId: "10-dark-loft", label: "Интерьеры", duration: "00:25" }
  ];

  // ---------- Cinematic Preloader (~0.85s) ----------
  const preloader = $("#preloader");
  const preloaderFill = $("#preloaderFill");
  const preloaderTc = $("#preloaderTimecode");
  if (preloader) {
    let pStart = null;
    const pDur = 780;
    function stepPreloader(ts) {
      if (!pStart) pStart = ts;
      const t = Math.min(1, (ts - pStart) / pDur);
      const eased = 1 - Math.pow(1 - t, 3);
      if (preloaderFill) preloaderFill.style.width = Math.round(eased * 100) + "%";
      if (preloaderTc) {
        const frame = String(Math.round(eased * 24)).padStart(2, "0");
        preloaderTc.textContent = `00:00:${frame}`;
      }
      if (t < 1) {
        requestAnimationFrame(stepPreloader);
      } else {
        setTimeout(() => preloader.classList.add("done"), 120);
      }
    }
    requestAnimationFrame(stepPreloader);
    // Hard safety fallback
    setTimeout(() => preloader.classList.add("done"), 1600);
  }

  // ---------- Lusion-inspired Interactive Fluid Light Field Canvas (Desktop only for 60fps mobile) ----------
  const dustCanvas = $("#ambientDust");
  if (
    dustCanvas &&
    window.innerWidth > 920 &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const dCtx = dustCanvas.getContext("2d");
    let dw = 0, dh = 0;
    let pointerX = -999, pointerY = -999;
    const particles = [];
    function resizeDust() {
      dw = dustCanvas.width = window.innerWidth;
      dh = dustCanvas.height = window.innerHeight;
    }
    resizeDust();
    window.addEventListener("resize", resizeDust, { passive: true });
    document.addEventListener("mousemove", (e) => { pointerX = e.clientX; pointerY = e.clientY; }, { passive: true });
    document.addEventListener("mouseleave", () => { pointerX = -999; pointerY = -999; });

    const isMobileViewport = window.innerWidth < 768;
    const particleCount = isMobileViewport ? 14 : 36;
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * dw,
        y: Math.random() * dh,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.15 - Math.random() * 0.25,
        a: 0.16 + Math.random() * 0.26
      });
    }
    (function drawDust() {
      dCtx.clearRect(0, 0, dw, dh);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Interactive cursor repulsion / fluid push
        const dx = p.x - pointerX;
        const dy = p.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          const force = (140 - dist) / 140;
          p.vx += (dx / dist) * force * 0.22;
          p.vy += (dy / dist) * force * 0.22;
        }
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 - 0.012;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) { p.y = dh + 12; p.x = Math.random() * dw; }
        if (p.x < -12) p.x = dw + 12;
        if (p.x > dw + 12) p.x = -12;

        dCtx.beginPath();
        dCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        dCtx.fillStyle = `rgba(200, 85, 46, ${p.a})`;
        dCtx.fill();

        // Delicate connecting filaments near cursor
        if (dist < 160) {
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const d2 = Math.hypot(p.x - p2.x, p.y - p2.y);
            if (d2 < 110) {
              dCtx.beginPath();
              dCtx.moveTo(p.x, p.y);
              dCtx.lineTo(p2.x, p2.y);
              dCtx.strokeStyle = `rgba(200, 85, 46, ${(1 - d2 / 110) * 0.14})`;
              dCtx.lineWidth = 0.7;
              dCtx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(drawDust);
    })();
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function fmtRub(n) {
    return new Intl.NumberFormat("ru-RU").format(Math.round(n / 100) * 100) + " ₽";
  }

  // ---------- Theme Switcher (Daylight Travertine <-> Dark Cinema) ----------
  const themeBtn = $("#themeToggle");
  if (themeBtn) {
    const savedTheme = localStorage.getItem("salty-theme");
    if (savedTheme === "dark") document.documentElement.setAttribute("data-theme", "dark");

    themeBtn.addEventListener("click", (e) => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      const applyTheme = () => {
        if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
        else document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("salty-theme", next);
      };

      if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const x = e.clientX || window.innerWidth - 60;
        const y = e.clientY || 38;
        const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const transition = document.startViewTransition(applyTheme);
        transition.ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
            { duration: 520, easing: "cubic-bezier(0.19, 1, 0.22, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(() => {});
      } else {
        applyTheme();
      }
    });
  }

  // ---------- Scroll-Velocity Reactive Marquee Skew ----------
  const marqueeBand = $(".marquee-band");
  if (marqueeBand && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let lastSY = window.scrollY;
    let curSkew = 0;
    let targetSkew = 0;
    window.addEventListener("scroll", () => {
      const delta = window.scrollY - lastSY;
      lastSY = window.scrollY;
      targetSkew = Math.max(-7, Math.min(7, delta * 0.14));
    }, { passive: true });
    (function skewLoop() {
      targetSkew *= 0.88;
      curSkew += (targetSkew - curSkew) * 0.16;
      if (Math.abs(curSkew) > 0.02) {
        marqueeBand.style.transform = `skewX(${curSkew.toFixed(2)}deg)`;
      } else {
        marqueeBand.style.transform = "";
      }
      requestAnimationFrame(skewLoop);
    })();
  }

  // ---------- Header Scroll, Progress, Nav Spy & Hero Cinema Parallax ----------
  const header = $("#siteHeader");
  const progressEl = $("#scrollProgress");
  const heroBgStack = $(".cinema-bg-stack");
  const heroCenter = $(".hero-center");
  const orb1 = $(".monopo-orb.orb-1");
  const orb2 = $(".monopo-orb.orb-2");
  const navLinksWrap = $("#navLinks");
  const navPillBg = $("#navPillBg");
  const navLinks = $$(".nav-links a[href^='#']");
  const navTargets = navLinks
    .map((a) => ({ link: a, sec: $(a.getAttribute("href")) }))
    .filter((x) => x.sec);

  let activeNavEl = navLinks[0] || null;
  let hoverNavEl = null;

  function moveNavPill(el) {
    if (!navPillBg || !navLinksWrap || !el) return;
    const wRect = navLinksWrap.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    if (eRect.width <= 0) return;
    navPillBg.style.width = `${eRect.width}px`;
    navPillBg.style.transform = `translate3d(${eRect.left - wRect.left}px, 0, 0)`;
    navPillBg.style.opacity = "1";
  }

  navLinks.forEach((a) => {
    a.addEventListener("mouseenter", () => {
      hoverNavEl = a;
      moveNavPill(a);
    });
  });
  if (navLinksWrap) {
    navLinksWrap.addEventListener("mouseleave", () => {
      hoverNavEl = null;
      if (activeNavEl) moveNavPill(activeNavEl);
    });
  }
  window.addEventListener("resize", () => {
    if (hoverNavEl || activeNavEl) moveNavPill(hoverNavEl || activeNavEl);
  });

  // Subtle Gallery Cursor Warm Aura (desktop)
  const cursorAura = $("#cursorAura");
  if (cursorAura && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let ax = window.innerWidth / 2, ay = window.innerHeight / 2;
    let tx = ax, ty = ay, auraShown = false;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!auraShown) {
        auraShown = true;
        cursorAura.style.opacity = "1";
      }
    }, { passive: true });
    (function auraLoop() {
      ax += (tx - ax) * 0.08;
      ay += (ty - ay) * 0.08;
      cursorAura.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`;
      requestAnimationFrame(auraLoop);
    })();
  }

  function onScroll() {
    const sy = window.scrollY;
    if (header) header.classList.toggle("scrolled", sy > 48);
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (sy / docH) * 100) : 0;
    if (progressEl) progressEl.style.width = pct + "%";

    // Subtle depth parallax on ambient orbs (desktop)
    if (window.innerWidth > 768) {
      if (orb1) orb1.style.transform = `translate3d(0, ${(sy * 0.06).toFixed(1)}px, 0)`;
      if (orb2) orb2.style.transform = `translate3d(0, ${(-sy * 0.045).toFixed(1)}px, 0)`;
    }

    // Active section indicator in floating nav pill
    const probeY = sy + window.innerHeight * 0.32;
    let activeHref = navLinks[0] ? navLinks[0].getAttribute("href") : null;
    for (const item of navTargets) {
      const top = item.sec.offsetTop;
      if (probeY >= top) activeHref = item.link.getAttribute("href");
    }
    navLinks.forEach((a) => {
      const isAct = a.getAttribute("href") === activeHref;
      a.classList.toggle("is-active", isAct);
      if (isAct) activeNavEl = a;
    });
    if (!hoverNavEl && activeNavEl) moveNavPill(activeNavEl);

    // Subtle cinema parallax on Hero while visible
    if (sy < window.innerHeight * 1.1) {
      const p = Math.min(1, sy / window.innerHeight);
      if (heroBgStack) {
        heroBgStack.style.transform = `translate3d(0, ${(sy * 0.22).toFixed(1)}px, 0) scale(${(1 + p * 0.06).toFixed(3)})`;
      }
      if (heroCenter) {
        heroCenter.style.transform = `translate3d(0, ${(-sy * 0.14).toFixed(1)}px, 0)`;
        heroCenter.style.opacity = String(Math.max(0, 1 - p * 1.25));
      }
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // ---------- Full-Bleed Chapter Switcher ----------
  const bgLayers = $$(".cinema-bg-layer");
  const chapterCards = $$(".chapter-card");
  const chapterDock = $("#chapterDock");
  const heroPlayBtn = $("#heroPlayBtn");
  const heroPlayMeta = $("#heroPlayMeta");

  let activeChapter = 0;
  let chapterTimer = null;
  let dockPaused = false;
  let heroBgSuspended = false;
  let isLightboxOpen = false;
  const isMobileViewport = () => window.innerWidth <= 768;

  function pauseHeroBg() {
    clearInterval(chapterTimer);
    chapterTimer = null;
    bgLayers.forEach((layer) => {
      const vid = $("video", layer);
      if (vid && !vid.paused) vid.pause();
    });
  }

  function resumeHeroBgIfVisible() {
    if (isLightboxOpen || window.scrollY > window.innerHeight * 0.9) return;
    const activeLayer = bgLayers[activeChapter];
    const vid = activeLayer ? $("video", activeLayer) : null;
    if (vid && vid.paused) vid.play().catch(() => {});
    if (!dockPaused && !isMobileViewport() && !chapterTimer) {
      chapterTimer = setInterval(() => setChapter(activeChapter + 1), 6500);
    }
  }

  function setChapter(idx) {
    activeChapter = (idx + CHAPTERS.length) % CHAPTERS.length;
    const ch = CHAPTERS[activeChapter];

    bgLayers.forEach((layer, i) => {
      const vid = $("video", layer);
      const isActive = i === activeChapter;
      layer.classList.toggle("active", isActive);
      if (vid) {
        if (isActive && !isLightboxOpen && !heroBgSuspended) {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    });

    chapterCards.forEach((card, i) => {
      card.classList.remove("active");
      if (i === activeChapter) {
        // Restart progress bar animation cleanly
        void card.offsetWidth;
        card.classList.add("active");
      }
    });

    if (heroPlayBtn) heroPlayBtn.dataset.caseId = ch.caseId;
    if (heroPlayMeta) heroPlayMeta.textContent = `${ch.label} · ${ch.duration}`;

    clearInterval(chapterTimer);
    chapterTimer = null;
    if (!dockPaused && !isMobileViewport() && !isLightboxOpen && !heroBgSuspended) {
      chapterTimer = setInterval(() => setChapter(activeChapter + 1), 6500);
    }
  }

  window.addEventListener("scroll", () => {
    const pastHero = window.scrollY > window.innerHeight * 0.9;
    if (pastHero && !heroBgSuspended) {
      heroBgSuspended = true;
      pauseHeroBg();
    } else if (!pastHero && heroBgSuspended) {
      heroBgSuspended = false;
      resumeHeroBgIfVisible();
    }
  }, { passive: true });

  chapterCards.forEach((card, i) => {
    card.addEventListener("click", () => setChapter(i));
  });

  if (chapterDock) {
    chapterDock.addEventListener("mouseenter", () => {
      dockPaused = true;
      chapterDock.classList.add("paused");
      clearInterval(chapterTimer);
    });
    chapterDock.addEventListener("mouseleave", () => {
      dockPaused = false;
      chapterDock.classList.remove("paused");
      setChapter(activeChapter);
    });
  }

  if (heroPlayBtn) {
    heroPlayBtn.addEventListener("click", () => {
      openLightboxById(heroPlayBtn.dataset.caseId || CHAPTERS[activeChapter].caseId);
    });
  }

  setChapter(0);

  // ---------- Scroll Reveal ----------
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          revealObserver.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  // ---------- Spring Cursor Dot + Compact Pill (Only on Before/After) ----------
  const cursor = $("#customCursor");
  const cursorDot = $("#cursorDot");
  const cursorText = cursor ? $("span", cursor) : null;
  let mx = -100, my = -100, cx = -100, cy = -100;

  if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (cursorDot) cursorDot.classList.add("visible");
    }, { passive: true });
    document.addEventListener("mouseleave", () => {
      cursor.classList.remove("active-label");
      if (cursorDot) cursorDot.classList.remove("visible");
    });

    (function loopCursor() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursor.style.left = cx + "px";
      cursor.style.top = cy + "px";
      if (cursorDot) {
        cursorDot.style.left = mx + "px";
        cursorDot.style.top = my + "px";
      }
      requestAnimationFrame(loopCursor);
    })();

    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest("[data-cursor]");
      const interactive = e.target.closest("a, button, .ba-tab, .faq-q");
      if (target) {
        cursorText.textContent = target.dataset.cursor;
        cursor.classList.add("active-label");
        if (cursorDot) cursorDot.classList.add("hidden-for-pill");
      } else {
        cursor.classList.remove("active-label");
        if (cursorDot) {
          cursorDot.classList.remove("hidden-for-pill");
          cursorDot.classList.toggle("on-interactive", Boolean(interactive));
        }
      }
    });
  }

  // ---------- Animated Metric Counters ----------
  const metricCounters = $$("[data-count-to]");
  if (metricCounters.length) {
    const cntObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const targetVal = Number(el.dataset.countTo || 0);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";
        const sep = el.dataset.sep || "";
        let start = null;
        const dur = 900;
        function tick(ts) {
          if (!start) start = ts;
          const p = Math.min(1, (ts - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = Math.round(eased * targetVal);
          const str = sep ? cur.toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(cur);
          el.textContent = prefix + str + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cntObs.unobserve(el);
      });
    }, { threshold: 0.4 });
    metricCounters.forEach((el) => cntObs.observe(el));
  }

  // ---------- Clean Silk Wave Route (Section 05) ----------
  const branchWrap = $("#processBranch");
  const branchFill = $("#branchFill");
  const wavePins = $$(".wave-pin");
  const waveSteps = $$("[data-wave-step]");

  if (branchWrap && branchFill) {
    const branchLen = branchFill.getTotalLength();
    branchFill.style.strokeDasharray = String(branchLen);
    branchFill.style.strokeDashoffset = String(branchLen);

    function updateBranch() {
      const rect = branchWrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh * 0.84 - rect.top) / (vh * 0.50)));
      branchFill.style.strokeDashoffset = String(branchLen * (1 - progress));

      const nodeThresholds = [0.12, 0.38, 0.63, 0.88];
      wavePins.forEach((pin, i) => {
        const lit = progress >= nodeThresholds[i];
        pin.classList.toggle("lit", lit);
        if (waveSteps[i]) {
          waveSteps[i].classList.toggle("step-lit", lit);
          waveSteps[i].classList.toggle("wave-active", lit && (i === 3 || progress < nodeThresholds[i + 1]));
        }
      });
    }

    window.addEventListener("scroll", updateBranch, { passive: true });
    updateBranch();
  }

  // ---------- 3D Fan Deck Auto-Open on Mobile/Tap ----------
  const fanDeckCard = $("#fanDeckCard");
  if (fanDeckCard) {
    fanDeckCard.addEventListener("click", () => fanDeckCard.classList.toggle("is-open"));
  }

  // ---------- Mobile Menu ----------
  const burger = $("#burgerBtn");
  const mobileMenu = $("#mobileMenu");
  if (burger && mobileMenu) {
    burger.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("open");
      burger.classList.toggle("open", isOpen);
      document.body.classList.toggle("modal-open", isOpen);
    });
    $$("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        burger.classList.remove("open");
        document.body.classList.remove("modal-open");
      });
    });
  }

  $$("[data-copy-tg]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("@" + DATA.telegramUser);
        showToast("Юзернейм @saltybar скопирован");
      } catch {
        showToast("Telegram: @" + DATA.telegramUser);
      }
    });
  });

  // ---------- 3D Tilt & Spotlight Cards + Magnetic Buttons ----------
  const isDesktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function attachInteractiveCard(el, maxTilt) {
    if (!isDesktopPointer || el.dataset.tiltBound) return;
    el.dataset.tiltBound = "1";
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--mx", x + "px");
      el.style.setProperty("--my", y + "px");
      if (maxTilt > 0) {
        const rx = ((y / r.height) - 0.5) * -maxTilt;
        const ry = ((x / r.width) - 0.5) * maxTilt;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      }
    });
    el.addEventListener("mouseleave", () => {
      if (maxTilt > 0) el.style.transform = "";
    });
  }

  function bindAllTiltCards() {
    $$(".niche-card, .pillar-card").forEach((c) => attachInteractiveCard(c, 3.5));
    $$(".pkg-card").forEach((c) => attachInteractiveCard(c, 3));
    $$(".case-card").forEach((c) => attachInteractiveCard(c, 4.5));
  }
  bindAllTiltCards();

  if (isDesktopPointer) {
    $$(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // ============================================================
  // SECTION 02: Interactive Before / After Curtain
  // ============================================================
  const baTabsWrap = $("#baTabs");
  const baStage = $("#baStage");
  const baBeforeImg = $("#baBeforeImg");
  const baAfterImg = $("#baAfterImg");
  const baAfterWrap = $("#baAfterWrap");
  const baDivider = $("#baDivider");
  const baBeforeBadge = $("#baBeforeBadge");
  const baAfterBadge = $("#baAfterBadge");
  const baTitle = $("#baTitle");
  const baDesc = $("#baDesc");
  const baSpecs = $("#baSpecs");
  const baOpenCaseBtn = $("#baOpenCaseBtn");
  const baHint = $("#baHint");

  let baPct = 50;
  let baDragging = false;
  let baSwept = false;

  function setBaPosition(pct) {
    baPct = Math.max(4, Math.min(96, pct));
    baAfterWrap.style.clipPath = `inset(0 0 0 ${baPct}%)`;
    baDivider.style.left = `${baPct}%`;
    if (baStage) baStage.setAttribute("aria-valuenow", String(Math.round(baPct)));
  }

  function selectBaItem(id) {
    const item = DATA.beforeAfter.find((x) => x.id === id) || DATA.beforeAfter[0];
    $$(".ba-tab", baTabsWrap).forEach((t) => t.classList.toggle("active", t.dataset.id === item.id));
    baBeforeImg.src = item.beforeImg;
    baAfterImg.src = item.afterImg;
    baBeforeBadge.textContent = item.beforeLabel;
    baAfterBadge.textContent = item.afterLabel;
    baTitle.textContent = item.title;
    baDesc.textContent = item.desc;
    baSpecs.innerHTML = item.specs
      .map((s) => `<div><div class="ba-spec-k">${s.k}</div><div class="ba-spec-v">${s.v}</div></div>`)
      .join("");
    baOpenCaseBtn.dataset.caseId = item.caseSlug;
    setBaPosition(48);
  }

  if (baTabsWrap && baStage) {
    baTabsWrap.innerHTML = DATA.beforeAfter
      .map(
        (item) => `
      <button type="button" class="ba-tab" data-id="${item.id}">
        <div class="ba-tab-left">
          <span class="ba-tab-num">${item.index}</span>
          <span class="ba-tab-name">${item.tab}</span>
        </div>
        <span class="ba-tab-niche">${item.niche.split("·")[0].trim()}</span>
      </button>`
      )
      .join("");

    baTabsWrap.addEventListener("click", (e) => {
      const tab = e.target.closest(".ba-tab");
      if (tab) selectBaItem(tab.dataset.id);
    });

    selectBaItem(DATA.beforeAfter[0].id);

    function updateFromClientX(clientX) {
      const rect = baStage.getBoundingClientRect();
      setBaPosition(((clientX - rect.left) / rect.width) * 100);
      if (baHint) baHint.style.opacity = "0";
    }

    baStage.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      baDragging = true;
      baStage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    baStage.addEventListener("pointermove", (e) => { if (baDragging) updateFromClientX(e.clientX); });
    baStage.addEventListener("pointerup", () => { baDragging = false; });
    baStage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setBaPosition(baPct - 5);
      if (e.key === "ArrowRight") setBaPosition(baPct + 5);
    });

    const baObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !baSwept) {
          baSwept = true;
          let start = null;
          function animateSweep(ts) {
            if (!start) start = ts;
            const p = Math.min(1, (ts - start) / 1400);
            if (!baDragging) setBaPosition(50 + Math.sin(p * Math.PI * 2) * 20);
            if (p < 1 && !baDragging) requestAnimationFrame(animateSweep);
          }
          requestAnimationFrame(animateSweep);
          baObserver.disconnect();
        }
      },
      { threshold: 0.45 }
    );
    baObserver.observe(baStage);

    baOpenCaseBtn.addEventListener("click", () => openLightboxById(baOpenCaseBtn.dataset.caseId));
  }

  // ============================================================
  // SECTION 02: 16 Cases Grid
  // ============================================================
  const filterBar = $("#filterBar");
  const casesGrid = $("#casesGrid");
  let activeCategory = "all";

  let filterPillBg = null;

  function moveFilterPill() {
    if (!filterBar || !filterPillBg) return;
    const activeBtn = $(".filter-btn.active", filterBar);
    if (!activeBtn) return;
    const bRect = filterBar.getBoundingClientRect();
    const aRect = activeBtn.getBoundingClientRect();
    filterPillBg.style.width = `${aRect.width}px`;
    filterPillBg.style.height = `${aRect.height}px`;
    filterPillBg.style.transform = `translate3d(${aRect.left - bRect.left}px, ${aRect.top - bRect.top}px, 0)`;
    filterPillBg.style.opacity = "1";
  }

  function renderFilters() {
    if (!filterBar) return;
    if (!filterBar.dataset.built) {
      filterBar.innerHTML =
        `<span class="filter-pill-bg" aria-hidden="true"></span>` +
        DATA.categories
          .map((c) => {
            const count = c.id === "all" ? DATA.cases.length : DATA.cases.filter((x) => x.category === c.id).length;
            return `<button type="button" class="filter-btn ${c.id === activeCategory ? "active" : ""}" data-cat="${c.id}">${c.label} <span class="cnt">${count}</span></button>`;
          })
          .join("");
      filterBar.dataset.built = "1";
      filterPillBg = $(".filter-pill-bg", filterBar);
      window.addEventListener("resize", moveFilterPill);
    } else {
      $$(".filter-btn", filterBar).forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.cat === activeCategory);
      });
    }
    requestAnimationFrame(moveFilterPill);
  }

  function renderCases(animateBlur = false) {
    if (!casesGrid) return;
    const list = activeCategory === "all" ? DATA.cases : DATA.cases.filter((c) => c.category === activeCategory);
    casesGrid.classList.remove("has-hover");
    casesGrid.innerHTML = list
      .map(
        (c, i) => `
      <article class="case-card ${animateBlur ? "blur-enter" : ""}" style="${animateBlur ? `animation-delay:${Math.min(i * 35, 320)}ms` : ""}" data-id="${c.id}" tabindex="0" role="button" aria-label="Смотреть кейс ${c.title}">
        <div class="case-media">
          <img src="${c.poster}" alt="${c.title}" loading="lazy" decoding="async" />
          <video muted loop playsinline preload="none" data-src="${c.video}"></video>
          <div class="case-top-bar">
            <span class="case-tag">${c.categoryLabel}</span>
            <span class="case-rec-dot">LIVE</span>
            <span class="case-tag">${c.duration}</span>
          </div>
          <div class="case-play-dot" aria-hidden="true">
            <svg width="11" height="13" viewBox="0 0 12 14" fill="currentColor"><path d="M1 1.2L11 7L1 12.8V1.2Z"/></svg>
          </div>
        </div>
        <div class="case-meta-row">
          <span class="case-num">${c.num} / ${String(DATA.cases.length).padStart(2, "0")}</span>
          <span class="case-price">${c.priceHint}</span>
        </div>
        <h3 class="case-title">${c.title}</h3>
        <p class="case-sub">${c.subtitle}</p>
      </article>`
      )
      .join("");

    const cardEls = $$(".case-card", casesGrid);
    const cascadeObs = !animateBlur
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const idx = Number(el.dataset.idx || 0);
            el.style.transitionDelay = `${(idx % 4) * 65}ms`;
            el.classList.remove("cascade-wait");
            el.classList.add("cascade-in");
            setTimeout(() => { el.style.transitionDelay = ""; }, 900);
            cascadeObs.unobserve(el);
          });
        }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" })
      : null;

    cardEls.forEach((card, idx) => {
      card.dataset.idx = String(idx);
      if (cascadeObs) {
        card.classList.add("cascade-wait");
        cascadeObs.observe(card);
      }
      const video = $("video", card);
      card.addEventListener("mouseenter", () => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        if (!video.src) video.src = video.dataset.src;
        video.play().then(() => card.classList.add("is-playing")).catch(() => {});
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-playing");
        video.pause();
      });
      card.addEventListener("click", () => openLightboxById(card.dataset.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightboxById(card.dataset.id); }
      });
      attachInteractiveCard(card, 4.5);
    });
  }

  if (filterBar) {
    renderFilters();
    renderCases(false);
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      renderFilters();
      renderCases(true);
    });
  }

  // ============================================================
  // Fullscreen Reels Cinema Lightbox
  // ============================================================
  const lightbox = $("#lightbox");
  const lbVideoWrap = $(".lb-video-wrap");
  const lbVideo = $("#lbVideo");
  const lbSpinner = $("#lbSpinner");
  const lbProgress = $("#lbProgress");
  const lbProgressFill = $("#lbProgressFill");
  const lbTime = $("#lbTime");
  const lbPlayBtn = $("#lbPlayBtn");
  const lbMuteBtn = $("#lbMuteBtn");
  const lbVolume = $("#lbVolume");
  const lbFullscreenBtn = $("#lbFullscreenBtn");
  const lbCloseBtn = $("#lbCloseBtn");
  const lbPrevBtn = $("#lbPrevBtn");
  const lbNextBtn = $("#lbNextBtn");

  let savedVolume = Number(localStorage.getItem("salty_volume"));
  if (!Number.isFinite(savedVolume) || savedVolume < 0 || savedVolume > 1) savedVolume = 0.85;
  let lastNonZeroVolume = savedVolume > 0 ? savedVolume : 0.85;

  function syncVolumeUI() {
    const effective = lbVideo.muted ? 0 : lbVideo.volume;
    const pct = Math.round(effective * 100);
    if (lbVolume) {
      lbVolume.value = String(effective);
      lbVolume.style.setProperty("--vol-pct", pct + "%");
    }
    if (lbMuteBtn) {
      lbMuteBtn.classList.toggle("is-muted", lbVideo.muted || lbVideo.volume === 0);
    }
  }

  const lbIndex = $("#lbIndex");
  const lbCategory = $("#lbCategory");
  const lbTitle = $("#lbTitle");
  const lbSub = $("#lbSub");
  const lbTask = $("#lbTask");
  const lbResult = $("#lbResult");
  const lbDuration = $("#lbDuration");
  const lbPrice = $("#lbPrice");
  const lbTgBtn = $("#lbTgBtn");

  let lbCurrentIdx = 0;

  function fmtSec(sec) {
    if (!Number.isFinite(sec)) return "00:00";
    return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  }

  function loadLightboxIndex(idx) {
    const list = DATA.cases;
    lbCurrentIdx = (idx + list.length) % list.length;
    const item = list[lbCurrentIdx];

    lbIndex.textContent = `${item.num} / ${String(list.length).padStart(2, "0")}`;
    lbCategory.textContent = item.categoryLabel;
    lbTitle.textContent = item.title;
    lbSub.textContent = item.subtitle;
    lbTask.textContent = item.task;
    lbResult.textContent = item.result;
    lbDuration.textContent = item.duration;
    if (lbPrice) lbPrice.textContent = item.priceHint;

    lbTgBtn.href = DATA.telegramUrl;

    if (lbSpinner) lbSpinner.classList.add("is-loading");
    lbVideo.poster = item.poster;
    lbVideo.src = item.video;
    lbVideo.load();
    lbVideo.volume = savedVolume;
    lbVideo.muted = savedVolume === 0;
    syncVolumeUI();
    lbPlayBtn.textContent = "ПАУЗА";
    lbProgressFill.style.width = "0%";

    lbVideo.play().catch(() => {
      lbVideo.muted = true;
      syncVolumeUI();
      lbVideo.play().catch(() => {});
    });
  }

  function openLightboxById(id) {
    isLightboxOpen = true;
    pauseHeroBg();
    const idx = DATA.cases.findIndex((c) => c.id === id);
    loadLightboxIndex(idx >= 0 ? idx : 0);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeLightbox() {
    isLightboxOpen = false;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    }
    if (lbVideoWrap) lbVideoWrap.classList.remove("is-mobile-fs");
    if (lightbox) lightbox.classList.remove("is-mobile-fs-open");
    if (lbFullscreenBtn) lbFullscreenBtn.classList.remove("is-fs");
    if (lbSpinner) lbSpinner.classList.remove("is-loading");
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lbVideo.load();
    resumeHeroBgIfVisible();
  }

  function toggleFullscreen() {
    const isTouchOrMobile = window.innerWidth <= 920 || window.matchMedia("(hover: none)").matches;
    if (isTouchOrMobile && lbVideoWrap) {
      const active = lbVideoWrap.classList.toggle("is-mobile-fs");
      if (lightbox) lightbox.classList.toggle("is-mobile-fs-open", active);
      if (lbFullscreenBtn) lbFullscreenBtn.classList.toggle("is-fs", active);
      return;
    }

    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    } else if (lbVideoWrap && (lbVideoWrap.requestFullscreen || lbVideoWrap.webkitRequestFullscreen)) {
      (lbVideoWrap.requestFullscreen || lbVideoWrap.webkitRequestFullscreen).call(lbVideoWrap);
    } else if (lbVideoWrap) {
      const active = lbVideoWrap.classList.toggle("is-mobile-fs");
      if (lightbox) lightbox.classList.toggle("is-mobile-fs-open", active);
      if (lbFullscreenBtn) lbFullscreenBtn.classList.toggle("is-fs", active);
    }
  }

  if (lightbox) {
    lbCloseBtn.addEventListener("click", closeLightbox);
    lbPrevBtn.addEventListener("click", () => loadLightboxIndex(lbCurrentIdx - 1));
    lbNextBtn.addEventListener("click", () => loadLightboxIndex(lbCurrentIdx + 1));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });

    function togglePlay() {
      if (lbVideo.paused) { lbVideo.play(); lbPlayBtn.textContent = "ПАУЗА"; }
      else { lbVideo.pause(); lbPlayBtn.textContent = "ИГРАТЬ"; }
    }
    lbVideo.addEventListener("click", togglePlay);
    lbPlayBtn.addEventListener("click", togglePlay);
    lbMuteBtn.addEventListener("click", () => {
      if (lbVideo.muted || lbVideo.volume === 0) {
        lbVideo.muted = false;
        lbVideo.volume = lastNonZeroVolume || 0.85;
        savedVolume = lbVideo.volume;
      } else {
        lastNonZeroVolume = lbVideo.volume;
        lbVideo.muted = true;
      }
      localStorage.setItem("salty_volume", String(lbVideo.muted ? 0 : lbVideo.volume));
      syncVolumeUI();
    });

    if (lbVolume) {
      lbVolume.addEventListener("input", () => {
        const v = Number(lbVolume.value);
        lbVideo.volume = v;
        lbVideo.muted = v === 0;
        if (v > 0) lastNonZeroVolume = v;
        savedVolume = v;
        localStorage.setItem("salty_volume", String(v));
        syncVolumeUI();
      });
    }

    if (lbFullscreenBtn) {
      lbFullscreenBtn.addEventListener("click", toggleFullscreen);
      const syncFs = () => {
        const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        lbFullscreenBtn.classList.toggle("is-fs", active);
      };
      document.addEventListener("fullscreenchange", syncFs);
      document.addEventListener("webkitfullscreenchange", syncFs);
    }
    lbVideo.addEventListener("waiting", () => { if (lbSpinner) lbSpinner.classList.add("is-loading"); });
    lbVideo.addEventListener("stalled", () => { if (lbSpinner) lbSpinner.classList.add("is-loading"); });
    lbVideo.addEventListener("playing", () => { if (lbSpinner) lbSpinner.classList.remove("is-loading"); });
    lbVideo.addEventListener("canplay", () => { if (lbSpinner) lbSpinner.classList.remove("is-loading"); });
    lbVideo.addEventListener("error", () => { if (lbSpinner) lbSpinner.classList.remove("is-loading"); });
    lbVideo.addEventListener("timeupdate", () => {
      const pct = lbVideo.duration ? (lbVideo.currentTime / lbVideo.duration) * 100 : 0;
      lbProgressFill.style.width = pct + "%";
      lbTime.textContent = `${fmtSec(lbVideo.currentTime)} / ${fmtSec(lbVideo.duration)}`;
    });
    lbProgress.addEventListener("click", (e) => {
      const rect = lbProgress.getBoundingClientRect();
      if (lbVideo.duration) lbVideo.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * lbVideo.duration;
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") loadLightboxIndex(lbCurrentIdx - 1);
      if (e.key === "ArrowRight") loadLightboxIndex(lbCurrentIdx + 1);
      if (e.key === " ") { e.preventDefault(); togglePlay(); }
      if (e.key === "f" || e.key === "F" || e.key === "а" || e.key === "А") { toggleFullscreen(); }
      if (e.key === "m" || e.key === "M" || e.key === "ь" || e.key === "Ь") { lbMuteBtn.click(); }
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const delta = e.key === "ArrowUp" ? 0.1 : -0.1;
        const next = Math.max(0, Math.min(1, Math.round(((lbVideo.muted ? 0 : lbVideo.volume) + delta) * 100) / 100));
        lbVideo.volume = next;
        lbVideo.muted = next === 0;
        if (next > 0) lastNonZeroVolume = next;
        savedVolume = next;
        localStorage.setItem("salty_volume", String(next));
        syncVolumeUI();
      }
    });
  }

  // ============================================================
  // SECTION 06: FAQ Accordion
  // ============================================================
  const faqList = $("#faqList");
  if (faqList) {
    faqList.innerHTML = DATA.faq
      .map(
        (item, i) => `
      <div class="faq-item ${i === 0 ? "open" : ""}">
        <button type="button" class="faq-q" aria-expanded="${i === 0 ? "true" : "false"}">
          <span>${item.q}</span>
          <span class="faq-icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-a-wrap"><div class="faq-a"><p>${item.a}</p></div></div>
      </div>`
      )
      .join("");

    faqList.addEventListener("click", (e) => {
      const qBtn = e.target.closest(".faq-q");
      if (!qBtn) return;
      const item = qBtn.closest(".faq-item");
      const wasOpen = item.classList.contains("open");
      $$(".faq-item", faqList).forEach((el) => {
        el.classList.remove("open");
        $(".faq-q", el).setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        qBtn.setAttribute("aria-expanded", "true");
      }
    });
  }

  onScroll();

  // ---------- Director's Live Hero Timecode (24fps) ----------
  const heroLiveTc = $("#heroLiveTc");
  if (heroLiveTc) {
    let frame = 0;
    setInterval(() => {
      if (window.scrollY > window.innerHeight) return;
      frame = (frame + 1) % (24 * 3600);
      const ff = String(frame % 24).padStart(2, "0");
      const totalSec = Math.floor(frame / 24);
      const ss = String(totalSec % 60).padStart(2, "0");
      const mm = String(Math.floor(totalSec / 60) % 60).padStart(2, "0");
      heroLiveTc.textContent = `00:${mm}:${ss}:${ff}`;
    }, 42);
  }

  // ---------- Kinetic Background Watermark Parallax ----------
  const watermarks = $$(".kinetic-watermark");
  if (watermarks.length) {
    function updateWatermarks() {
      const vh = window.innerHeight;
      watermarks.forEach((wm) => {
        const rect = wm.parentElement.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        if (wm.parentElement.id === "final-cta") {
          const footerProgress = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, rect.height)));
          const shift = (1 - footerProgress) * 90;
          wm.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
        } else {
          const dir = Number(wm.dataset.wmDir || -1);
          const shift = ((vh - rect.top) / (vh + rect.height) - 0.5) * 160 * dir;
          wm.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
        }
      });
    }
    window.addEventListener("scroll", updateWatermarks, { passive: true });
    updateWatermarks();
  }

  // ---------- Proximity Specular Border Glow (Linear / Stripe style) ----------
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const glowGrids = $$(".niches-grid, .process-grid, .packages-grid, .studio-pillars");
    glowGrids.forEach((grid) => {
      const cards = $$(".niche-card, .process-step, .pkg-card:not(.featured), .pillar-card", grid);
      grid.addEventListener("mousemove", (e) => {
        cards.forEach((card) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--px", `${e.clientX - r.left}px`);
          card.style.setProperty("--py", `${e.clientY - r.top}px`);
          card.style.setProperty("--p-op", "1");
        });
      });
      grid.addEventListener("mouseleave", () => {
        cards.forEach((card) => card.style.setProperty("--p-op", "0"));
      });
    });
  }

  // ============================================================
  // 10 SIGNATURE INTERACTIVE DETAILS
  // (Sui · Avalanche · Aave · Injective · Celestia · Berachain · Hyperliquid · Starknet)
  // ============================================================

  // 1. SUI — Liquid Click Ripple & Header Glass Caustic Sheen
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".btn, .filter-pill, .ba-tab, .play-reel-btn");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "sui-ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 680);
  });

  const siteHeaderEl = $("#siteHeader");
  if (siteHeaderEl && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    siteHeaderEl.addEventListener("mousemove", (e) => {
      const inner = $(".header-inner", siteHeaderEl);
      if (!inner) return;
      const r = inner.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      inner.style.setProperty("--hx", `${pct.toFixed(1)}%`);
    });
  }

  // 3. AAVE — Smooth Sliding Pill for Before/After Tabs
  const baTabsEl = $("#baTabs");
  if (baTabsEl) {
    const baPill = document.createElement("span");
    baPill.className = "ba-tab-pill";
    baPill.setAttribute("aria-hidden", "true");
    baTabsEl.prepend(baPill);
    baTabsEl.classList.add("has-pill");

    function moveBaPill() {
      const activeTab = $(".ba-tab.active", baTabsEl);
      if (!activeTab) return;
      baPill.style.width = `${activeTab.offsetWidth}px`;
      baPill.style.height = `${activeTab.offsetHeight}px`;
      baPill.style.transform = `translate3d(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px, 0)`;
      baPill.style.opacity = "1";
    }

    baTabsEl.addEventListener("click", () => requestAnimationFrame(moveBaPill));
    window.addEventListener("resize", moveBaPill);
    setTimeout(moveBaPill, 60);
  }

  // 4. INJECTIVE — Interactive Architectural Dot-Matrix Grid Canvas
  const dotCanvases = $$(".dot-matrix-canvas");
  if (dotCanvases.length && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    dotCanvases.forEach((canvas) => {
      const section = canvas.parentElement;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      let width = 0;
      let height = 0;
      let mx = -9999;
      let my = -9999;
      let rafId = null;

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = section.clientWidth;
        height = section.clientHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
      }

      function draw() {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const baseColor = isDark ? "rgba(245, 244, 240, 0.11)" : "rgba(17, 17, 17, 0.09)";
        const gap = 36;
        const radius = 175;
        const activePts = [];
        for (let x = 22; x < width; x += gap) {
          for (let y = 22; y < height; y += gap) {
            const dx = x - mx;
            const dy = y - my;
            const dist = Math.hypot(dx, dy);
            if (dist < radius) {
              const t = 1 - dist / radius;
              const r = 1.15 + t * 1.45;
              if (dist < 115) activePts.push({ x, y, t });
              ctx.fillStyle = `rgba(200, 85, 46, ${(0.14 + t * 0.52).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = baseColor;
              ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
            }
          }
        }
        // Injective #2: subtle constellation threads between nearest active nodes
        if (activePts.length > 1) {
          ctx.lineWidth = 0.7;
          for (let i = 0; i < activePts.length; i++) {
            for (let j = i + 1; j < activePts.length; j++) {
              const d = Math.hypot(activePts[i].x - activePts[j].x, activePts[i].y - activePts[j].y);
              if (d <= gap * 1.5) {
                const alpha = Math.min(activePts[i].t, activePts[j].t) * 0.28;
                ctx.strokeStyle = `rgba(200, 85, 46, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(activePts[i].x, activePts[i].y);
                ctx.lineTo(activePts[j].x, activePts[j].y);
                ctx.stroke();
              }
            }
          }
        }
      }

      function scheduleDraw() {
        if (!rafId) rafId = requestAnimationFrame(draw);
      }

      section.addEventListener("mousemove", (e) => {
        const rect = section.getBoundingClientRect();
        mx = e.clientX - rect.left;
        my = e.clientY - rect.top;
        scheduleDraw();
      });

      section.addEventListener("mouseleave", () => {
        mx = -9999;
        my = -9999;
        scheduleDraw();
      });

      const themeBtn = $("#themeToggle");
      if (themeBtn) themeBtn.addEventListener("click", () => setTimeout(scheduleDraw, 40));

      window.addEventListener("resize", resize);
      resize();
    });
  }

  // 5. CELESTIA — Inject Modular Corner Crosshairs (+)
  $$(".celestia-frame").forEach((frame) => {
    ["tl", "tr", "bl", "br"].forEach((pos) => {
      const tick = document.createElement("span");
      tick.className = `celestia-tick ${pos}`;
      tick.setAttribute("aria-hidden", "true");
      frame.appendChild(tick);
    });
  });

  // 7. BERACHAIN — Squishy Spring & Warm Spark Burst on Copy + Theme Toggle
  function spawnBeraSparks(el, count = 14) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ["#C8552E", "#DF6A42", "#111111", "#E7A388"];
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "bera-spark";
      spark.style.left = `${cx}px`;
      spark.style.top = `${cy}px`;
      spark.style.background = colors[i % colors.length];
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 32 + Math.random() * 40;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 10;

      spark.animate(
        [
          { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
          { transform: `translate(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px)) scale(0.2)`, opacity: 0 },
        ],
        { duration: 520 + Math.random() * 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      );
      setTimeout(() => spark.remove(), 750);
    }
  }

  $$("[data-copy-tg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.remove("bera-pop");
      void btn.offsetWidth;
      btn.classList.add("bera-pop");
      spawnBeraSparks(btn, 14);
    });
  });

  const beraThemeBtn = $("#themeToggle");
  if (beraThemeBtn) {
    beraThemeBtn.addEventListener("click", () => spawnBeraSparks(beraThemeBtn, 10));
  }

  // 8. HYPERLIQUID — Floating Telemetry Capsule, Percentage & Vertical Section Rail
  const hyperDock = $("#hyperDock");
  const hyperLabel = $("#hyperLabel");
  const hyperPct = $("#hyperPct");
  const hyperRingFg = $("#hyperRingFg");
  const hyperTopBtn = $("#hyperTopBtn");
  const sectionRail = $("#sectionRail");
  const railDots = sectionRail ? $$(".rail-dot", sectionRail) : [];

  if (hyperDock && hyperLabel && hyperRingFg) {
    const sectionsMap = [
      { id: "top", label: "00 / 07 · ШОУРИЛ" },
      { id: "before-after", label: "01 / 07 · ДО / ПОСЛЕ" },
      { id: "niches", label: "02 / 07 · НИШИ" },
      { id: "portfolio", label: "03 / 07 · КЕЙСЫ" },
      { id: "comparison", label: "04 / 07 · ПОДХОД" },
      { id: "process", label: "05 / 07 · ПРОЦЕСС" },
      { id: "pricing", label: "06 / 07 · ПРАЙС" },
      { id: "faq", label: "07 / 07 · FAQ" },
    ];
    const ringLen = 81.68;
    let currentSectionIdx = 0;

    function updateHyperDock() {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, y / maxScroll));
      const isVisible = y > 360;
      hyperDock.classList.toggle("visible", isVisible);
      if (sectionRail) sectionRail.classList.toggle("visible", isVisible);
      hyperRingFg.style.strokeDashoffset = (ringLen * (1 - pct)).toFixed(2);
      if (hyperPct) hyperPct.textContent = `${Math.round(pct * 100)}%`;

      let activeIdx = 0;
      const probe = y + window.innerHeight * 0.38;
      for (let i = 1; i < sectionsMap.length; i++) {
        const el = document.getElementById(sectionsMap[i].id);
        if (el && el.offsetTop <= probe) activeIdx = i;
      }
      currentSectionIdx = activeIdx;
      const currentLabel = sectionsMap[activeIdx].label;
      if (hyperLabel.textContent !== currentLabel) hyperLabel.textContent = currentLabel;

      const activeId = sectionsMap[activeIdx].id;
      railDots.forEach((dot) => dot.classList.toggle("active", dot.dataset.railId === activeId));
    }

    window.addEventListener("scroll", updateHyperDock, { passive: true });
    updateHyperDock();

    hyperLabel.addEventListener("click", () => {
      const nextIdx = (currentSectionIdx + 1) % sectionsMap.length;
      const target = document.getElementById(sectionsMap[nextIdx].id);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (hyperTopBtn) {
      hyperTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // 9. STARKNET — Subtle 3D Tilt, Soft Specular Glare & One-Shot Scan Glint
  const portfolioGridEl = $("#portfolioGrid");
  if (portfolioGridEl && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let activeCard = null;
    portfolioGridEl.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".case-card");
      if (activeCard && activeCard !== card) {
        activeCard.style.transform = "";
      }
      activeCard = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const rx = (-ny * 6).toFixed(2);
      const ry = (nx * 6).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      const media = $(".case-media", card);
      if (media) {
        media.style.setProperty("--tx", `${((nx + 0.5) * 100).toFixed(1)}%`);
        media.style.setProperty("--ty", `${((ny + 0.5) * 100).toFixed(1)}%`);
        if (!media.dataset.scanned) {
          media.dataset.scanned = "1";
          const flash = document.createElement("span");
          flash.className = "case-scan-flash";
          flash.setAttribute("aria-hidden", "true");
          media.appendChild(flash);
          setTimeout(() => flash.remove(), 1150);
        }
      }
    });
    portfolioGridEl.addEventListener("mouseleave", () => {
      if (activeCard) {
        activeCard.style.transform = "";
        activeCard = null;
      }
    });
  }

  // 10. SOLANA — Smooth Scroll Depth Parallax on Fan Deck
  const fanDeckEl = $(".fan-deck-card");
  if (fanDeckEl && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    function updateFanParallax() {
      const rect = fanDeckEl.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const shift = ((vh - rect.top) / (vh + rect.height) - 0.5) * -22;
      fanDeckEl.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
    window.addEventListener("scroll", updateFanParallax, { passive: true });
    updateFanParallax();
  }
})();
