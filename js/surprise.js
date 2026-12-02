/* from.luve shake surprise. Turn on/off with one line at the bottom of js/config.js */
(() => {
  'use strict';

  /* ===== EDIT HERE ===== */
  const IMAGES = ['/assets/surprise.png'];  // add more: ['/assets/surprise.png', '/assets/surprise2.png']  (one is picked at random)
  const SOUND = '/assets/surprise.mp3';     // sound effect file name (put it in the assets folder)
  const VOLUME = 1;                         // 0 = silent, 1 = full
  const SHAKE_POWER = 25;                   // smaller = easier to trigger
  const SIZE = '75vmin';                    // image size
  /* ===================== */

  let busy = false, last = null, hits = [], snd = null;

  function playSound() {
    if (!snd) return;
    try { snd.currentTime = 0; snd.volume = VOLUME; const p = snd.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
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
        { transform:
