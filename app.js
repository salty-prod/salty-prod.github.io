// ==========================================================================
// SALTY STUDIO v7 — MILANO BIANCO Choreography & Interaction Engine
// Lenis Smooth Scroll + GSAP ScrollTrigger + 4 WebGL/GLSL Engines + Tilt/Magnetic
// ==========================================================================
import {
  initHeroCinema,
  initShowcaseCinema,
  initCompareGLSL,
  initProcessExplodedRig
} from './webgl-engine.js?v=portal-17';

const DATA = window.SALTY_DATA;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

// Pre-filled Telegram deep-link builder (business tone, always starts with "Здравствуйте!")
const TG_PRESETS = {
  general: 'Здравствуйте! Хочу обсудить AI-ролик для своего объекта. Подскажите по идеям, срокам и стоимости?',
  pilot: 'Здравствуйте! Хочу посмотреть уровень на своём объекте — готов скинуть фото/рендер для короткого тестового фрагмента до 10 сек.'
};

function buildTgUrl(text) {
  const base = DATA.telegramUrl || 'https://t.me/saltybar';
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

// Safe Yandex Metrika goal tracker (no-op if blocked by adblocker)
function trackGoal(name, params = {}) {
  try {
    if (typeof window.ym === 'function') {
      window.ym(115082069, 'reachGoal', name, params);
    }
  } catch { /* ignore */ }
}

// Smooth Linear/Apple-style sliding capsule indicator for segmented controls & tablists
function createSlidingIndicator(container, getActive) {
  if (!container) return () => {};
  const pill = document.createElement('span');
  pill.className = 'sliding-indicator';
  pill.setAttribute('aria-hidden', 'true');
  container.prepend(pill);
  container.classList.add('has-indicator');

  const update = (instant = false) => {
    const active = getActive();
    if (!active) {
      pill.style.opacity = '0';
      return;
    }
    if (instant) pill.style.transition = 'none';
    const x = active.offsetLeft;
    const y = active.offsetTop;
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.height = `${active.offsetHeight}px`;
    pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    pill.style.opacity = '1';
    if (instant) {
      void pill.offsetWidth;
      pill.style.transition = '';
    }
  };

  const ro = new ResizeObserver(() => update(true));
  ro.observe(container);
  if (document.fonts?.ready) document.fonts.ready.then(() => update(true));
  requestAnimationFrame(() => update(true));
  return () => update(false);
}

// Blur-masked crossfade for crisp text swaps
function triggerBlurSwap(el) {
  if (!el || REDUCED_MOTION) return;
  el.classList.remove('is-crossfade');
  void el.offsetWidth;
  el.classList.add('is-crossfade');
}

if (hasGSAP) {
  window.gsap.registerPlugin(window.ScrollTrigger);
}

// 6 Flagship Showcase Works (чистые русские названия тем, без упоминания сторонних студий)
const SHOWCASE_CONFIG = [
  { id: 'kelo-residence', giant: 'КЕЛО' },
  { id: 'marble-minimal', giant: 'МРАМОР' },
  { id: 'kres-l75', giant: 'ШАЛЕ' },
  { id: 'telei-build', giant: 'КУХНЯ' },
  { id: 'villa-interior', giant: 'ВИЛЛА' },
  { id: 'shader-toggle', giant: 'ШЕЙДЕР' }
];

const SHOWCASE_ITEMS = SHOWCASE_CONFIG.map((cfg) => {
  const found = DATA.cases.find((c) => c.id === cfg.id);
  return found
    ? {
        ...found,
        giant: cfg.giant,
        phonePoster: `./assets/posters/phone/${cfg.id}.jpg?v=phone-1`,
        phoneVideo: `./assets/videos/preview/${cfg.id}.mp4?v=phone-1`
      }
    : null;
}).filter(Boolean);

const PROCESS_STEPS = [
  {
    num: '01 / 04',
    time: 'День 0',
    title: 'Исходники и замысел',
    desc: 'Скидываете фото объекта, 3D-рендеры или чертежи в Telegram. За 15 минут придумываю визуальный хук, который зацепит с первой секунды.',
    hud: 'ЭТАП 01 · ФИКСАЦИЯ ГЕОМЕТРИИ'
  },
  {
    num: '02 / 04',
    time: 'День 1',
    title: 'Ключевые кадры',
    desc: 'Собираю фотореалистичную раскадровку с точным светом, материалами и ракурсом. Вы утверждаете каждый кадр ещё до запуска видео.',
    hud: 'ЭТАП 02 · КЛЮЧЕВЫЕ КАДРЫ'
  },
  {
    num: '03 / 04',
    time: 'День 2–3',
    title: 'Движение и звук',
    desc: 'Оживляю сцены с естественной физикой камеры, добавляю объёмный саунд-дизайн, звук огня, шагов и деликатную типографику.',
    hud: 'ЭТАП 03 · ДВИЖЕНИЕ И ЗВУК'
  },
  {
    num: '04 / 04',
    time: 'Финал',
    title: 'Чистый мастер',
    desc: 'Сдаю готовые файлы 9:16 и 16:9 (включая 60 к/с) без водяных знаков — сразу готовые под сайт, Reels, рекламу и экраны в офисе продаж.',
    hud: 'ЭТАП 04 · ГОТОВЫЙ МАСТЕР'
  }
];

// Прозрачные пакеты (4 формата по нарастанию, акцентный пакет на 3 ролика)
const PRICING_TIERS = [
  {
    tag: 'Быстрый формат',
    timeline: '1–2\u00A0дня',
    name: 'Короткий ролик',
    lead: 'Динамичный ролик для охватов и рекламы: До\u00A0→\u00A0После, оживление 3D-макета или быстрая смена стилей.',
    price: '2\u00A0500\u00A0₽',
    priceNote: '7–15\u00A0сек · 9:16 Full HD / цикл',
    items: [
      'Формат <strong>До\u00A0→\u00A0После</strong>, 3D-шейдер или смена эстетик',
      'Точная фиксация ракурса, фасада и геометрии',
      'Согласование ключевых кадров до анимации',
      'Саунд-дизайн и чистый мастер за 1–2\u00A0дня'
    ],
    cta: 'Заказать короткий ролик ↗',
    tgText: 'Здравствуйте! Интересует «Короткий ролик» (7–15 сек, 2 500 ₽). Готов скинуть исходники объекта.'
  },
  {
    tag: 'Полноценный',
    timeline: '2–4\u00A0дня',
    name: 'Флагманский ролик',
    lead: 'Один сильный имиджевый или рекламный ролик в закреп профиля, на главный экран сайта или в рекламу.',
    price: 'от 4\u00A0000\u00A0₽',
    priceNote: '25–45\u00A0сек · до 90\u00A0сек — от\u00A06\u00A0000\u00A0₽',
    items: [
      'Таймлапс стройки, атмосферный тур или 3D-разрез',
      'Сюжетный ролик до 60–90\u00A0сек (от\u00A06\u00A0000\u00A0₽)',
      'Озвучка, саунд-дизайн и 1 круг правок в рамках ТЗ',
      'Сдача готового мастера за 2–4\u00A0дня'
    ],
    cta: 'Обсудить 1 ролик ↗',
    tgText: 'Здравствуйте! Интересует «Флагманский ролик» (от 4 000 ₽). Расскажу про объект и задачу.'
  },
  {
    tag: 'Выгода · Хит',
    featured: true,
    timeline: '5–7\u00A0дней',
    name: 'Пакет · 3\u00A0ролика',
    lead: 'Пробный пакет для нового клиента: соберу 3 разных формата для теста на вашей аудитории дешевле, чем по отдельности.',
    price: '8\u00A0500\u00A0₽',
    priceNote: '3 ролика · ≈\u00A02\u00A0830\u00A0₽ за видео',
    items: [
      '<strong>2 коротких ролика</strong> (7–15\u00A0сек: До\u00A0→\u00A0После / хуки)',
      '<strong>1 полноценный ролик</strong> (25–40\u00A0сек)',
      'Согласование ключевых кадров до анимации',
      'Озвучка, саунд-дизайн, титры и 1 круг правок'
    ],
    cta: 'Заказать пакет ↗',
    tgText: 'Здравствуйте! Хочу взять «Пакет · 3 ролика» (8 500 ₽) на тест для своего проекта.'
  },
  {
    tag: 'Бизнесу · −20%',
    timeline: 'Ежемесячно',
    name: 'Поток контента',
    lead: 'Системный выпуск 10 полноценных роликов в месяц для стабильного роста охватов и заявок в вашей нише.',
    price: '32\u00A0000\u00A0₽',
    priceNote: '10 роликов / мес · 3\u00A0200\u00A0₽ за видео',
    items: [
      '10 полноценных роликов (таймлапсы, До/После, обзоры)',
      'Разработка контент-плана и сценариев',
      'Приоритет в производстве и ритмичная сдача',
      'Адаптация концовок под ваши акции и кодовые слова'
    ],
    cta: 'Обсудить 10 роликов ↗',
    tgText: 'Здравствуйте! Интересует «Поток контента» (10 роликов/мес, 32 000 ₽). Хочу обсудить регулярный выпуск.'
  }
];

const EXTRA_FAQ = [
  {
    q: 'Как проходит оплата и какие гарантии, что результат совпадёт с ожиданиями?',
    a: 'Сначала вы утверждаете статичные ключевые кадры с точным светом и геометрией вашего объекта — и только потом я запускаю видео-анимацию. При желании можно начать с короткого тестового фрагмента до 10 секунд.'
  },
  {
    q: 'Сколько правок включено и в каких форматах отдаёте готовый ролик?',
    a: 'Правки на этапе ключевых кадров и финального монтажа входят в стоимость — довожу каждый кадр до чистого коммерческого вида. Отдаю готовые файлы 9:16 и 16:9 в Full HD / 60 к/с без водяных знаков.'
  }
];

// ==========================================================================
// 0. LENIS SMOOTH SCROLL + VELOCITY SKEW ENGINE
// ==========================================================================
let lenis = null;
let scrollVelocity = 0;

function initSmoothScroll() {
  if (REDUCED_MOTION || typeof window.Lenis === 'undefined') return;

  lenis = new window.Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.95
  });

  lenis.on('scroll', (e) => {
    scrollVelocity = e.velocity || 0;
    if (hasGSAP) window.ScrollTrigger.update();
  });

  if (hasGSAP) {
    window.gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (t) => {
      lenis.raf(t);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }
}

