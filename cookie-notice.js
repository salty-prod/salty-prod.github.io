(() => {
  const KEY = 'salty_cookie_ok';
  try {
    if (window.localStorage && localStorage.getItem(KEY) === '1') return;
  } catch (_) {}

  const mount = () => {
    if (document.querySelector('.cookie-pill')) return;
    const pill = document.createElement('aside');
    pill.className = 'cookie-pill';
    pill.setAttribute('role', 'region');
    pill.setAttribute('aria-label', 'Уведомление о cookie');
    pill.innerHTML =
      '<span class="cookie-pill__text">Сайт использует <a class="cookie-pill__link" href="/privacy/">куки и Яндекс Метрику</a>.</span>' +
      '<button type="button" class="cookie-pill__btn">ОК</button>';

    const btn = pill.querySelector('.cookie-pill__btn');
    btn.addEventListener('click', () => {
      try {
        if (window.localStorage) localStorage.setItem(KEY, '1');
      } catch (_) {}
      pill.classList.remove('is-visible');
      pill.classList.add('is-hiding');
      window.setTimeout(() => pill.remove(), 220);
    });

    document.body.appendChild(pill);
    window.setTimeout(() => {
      requestAnimationFrame(() => pill.classList.add('is-visible'));
    }, 450);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
