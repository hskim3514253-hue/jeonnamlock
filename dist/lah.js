/* Small behaviours of the customer pages that the design kit (system.js, motion.js) does not cover:
   find-by-need shortcuts, carrying a model chosen on a product page (/?product=<id>#quote) into the quote
   form, and the product clip. The menu, the phone bar and hovers are the kit's. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);

  // Find-by-need: reuse the catalog's own search box and filter buttons.
  const search = byId('catalog-search'), browser = byId('catalog-browser');
  const shortcuts = [...document.querySelectorAll('[data-find-query],[data-find-category]')];
  const press = () => shortcuts.forEach(button => {
    if (!button.classList.contains('lh-chip')) return;
    const on = button.dataset.findQuery ? search.value.trim() === button.dataset.findQuery : browser.querySelector(`[data-category="${button.dataset.findCategory}"]`)?.getAttribute('aria-pressed') === 'true' && !search.value.trim();
    button.setAttribute('aria-pressed', String(Boolean(on)));
  });
  if (search && browser) {
    shortcuts.forEach(button => button.addEventListener('click', event => {
      event.preventDefault();
      byId('catalog-reset').click();
      if (button.dataset.findQuery) { search.value = button.dataset.findQuery; search.dispatchEvent(new Event('input', { bubbles: true })); }
      else browser.querySelector(`[data-category="${button.dataset.findCategory}"]`)?.click();
      press();
      // On phones the filters are tall, so land on the results themselves.
      (matchMedia('(max-width:639px)').matches ? byId('catalog-results') : byId('products')).scrollIntoView({ block: 'start', behavior: 'auto' });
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

  // The bottom bar and the AI button step aside while the form's own submit button is on screen (assistant.js sets .at-submit).
})();
