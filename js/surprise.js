/* from.luve shake surprise. Turn on/off with one line at the bottom of js/config.js */
(() => {
  'use strict';

  /* ===== EDIT HERE ===== */
  const IMAGES = ['/assets/surprise.png?v=4'];  // add more: ['/assets/a.png', '/assets/b.png']  (one is picked at random)
  const SOUND = '/assets/surprise.mp3?v=4';   // sound effect ('' = no sound)
  const VOLUME = 1;                             // 0 = silent, 1 = full
  const SHAKE_POWER = 25;                       // smaller = easier to trigger
  const SIZE = '75vmin';                        // image size
  const FLOWERS = 34;                           // how many flowers pop (0 = none)
  const DURATION = 2100;                        // total animation time in ms
  const FLOWER_AT = 120;                        // when the flowers burst (ms)
  const AUDIO_SKIP = 0.5;                       // seconds cut from the start of the sound, so the loud part hits sooner (0 = keep all)
  const SYNC = 0;                               // fine tune (ms). Picture comes BEFORE sound: use 150, 300. Sound comes first: use -150, -300
  /* ===================== */

  let busy = false, last = null, hits = [], pre = [], ctx = null, buf = null, lead = 0;
  let soundReady = Promise.resolve();

  const wait = ms => new Promise(r => setTimeout(r, ms));

  // seconds of silence at the start of the sound file, so it can be skipped
  function findStart(b) {
    let first = b.length;
    for (let c = 0; c < b.numberOfChannels; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < first; i++) if (Math.abs(d[i]) > .02) { first = i; break; }
    }
    return first < b.length ? Math.max(0, first / b.sampleRate - .02) : 0;
  }

  const loadImage = i => (i.complete && i.naturalWidth) ? Promise.resolve(i) : new Promise((ok, no) => {
    i.addEventListener('load', () => ok(i), { once: true });
    i.addEventListener('error', () => no(i), { once: true });
  });

  // true only if the browser allows sound right now (it needs one tap on the page first)
  async function soundAllowed() {
    if (!ctx || !buf) return false;
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), wait(80)]);
    return ctx.state === 'running';
  }

  // how long the picture should wait so it lines up with what you hear (negative = sound waits)
  function syncDelay() {
    const q = new URLSearchParams(location.search).get('sync'); // test on a phone: ?surprise&sync=200
    const fine = q !== null && Number.isFinite(+q) ? +q : SYNC;
    return Math.max(-1500, Math.min(1500, fine));
  }

  function soundStart() {
    const q = new URLSearchParams(location.search).get('skip'); // test on a phone: ?surprise&skip=0.3
    const skip = q !== null && Number.isFinite(+q) ? +q : AUDIO_SKIP;
    return Math.max(0, Math.min(lead + skip, buf.duration - .2));
  }

  function playSound(after) {
    try {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = VOLUME; s.buffer = buf; s.connect(g); g.connect(ctx.destination); s.start(ctx.currentTime + after / 1000, soundStart());
    } catch (e) {}
  }

  async function show() {
    if (busy) return;
    busy = true;
    const img = pre[Math.floor(Math.random() * pre.length)];
    let sound = false;
    try {
      // wait until BOTH the picture and the sound are ready, then start them in the same frame
      await Promise.all([loadImage(img), Promise.race([soundReady, wait(250)])]);
      sound = await soundAllowed();
    } catch (e) { busy = false; console.warn('Surprise image not found:', img && img.src); return; }

    requestAnimationFrame(() => {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center';
      const pic = img.cloneNode();
      pic.alt = '';
      pic.style.cssText = `width:${SIZE};height:${SIZE};object-fit:contain;position:relative;z-index:2`;
      box.append(pic);
      document.body.append(box);
      const d = sound ? syncDelay() : 0, hold = Math.max(0, d);
      if (sound) playSound(Math.max(0, -d));
      pic.animate([
        { transform: 'translateY(40vh) scale(.3) rotate(-20deg)', opacity: 0 },
        { transform: 'translateY(0) scale(1.15) rotate(0deg)', opacity: 1, offset: .06 },
        { transform: 'scale(.95) rotate(0deg)', offset: .22 },
        { transform: 'scale(1.12) rotate(-8deg)', offset: .3 },
        { transform: 'scale(1.05) rotate(7deg)', offset: .42 },
        { transform: 'scale(1.03) rotate(-5deg)', offset: .54 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .72 },
        { transform: 'translateY(55vh) scale(.2) rotate(25deg)', opacity: 0 }
      ], { duration: DURATION, delay: hold, easing: 'linear', fill: 'both' });

      // flower pop
      const symbols = ['✿', '❀', '❁', '✾', '❃'];
      const colors = ['#ff8fc0', '#ffb3d6', '#ffd86b', '#e2558f', '#ffffff', '#c9a7ff'];
      for (let i = 0; i < FLOWERS; i++) {
        const f = document.createElement('span');
        const ang = (i / FLOWERS) * Math.PI * 2 + (Math.random() - .5) * .35;
        const dist = 24 + Math.random() * 24;
        const x = (Math.cos(ang) * dist).toFixed(1), y = (Math.sin(ang) * dist).toFixed(1);
        const base = `translate(-50%,-50%) translate(${x}vmin,${y}vmin)`;
        f.textContent = symbols[i % symbols.length];
        f.style.cssText = `position:absolute;left:50%;top:50%;color:${colors[i % colors.length]};font-size:${22 + Math.random() * 30}px;line-height:1;opacity:0;text-shadow:0 2px 6px rgba(226,85,143,.35);z-index:3`;
        box.append(f);
        f.animate([
          { transform: `${base} scale(0) rotate(-120deg)`, opacity: 0 },
          { transform: `${base} scale(1.45) rotate(15deg)`, opacity: 1, offset: .28 },
          { transform: `${base} scale(.92) rotate(-6deg)`, opacity: 1, offset: .42 },
          { transform: `${base} scale(1) rotate(0deg)`, opacity: 1, offset: .75 },
          { transform: `translate(-50%,-50%) translate(${x}vmin,${(+y + 6).toFixed(1)}vmin) scale(.5) rotate(40deg)`, opacity: 0 }
        ], { duration: 1350, delay: hold + FLOWER_AT + Math.random() * 120, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'both' });
      }

      if (navigator.vibrate) setTimeout(() => navigator.vibrate([80, 40, 120]), hold);
      setTimeout(() => { box.remove(); busy = false; }, hold + Math.max(0, -d) + DURATION + 100);
    });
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
        if (hits.length >= 2) { hits = []; show(); }
      }
    }
    last = { x: a.x, y: a.y, z: a.z };
  }

  function start() {
    if (!document.body.dataset.page) return; // storefront pages only, not admin

    // load images in advance
    pre = IMAGES.map(src => { const i = new Image(); i.src = src; return i; });

    // sound: decode in advance, unlock on tap
    const AC = window.AudioContext || window.webkitAudioContext;
    if (SOUND && AC) {
      ctx = new AC();
      soundReady = fetch(SOUND).then(r => r.arrayBuffer())
        .then(d => new Promise((ok, no) => ctx.decodeAudioData(d, ok, no)))
        .then(b => { buf = b; lead = findStart(b); })
        .catch(e => console.warn('Surprise sound problem:', e));
      const unlock = () => { if (ctx.state !== 'running') ctx.resume(); };
      ['touchend', 'click'].forEach(t => document.addEventListener(t, unlock, true));
    }

    addEventListener('devicemotion', onMotion);
    const M = window.DeviceMotionEvent;
    if (M && typeof M.requestPermission === 'function') {
      // iPhone: motion permission can only be asked after a tap. Keep asking on each tap until granted.
      const ask = () => {
        M.requestPermission().then(r => {
          if (r === 'granted') ['click', 'touchend'].forEach(t => document.removeEventListener(t, ask, true));
        }).catch(() => {});
      };
      ['click', 'touchend'].forEach(t => document.addEventListener(t, ask, true));
    }
    if (new URLSearchParams(location.search).has('surprise')) document.addEventListener('click', () => show()); // test link: ?surprise, then click the page
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
