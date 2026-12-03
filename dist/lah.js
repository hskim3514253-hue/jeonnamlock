/* Small behaviours of the 2026-12 design: mobile menu, find-by-need shortcuts, and carrying a model
   chosen on a product page (/?product=<id>#quote) into the quote form. No scroll effects. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);

  // Mobile menu
  const burger = document.querySelector('.lh-burger'), menu = byId('lh-menu');
  if (burger && menu) {
    const set = open => { menu.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); document.documentElement.classList.toggle('lh-menu-open', open); };
    burger.addEventListener('click', () => set(!menu.classList.contains('is-open')));
    menu.addEventListener('click', event => { if (event.target.closest('a')) set(false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.classList.contains('is-open')) { set(false); burger.focus(); } });
  }
  // The two main buttons sit under the photo on phones, inside it on wider screens.
  const below = document.querySelector('.lh-hero-cta.is-below'); if (below) below.hidden = false;

  // Find-by-need: reuse the catalog's own search box and filter buttons.
  const search = byId('catalog-search'), browser = byId('catalog-browser');
  const press = () => document.querySelectorAll('[data-find-query],[data-find-category]').forEach(button => {
    if (!button.classList.contains('lh-chip')) return;
    const on = button.dataset.findQuery ? search.value.trim() === button.dataset.findQuery : browser.querySelector(`[data-category="${button.dataset.findCategory}"]`)?.getAttribute('aria-pressed') === 'true' && !search.value.trim();
    button.setAttribute('aria-pressed', String(Boolean(on)));
  });
  if (search && browser) {
    document.querySelectorAll('[data-find-query],[data-find-category]').forEach(button => button.addEventListener('click', () => {
      byId('catalog-reset').click();
      if (button.dataset.findQuery) { search.value = button.dataset.findQuery; search.dispatchEvent(new Event('input', { bubbles: true })); }
      else browser.querySelector(`[data-category="${button.dataset.findCategory}"]`)?.click();
      press();
      // On phones the filters are tall, so land on the results themselves.
      (matchMedia('(max-width:860px)').matches ? byId('catalog-results') : browser).scrollIntoView({ block: 'start', behavior: 'auto' });
    }));
    browser.addEventListener('click', () => setTimeout(press)); search.addEventListener('input', press); press();
  }

  // A model chosen on its own page arrives as ?product=<id>; hand it to the quote form's own handler.
  const chosen = new URLSearchParams(location.search).get('product'), relay = byId('lh-preselect'), data = byId('catalog-data');
  if (chosen && relay && data && /^[a-z0-9-]{1,80}$/.test(chosen)) {
    let product = null; try { product = JSON.parse(data.textContent).find(item => item.id === chosen); } catch {}
    if (product) addEventListener('load', () => { relay.dataset.product = product.name; relay.click(); history.replaceState(null, '', '/#quote'); });
  }

  // Product clip: the still photo shows first; the clip loads only on a capable connection, with motion allowed, once in view.
  const clip = document.querySelector('video.lh-clip[data-src]'), link = navigator.connection;
  const light = matchMedia('(prefers-reduced-motion: reduce)').matches || (link && (link.saveData || /(^|-)2g$/.test(link.effectiveType || '')));
  if (clip && !light && 'IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) { if (clip.src) clip.pause(); return; }
      if (!clip.src) { clip.addEventListener('canplay', () => clip.classList.add('is-ready'), { once: true }); clip.src = clip.dataset.src; }
      clip.play().catch(() => {});
    }, { threshold: .4 });
    watcher.observe(clip);
  }

  // Scroll story: turn the product photo and bring in three lines as the visitor scrolls past.
  // Nothing is intercepted; the stage is sticky and reads the scroll position once per frame.
  const turn = document.querySelector('.lh-turn');
  if (turn && !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('position', 'sticky')) {
    const lines = [...turn.querySelectorAll('.lh-turn-lines li')], photo = turn.querySelector('.lh-turn-photo');
    let queued = false, shown = false;
    const draw = () => {
      queued = false;
      const box = turn.getBoundingClientRect(), span = box.height - innerHeight;
      const p = Math.min(1, Math.max(0, span > 0 ? -box.top / span : 0));
      photo.style.setProperty('--p', p.toFixed(3));
      lines.forEach((line, index) => line.classList.toggle('is-on', p >= .12 + index * .28));
    };
    const ask = () => { if (shown && !queued) { queued = true; requestAnimationFrame(draw); } };
    turn.classList.add('is-live'); draw();
    new IntersectionObserver(entries => { shown = entries[0].isIntersecting; ask(); }).observe(turn);
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  }

  // The bottom bar steps aside while the form's own submit button is on screen (assistant.js sets .at-submit).
})();
