/* From.Luve motion layer: small Motion runtime, ambient hero drift and responsive pointer feedback. */
import { animate } from 'https://cdn.jsdelivr.net/npm/motion@14.10.0/mini/+esm';

(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const wired = new WeakSet();
  let heroObserver;
  let floating;
  let floatTarget;
  let tiltAnimation;
  let tiltFrame = 0;
  let pendingPointer = null;
  const springy = { duration: 0.34, ease: 'easeOut' };

  function move(element, transform, options = springy) {
    if (!element || reduced.matches) return null;
    return animate(element, { transform }, options);
  }

  function wireHover(element, enterTransform, leaveTransform = 'translateY(0px) scale(1)') {
    if (!element || wired.has(element)) return;
    wired.add(element);
    element.addEventListener('pointerenter', event => {
      if (!fineHover.matches || event.pointerType === 'touch' || reduced.matches) return;
      move(element, enterTransform);
    }, { passive: true });
    element.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      move(element, leaveTransform, { duration: 0.42, ease: 'easeOut' });
    }, { passive: true });
    element.addEventListener('focus', () => {
      if (!reduced.matches) move(element, enterTransform, { duration: 0.22, ease: 'easeOut' });
    });
    element.addEventListener('blur', () => {
      if (!reduced.matches) move(element, leaveTransform, { duration: 0.28, ease: 'easeOut' });
    });
  }

  function stopFloat(reset = false) {
    floating?.stop();
    floating = null;
    if (reset && floatTarget) floatTarget.style.removeProperty('transform');
  }

  function startFloat() {
    if (!floatTarget || reduced.matches || document.hidden || floating) return;
    floating = animate(floatTarget, {
      transform: ['translateY(0px) scale(1)', 'translateY(-3px) scale(1.006)', 'translateY(0px) scale(1)']
    }, { duration: 6.4, repeat: Infinity, ease: 'easeInOut' });
  }

  function wireHero() {
    const scene = document.querySelector('#site .hero-scene');
    const picture = scene?.querySelector('.hero-video picture');
    const video = scene?.querySelector('.hero-video');
    if (!scene || !picture || !video || wired.has(scene)) return;
    wired.add(scene);
    stopFloat(true);
    heroObserver?.disconnect();
    floatTarget = picture;

    if ('IntersectionObserver' in window) {
      heroObserver = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) startFloat();
        else stopFloat();
      }, { threshold: 0.05 });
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
        const x = (pendingPointer.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const y = (pendingPointer.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        tiltAnimation?.stop();
        tiltAnimation = move(video, `perspective(900px) rotateX(${(-y * 2.2).toFixed(2)}deg) rotateY(${(x * 2.6).toFixed(2)}deg)`, { duration: 0.3, ease: 'easeOut' });
      });
    }, { passive: true });
    scene.addEventListener('pointerleave', () => {
      pendingPointer = null;
      tiltAnimation?.stop();
      tiltAnimation = move(video, 'perspective(900px) rotateX(0deg) rotateY(0deg)', { duration: 0.55, ease: 'easeOut' });
    }, { passive: true });
  }

  function scan() {
    if (reduced.matches) return;
    wireHero();
    document.querySelectorAll('#site .mini-card, #site .catalog-card, #site .cat-poster, #site .featured-lead, .v6-journal-article, .v6-product').forEach(card => {
      wireHover(card, 'translateY(-3px) scale(1.008)');
    });
    document.querySelectorAll('#site .button, #site .round-add, .v6-button').forEach(button => {
      wireHover(button, 'translateY(-2px) scale(1.018)', 'translateY(0px) scale(1)');
    });
    document.querySelectorAll('#site .mini-card img, #site .catalog-card img, #site .cat-poster img, #site .featured-lead .product-shot, .v6-product img').forEach(image => {
      wireHover(image, 'scale(1.025)', 'scale(1)');
    });
  }

  let scanQueued = false;
  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    queueMicrotask(() => { scanQueued = false; scan(); });
  }

  document.addEventListener('flsite:rendered', queueScan);
  new MutationObserver(queueScan).observe(document.body, { childList: true, subtree: true });
  queueScan();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFloat();
    else startFloat();
  });
  reduced.addEventListener?.('change', event => {
    if (event.matches) {
      stopFloat(true);
      tiltAnimation?.stop();
      document.querySelectorAll('#site .hero-video').forEach(video => video.style.removeProperty('transform'));
    } else queueScan();
  });
})();
