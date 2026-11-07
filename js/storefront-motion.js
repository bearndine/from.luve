/* From.Luve motion layer: small, responsive interactions using Motion's Mini runtime. */
import { animate } from 'https://cdn.jsdelivr.net/npm/motion@14.10.0/mini/+esm';

(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
  const wired = new WeakSet();
  const wiredButtons = new WeakSet();
  const wiredProducts = new WeakSet();
  let heroObserver, floating, floatTarget, tiltAnimation, tiltFrame = 0, pendingPointer;
  const spring = { type: 'spring', stiffness: 460, damping: 28, mass: 0.72 };
  const tween = { duration: 0.36, ease: 'easeOut' };

  function play(el, keyframes, options = spring) {
    if (!el || reduced.matches) return null;
    return animate(el, keyframes, options);
  }

  function wireSpring(el, lift = -4, scale = 1.012) {
    if (!el || wired.has(el)) return;
    wired.add(el);
    const enter = event => {
      if (!fineHover.matches || event.pointerType === 'touch' || reduced.matches) return;
      play(el, { y: lift, scale }, spring);
    };
    const leave = event => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      play(el, { y: 0, scale: 1 }, { ...spring, stiffness: 360, damping: 30 });
    };
    el.addEventListener('pointerenter', enter, { passive: true });
    el.addEventListener('pointerleave', leave, { passive: true });
    el.addEventListener('focus', () => { if (!reduced.matches) play(el, { y: lift, scale: 1.006 }, tween); });
    el.addEventListener('blur', () => { if (!reduced.matches) play(el, { y: 0, scale: 1 }, tween); });
  }

  function stopFloat(reset = false) {
    floating?.stop(); floating = null;
    if (reset && floatTarget) floatTarget.style.removeProperty('transform');
  }

  function startFloat() {
    if (!floatTarget || reduced.matches || document.hidden || floating) return;
    floating = animate(floatTarget, { y: [0, -3, 0], scale: [1, 1.004, 1] }, { duration: 6.8, repeat: Infinity, ease: 'easeInOut' });
  }

  function wireHero() {
    const scene = document.querySelector('#site .hero-scene');
    const picture = scene?.querySelector('.hero-video picture');
    const video = scene?.querySelector('.hero-video');
    if (!scene || !picture || !video || wired.has(scene)) return;
    wired.add(scene); stopFloat(true); heroObserver?.disconnect(); floatTarget = picture;
    if ('IntersectionObserver' in window) {
      heroObserver = new IntersectionObserver(([entry]) => entry?.isIntersecting ? startFloat() : stopFloat(), { threshold: 0.05 });
      heroObserver.observe(scene);
    } else startFloat();
    if (!fineHover.matches) return;
    scene.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      pendingPointer = event;
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = 0;
        if (!pendingPointer || reduced.matches) return;
        const rect = scene.getBoundingClientRect();
        const x = (pendingPointer.clientX - rect.left) / Math.max(1, rect.width) - .5;
        const y = (pendingPointer.clientY - rect.top) / Math.max(1, rect.height) - .5;
        tiltAnimation?.stop();
        tiltAnimation = play(video, { rotateX: -y * 2.3, rotateY: x * 2.8 }, { duration: .24, ease: 'easeOut' });
        // Slow decorative parallax; the protected GIF pixels remain untouched.
        const decor = scene.querySelector('.scene-star');
        if (decor) play(decor, { x: x * 5, y: y * 4 }, { duration: .5, ease: 'easeOut' });
      });
    }, { passive: true });
    scene.addEventListener('pointerleave', () => {
      pendingPointer = null; tiltAnimation?.stop();
      play(video, { rotateX: 0, rotateY: 0 }, { duration: .55, ease: 'easeOut' });
      const decor = scene.querySelector('.scene-star');
      if (decor) play(decor, { x: 0, y: 0 }, { duration: .6, ease: 'easeOut' });
    }, { passive: true });
  }

  function wireHeader() {
    const header = document.querySelector('#site .header');
    if (!header || header.dataset.motionHeader) return;
    header.dataset.motionHeader = 'true';
    let queued = false;
    const update = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        header.classList.toggle('scrolled', window.scrollY > 24);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function wireButtons() {
    document.querySelectorAll('#site .button, #site .round-add, .v6-button').forEach(button => {
      if (wiredButtons.has(button)) return;
      wiredButtons.add(button);
      button.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' || !reduced.matches) play(button, { scale: .965 }, { duration: .12, ease: 'easeOut' });
      }, { passive: true });
      const release = () => { if (!reduced.matches) play(button, { scale: 1 }, spring); };
      button.addEventListener('pointerup', release, { passive: true });
      button.addEventListener('pointercancel', release, { passive: true });
      button.addEventListener('pointerleave', release, { passive: true });
    });
  }

  function wirePressSvg() {
    document.querySelectorAll('#site .product-accordions summary, #site .faq-list summary').forEach(summary => {
      if (summary.dataset.motionSvg) return;
      summary.dataset.motionSvg = 'true';
      summary.addEventListener('click', () => {
        const glyph = summary.querySelector('svg, .accordion-icon, .faq-icon');
        if (glyph && !reduced.matches) play(glyph, { rotate: summary.parentElement?.open ? '0deg' : '90deg', scale: [1, 1.12, 1] }, { duration: .3, ease: 'easeOut' });
      });
    });
  }

  function wireStagger() {
    const grid = document.querySelector('#site .catalog-grid, #site .product-mini-grid');
    if (!grid || reduced.matches || grid.dataset.motionStaggered) return;
    grid.dataset.motionStaggered = 'true';
    const cards = [...grid.children].filter(el => el.matches('.catalog-card,.mini-card'));
    cards.forEach((card, i) => {
      if (card.dataset.motionShown) return;
      card.dataset.motionShown = 'true';
      card.style.opacity = '0';
      card.style.transform = 'translateY(9px) scale(.99)';
      setTimeout(() => {
        if (!card.isConnected || reduced.matches) { card.style.opacity = ''; card.style.transform = ''; return; }
        animate(card, { opacity: [0, 1], y: [9, 0], scale: [.99, 1] }, { duration: .38, delay: i * .045, ease: 'easeOut' });
      }, 20);
    });
  }

  function wireSharedElement() {
    const productId = new URLSearchParams(location.search).get('id');
    const image = document.querySelector('#site .product-hero-photo img');
    if (!productId || !image) return;
    image.style.viewTransitionName = `product-image-${String(productId).replace(/[^a-z0-9_-]/gi, '-')}`;
  }

  function wireGalleryDrag() {
    const gallery = document.querySelector('#site [data-product-gallery]');
    const image = gallery?.querySelector('img');
    if (!gallery || !image || wiredProducts.has(gallery) || !fineHover.matches || reduced.matches) return;
    wiredProducts.add(gallery);
    let startX = null;
    gallery.addEventListener('pointerdown', event => { if (event.pointerType !== 'touch') startX = event.clientX; });
    gallery.addEventListener('pointerup', event => {
      if (startX === null || Math.abs(event.clientX - startX) < 46) { startX = null; return; }
      const direction = event.clientX < startX ? -1 : 1; startX = null;
      play(image, { x: [0, direction * 8, 0], rotate: ['0deg', String(direction * .7) + 'deg', '0deg'] }, { duration: .34, ease: 'easeOut' });
    });
    gallery.addEventListener('pointercancel', () => { startX = null; });
  }

  function wireDrawIcons() {
    document.querySelectorAll('#site .hero-lower i, #site .section-head .eyebrow').forEach(icon => {
      if (icon.dataset.motionDraw) return;
      icon.dataset.motionDraw = 'true';
      if (!fineHover.matches) return;
      icon.addEventListener('pointerenter', () => {
        if (!reduced.matches) play(icon, { rotate: ['-8deg', '8deg', '0deg'], scale: [1, 1.16, 1] }, { duration: .5, ease: 'easeOut' });
      }, { passive: true });
    });
  }

  function scan() {
    wireHeader();
    if (!reduced.matches) {
      wireHero();
      document.querySelectorAll('#site .mini-card, #site .catalog-card, #site .cat-poster, #site .featured-lead, .v6-journal-article, .v6-product').forEach(el => wireSpring(el, -4, 1.008));
      document.querySelectorAll('#site .mini-card img, #site .catalog-card img, #site .cat-poster img, #site .featured-lead .product-shot, .v6-product img').forEach(el => wireSpring(el, 0, 1.025));
      wireStagger(); wireSharedElement(); wireGalleryDrag(); wireDrawIcons();
    }
    wireButtons(); wirePressSvg();
  }

  let scanQueued = false;
  function queueScan() { if (scanQueued) return; scanQueued = true; queueMicrotask(() => { scanQueued = false; scan(); }); }

  // Native View Transitions gracefully fall back to standard navigation.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname && url.search === location.search) return;
    if (!document.startViewTransition || reduced.matches || document.querySelector('.adm, [data-studio]')) return;
    event.preventDefault();
    document.startViewTransition(() => { location.href = url.href; });
  });

  document.addEventListener('flsite:rendered', queueScan);
  new MutationObserver(queueScan).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('popstate', queueScan);
  queueScan();
  document.addEventListener('visibilitychange', () => document.hidden ? stopFloat() : startFloat());
  reduced.addEventListener?.('change', event => {
    if (event.matches) {
      stopFloat(true); tiltAnimation?.stop();
      document.querySelectorAll('#site .hero-video').forEach(el => el.style.removeProperty('transform'));
      document.querySelectorAll('#site .catalog-card,#site .mini-card,#site .cat-poster,#site .featured-lead').forEach(el => { el.style.opacity = ''; el.style.transform = ''; });
    } else queueScan();
  });
})();
