/* from.luve shake surprise. Turn on/off with one line at the bottom of js/config.js */
(() => {
  'use strict';

  /* ===== EDIT HERE ===== */
  const IMAGES = ['/assets/surprise.png?v=3'];  // add more: ['/assets/a.png', '/assets/b.png']  (one is picked at random)
  const SOUND = '/assets/surprise.mp3?v=3';     // sound effect file (put it in the assets folder)
  const VOLUME = 1;                             // 0 = silent, 1 = full
  const SHAKE_POWER = 25;                       // smaller = easier to trigger
  const SIZE = '75vmin';                        // image size
  /* ===================== */

  let busy = false, last = null, hits = [], ctx = null, buf = null, el = null, pre = [];

  function playSound() {
    // main way: Web Audio (best timing). Backup: normal audio tag.
    if (ctx && buf && ctx.state === 'running') {
      try {
        const s = ctx.createBufferSource(), g = ctx.createGain();
        g.gain.value = VOLUME; s.buffer = buf; s.connect(g); g.connect(ctx.destination); s.start(0);
        return;
      } catch (e) { console.warn('SURPRISE webaudio error', e); }
    }
    try {
      if (ctx && ctx.state === 'suspended') ctx.resume();
      if (!el) el = new Audio(SOUND);
      el.muted = false; el.volume = VOLUME; el.currentTime = 0;
      const p = el.play();
      if (p && p.catch) p.catch(e => console.warn('SURPRISE audio tag blocked:', e.name));
    } catch (e) { console.warn('SURPRISE play error', e); }
  }

  function show() {
    if (busy) return;
    busy = true;
    const img = pre[Math.floor(Math.random() * pre.length)] || new Image();
    const go = () => {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center';
      const pic = img.cloneNode();
      pic.alt = '';
      pic.style.cssText = `width:${SIZE};height:${SIZE};object-fit:contain;position:relative;z-index:2`;
      box.append(pic);
      document.body.append(box);
      playSound(); // same moment the animation starts
      pic.animate([
        { transform: 'translateY(60vh) scale(.1) rotateY(0deg)',
