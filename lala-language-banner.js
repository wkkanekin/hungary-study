(() => {
  'use strict';

  if (document.getElementById('lala-language-banner')) return;
  const dismissedKey = 'study-lab:lala-banner-dismissed';
  try {
    if (sessionStorage.getItem(dismissedKey) === '1') return;
  } catch (_) { /* The banner also works when storage is unavailable. */ }

  const scriptURL = document.currentScript.src;
  const banner = document.createElement('aside');
  banner.id = 'lala-language-banner';
  banner.className = 'lalaLanguageBanner';
  banner.setAttribute('aria-label', '語学スクールのご紹介');
  banner.setAttribute('aria-hidden', 'true');
  banner.inert = true;
  banner.innerHTML = `
    <button class="lalaLanguageBanner__close" type="button" aria-label="語学スクールの案内を閉じる">×</button>
    <div class="lalaLanguageBanner__brand">
      <img class="lalaLanguageBanner__logo" alt="" width="58" height="34">
      <span class="lalaLanguageBanner__name">LaLa GLOBAL LANGUAGE</span>
    </div>
    <strong class="lalaLanguageBanner__title">世界35言語対応</strong>
    <p class="lalaLanguageBanner__text">留学前の語学準備に。<br>オンラインで学べます。</p>
    <a class="lalaLanguageBanner__link" href="https://lala-global-language.com/" target="_blank" rel="noopener noreferrer" aria-label="LaLa GLOBAL LANGUAGEの公式サイトを見る（別タブで開きます）">公式サイトを見る</a>`;
  banner.querySelector('img').src = new URL('assets/partners/lala-global-language.png', scriptURL).href;
  document.body.appendChild(banner);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let revealed = false;
  let dismissed = false;
  let frame = 0;

  function render() {
    frame = 0;
    if (dismissed) return;
    const viewport = window.innerHeight;
    const start = Math.min(480, viewport * 0.65);
    const distance = Math.max(180, viewport * 0.5);
    let progress = revealed ? 1 : Math.min(1, Math.max(0, (window.scrollY - start) / distance));
    if (progress === 1) revealed = true;
    if (reducedMotion.matches) progress = progress > 0 ? 1 : 0;
    // Keep the card out of the way while visitors type or use a modal.
    const editing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
    const modal = document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]');
    const visible = progress > 0 && !editing && !modal;
    banner.style.setProperty('--lala-reveal', progress.toFixed(3));
    banner.toggleAttribute('data-visible', visible);
    banner.inert = !visible;
    banner.setAttribute('aria-hidden', String(!visible));
  }

  function scheduleRender() {
    if (!frame && !dismissed) frame = requestAnimationFrame(render);
  }

  function dismiss() {
    dismissed = true;
    banner.hidden = true;
    banner.inert = true;
    banner.setAttribute('aria-hidden', 'true');
    try { sessionStorage.setItem(dismissedKey, '1'); } catch (_) { /* Optional persistence. */ }
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener('scroll', scheduleRender);
    window.removeEventListener('resize', scheduleRender);
    document.removeEventListener('focusin', scheduleRender);
    document.removeEventListener('focusout', scheduleRender);
    reducedMotion.removeEventListener('change', scheduleRender);
  }

  banner.querySelector('button').addEventListener('click', dismiss);
  banner.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') dismiss();
  });
  window.addEventListener('scroll', scheduleRender, { passive: true });
  window.addEventListener('resize', scheduleRender);
  document.addEventListener('focusin', scheduleRender);
  document.addEventListener('focusout', scheduleRender);
  reducedMotion.addEventListener('change', scheduleRender);
  render();
})();