// ==========================================================================
// 1. CINEMATIC 0.85s SHUTTER INTRO + HERO REVEAL
// ==========================================================================
function runIntroShutter(heroApi) {
  const shutter = document.getElementById('introShutter');
  const counterEl = document.getElementById('introCounter');
  const barEl = document.getElementById('introBar');
  const labelEl = document.getElementById('introLabel');
  const boot = window.__SALTY_LOADER;

  if (!shutter) return;

  const paintProgress = (v) => {
    const n = Math.max(0, Math.min(100, Math.round(v)));
    if (counterEl) counterEl.textContent = String(n).padStart(2, '0') + '%';
    if (barEl) barEl.style.transform = `scaleX(${Math.max(0, Math.min(100, v)) / 100})`;
    if (labelEl && n >= 96) labelEl.textContent = 'ГОТОВО';
  };

  // Reduced-motion or no-GSAP path: still show smooth fill to 100%, then calm opacity fade (no sliding curtains)
  if (REDUCED_MOTION || !hasGSAP) {
    const startVal = boot ? boot.handoff() : 10;
    const t0 = performance.now();
    const dur = 360;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 2);
      paintProgress(startVal + (100 - startVal) * eased);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        heroApi?.triggerReveal();
        shutter.classList.add('is-fading');
        window.setTimeout(() => shutter.classList.add('is-done'), 300);
      }
    };
    requestAnimationFrame(step);
    return;
  }

  // Prepare hero elements for crisp kinetic reveal
  window.gsap.set('.hero .mask-inner', { yPercent: 115 });
  window.gsap.set('.hero .reveal-line', { opacity: 0, y: 18 });

  const finishIntro = () => {
    const startVal = boot ? boot.handoff() : 0;
    const state = { val: startVal };
    const remaining = Math.max(0.42, ((100 - startVal) / 100) * 0.65);

    const tl = window.gsap.timeline({
      onComplete: () => shutter.classList.add('is-done')
    });

    tl.to(state, {
      val: 100,
      duration: remaining,
      ease: 'power2.out',
      onUpdate: () => paintProgress(state.val)
    })
      .to('.intro-shutter__center', { opacity: 0, scale: 0.94, duration: 0.22, ease: 'power2.in' }, '+=0.08')
      .add(() => heroApi?.triggerReveal(), '-=0.12')
      .to('.intro-shutter__pane--top', { yPercent: -102, duration: 0.58, ease: 'power4.inOut' }, '-=0.05')
      .to('.intro-shutter__pane--bottom', { yPercent: 102, duration: 0.58, ease: 'power4.inOut' }, '<')
      .to('.hero .mask-inner', { yPercent: 0, duration: 0.78, stagger: 0.08, ease: 'power4.out' }, '-=0.38')
      .to('.hero .reveal-line', { opacity: 1, y: 0, duration: 0.65, stagger: 0.07, ease: 'power3.out' }, '-=0.55');
  };

  // Wait briefly for web fonts + 2 rendered Hero WebGL frames (capped at 650ms so cached loads stay snappy)
  const waitFrames = new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  const waitFonts = document.fonts?.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 650))]) : Promise.resolve();
  Promise.all([waitFrames, waitFonts]).then(finishIntro);
}

