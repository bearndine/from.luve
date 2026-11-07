/* From.Luve V10: page orientation, story chapters and low-cost UX helpers. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let progressFrame = 0;
  let sectionObserver;

  function addProgress() {
    if (reduced.matches || document.getElementById('site-scroll-progress')) return;
    const bar = document.createElement('div');
    bar.id = 'site-scroll-progress';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Page reading progress');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', '0');
    document.body.append(bar);
    const update = () => {
      progressFrame = 0;
      const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const value = Math.max(0, Math.min(100, Math.round((scrollY / range) * 100)));
      bar.style.transform = `scaleX(${value / 100})`;
      bar.setAttribute('aria-valuenow', String(value));
    };
    window.addEventListener('scroll', () => {
      if (progressFrame) return;
      progressFrame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function addChapters(root) {
    const main = root.querySelector('main');
    const hero = main?.querySelector('.hero-shell');
    if (!hero || main.querySelector('.home-chapters')) return;
    const sections = [
      ['featured', 'The edit'], ['categories', 'Collections'],
      ['spotlight', 'Little story'], ['journey', 'How to shop']
    ].map(([key, label]) => {
      const section = main.querySelector(`[data-home-section="${key}"]`);
      if (!section) return null;
      if (!section.id) section.id = `home-${key}`;
      return { section, label };
    }).filter(Boolean);
    if (!sections.length) return;
    const nav = document.createElement('nav');
    nav.className = 'home-chapters';
    nav.setAttribute('aria-label', 'Explore the From.Luve homepage');
    nav.innerHTML = sections.map(({ section, label }, index) =>
      `<a href="#${section.id}"><small>0${index + 1}</small><span>${label}</span></a>`
    ).join('');
    hero.insertAdjacentElement('afterend', nav);
    const links = [...nav.querySelectorAll('a')];
    let frame = 0;
    const updateCurrent = () => {
      frame = 0;
      const marker = Math.min(260, Math.max(150, Math.round(innerHeight * 0.24)));
      let current = 0;
      sections.forEach(({ section }, index) => {
        if (section.getBoundingClientRect().top <= marker) current = index;
      });
      links.forEach((link, index) => {
        if (index === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateCurrent);
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateCurrent();
  }
  function addCatalogSearch(root) {
    const toolbar = root.querySelector('.catalog-toolbar');
    if (!toolbar || toolbar.querySelector('.catalog-search')) return;
    const query = new URLSearchParams(location.search).get('search') || '';
    const form = document.createElement('form');
    form.className = 'catalog-search';
    form.action = 'catalog.html';
    form.setAttribute('role', 'search');
    form.innerHTML = `<label class="sr-only" for="catalogSearch">Search the collection</label><input id="catalogSearch" type="search" name="search" value="${query.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])}" placeholder="Find a little favorite…"><button type="submit" aria-label="Search collection"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg></button>`;
    toolbar.prepend(form);
  }

  function addCartSteps(root) {
    const layout = root.querySelector('.cart-layout');
    if (!layout || root.querySelector('.checkout-steps')) return;
    const steps = document.createElement('ol');
    steps.className = 'checkout-steps';
    steps.setAttribute('aria-label', 'Checkout steps');
    steps.innerHTML = '<li class="is-done" data-step="1"><span>Bag</span></li><li data-step="2" aria-current="step"><span>Review</span></li><li data-step="3"><span>WhatsApp</span></li>';
    layout.parentElement.insertBefore(steps, layout);
  }

  function clarifyCurrentLocation(root) {
    root.querySelectorAll('.nav a.active').forEach(link => link.setAttribute('aria-current', 'page'));
    root.querySelectorAll('.filters .filter.active').forEach(link => link.setAttribute('aria-current', 'page'));
  }

  function prepare() {
    const root = document.getElementById('site');
    if (!root) return;
    addProgress();
    addCatalogSearch(root);
    addCartSteps(root);
    clarifyCurrentLocation(root);
  }

  document.addEventListener('DOMContentLoaded', prepare, { once: true });
  window.addEventListener('flsite:rendered', prepare);
  reduced.addEventListener?.('change', event => {
    if (event.matches) document.getElementById('site-scroll-progress')?.remove();
    else prepare();
  });
})();
