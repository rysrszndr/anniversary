/* ==========================================================================
   jar.js: SCREEN 9, the reason jar.
   --------------------------------------------------------------------------
   Tap the jar (or "Grab another") → a random reason she hasn't seen yet
   pops out on a paper slip. Counter: "14 of 52 grabbed". Once all are
   grabbed, it keeps picking random ones. The jar empties as she goes.

   ✏️ The reasons are in content.js → jar.reasons.
   ✏️ Slip colours: PAPER below. The jar drawing: jarSvg() below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, fill, store, reducedMotion, replay, burstAt } = A.util;

  const PAPER = ['#FFFFFF', '#FDE2EA', '#FFF0C9', '#FFE1D2', '#F3E6FF', '#DFF2E5'];

  /** Repeatable random numbers so the slips don't jump around. */
  function seeded(seed) { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

  /** The jar drawing, with `slipCount` paper slips inside. */
  function jarSvg(slipCount) {
    const r = seeded(7);
    let slips = '';
    for (let i = 0; i < slipCount; i++) {
      const x = 62 + r() * 116, y = 268 - (i / 26) * 140 + (r() - 0.5) * 24;   // fill from the bottom up
      const rot = (r() * 180 - 90).toFixed(0);
      slips += `<rect x="${(x - 14).toFixed(1)}" y="${(y - 5).toFixed(1)}" width="28" height="10" rx="2.5" fill="${PAPER[i % PAPER.length]}" stroke="#E7A9BD" stroke-width="1" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return `<svg viewBox="0 0 240 300" class="jar-svg" aria-hidden="true" focusable="false">
      <defs><clipPath id="jarClip"><path d="M84 66 h72 v12 c26 10 40 32 40 62 v108 c0 16 -12 28 -28 28 h-96 c-16 0 -28 -12 -28 -28 v-108 c0 -30 14 -52 40 -62z"/></clipPath>
      <linearGradient id="jarGlass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient></defs>
      <ellipse cx="120" cy="284" rx="86" ry="10" fill="#F0B5C8" opacity=".55"/>
      <g clip-path="url(#jarClip)"><rect x="40" y="60" width="160" height="240" fill="#FFF7FA"/>${slips}</g>
      <path d="M84 66 h72 v12 c26 10 40 32 40 62 v108 c0 16 -12 28 -28 28 h-96 c-16 0 -28 -12 -28 -28 v-108 c0 -30 14 -52 40 -62z" fill="url(#jarGlass)" stroke="#E7A9BD" stroke-width="4"/>
      <path d="M62 134 c0 -18 8 -32 22 -40" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>
      <path d="M60 156 v60" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
      <g class="jar-lid"><rect x="74" y="34" width="92" height="34" rx="9" fill="#C2185B"/>
        <path d="M86 34v34M100 34v34M114 34v34M128 34v34M142 34v34M156 34v34" stroke="#A3124C" stroke-width="3"/>
        <rect x="70" y="62" width="100" height="10" rx="5" fill="#9E1149"/></g>
      <g transform="translate(120 190)"><rect x="-34" y="-17" width="68" height="34" rx="6" fill="#FFF0F4" stroke="#C2185B" stroke-width="2"/>
        <text text-anchor="middle" y="6" font-family="Playfair Display, serif" font-style="italic" font-size="17" fill="#C2185B">reasons</text></g>
    </svg>`;
  }

  A.initJar = function () {
    const reasons = ((C.jar && C.jar.reasons) || []).map(fill);
    const total = reasons.length;
    const grabbed = new Set(store.get('jarGrabbed', []).filter((i) => i < total)); // numbers already seen
    const btn = $('#jarBtn');
    const card = $('#slipCard');
    const again = $('#jarAgain');
    let busy = false;

    /** Redraw the jar (fewer slips as she grabs more) and the counter. */
    function paintJar() {
      const left = total - grabbed.size;
      const slips = Math.max(left > 0 ? 3 : 0, Math.round(26 * (left / Math.max(1, total))));
      btn.innerHTML = jarSvg(slips);
      $('#jarCount').textContent = `${grabbed.size} of ${total} grabbed`;
    }

    /** Pull out one reason. */
    function grab() {
      if (busy || !total) return;
      busy = true;
      const pool = Array.from(Array(total).keys()).filter((i) => !grabbed.has(i));
      const all = pool.length === 0;
      const idx = all ? Math.floor(Math.random() * total) : pool[Math.floor(Math.random() * pool.length)];
      grabbed.add(idx);
      store.set('jarGrabbed', Array.from(grabbed));

      A.sfx.play('paper');
      replay(btn, 'shake');
      const flyer = document.createElement('span');   // the slip flying out
      flyer.className = 'slip-flyer';
      btn.append(flyer);
      card.hidden = true;
      setTimeout(() => {
        flyer.remove();
        paintJar();
        $('#slipNum').textContent = `Reason #${idx + 1}`;
        $('#slipText').textContent = reasons[idx];
        card.hidden = false;
        replay(card, 'unfold');
        A.sfx.play('sparkle');
        burstAt(card, { count: 10, chars: ['♥', '♡'] });
        again.hidden = false;
        if (all) $('#jarCount').textContent = `All ${total} grabbed! Grabbing favourites again ♡`;
        busy = false;
      }, reducedMotion() ? 50 : 650);
    }

    btn.addEventListener('click', grab);
    again.addEventListener('click', grab);
    paintJar();
    return {};
  };
})(window.Anniv = window.Anniv || {});
