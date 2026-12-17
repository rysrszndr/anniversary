/* ==========================================================================
   spicy.js: SCREEN 10, the 18+ spicy corner (dark wine theme).
   --------------------------------------------------------------------------
   1. She presses and HOLDS the 🥵 button for HOLD_MS.
   2. A pop-up asks her to only go on when she's alone.
   3. One big photo at a time appears under a shiny "scratch me" cover. She
      rubs it off with her finger (or mouse). Once most of it is gone, the
      rest melts away, the caption shows and a "Next one" button appears.
   4. After the last photo, "See them together" deals all of them into a
      grid.
   Every visit starts locked and covered again.

   ✏️ Texts and photos: content.js → spicy (warning, alone, scratchHint,
      scratchNext, scratchAll, scratchDone, photos).
   ✏️ Music: content.js → spicy.songs. Opening this screen pauses our songs
      and plays a random one of these; leaving brings our song back
      where it left off (see player.js).
   ✏️ Scratch feel: BRUSH (finger size) and DONE_AT (how much she has to
      uncover before the rest disappears) below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, vibrate, replay, burstAt, deal } = A.util;

  const HOLD_MS = 1300;   // how long she has to hold, in milliseconds
  const BRUSH = 24;       // ✏️ scratch brush radius (CSS pixels) — about a fingertip
  const DONE_AT = 0.6;    // ✏️ 0.6 = uncover 60% and the rest melts away

  A.initSpicy = function () {
    const sp = C.spicy || {};
    const al = sp.alone || {};
    const gate = $('#spicyGate');
    const content = $('#spicyContent');
    const holdBtn = $('#holdBtn');
    const overlay = $('#aloneOverlay');
    const grid = $('#scratchGrid');
    $('#spicyWarning').textContent = fill(sp.warning || '18+ only.');
    $('#spicyHint').textContent = fill(sp.scratchHint || 'Rub each photo to uncover it.');
    $('#aloneTitle').textContent = fill(al.title || 'Wait… are you alone?');
    $('#aloneText').textContent = fill(al.text || 'Only scratch these when it\'s just you.');
    $('#aloneOk').textContent = fill(al.ok || "I'm alone");
    $('#aloneLater').textContent = fill(al.later || 'Not now');

    /* ---- Press and hold: a ring fills up while she holds ---- */
    let raf = null, t0 = 0;
    const setP = (p) => holdBtn.style.setProperty('--p', p.toFixed(3));

    function tick(now) {
      const p = Math.min(1, (now - t0) / HOLD_MS);
      setP(p);
      if (p >= 1) { raf = null; held(); return; }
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

    /** Held long enough: first the "are you alone?" pop-up. */
    function held() {
      A.sfx.holdStop();
      A.sfx.play('reveal');
      vibrate([30, 30, 60]);
      holdBtn.classList.remove('holding');
      overlay.hidden = false;
      replay($('.alone-card', overlay), 'pop');
      $('.alone-card', overlay).focus({ preventScroll: true });
    }
    /** "I'm alone": show the scratch cards. */
    function enter() {
      overlay.hidden = true;
      burstAt(holdBtn, { count: 16, chars: ['♥', '✦'], colors: ['#FF7AA8', '#FFC392', '#F6C026'] });
      gate.hidden = true;
      content.hidden = false;
      replay(content, 'reveal');
      buildCards();
    }
    /** "Not now": back to the locked button. */
    function later() {
      overlay.hidden = true;
      setP(0);
      holdBtn.focus({ preventScroll: true });
    }
    $('#aloneOk').addEventListener('click', enter);
    $('#aloneLater').addEventListener('click', later);
    overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') later(); });

    /* ---- Scratch-to-reveal cards ---- */
    const photos = sp.photos || [];

    const nextBtn = $('#scratchNext');
    const count = $('#scratchCount');
    let cards = [], cur = 0;

    /** Start the sequence: one big photo at a time. */
    function buildCards() {
      cards = photos.map((p, i) => scratchCard(p, i));
      grid.className = 'scratch-grid one';
      grid.replaceChildren(...cards);
      $('#spicyHintRow').hidden = false;
      showCard(0, false);
    }

    /** Show photo number i on its own (and paint its cover now it has a size). */
    function showCard(i, slide) {
      cur = i;
      nextBtn.hidden = true;
      cards.forEach((c, k) => c.classList.toggle('current', k === i));
      const card = cards[i];
      if (slide) {
        replay(card, 'slide-in');
        card.addEventListener('animationend', () => card.classList.remove('slide-in'), { once: true });
      }
      count.textContent = cards.length > 1 ? `${i + 1} of ${cards.length}` : '';
      requestAnimationFrame(() => paintCover(card.querySelector('canvas'), i));
    }

    /** A photo is uncovered: offer the next one, or the grid at the end. */
    function onRevealed(card) {
      if (!grid.classList.contains('one') || card !== cards[cur]) return;
      const last = cur === cards.length - 1;
      nextBtn.textContent = fill(last ? (sp.scratchAll || 'See them together ♡') : (sp.scratchNext || 'Next one →'));
      setTimeout(() => { nextBtn.hidden = false; }, 650);   // fades up (CSS)
    }

    nextBtn.addEventListener('click', () => {
      nextBtn.hidden = true;
      const card = cards[cur];
      card.classList.add('slide-out');
      A.sfx.play(cur === cards.length - 1 ? 'reveal' : 'flip');
      setTimeout(() => {
        card.classList.remove('slide-out');
        if (cur < cards.length - 1) showCard(cur + 1, true);
        else showAll();
      }, 380);
    });

    /** The end: every photo together, dealt into a grid. */
    function showAll() {
      grid.classList.remove('one');
      cards.forEach((c) => c.classList.remove('current'));
      $('#spicyHintRow').hidden = true;
      count.textContent = fill(sp.scratchDone || 'All yours. 🥵');
      deal(grid);
      setTimeout(() => burstAt(grid, { count: 16, chars: ['♥', '✦', '♡'], colors: ['#FF7AA8', '#FFC392', '#F6C026'] }), 500);
    }

    /** One photo under a scratchable cover. */
    function scratchCard(p, i) {
      const img = h('img', { src: p.src || '', alt: '', draggable: 'false' });
      const canvas = h('canvas', {
        class: 'scratch-cover', tabindex: '0', role: 'button',
        'aria-label': `Hidden photo ${i + 1}. Rub to uncover it, or press Enter.`,
      });
      const cap = h('p', { class: 'scratch-caption' }, fill(p.caption || ''));
      const frame = h('div', { class: 'scratch-frame' }, img, canvas);
      const card = h('figure', { class: 'scratch-card', style: `--tilt:${i % 2 ? 1.6 : -1.8}deg` }, frame, cap);
      img.onerror = () => frame.classList.add('missing');   // file missing → plain wine square
      wireScratch(canvas, card);
      return card;
    }

    /** The shiny rose-gold cover with "scratch me". */
    function paintCover(canvas, i) {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      const g = canvas.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width, hh = r.height;
      const grad = g.createLinearGradient(0, 0, w, hh);
      grad.addColorStop(0, '#9E4A5E');
      grad.addColorStop(0.35, '#E7A6B4');
      grad.addColorStop(0.5, '#FBD9E0');
      grad.addColorStop(0.65, '#D98A9C');
      grad.addColorStop(1, '#7E3248');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, hh);
      // fine diagonal foil lines
      g.globalAlpha = 0.12;
      g.strokeStyle = '#fff';
      g.lineWidth = 1;
      for (let x = -hh; x < w; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + hh, hh); g.stroke(); }
      // little hearts and sparkles
      g.globalAlpha = 0.5;
      g.fillStyle = '#fff';
      g.font = '14px system-ui, sans-serif';
      g.textAlign = 'center';
      [[0.2, 0.18, '♥'], [0.8, 0.25, '✦'], [0.15, 0.78, '✦'], [0.82, 0.82, '♥'], [0.5, 0.12, '·']].forEach(([x, y, c]) => g.fillText(c, w * x, hh * y));
      // the label
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(58, 26, 40, .82)';
      g.font = '700 15px Quicksand, system-ui, sans-serif';
      g.fillText('scratch me', w / 2, hh / 2 - 4);
      g.font = '22px system-ui, sans-serif';
      g.fillText(i % 2 ? '🤭' : '🥵', w / 2, hh / 2 + 24);
      canvas.classList.remove('gone');
    }

    /** Rubbing: erase the cover along the finger's path. */
    function wireScratch(canvas, card) {
      const g = () => canvas.getContext('2d');
      let down = false, last = null, lastSound = 0, moves = 0, done = false;

      const point = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      function scratchTo(pt) {
        const c = g();
        const dpr = canvas.width / canvas.getBoundingClientRect().width;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.globalCompositeOperation = 'destination-out';
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.lineWidth = BRUSH * 2;
        c.beginPath();
        c.moveTo((last || pt).x, (last || pt).y);
        c.lineTo(pt.x + 0.01, pt.y);
        c.stroke();
        last = pt;
        const now = performance.now();
        if (now - lastSound > 70) { lastSound = now; A.sfx.play('scratch'); }
        if (++moves % 8 === 0) checkDone();
      }
      /** How much is uncovered? Looks at every 16th pixel of the cover. */
      function checkDone() {
        if (done) return;
        const d = g().getImageData(0, 0, canvas.width, canvas.height).data;
        let clear = 0, total = 0;
        for (let k = 3; k < d.length; k += 64) { total++; if (d[k] < 40) clear++; }
        if (total && clear / total >= DONE_AT) finish();
      }
      /** Uncovered enough: the rest melts away. */
      function finish() {
        if (done) return;
        done = true;
        canvas.classList.add('gone');
        card.classList.add('revealed');
        onRevealed(card);
        A.sfx.play('sparkle');
        vibrate(25);
        burstAt(canvas, { count: 14, chars: ['♥', '✦', '♡'], colors: ['#FF7AA8', '#FFC392', '#F6C026'] });
      }

      canvas.addEventListener('pointerdown', (e) => {
        if (done) return;
        down = true; last = null;
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
        scratchTo(point(e));
      });
      canvas.addEventListener('pointermove', (e) => { if (down && !done) scratchTo(point(e)); });
      const up = () => { if (down) { down = false; last = null; checkDone(); } };
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', up);
      canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } });
    }

    return {
      /** Every visit starts locked again. */
      show() {
        cancel(); gate.hidden = false; content.hidden = true; overlay.hidden = true; setP(0);
        grid.replaceChildren(); cards = []; nextBtn.hidden = true; count.textContent = '';
        A.player.enterSpicy();
      },
      hide() { cancel(); overlay.hidden = true; A.player.leaveSpicy(); },
    };
  };
})(window.Anniv = window.Anniv || {});
