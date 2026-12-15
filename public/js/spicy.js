/* ==========================================================================
   spicy.js: SCREEN 10, the 18+ spicy corner (dark wine theme).
   --------------------------------------------------------------------------
   She presses and HOLDS the button for HOLD_MS to reveal what is inside.
   Right now the inside is blank: it only shows content.js → spicy.placeholder.

   ✏️ Texts: content.js → spicy.warning and spicy.placeholder.
   ✏️ Music: content.js → spicy.songs. Opening this screen pauses our songs
      and plays a random one of these; leaving brings our song back
      where it left off (see player.js).
   ✏️ To add real content later, put it inside <div id="spicyContent"> in
      index.html (screen 10). It appears after the press-and-hold.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, fill, vibrate, replay, burstAt } = A.util;

  const HOLD_MS = 1300;   // how long she has to hold, in milliseconds

  A.initSpicy = function () {
    const sp = C.spicy || {};
    const gate = $('#spicyGate');
    const content = $('#spicyContent');
    const holdBtn = $('#holdBtn');
    $('#spicyWarning').textContent = fill(sp.warning || '18+ only.');
    $('#spicyPlaceholder').textContent = fill(sp.placeholder || '');

    /* ---- Press and hold: a ring fills up while she holds ---- */
    let raf = null, t0 = 0;
    const setP = (p) => holdBtn.style.setProperty('--p', p.toFixed(3));

    function tick(now) {
      const p = Math.min(1, (now - t0) / HOLD_MS);
      setP(p);
      if (p >= 1) { raf = null; reveal(); return; }
      raf = requestAnimationFrame(tick);
    }
    function start(e) {
      if (e.type === 'keydown') { if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); }
      if (raf) return;
      holdBtn.classList.add('holding');
      t0 = performance.now();
      vibrate(20);
      A.sfx.holdStart();
      raf = requestAnimationFrame(tick);
    }
    /** She let go too early: empty the ring again. */
    function cancel() {
      A.sfx.holdStop();
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = null;
      holdBtn.classList.remove('holding');
      setP(0);
    }
    holdBtn.addEventListener('pointerdown', (e) => { if (holdBtn.setPointerCapture) holdBtn.setPointerCapture(e.pointerId); start(e); });
    holdBtn.addEventListener('pointerup', cancel);
    holdBtn.addEventListener('pointercancel', cancel);
    holdBtn.addEventListener('lostpointercapture', cancel);
    holdBtn.addEventListener('keydown', start);
    holdBtn.addEventListener('keyup', cancel);
    holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    holdBtn.addEventListener('click', (e) => e.preventDefault());

    /** Held long enough: show what is inside. */
    function reveal() {
      A.sfx.holdStop();
      A.sfx.play('reveal');
      vibrate([30, 30, 60]);
      burstAt(holdBtn, { count: 16, chars: ['♥', '✦'], colors: ['#FF7AA8', '#FFC392', '#F6C026'] });
      holdBtn.classList.remove('holding');
      gate.hidden = true;
      content.hidden = false;
      replay(content, 'reveal');
    }

    return {
      /** Every visit starts locked again. */
      show() { cancel(); gate.hidden = false; content.hidden = true; setP(0); A.player.enterSpicy(); },
      hide() { cancel(); A.player.leaveSpicy(); },
    };
  };
})(window.Anniv = window.Anniv || {});
