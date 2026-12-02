/* from.luve shake surprise. Turn on/off with one line at the bottom of js/config.js */
(() => {
  'use strict';
  console.log('SURPRISE v3 loaded');

  /* ===== EDIT HERE ===== */
  const IMAGES = ['/assets/surprise.png?v=3'];  // add more: ['/assets/a.png', '/assets/b.png']  (one is picked at random)
  const SOUND = '/assets/surprise.mp3';          // sound effect file name (put it in the assets folder)
  const VOLUME = 1;                              // 0 = silent, 1 = full
  const SHAKE_POWER = 25;                        // smaller = easier to trigger
  const SIZE = '75vmin';                         // image size
  /* ===================== */

  let busy = false, last = null, hits = [], ctx = null, buf = null, el = null;

  function playSound() {
    console.log('SURPRISE playSound', ctx && ctx.state, !!buf);
    const viaContext = () => {
      if (!ctx || !buf) return;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        const s = ctx.createBufferSource(), g = ctx.createGain();
        g.gain.value = VOLUME; s.buffer = buf; s.connect(g); g.connect(ctx.destination); s.start(0);
      } catch (e) { console.warn('SURPRISE play error', e); }
    };
    try {
      if (!el) el = new Audio(SOUND);
      el.muted = false; el.volume = VOLUME; el.currentTime = 0;
      const p = el.play();
      if (p && p.catch) p.catch(e => { console.warn('SURPRISE audio tag blocked:', e.name); viaContext(); });
    } catch (e) { viaContext(); }
  }

  function show() {
    if (busy) return;
    busy = true;
    const img = new Image();
    img.onerror = () => { busy = false; console.warn('Surprise image not found:', img.src); };
    img.onload = () => {
      playSound();
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center';
      img.alt = '';
      img.style.cssText = `width:${SIZE};height:${SIZE};object-fit:contain;position:relative;z-index:2`;
      box.append(img);
      document.body.append(box);
      img.animate([
        { transform: 'translateY(60vh) scale(.1) rotateY(0deg)', opacity: 0 },
        { transform: 'translateY(0) scale(1.15) rotateY(360deg)', opacity: 1, offset: .25 },
        { transform: 'scale(.95) rotate(-8deg)', offset: .38 },
        { transform: 'scale(1.05) rotate(7deg)', offset: .5 },
        { transform: 'scale(1) rotate(-4deg)', offset: .62 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .78 },
        { transform: 'translateY(55vh) scale(.2) rotate(25deg)', opacity: 0 }
      ], { duration: 2600, easing: 'ease-in-out', fill: 'forwards' });
      const colors = ['#ff8fc0', '#ffd86b', '#a8e6a1', '#9fd3ff', '#e2558f'];
      for (let i = 0; i < 45; i++) {
        const p = document.createElement('span'), a = Math.random() * Math.PI * 2, r = 25 + Math.random() * 55;
        p.textContent = ['♥', '✦', '✿', '●'][i % 4];
        p.style.cssText = `position:absolute;left:50%;top:50%;color:${colors[i % 5]};font-size:${12 + Math.random() * 22}px;opacity:0`;
        box.append(p);
        p.animate([
          { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * r}vmax,${Math.sin(a) * r + 15}vmax) rotate(${Math.random() * 540}deg)`, opacity: 0 }
        ], { duration: 1300 + Math.random() * 900, delay: 400 + Math.random() * 250, easing: 'cubic-bezier(.15,.7,.4,1)' });
      }
      if (navigator.vibrate) navigator.vibrate([80, 40, 120]);
      setTimeout(() => { box.remove(); busy = false; }, 2800);
    };
    img.src = IMAGES[Math.floor(Math.random() * IMAGES.length)];
  }

  function onMotion(e) {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null) return;
    if (last) {
      const power = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z);
      const now = Date.now();
      if (power > SHAKE_POWER) {
        hits = hits.filter(t => now - t < 700);
        hits.push(now);
        if (hits.length >= 3) { hits = []; show(); }
      }
    }
    last = { x: a.x, y: a.y, z: a.z };
  }

  function start() {
    if (!document.body.dataset.page) return; // storefront pages only, not admin

    if (SOUND) {
      el = new Audio(SOUND); el.preload = 'auto';
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        fetch(SOUND).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
          .then(d => new Promise((ok, no) => ctx.decodeAudioData(d, ok, no)))
          .then(b => { buf = b; console.log('SURPRISE SOUND READY', b.duration + 's'); })
          .catch(e => console.warn('Surprise sound problem:', SOUND, e));
          const unlock = () => {
          if (ctx.state === 'suspended') ctx.resume();
          if (el && el.paused && !el.dataset.u) { el.dataset.u = 1; el.muted = true; const p = el.play(); const d = () => { el.pause(); el.currentTime = 0; el.muted = false; }; if (p && p.then) p.then(d).catch(() => { el.muted = false; }); else d(); }
        };
        ['pointerdown', 'touchend', 'click'].forEach(t => document.addEventListener(t, unlock, { passive: true }));
      }
    }

    addEventListener('devicemotion', onMotion);
    const M = window.DeviceMotionEvent;
    if (M && typeof M.requestPermission === 'function') {
      // iPhone: motion permission can only be asked after a tap
      const ask = () => {
        document.removeEventListener('click', ask, true);
        M.requestPermission().catch(() => {});
      };
      document.addEventListener('click', ask, true);
    }
    if (new URLSearchParams(location.search).has('surprise')) setTimeout(show, 600); // test link: ?surprise
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
