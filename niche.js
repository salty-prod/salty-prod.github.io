(() => {
  // Interactive Before/After slider
  document.querySelectorAll('[data-ba]').forEach((wrap) => {
    const range = wrap.querySelector('input[type="range"]');
    if (!range) return;
    const sync = () => wrap.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', sync);
    sync();
  });

  // Video Lightbox (<dialog closedby="any">)
  const dialog = document.getElementById('nicheVideoDialog');
  const video = document.getElementById('nicheDialogVideo');
  const titleEl = document.getElementById('nicheDialogTitle');
  const descEl = document.getElementById('nicheDialogDesc');
  const metaEl = document.getElementById('nicheDialogMeta');
  const tgEl = document.getElementById('nicheDialogTg');

  const track = (goal, params) => {
    if (typeof window.ym === 'function') {
      try { window.ym(115082069, 'reachGoal', goal, params || {}); } catch (_) {}
    }
  };

  if (dialog && video) {
    document.querySelectorAll('[data-video]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-video');
        const poster = btn.getAttribute('data-poster') || '';
        const title = btn.getAttribute('data-title') || '';
        const desc = btn.getAttribute('data-desc') || '';
        const meta = btn.getAttribute('data-meta') || '';

        if (titleEl) titleEl.textContent = title;
        if (descEl) descEl.textContent = desc;
        if (metaEl) metaEl.textContent = meta;
        if (tgEl) {
          const msg = `Здравствуйте! Посмотрел кейс «${title}» на saltystudio.ru. Хочу обсудить похожий ролик для своего объекта.`;
          tgEl.href = `https://t.me/saltybar?text=${encodeURIComponent(msg)}`;
        }

        video.poster = poster;
        video.src = src;
        video.currentTime = 0;
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
        video.play().catch(() => {});
        track('case_open', { case: title, page: location.pathname });
      });
    });

    const stopVideo = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    };

    dialog.addEventListener('close', stopVideo);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Track Telegram CTA clicks in Yandex Metrika
  document.querySelectorAll('a[href*="t.me/saltybar"]').forEach((link) => {
    link.addEventListener('click', () => {
      track('tg_click', {
        source: link.getAttribute('data-tg-source') || 'niche_page',
        page: location.pathname
      });
    });
  });
})();
