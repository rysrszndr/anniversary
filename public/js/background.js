/* ==========================================================================
   background.js: the page background's single twinkling sparkles.
   --------------------------------------------------------------------------
   The background (css: .app-bg) already has small hearts and sparkles that
   drift slowly upwards and breathe. This adds a few single sparkles and
   hearts that fade in, glint and fade out again, each in its own rhythm,
   and pick a new spot every time they twinkle.
   They stop when her phone asks for less motion.

   ✏️ How many: COUNT. How slow: DURATION (seconds, min and max).
   ========================================================================== */
(function (A) {
  'use strict';

  const COUNT = 14;              // ✏️ how many twinkles at once
  const DURATION = [5, 10];      // ✏️ seconds per twinkle (random in between)

  const STAR = '<svg viewBox="-6 -6 12 12"><path d="M0-6Q.7-.7 6 0Q.7 .7 0 6Q-.7 .7-6 0Q-.7-.7 0-6Z" fill="currentColor"/></svg>';
  const HEART = '<svg viewBox="-6 -5 12 12"><path d="M0 3C-1.5 0-5-.5-5 2.5-5 5 0 8 0 8S5 5 5 2.5C5-.5 1.5 0 0 3Z" transform="translate(0 -3)" fill="currentColor"/></svg>';

  function place(el) {
    el.style.left = `${(4 + Math.random() * 92).toFixed(1)}%`;
    el.style.top = `${(4 + Math.random() * 92).toFixed(1)}%`;
    const size = 7 + Math.random() * 8;
    el.style.width = el.style.height = `${size.toFixed(0)}px`;
  }

  function init() {
    const box = document.getElementById('bgTwinkles');
    if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < COUNT; i++) {
      const heart = i % 4 === 0;
      const el = document.createElement('span');
      el.className = `bg-twinkle${heart ? ' heart' : ''}`;
      el.innerHTML = heart ? HEART : STAR;
      const dur = DURATION[0] + Math.random() * (DURATION[1] - DURATION[0]);
      el.style.setProperty('--dur', `${dur.toFixed(1)}s`);
      el.style.setProperty('--delay', `${(-Math.random() * dur).toFixed(1)}s`);   // already mid-way, so they don't all start together
      place(el);
      el.addEventListener('animationiteration', () => place(el));   // a new spot each time
      box.append(el);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.Anniv = window.Anniv || {});