// ==========================================================================
// 2. CHROME, MAGNETIC BUTTONS, CONTEXTUAL CURSOR PILL & SPOTLIGHT CARDS
// ==========================================================================
function initChromeAndInteractions() {
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Anchor navigation via Lenis or native scrollIntoView
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.15 });
      } else {
        target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
    });
  });

  if (navToggle && mobileNav) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMenu();
        navToggle.focus();
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (!mobileNav.hidden && header && !header.contains(event.target)) {
        closeMenu();
      }
    });
    matchMedia('(max-width: 820px)').addEventListener('change', closeMenu);
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // Active navigation scroll spy (runs on all viewports & motion modes)
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const navTargets = navLinks
    .map((link) => ({ link, el: document.querySelector(link.getAttribute('href') || '') }))
    .filter((x) => x.el);

  if (navTargets.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navTargets.forEach((t) => {
              const active = t.el === entry.target;
              t.link.classList.toggle('is-active', active);
              if (active) t.link.setAttribute('aria-current', 'location');
              else t.link.removeAttribute('aria-current');
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    navTargets.forEach((t) => spy.observe(t.el));
  }

  // Spotlight radial glow tracking on cards
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.spotlight-card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  // Hydrate preset Telegram deep-links across static buttons
  document.querySelectorAll('a[data-tg-preset]').forEach((a) => {
    const preset = TG_PRESETS[a.dataset.tgPreset];
    if (preset) a.href = buildTgUrl(preset);
  });

  // Track Telegram CTA clicks across all page zones in Yandex Metrika
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href*="t.me/saltybar"]');
    if (!link) return;
    const source = link.dataset.tgSource
      || (link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : link.closest('.formats') ? 'pricing' : link.closest('.lightbox') ? 'lightbox' : 'page');
    trackGoal('tg_click', { source });
  });

  // Sticky Mobile Bottom CTA Bar (appears after Hero, hides at final CTA or when lightbox is open; swipe down/sideways to dismiss)
  const mobileBar = document.getElementById('mobileCtaBar');
  const heroSec = document.getElementById('hero');
  const contactSec = document.getElementById('contact');
  if (mobileBar && heroSec && 'IntersectionObserver' in window) {
    let heroVisible = true;
    let contactVisible = false;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem('salty_mobile_cta_dismissed') === '1';
    } catch (_) {}
    if (dismissed) mobileBar.classList.add('is-dismissed');

    const syncBar = () => {
      const dialogOpen = Boolean(document.querySelector('dialog[open]'));
      const show = !dismissed && !heroVisible && !contactVisible && !dialogOpen;
      mobileBar.classList.toggle('is-visible', show);
      mobileBar.setAttribute('aria-hidden', String(!show));
      if (!show && mobileBar.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    };
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      syncBar();
    }, { threshold: 0.12 }).observe(heroSec);
    if (contactSec) {
      new IntersectionObserver(([entry]) => {
        contactVisible = entry.isIntersecting;
        syncBar();
      }, { threshold: 0.15 }).observe(contactSec);
    }
    window.addEventListener('salty:dialog', syncBar);

    // Swipe-to-dismiss (down or sideways) with spring snap-back
    let dragActive = false;
    let swipeLocked = false;
    let suppressClick = false;
    let startX = 0;
    let startY = 0;
    let startT = 0;
    let curX = 0;
    let curY = 0;
    let axis = null; // 'x' | 'y'

    const finishDismiss = (dirX, dirY) => {
      dismissed = true;
      try { sessionStorage.setItem('salty_mobile_cta_dismissed', '1'); } catch (_) {}
      mobileBar.classList.remove('is-dragging');
      mobileBar.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out';
      mobileBar.style.transform = dirX !== 0
        ? `translate3d(${dirX > 0 ? '115%' : '-115%'}, 0, 0)`
        : 'translate3d(0, 120px, 0)';
      mobileBar.style.opacity = '0';
      mobileBar.setAttribute('aria-hidden', 'true');
      if (mobileBar.contains(document.activeElement)) document.activeElement.blur();
      window.setTimeout(() => {
        mobileBar.classList.remove('is-visible');
        mobileBar.classList.add('is-dismissed');
        mobileBar.style.transform = '';
        mobileBar.style.opacity = '';
        mobileBar.style.transition = '';
      }, 250);
    };

    const snapBack = () => {
      mobileBar.classList.remove('is-dragging');
      mobileBar.style.transform = '';
      mobileBar.style.opacity = '';
    };

    mobileBar.addEventListener('pointerdown', (e) => {
      if (dismissed || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragActive = true;
      swipeLocked = false;
      axis = null;
      startX = e.clientX;
      startY = e.clientY;
      startT = performance.now();
      curX = 0;
      curY = 0;
    });

    mobileBar.addEventListener('pointermove', (e) => {
      if (!dragActive || dismissed) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!swipeLocked) {
        if (Math.hypot(dx, dy) < 8) return;
        swipeLocked = true;
        suppressClick = true;
        axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
        mobileBar.classList.add('is-dragging');
        try { mobileBar.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (axis === 'x') {
        curX = dx;
        curY = 0;
        const fade = Math.max(0.2, 1 - Math.abs(dx) / 220);
        mobileBar.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0)`;
        mobileBar.style.opacity = fade.toFixed(2);
      } else {
        // Gentle rubber resistance upward, free travel downward
        curX = 0;
        curY = dy < 0 ? dy * 0.22 : dy;
        const fade = dy > 0 ? Math.max(0.2, 1 - dy / 140) : 1;
        mobileBar.style.transform = `translate3d(0, ${curY.toFixed(1)}px, 0)`;
        mobileBar.style.opacity = fade.toFixed(2);
      }
    });

    const onPointerEnd = (e) => {
      if (!dragActive) return;
      dragActive = false;
      if (mobileBar.hasPointerCapture?.(e.pointerId)) {
        try { mobileBar.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      if (!swipeLocked) return;
      const dt = Math.max(16, performance.now() - startT);
      if (axis === 'x') {
        const vx = Math.abs(curX) / dt;
        if (Math.abs(curX) > 68 || vx > 0.45) finishDismiss(curX > 0 ? 1 : -1, 0);
        else snapBack();
      } else {
        const vy = curY / dt;
        if (curY > 38 || vy > 0.35) finishDismiss(0, 1);
        else snapBack();
      }
      window.setTimeout(() => { suppressClick = false; }, 120);
    };

    mobileBar.addEventListener('pointerup', onPointerEnd);
    mobileBar.addEventListener('pointercancel', () => {
      if (!dragActive) return;
      dragActive = false;
      snapBack();
      suppressClick = false;
    });
    mobileBar.addEventListener('click', (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  if (REDUCED_MOTION || !window.matchMedia('(hover: hover)').matches) return;

  // Magnetic pull on primary buttons
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

// ==========================================================================
// 3. HERO 3D + INTERACTIVE MODE TOOLBAR + SCROLL BINDING
// ==========================================================================
function initHero(openLightboxById) {
  const styleLabel = document.getElementById('heroStyleName');
  const toolbar = document.getElementById('heroStageToolbar');
  const modeGroup = toolbar?.querySelector('.hero__stage-group');
  const modeBtns = toolbar ? Array.from(toolbar.querySelectorAll('[data-hero-mode]')) : [];
  const showreelBtn = document.getElementById('heroShowreelBtn');

  const syncModePill = createSlidingIndicator(
    modeGroup,
    () => modeBtns.find((b) => b.getAttribute('aria-pressed') === 'true')
  );

  showreelBtn?.addEventListener('click', () => {
    trackGoal('showreel_click');
    openLightboxById?.('kres-l75');
  });

  const syncHud = ({ mode, themeLabel }) => {
    if (styleLabel) {
      const label = mode === 'blueprint' ? 'Чертёж' : mode === 'construct' ? 'Сборка' : themeLabel;
      styleLabel.textContent = label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
    }
    modeBtns.forEach((btn) => {
      const active = btn.dataset.heroMode === mode;
      btn.setAttribute('aria-pressed', String(active));
    });
    syncModePill();
  };

  const heroApi = initHeroCinema(document.getElementById('heroCanvas'), {
    onStateChange: syncHud
  });

  if (toolbar && modeBtns.length && heroApi) {
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        heroApi.setMode(btn.dataset.heroMode);
      });
    });

    // Roving-tabindex keyboard fallback strictly when native focusgroup is unavailable
    if (!('focusGroup' in HTMLElement.prototype)) {
      modeBtns.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
      toolbar.addEventListener('focusin', ({ target }) => {
        if (modeBtns.includes(target)) {
          modeBtns.forEach((b) => { b.tabIndex = b === target ? 0 : -1; });
        }
      });
      toolbar.addEventListener('keydown', (e) => {
        const idx = modeBtns.indexOf(document.activeElement);
        if (idx === -1) return;
        const rtl = getComputedStyle(toolbar).direction === 'rtl';
        let next = -1;
        if (e.key === 'ArrowRight') next = (idx + (rtl ? -1 : 1) + modeBtns.length) % modeBtns.length;
        else if (e.key === 'ArrowLeft') next = (idx + (rtl ? 1 : -1) + modeBtns.length) % modeBtns.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = modeBtns.length - 1;
        if (next !== -1) {
          e.preventDefault();
          modeBtns[next].focus();
        }
      });
    }
  }

  if (heroApi && hasGSAP && !REDUCED_MOTION) {
    window.ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => heroApi.setScrollProgress(self.progress)
    });
  }
  return heroApi;
}

// ==========================================================================
// 4. CINEMA PORTAL EXPANSION (Arch → Fullscreen Showreel + Word-by-Word Manifesto)
// ==========================================================================
function initPortal() {
  const textEl = document.getElementById('manifestoText');
  const frameEl = document.getElementById('portalFrame');
  const shadeEl = document.getElementById('portalShade');
  const manEl = document.getElementById('portalManifesto');
  const wordL = document.getElementById('portalWordL');
  const wordR = document.getElementById('portalWordR');
  const hintEl = document.getElementById('portalHint');

  if (!textEl || !frameEl) return;

  const video = document.getElementById('portalVideo');
  const desktop = matchMedia(frameEl.querySelector('source').media);
  let visible = false;
  let frameRequest = null;
  const showStill = () => {
    if (frameRequest !== null) video.cancelVideoFrameCallback(frameRequest);
    frameRequest = null;
    video.classList.remove('has-frame');
  };
  const revealFrame = () => {
    frameRequest = null;
    if (visible && !document.hidden && !video.paused && !video.error &&
        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) {
      video.classList.add('has-frame');
    }
  };
  video.addEventListener('playing', () => {
    if (frameRequest !== null || video.classList.contains('has-frame')) return;
    if (video.requestVideoFrameCallback) frameRequest = video.requestVideoFrameCallback(revealFrame);
    else revealFrame();
  });
  for (const event of ['error', 'emptied', 'pause']) video.addEventListener(event, showStill);
  const syncPlayback = () => {
    if (!visible || document.hidden || REDUCED_MOTION || document.querySelector('dialog[open]')) {
      video.pause();
      showStill();
      return;
    }
    video.muted = true;
    video.play().catch(() => { if (video.paused || video.error) showStill(); });
  };
  const chooseFilm = () => {
    showStill();
    video.pause();
    video.src = desktop.matches ? video.dataset.wide : video.dataset.mobile;
    syncPlayback();
  };
  chooseFilm();
  desktop.addEventListener('change', chooseFilm);
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('salty:dialog', syncPlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(frameEl);

  const hotWords = new Set(['стройки.']);
  const words = textEl.textContent.trim().split(/\s+/);
  textEl.innerHTML = '';
  const spans = words.map((w) => {
    const s = document.createElement('span');
    s.className = 'manifesto__word' + (hotWords.has(w.toLowerCase()) ? ' is-hot' : '');
    s.textContent = w;
    textEl.appendChild(s);
    textEl.appendChild(document.createTextNode(' '));
    return s;
  });

  if (REDUCED_MOTION || !hasGSAP) {
    spans.forEach((s) => s.classList.add('is-lit'));
    frameEl.classList.add('is-static');
    if (manEl) manEl.style.opacity = '1';
    return;
  }

  const section = document.getElementById('portal');
  const pin = document.getElementById('portalPin');
  const matte = pin.querySelector('.portal__matte');
  const [left, right, top, bottom, tl, tr, bl, br] = matte.children;
  section.classList.add('is-reveal');

  // Use one continuous, fractional playhead. No ScrollTrigger pin/refresh or second
  // GSAP scrub on top of Lenis; the video and the poster have no animated ancestors.
  const text = window.gsap.timeline({paused: true});
  text.to(wordL, { xPercent: -80, opacity: 0, duration: .32, ease: 'power1.in' }, 0)
    .to(wordR, { xPercent: 80, opacity: 0, duration: .32, ease: 'power1.in' }, 0)
    .to(hintEl, { opacity: 0, y: 14, duration: .16, ease: 'power2.in' }, 0)
    .to(shadeEl, { opacity: 1, duration: .23, ease: 'none' }, .47)
    .to(manEl, { opacity: 1, duration: .18, ease: 'power2.out' }, .51)
    .fromTo('.portal__detail', {opacity: 0, y: 12}, {opacity: 1, y: 0, duration: .18}, .72);
  let start, travel, halfW, halfH, gapX, gapY, radius;
  let previous = -1, litCount = -1;
  const clamp = n => Math.max(0, Math.min(1, n));
  const transform = (el, x, y, scale = 1) => {
    el.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
  };
  function draw(scrollY) {
    const p = clamp((scrollY - start) / travel);
    if (p === previous) return;
    if (p < .48 || previous < .48) {
      const t = clamp(p / .48);
      const closed = 1 - t * t * (3 - 2 * t);
      const x = gapX * closed, y = gapY * closed;
      // A subpixel overlap hides seams between the straight edges and corner tiles.
      const dx = x - .8, dy = y - .8;
      const cap = (radius + 1) * closed / 200, foot = 29 * closed / 200;
      transform(left, x - halfW, 0);
      transform(right, halfW - x, 0);
      transform(top, 0, y - halfH);
      transform(bottom, 0, halfH - y);
      transform(tl, dx, dy, cap); transform(tr, -dx, dy, cap);
      transform(bl, dx, -dy, foot); transform(br, -dx, -dy, foot);
      if (previous < 0 || (previous < .48) !== (p < .48)) {
        matte.style.visibility = closed === 0 ? 'hidden' : 'visible';
      }
    }
    previous = p;
    text.time(p);
    const lit = Math.floor(clamp((p - .49) / .32) * (spans.length + 1));
    if (lit !== litCount) {
      spans.forEach((span, i) => span.classList.toggle('is-lit', i < lit));
      litCount = lit;
    }
  }
  function measure() {
    const bounds = pin.getBoundingClientRect();
    const region = section.getBoundingClientRect();
    start = region.top + window.scrollY + section.clientTop;
    travel = Math.max(1, region.height - bounds.height - section.clientTop);
    halfW = bounds.width / 2;
    halfH = bounds.height / 2;
    const small = matchMedia('(max-width: 820px)').matches;
    gapX = small ? halfW * .28 : Math.max(halfW * .7, halfW - 185);
    gapY = halfH * (small ? .54 : .42);
    radius = Math.max(1, Math.min(halfW - gapX, (halfH - gapY) * 2 - 28));
    previous = -1;
    draw(window.scrollY);
  }
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(pin);
  observer.observe(document.getElementById('hero'));
  window.ScrollTrigger.addEventListener('refresh', measure);
  if (lenis) lenis.on('scroll', state => draw(state.animatedScroll ?? state.scroll));
  else window.addEventListener('scroll', () => draw(window.scrollY), { passive: true });
}

// ==========================================================================
// 5. PINNED 3D CINEMA STAGE (Dual-Layer Giant Type + GLSL Prism Phone)
// ==========================================================================
function createGiantTypeLayers(backCanvas, frontCanvas) {
  if (!backCanvas || !frontCanvas) return { setWord() {}, setShift() {} };
  const backCtx = backCanvas.getContext('2d');
  const frontCtx = frontCanvas.getContext('2d');
  if (!backCtx || !frontCtx) return { setWord() {}, setShift() {} };

  let currentWord = '';
  let lastWidth = 0;

  const draw = (word) => {
    if (!word) return;
    currentWord = word;
    const vw = Math.max(320, window.innerWidth || 1440);
    lastWidth = vw;
    const fontSize = Math.round(Math.min(352, Math.max(96, vw * 0.205)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const font = `800 ${fontSize}px "Wix Madefor Display", -apple-system, BlinkMacSystemFont, sans-serif`;
    const tracking = `${(-0.04 * fontSize).toFixed(2)}px`;
    const text = word.toUpperCase();

    backCtx.save();
    backCtx.font = font;
    if ('letterSpacing' in backCtx) backCtx.letterSpacing = tracking;
    const metrics = backCtx.measureText(text);
    backCtx.restore();

    const padX = Math.ceil(fontSize * 0.14);
    const padY = Math.ceil(fontSize * 0.24);
    const cssW = Math.ceil(Math.max(metrics.width, fontSize) + padX * 2);
    const cssH = Math.ceil(fontSize * 1.15 + padY * 2);
    const bufW = Math.ceil(cssW * dpr);
    const bufH = Math.ceil(cssH * dpr);

    [backCanvas, frontCanvas].forEach((c) => {
      if (c.width !== bufW || c.height !== bufH) {
        c.width = bufW;
        c.height = bufH;
        c.style.width = `${cssW}px`;
        c.style.height = `${cssH}px`;
      }
    });

    const cx = cssW / 2;
    const cy = cssH / 2 + fontSize * 0.03;

    // Back solid fill behind 3D phone
    backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    backCtx.clearRect(0, 0, cssW, cssH);
    backCtx.font = font;
    if ('letterSpacing' in backCtx) backCtx.letterSpacing = tracking;
    backCtx.textAlign = 'center';
    backCtx.textBaseline = 'middle';
    backCtx.fillStyle = 'rgba(20, 20, 22, 0.068)';
    backCtx.fillText(text, cx, cy);

    // Front hollow contour in front of 3D phone (destination-out eliminates variable-font inner intersections)
    frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frontCtx.clearRect(0, 0, cssW, cssH);
    frontCtx.font = font;
    if ('letterSpacing' in frontCtx) frontCtx.letterSpacing = tracking;
    frontCtx.textAlign = 'center';
    frontCtx.textBaseline = 'middle';
    frontCtx.lineJoin = 'round';
    frontCtx.lineCap = 'round';
    frontCtx.lineWidth = Math.max(2.2, Math.min(3.2, fontSize * 0.01));
    frontCtx.strokeStyle = 'rgba(20, 20, 22, 0.16)';
    frontCtx.strokeText(text, cx, cy);

    frontCtx.globalCompositeOperation = 'destination-out';
    frontCtx.fillStyle = '#000';
    frontCtx.fillText(text, cx, cy);
    frontCtx.globalCompositeOperation = 'source-over';
  };

  const redraw = () => {
    if (currentWord) draw(currentWord);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(redraw);
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (Math.abs((window.innerWidth || 0) - lastWidth) < 2) return;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(redraw, 140);
  }, { passive: true });

  return {
    setWord(word, animate = true) {
      if (!word || word === currentWord) return;
      draw(word);
      if (animate && hasGSAP && !REDUCED_MOTION) {
        window.gsap.fromTo(
          [backCanvas, frontCanvas],
          { opacity: 0.18 },
          { opacity: 1, duration: 0.34, ease: 'power2.out', overwrite: 'auto' }
        );
      }
    },
    setShift(px) {
      const t = `translate3d(${px.toFixed(2)}px, 0, 0)`;
      backCanvas.style.transform = t;
      frontCanvas.style.transform = t;
    }
  };
}

function initShowcase(openLightboxById) {
  const canvas = document.getElementById('showcaseCanvas');
  const fallbackWrap = document.getElementById('showcaseFallback');
  const fallbackVideo = document.getElementById('showcaseFallbackVideo');

  const giantType = createGiantTypeLayers(
    document.getElementById('showcaseGiantBack'),
    document.getElementById('showcaseGiantFront')
  );
  const counterEl = document.getElementById('showcaseCounter');
  const catEl = document.getElementById('showcaseCat');
  const durEl = document.getElementById('showcaseDur');
  const titleEl = document.getElementById('showcaseTitle');
  const descEl = document.getElementById('showcaseDesc');
  const pillsWrap = document.getElementById('showcasePills');
  const segWrap = document.getElementById('showcaseSegBar');
  const prevBtn = document.getElementById('showcasePrev');
  const nextBtn = document.getElementById('showcaseNext');
  const openBtn = document.getElementById('showcaseOpenBtn');
  const phoneHit = document.getElementById('showcasePhoneHit');

  let sceneApi = null;
  let fallbackVisible = false;
  const syncFallback = () => {
    if (!fallbackVisible || document.hidden || REDUCED_MOTION || document.querySelector('dialog[open]')) {
      fallbackVideo.pause();
      return;
    }
    if (fallbackVideo.getAttribute('src') !== fallbackVideo.dataset.src) {
      fallbackVideo.src = fallbackVideo.dataset.src;
    }
    fallbackVideo.play().catch(() => {});
  };
  const setupFallback = () => {
    fallbackWrap.hidden = false;
    new IntersectionObserver(([entry]) => {
      fallbackVisible = entry.isIntersecting;
      syncFallback();
    }).observe(fallbackWrap);
    document.addEventListener('visibilitychange', syncFallback);
    window.addEventListener('salty:dialog', syncFallback);
  };

  pillsWrap.innerHTML = '';
  segWrap.innerHTML = '';

  const pills = SHOWCASE_ITEMS.map((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'showcase__pill' + (idx === 0 ? ' is-active' : '');
    btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
    btn.textContent = item.giant;
    btn.addEventListener('click', () => jumpTo(idx));
    pillsWrap.appendChild(btn);
    return btn;
  });

  const segFills = SHOWCASE_ITEMS.map(() => {
    const item = document.createElement('span');
    item.className = 'seg-bar__item';
    const fill = document.createElement('i');
    fill.className = 'seg-bar__fill';
    item.appendChild(fill);
    segWrap.appendChild(item);
    return fill;
  });

  let activeIdx = 0;
  let stInstance = null;

  const updateSegs = (idx, localP = 1) => {
    segFills.forEach((fill, i) => {
      const s = i < idx ? 1 : i === idx ? Math.max(0.12, localP) : 0;
      fill.style.transform = `scaleX(${s})`;
    });
  };

  const applyCase = (idx, withWipe = true) => {
    const safeIdx = ((idx % SHOWCASE_ITEMS.length) + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length;
    if (safeIdx === activeIdx && withWipe) return;
    activeIdx = safeIdx;
    const item = SHOWCASE_ITEMS[safeIdx];

    giantType.setWord(item.giant, withWipe);

    counterEl.textContent = `${String(safeIdx + 1).padStart(2, '0')} / ${String(SHOWCASE_ITEMS.length).padStart(2, '0')}`;
    catEl.textContent = item.categoryLabel;
    durEl.textContent = `${item.duration} · ${item.format}`;
    titleEl.textContent = item.title;
    descEl.textContent = item.subtitle;

    pills.forEach((p, i) => {
      const on = i === safeIdx;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    updateSegs(safeIdx, 1);

    if (sceneApi) {
      sceneApi.setCase(safeIdx, withWipe);
    } else if (fallbackVideo && !fallbackWrap.hidden) {
      fallbackVideo.dataset.src = item.video;
      fallbackVideo.poster = item.poster;
      syncFallback();
    }
  };

  applyCase(0, false);

  // Warm lightweight 3D phone posters in browser cache once hero finishes loading (0 competition with LCP)
  const warmPhonePosters = () => {
    SHOWCASE_ITEMS.forEach((it) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = it.phonePoster || it.poster;
    });
  };
  const scheduleWarm = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(warmPhonePosters, { timeout: 1200 });
    } else {
      window.setTimeout(warmPhonePosters, 300);
    }
  };
  if (document.readyState === 'complete') {
    scheduleWarm();
  } else {
    window.addEventListener('load', scheduleWarm, { once: true });
  }

  // Register scroll pins now, and build the GPU scene ~2 viewports before reaching the section.
  const prepareScene = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    sceneApi = initShowcaseCinema(canvas, SHOWCASE_ITEMS);
    if (sceneApi) sceneApi.setCase(activeIdx, false);
    else if (fallbackWrap) {
      setupFallback();
      applyCase(activeIdx, false);
    }
  }, { rootMargin: '1800px 0px' });
  prepareScene.observe(canvas);

  const jumpTo = (idx) => {
    const safeIdx = ((idx % SHOWCASE_ITEMS.length) + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length;
    applyCase(safeIdx, true);
  };

  prevBtn?.addEventListener('click', () => jumpTo(activeIdx - 1));
  nextBtn?.addEventListener('click', () => jumpTo(activeIdx + 1));

  const openCur = () => openLightboxById(SHOWCASE_ITEMS[activeIdx].id);
  openBtn?.addEventListener('click', openCur);
  phoneHit?.addEventListener('click', openCur);

  // Tap/click on the peeking left/right companion phones to switch cases
  canvas?.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(rect.width, 1);
    if (relX < 0.30) jumpTo(activeIdx - 1);
    else if (relX > 0.70) jumpTo(activeIdx + 1);
  });

  // Horizontal touch swipe across the 3D showcase without locking vertical page scroll
  const pinEl = document.getElementById('showcasePin');
  if (pinEl) {
    let sx = 0, sy = 0, tracking = false;
    pinEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });
    pinEl.addEventListener('touchend', (e) => {
      if (!tracking || !e.changedTouches.length) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        jumpTo(dx < 0 ? activeIdx + 1 : activeIdx - 1);
      }
    }, { passive: true });
  }

  // Free scroll: no mandatory pin lock; keep subtle 3D parallax twist as section passes viewport
  if (hasGSAP && !REDUCED_MOTION) {
    stInstance = window.ScrollTrigger.create({
      trigger: '#showcasePin',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        sceneApi?.setLocalProgress(self.progress);
        const shift = (0.5 - self.progress) * 90;
        giantType.setShift(shift);
      }
    });
  }
}

// ==========================================================================
// 6. WEBGL GLSL LIQUID LASER SCANNER (Before / After)
// ==========================================================================
function initCompare(openLightboxById) {
  const tabsWrap = document.getElementById('compareTabs');
  const viewer = document.getElementById('compareViewer');
  const glCanvas = document.getElementById('compareCanvas');
  const range = document.getElementById('compareRange');
  const beforeImg = document.getElementById('compareBeforeImg');
  const afterImg = document.getElementById('compareAfterImg');
  const beforeLabel = document.getElementById('compareBeforeLabel');
  const afterLabel = document.getElementById('compareAfterLabel');
  const nicheEl = document.getElementById('compareNiche');
  const titleEl = document.getElementById('compareTitle');
  const descEl = document.getElementById('compareDesc');
  const specsEl = document.getElementById('compareSpecs');
  const watchBtn = document.getElementById('compareWatchBtn');

  if (!tabsWrap || !viewer || !range) return;

  const first = DATA.beforeAfter[0];
  const glApi = initCompareGLSL(
    glCanvas,
    first.beforeImg,
    first.afterImg,
    (pos01) => {
      viewer.style.setProperty('--pos', `${(pos01 * 100).toFixed(2)}%`);
    },
    (ready) => {
      viewer.classList.toggle('has-gl', ready);
    }
  );

  let activeBA = first;
  const panelEl = document.getElementById('comparePanel');
  let syncComparePill = () => {};

  const renderBA = (item, isInit = false) => {
    activeBA = item;
    beforeImg.src = item.beforeImg;
    afterImg.src = item.afterImg;
    beforeLabel.textContent = item.beforeLabel;
    afterLabel.textContent = item.afterLabel;
    nicheEl.textContent = item.niche;
    titleEl.textContent = item.title;
    descEl.textContent = item.desc;
    if (!isInit) {
      triggerBlurSwap(titleEl);
      triggerBlurSwap(descEl);
      trackGoal('compare_switch', { id: item.id });
    }

    specsEl.innerHTML = item.specs
      .map((s) => `<div class="compare__spec"><dt>${s.k}</dt><dd>${s.v}</dd></div>`)
      .join('');

    const activeIdx = DATA.beforeAfter.findIndex((b) => b.id === item.id);
    tabsWrap.querySelectorAll('.tab-btn').forEach((btn, i) => {
      const on = i === activeIdx;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
    syncComparePill();
    if (panelEl && activeIdx >= 0) {
      panelEl.setAttribute('aria-labelledby', `compareTab-${activeIdx}`);
    }

    if (glApi && !isInit) {
      glApi.setImages(item.beforeImg, item.afterImg);
    }
  };

  tabsWrap.innerHTML = '';
  const compareTabBtns = DATA.beforeAfter.map((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `compareTab-${idx}`;
    btn.className = 'tab-btn' + (idx === 0 ? ' is-active' : '');
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.setAttribute('aria-controls', 'comparePanel');
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.textContent = `${item.index} · ${item.tab}`;
    btn.addEventListener('click', () => renderBA(item, false));
    tabsWrap.appendChild(btn);
    return btn;
  });
  syncComparePill = createSlidingIndicator(
    tabsWrap,
    () => tabsWrap.querySelector('.tab-btn.is-active')
  );

  tabsWrap.addEventListener('keydown', (e) => {
    const idx = compareTabBtns.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % compareTabBtns.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + compareTabBtns.length) % compareTabBtns.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = compareTabBtns.length - 1;
    if (next !== -1) {
      e.preventDefault();
      compareTabBtns[next].focus();
      renderBA(DATA.beforeAfter[next], false);
    }
  });

  renderBA(first, true);

  // Native range owns mouse capture, touch and keyboard. Hover never writes the split.
  range.addEventListener('input', () => {
    const pos = range.valueAsNumber;
    viewer.style.setProperty('--pos', `${pos}%`);
    glApi?.setPos(pos / 100);
  });

  watchBtn?.addEventListener('click', () => {
    if (activeBA?.caseId) openLightboxById(activeBA.caseId);
  });
}

// ==========================================================================
// 7. STICKY 3D EXPLODED CINEMA RIG (Continuous Segmented Bar)
// ==========================================================================
function initProcess() {
  const numEl = document.getElementById('processNum');
  const timeEl = document.getElementById('processTime');
  const titleEl = document.getElementById('processTitle');
  const descEl = document.getElementById('processDesc');
  const segFills = Array.from(document.querySelectorAll('#processSegBar .seg-bar__fill'));
  const pills = Array.from(document.querySelectorAll('#processStepNav .process__pill'));
  const canvas = document.getElementById('processCanvas');

  // Cohesive 3-stage story of one real project ("Дом у воды": empty plot -> live final -> build phase)
  const posters = [
    './assets/ba/pond_before.jpg',
    './assets/posters/02-pond-villa.jpg',
    './assets/cinema_bg/ch1_villa.jpg'
  ];

  let activeStep = -1;
  let rigApi = null;
  if (canvas) {
    const prepareRig = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      rigApi = initProcessExplodedRig(canvas, posters, {
        videoSrc: './assets/videos/02-pond-villa.mp4'
      });
      if (rigApi) {
        rigApi.setStage(Math.max(0, activeStep));
        return;
      }
      canvas.hidden = true;
      canvas.parentElement.classList.add('is-fallback');
      for (const src of posters) {
        const img = new Image();
        img.src = src;
        img.alt = '';
        canvas.parentElement.append(img);
      }
    }, { rootMargin: '420px 0px' });
    prepareRig.observe(canvas);
  }
  let isInView = false;
  let isHovered = false;
  let userLocked = false;
  let rafId = 0;
  let lastTs = 0;
  let elapsed = 0;
  const STEP_DURATION_MS = 4500;

  const updateSegs = (idx, localP = 1) => {
    segFills.forEach((fill, i) => {
      const s = i < idx ? 1 : i === idx ? Math.max(0.08, Math.min(1, localP)) : 0;
      fill.style.transform = `scaleX(${s})`;
    });
  };

  const setStep = (idx, localP = 1) => {
    const safeIdx = Math.max(0, Math.min(PROCESS_STEPS.length - 1, idx));
    updateSegs(safeIdx, localP);
    if (safeIdx === activeStep) return;
    activeStep = safeIdx;
    const st = PROCESS_STEPS[safeIdx];

    numEl.textContent = st.num;
    timeEl.textContent = st.time;
    titleEl.textContent = st.title;
    descEl.textContent = st.desc;

    triggerBlurSwap(titleEl);
    triggerBlurSwap(descEl);

    pills.forEach((btn, i) => {
      const on = i === safeIdx;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    rigApi?.setStage(safeIdx);
  };

  setStep(0, REDUCED_MOTION ? 1 : 0.08);

  const stopAuto = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  };

  const tickAuto = (ts) => {
    rafId = 0;
    if (userLocked || !isInView || REDUCED_MOTION) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(100, ts - lastTs);
    lastTs = ts;

    const paused = isHovered || document.hidden || Boolean(document.querySelector('dialog[open]'));
    if (!paused) {
      elapsed += dt;
      if (elapsed >= STEP_DURATION_MS) {
        elapsed = 0;
        setStep((activeStep + 1) % PROCESS_STEPS.length, 0.08);
      } else {
        updateSegs(activeStep, elapsed / STEP_DURATION_MS);
      }
    }
    rafId = requestAnimationFrame(tickAuto);
  };

  const startAuto = () => {
    if (userLocked || !isInView || REDUCED_MOTION || rafId) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tickAuto);
  };

  pills.forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = Number(btn.dataset.step || 0);
      userLocked = true;
      elapsed = 0;
      stopAuto();
      trackGoal('process_step_click', { step: step + 1 });
      setStep(step, 1);
    });
  });

  const hoverTargets = [
    document.getElementById('processStepNav'),
    canvas?.parentElement
  ].filter(Boolean);
  hoverTargets.forEach((el) => {
    el.addEventListener('pointerenter', () => { isHovered = true; });
    el.addEventListener('pointerleave', () => { isHovered = false; });
  });

  const processSection = document.getElementById('process');
  if (processSection && !REDUCED_MOTION) {
    const viewIo = new IntersectionObserver(([entry]) => {
      isInView = Boolean(entry?.isIntersecting);
      if (isInView) startAuto();
      else stopAuto();
    }, { threshold: 0.25 });
    viewIo.observe(processSection);
  }
}

// ==========================================================================
// 8. FULL 14-WORK ARCHIVE (3D Card Tilt + Velocity Skew + Hover Video)
// ==========================================================================
function initArchive(openLightboxById) {
  const filtersWrap = document.getElementById('archiveFilters');
  const grid = document.getElementById('archiveGrid');
  const moreWrap = document.getElementById('archiveMoreWrap');
  const moreBtn = document.getElementById('archiveMoreBtn');
  if (!filtersWrap || !grid) return;

  const canHover = window.matchMedia('(hover: hover)').matches && !REDUCED_MOTION;
  const previewById = new Map(
    SHOWCASE_ITEMS.map((it) => [it.id, it.phoneVideo])
  );

  let stopActivePreview = null;
  const stopPreview = () => stopActivePreview?.();
  document.addEventListener('visibilitychange', stopPreview);
  window.addEventListener('salty:dialog', stopPreview);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stopPreview();
  }).observe(grid);

  let currentCat = 'all';
  let isExpanded = false;

  const getInitialLimit = () => {
    const tpl = window.getComputedStyle(grid).gridTemplateColumns;
    const cols = tpl ? tpl.trim().split(/\s+/).length : (window.innerWidth <= 820 ? 2 : window.innerWidth <= 1120 ? 3 : 4);
    // Mobile (2 cols): 3 rows = 6 works; Desktop/tablet (4 or 3 cols): 2 rows = 8 or 6 works
    return cols <= 2 ? cols * 3 : cols * 2;
  };

  const buildCard = (item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'work-card';
    card.setAttribute('aria-label', `Смотреть кейс: ${item.title}`);

    const hoverSrc = previewById.get(item.id) || item.video;

    card.innerHTML = `
      <div class="work-card__media">
        <img class="work-card__poster" src="${item.poster}" alt="${item.title}" loading="lazy" decoding="async" width="720" height="1280">
        <video class="work-card__video" width="720" height="1280" muted loop playsinline preload="none" data-src="${hoverSrc}"></video>
        <div class="work-card__glare" aria-hidden="true"></div>
        <div class="work-card__scrim"></div>
        <div class="work-card__top">
          <span class="work-card__badge">${item.duration}</span>
          ${item.isNew ? '<span class="work-card__badge work-card__badge--new">НОВОЕ</span>' : ''}
        </div>
        <div class="work-card__loader" aria-hidden="true">
          <progress class="loading-spinner" aria-label="Загрузка превью"></progress>
        </div>
        <div class="work-card__play" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5L13.5 8L4 13.5V2.5Z"/></svg>
        </div>
        <div class="work-card__body">
          <span class="work-card__cat">${item.categoryLabel}</span>
          <span class="work-card__title">${item.title}</span>
        </div>
      </div>
    `;

    const vid = card.querySelector('video');
    const stopCard = () => {
      if (stopActivePreview === stopCard) stopActivePreview = null;
      card.classList.remove('is-playing', 'is-loading');
      vid.pause();
      card.style.transform = '';
    };
    vid.addEventListener('playing', () => {
      if (stopActivePreview === stopCard) {
        card.classList.remove('is-loading');
        card.classList.add('is-playing');
      }
    });
    vid.addEventListener('waiting', () => {
      if (stopActivePreview === stopCard) card.classList.add('is-loading');
    });
    vid.addEventListener('error', () => card.classList.remove('is-loading'));
    const startPreview = () => {
      if (!canHover || document.hidden || document.querySelector('dialog[open]')) return;
      if (stopActivePreview === stopCard) return;
      stopPreview();
      stopActivePreview = stopCard;
      if (!vid.hasAttribute('src')) vid.src = vid.dataset.src;
      if (vid.readyState < 3) card.classList.add('is-loading');
      vid.play().then(() => {
        if (stopActivePreview === stopCard && !vid.paused) {
          card.classList.remove('is-loading');
          card.classList.add('is-playing');
        }
      }).catch(() => {
        card.classList.remove('is-loading');
      });
    };
    card.addEventListener('pointerenter', startPreview);
    card.addEventListener('pointerleave', stopCard);
    card.addEventListener('focus', startPreview);
    card.addEventListener('blur', stopCard);

    if (canHover) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 9;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      }, { passive: true });
    }

    card.addEventListener('click', () => openLightboxById(item.id));
    return card;
  };

  let syncFilterPill = () => {};

  const renderCards = (cat, expand = false) => {
    stopPreview();
    currentCat = cat;
    isExpanded = expand;
    const fullList = cat === 'all' ? DATA.cases : DATA.cases.filter((c) => c.category === cat);
    const limit = cat === 'all' && !expand ? getInitialLimit() : fullList.length;
    const visibleList = fullList.slice(0, limit);
    const remaining = Math.max(0, fullList.length - visibleList.length);

    grid.innerHTML = '';
    visibleList.forEach((item) => grid.appendChild(buildCard(item)));

    if (moreWrap && moreBtn) {
      if (remaining > 0) {
        moreWrap.hidden = false;
        moreBtn.innerHTML = `Показать ещё <span class="archive__more-count">+${remaining}</span>`;
      } else {
        moreWrap.hidden = true;
      }
    }

    filtersWrap.querySelectorAll('.tab-btn').forEach((btn) => {
      const on = btn.dataset.cat === cat;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    syncFilterPill();

    if (hasGSAP) window.ScrollTrigger.refresh();
  };

  moreBtn?.addEventListener('click', () => {
    if (currentCat !== 'all' || isExpanded) return;
    isExpanded = true;
    trackGoal('archive_expand');
    const alreadyShown = grid.children.length;
    const rest = DATA.cases.slice(alreadyShown);
    rest.forEach((item) => grid.appendChild(buildCard(item)));
    if (moreWrap) moreWrap.hidden = true;
    if (hasGSAP) window.ScrollTrigger.refresh();
  });

  let lastLimit = getInitialLimit();
  window.addEventListener('resize', () => {
    if (currentCat !== 'all' || isExpanded) return;
    const nextLimit = getInitialLimit();
    if (nextLimit !== lastLimit) {
      lastLimit = nextLimit;
      renderCards('all', false);
    }
  }, { passive: true });

  filtersWrap.innerHTML = '';
  DATA.categories.forEach((cat) => {
    const count = cat.id === 'all' ? DATA.cases.length : DATA.cases.filter((c) => c.category === cat.id).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn' + (cat.id === 'all' ? ' is-active' : '');
    btn.dataset.cat = cat.id;
    btn.setAttribute('aria-pressed', cat.id === 'all' ? 'true' : 'false');
    btn.textContent = `${cat.label} (${count})`;
    btn.addEventListener('click', () => renderCards(cat.id, false));
    filtersWrap.appendChild(btn);
  });
  syncFilterPill = createSlidingIndicator(
    filtersWrap,
    () => filtersWrap.querySelector('.tab-btn.is-active')
  );

  renderCards('all', false);

  // Subtle physical velocity skew on the archive grid (desktop fine-pointer only; disabled on phones/touch)
  const allowVelocitySkew = window.matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine)');
  if (!REDUCED_MOTION && allowVelocitySkew.matches) {
    let curSkew = 0, skewFrame = 0, inView = false;
    const tickSkew = () => {
      if (!allowVelocitySkew.matches) {
        curSkew = 0;
        grid.style.transform = '';
        skewFrame = 0;
        return;
      }
      const targetSkew = Math.max(-2.6, Math.min(2.6, scrollVelocity * 0.08));
      curSkew += (targetSkew - curSkew) * 0.12;
      if (Math.abs(curSkew) > 0.02) {
        grid.style.transform = `skewY(${curSkew.toFixed(2)}deg)`;
      } else if (grid.style.transform) {
        grid.style.transform = '';
      }
      skewFrame = inView && Math.abs(targetSkew - curSkew) > .01 ? requestAnimationFrame(tickSkew) : 0;
    };
    const requestSkew = () => {
      if (inView && !skewFrame && allowVelocitySkew.matches) skewFrame = requestAnimationFrame(tickSkew);
    };
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      requestSkew();
    }).observe(grid);
    lenis?.on('scroll', requestSkew);
  }
}

// ==========================================================================
// 9. PRICING TIERS & FAQ
// ==========================================================================
function initPricingAndFaq() {
  const grid = document.getElementById('formatsGrid');
  if (grid) {
    grid.innerHTML = PRICING_TIERS.map((t) => {
      return `
        <article class="format-card spotlight-card ${t.featured ? 'format-card--featured' : ''}">
          <div>
            <div class="format-card__top">
              <span class="format-card__tag">${t.tag}</span>
              <span class="format-card__time">${t.timeline}</span>
            </div>
            <h3 class="format-card__name">${t.name}</h3>
            <p class="format-card__lead">${t.lead}</p>
            <div class="format-card__price-row">
              <div class="format-card__price">${t.price}</div>
              <span class="format-card__price-note">${t.priceNote}</span>
            </div>
            <ul class="format-card__list">
              ${t.items.map((li) => `<li>${li}</li>`).join('')}
            </ul>
          </div>
          <a href="${buildTgUrl(t.tgText)}" target="_blank" rel="noopener noreferrer" class="btn ${t.featured ? 'btn--hot' : 'btn--ghost'} format-card__cta magnetic" data-tg-source="pricing">
            ${t.cta}
          </a>
        </article>
      `;
    }).join('');
  }

  const faqList = document.getElementById('faqList');
  if (faqList) {
    const allFaq = [...DATA.faq, ...EXTRA_FAQ];
    faqList.innerHTML = allFaq
      .map(
        (item, idx) => `
          <details class="faq-item" ${idx === 0 ? 'open' : ''}>
            <summary>
              <span>${item.q}</span>
              <span class="faq-item__plus" aria-hidden="true">+</span>
            </summary>
            <p class="faq-item__answer">${item.a}</p>
          </details>
        `
      )
      .join('');
  }
}

// ==========================================================================
// 10. NATIVE LIGHTBOX DIALOG (Modern Web Guidance: closedby="any" + Safari fallback)
// ==========================================================================
function initLightbox() {
  const dialog = document.getElementById('videoDialog');
  const video = document.getElementById('lightboxVideo');
  const loaderEl = document.getElementById('lightboxLoader');
  const errorEl = document.getElementById('lightboxError');
  const retryBtn = document.getElementById('lightboxRetry');
  const metaEl = document.getElementById('lightboxMeta');
  const catEl = document.getElementById('lightboxCat');
  const titleEl = document.getElementById('lightboxTitle');
  const subEl = document.getElementById('lightboxSub');
  const taskEl = document.getElementById('lightboxTask');
  const resEl = document.getElementById('lightboxResult');
  const tgLink = document.getElementById('lightboxTgLink');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const grabEl = document.getElementById('lightboxGrab');

  if (!dialog || !video) return () => {};

  const setLightboxLoading = (loading) => {
    if (loaderEl) loaderEl.hidden = !loading;
  };
  const setLightboxError = (failed) => {
    if (errorEl) errorEl.hidden = !failed;
  };
  const revealLightboxVideo = () => {
    if (!dialog.open || !video.hasAttribute('src')) return;
    video.controls = true;
    setLightboxLoading(false);
  };
  video.addEventListener('loadstart', () => {
    if (dialog.open && video.hasAttribute('src')) {
      setLightboxError(false);
      video.controls = false;
      setLightboxLoading(true);
    }
  });
  for (const ev of ['waiting', 'seeking']) {
    video.addEventListener(ev, () => {
      if (dialog.open && video.hasAttribute('src') && !video.controls) {
        setLightboxLoading(true);
      }
    });
  }
  for (const ev of ['playing', 'canplay']) {
    video.addEventListener(ev, revealLightboxVideo);
  }
  for (const ev of ['seeked', 'pause']) {
    video.addEventListener(ev, () => setLightboxLoading(false));
  }
  video.addEventListener('error', () => {
    video.controls = false;
    setLightboxLoading(false);
    if (dialog.open && video.hasAttribute('src')) setLightboxError(true);
  });

  let currentIdx = 0;

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
  }

  const loadByIndex = (idx) => {
    const safeIdx = ((idx % DATA.cases.length) + DATA.cases.length) % DATA.cases.length;
    currentIdx = safeIdx;
    const item = DATA.cases[safeIdx];

    metaEl.textContent = `${item.num} · ${item.duration} · ${item.format}`;
    catEl.textContent = item.categoryLabel;
    titleEl.textContent = item.title;
    subEl.textContent = item.subtitle;
    taskEl.textContent = item.task;
    resEl.textContent = item.result;

    tgLink.href = buildTgUrl(
      `Здравствуйте! Понравился кейс «${item.title}» (${item.format}). Хочу обсудить похожий ролик для своего проекта.`
    );

    setLightboxError(false);
    video.controls = false;
    video.pause();
    video.poster = item.poster;
    video.src = item.video;
    video.currentTime = 0;
    video.muted = false;
    setLightboxLoading(true);
    if (video.readyState >= 3) {
      revealLightboxVideo();
    }
    video.play().catch((error) => {
      if (error.name !== 'NotAllowedError' || !dialog.open || video.getAttribute('src') !== item.video) {
        if (video.readyState >= 2) video.controls = true;
        setLightboxLoading(false);
        return;
      }
      video.muted = true;
      video.play().catch(() => {
        if (video.readyState >= 2) video.controls = true;
        setLightboxLoading(false);
      });
    });
  };

  retryBtn?.addEventListener('click', () => loadByIndex(currentIdx));

  dialog.addEventListener('close', () => {
    setLightboxLoading(false);
    setLightboxError(false);
    video.controls = false;
    video.pause();
    video.removeAttribute('src');
    video.load();
    dialog.returnValue = '';
    lenis?.start();
    window.dispatchEvent(new Event('salty:dialog'));
  });

  prevBtn?.addEventListener('click', () => loadByIndex(currentIdx - 1));
  nextBtn?.addEventListener('click', () => loadByIndex(currentIdx + 1));

  dialog.addEventListener('keydown', (e) => {
    if (!dialog.open || e.target === video) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); loadByIndex(currentIdx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); loadByIndex(currentIdx + 1); }
  });

  const openLightboxById = (caseId) => {
    const idx = Math.max(0, DATA.cases.findIndex((c) => c.id === caseId));
    trackGoal('case_open', { id: caseId });
    lenis?.stop();
    if (!dialog.open) dialog.showModal();
    loadByIndex(idx);
    window.dispatchEvent(new Event('salty:dialog'));
  };

  // Drag-to-dismiss on mobile grab handle (Emil Kowalski velocity + damping physics)
  if (grabEl) {
    let dragging = false;
    let startY = 0;
    let lastY = 0;
    let lastT = 0;
    let vel = 0;
    grabEl.addEventListener('pointerdown', (e) => {
      if (dragging || !dialog.open) return;
      dragging = true;
      startY = lastY = e.clientY;
      lastT = performance.now();
      vel = 0;
      grabEl.setPointerCapture(e.pointerId);
      dialog.style.transition = 'none';
    });
    grabEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      vel = (e.clientY - lastY) / dt;
      lastY = e.clientY;
      lastT = now;
      const raw = e.clientY - startY;
      const dy = raw >= 0 ? raw : -Math.pow(-raw, 0.7);
      dialog.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      const dist = lastY - startY;
      if (dist > 105 || vel > 0.11) {
        dialog.style.transition = 'transform 220ms var(--ease-drawer), opacity 180ms var(--ease-out)';
        dialog.style.transform = 'translate3d(0, 110%, 0)';
        dialog.style.opacity = '0';
        window.setTimeout(() => {
          dialog.style.transition = '';
          dialog.style.transform = '';
          dialog.style.opacity = '';
          dialog.close();
        }, 200);
      } else {
        dialog.style.transition = 'transform 320ms var(--ease-drawer)';
        dialog.style.transform = 'translate3d(0, 0, 0)';
        window.setTimeout(() => {
          dialog.style.transition = '';
          dialog.style.transform = '';
        }, 320);
      }
    };
    grabEl.addEventListener('pointerup', endDrag);
    grabEl.addEventListener('pointercancel', endDrag);
  }

  return openLightboxById;
}

// ==========================================================================
// 11. COPY TELEGRAM TOAST
// ==========================================================================
function initUtilities() {
  const copyBtn = document.getElementById('copyTgBtn');
  const toast = document.getElementById('toast');
  if (!copyBtn || !toast) return;

  let timer = 0;
  let btnTimer = 0;
  const origLabel = copyBtn.textContent.trim();
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(timer);
    timer = window.setTimeout(() => { toast.hidden = true; }, 2400);
  };

  copyBtn.addEventListener('click', async () => {
    const val = copyBtn.dataset.copy || '@saltybar';
    try {
      await navigator.clipboard.writeText(val);
      trackGoal('tg_copy');
      copyBtn.textContent = 'Скопировано ✓';
      copyBtn.classList.add('is-copied');
      clearTimeout(btnTimer);
      btnTimer = window.setTimeout(() => {
        copyBtn.textContent = origLabel;
        copyBtn.classList.remove('is-copied');
      }, 2200);
      showToast(`Скопировано: ${val}`);
    } catch {
      showToast(`Контакт: ${val}`);
    }
  });
}

// ==========================================================================
// BOOTSTRAP
// ==========================================================================
initSmoothScroll();
const openLightbox = initLightbox();
const heroApi = initHero(openLightbox);
initPricingAndFaq();
initChromeAndInteractions();
initPortal();
initShowcase(openLightbox);
initCompare(openLightbox);
initProcess();
initArchive(openLightbox);
initUtilities();
runIntroShutter(heroApi);

if (hasGSAP && document.fonts?.ready) {
  document.fonts.ready.then(() => window.ScrollTrigger.refresh());
}
