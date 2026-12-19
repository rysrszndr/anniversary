/* ==========================================================================
   letter.js: SCREEN 10, the letter (unlocked after all 5 rooms).
   --------------------------------------------------------------------------
   Tap the envelope → it wiggles, the heart seal pops off, the flap swings
   open, the letter slides out, the envelope sinks away and the letter
   unfolds → it types itself out → the finale
   "Happy 1st anniversary" with "Read again" and "Back to hub".
   "Show it all" skips the typing.

   ✏️ The letter text is in content.js → letter.
   ✏️ Typing speed: TYPE_MS (per letter) and the pauses after . , below.
   ✏️ Opening animation: the timings are in OPEN (milliseconds); the moves
      themselves are in styles.css, "10. The letter".
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, wait, replay, burstAt } = A.util;

  const TYPE_MS = 26;        // milliseconds per letter
  const PAUSE_STOP = 260;    // after . ! ?
  const PAUSE_COMMA = 140;   // after , ; :

  /* Opening animation timings (ms). */
  const OPEN = {
    wiggle: 420,   // envelope wiggles, seal pops off
    flap: 650,     // flap swings open
    slide: 900,    // letter slides up out of the envelope
    away: 480,     // envelope sinks and fades, letter unfolds
  };

  A.initLetter = function ({ onHub }) {
    const L = C.letter || {};
    // The pieces of the letter, in order
    const blocks = [
      { cls: 'l-greeting', text: fill(L.greeting || 'Dear {nickname},') },
      ...(L.paragraphs || []).map((p) => ({ cls: 'l-p', text: fill(p) })),
      { cls: 'l-signoff', text: fill(L.signoff || '') },
      { cls: 'l-signature', text: fill(L.signature || '{creator}') },
    ].filter((b) => b.text);

    const stage = $('#envStage');
    const env = $('#envelope');
    const sheet = $('#letterSheet');
    const typed = $('#letterTyped');
    const skipBtn = $('#letterSkip');
    const end = $('#letterEnd');
    $('#letterFinale').textContent = fill(L.finale || 'Happy 1st anniversary');
    // Screen readers get the full letter at once
    $('#letterFull').replaceChildren(...blocks.map((b) => h('p', {}, b.text)));

    let run = 0;          // bumps to cancel a typing run in progress
    let skipping = false; // true after "Show it all"

    /** Back to the closed envelope (each time the screen opens). */
    function reset() {
      run++;
      stage.hidden = false;
      stage.classList.remove('leaving');
      // Back to a closed, sealed envelope INSTANTLY (no flap/seal animation),
      // so it is already sealed while the screen fades in.
      env.classList.add('instant');
      env.classList.remove('opening', 'open', 'out', 'unsealed', 'stamping');
      void env.offsetWidth;                 // apply the closed state right now
      env.classList.remove('instant');
      env.disabled = false;
      $('#envHint').classList.remove('waiting');
      sheet.classList.remove('unfold');
      sheet.hidden = true;
      end.hidden = true;
      typed.replaceChildren();
    }

    /** Open the envelope, then start typing. */
    async function open() {
      const my = ++run;
      env.disabled = true;
      // 1. A little wiggle, and the heart seal pops off with sparkles
      env.classList.add('opening');
      A.sfx.play('seal');          // soft crack of the wax seal
      burstAt($('.env-seal', env), { count: 10, chars: ['♥', '♡', '✦'] });
      await wait(OPEN.wiggle);
      if (my !== run) return;
      // 2. The flap swings open
      env.classList.add('open');
      A.sfx.play('open');          // paper rustle as the flap lifts
      await wait(OPEN.flap);
      if (my !== run) return;
      // 3. The letter slides up out of the envelope
      env.classList.add('out');
      A.sfx.play('slide');         // the letter sliding out
      await wait(OPEN.slide);
      if (my !== run) return;
      // 4. The envelope sinks away while the letter grows towards her
      stage.classList.add('leaving');
      A.sfx.play('unfold');        // unfolding paper + a warm chord
      await wait(OPEN.away);
      if (my !== run) return;
      stage.hidden = true;
      play(true);
    }

    /** Type the letter out, block by block. fromEnvelope = unfold it first. */
    async function play(fromEnvelope) {
      const my = ++run;
      skipping = false;
      sheet.hidden = false;
      end.hidden = true;
      skipBtn.classList.remove('done');
      typed.replaceChildren();
      // The whole letter is laid out at once, BEFORE the paper comes out, with
      // the not-yet-typed part invisible but still taking up its space. So the
      // paper is already its full length as it unfolds, and the lines wrap where
      // they finally will: nothing grows or moves while it types.
      const parts = blocks.map((b) => {
        const shown = document.createTextNode('');
        const rest = h('span', { class: 'l-rest' }, b.text);
        const p = h('p', { class: b.cls }, shown, rest);
        typed.append(p);
        return { b, p, shown, rest: rest.firstChild };
      });
      sheet.classList.remove('rise', 'unfold');
      replay(sheet, fromEnvelope ? 'unfold' : 'rise');
      if (fromEnvelope) setTimeout(() => burstAt(sheet, { count: 18, chars: ['♥', '✦', '♡', '✧'] }), 500);
      window.scrollTo({ top: 0 });
      await wait(skipping ? 0 : fromEnvelope ? 1100 : 500);
      const showAll = () => parts.forEach((x) => { x.shown.data = x.b.text; x.rest.data = ''; });
      for (const x of parts) {
        if (my !== run) return;
        if (skipping) { showAll(); break; }
        const caret = h('span', { class: 'caret' });
        x.p.insertBefore(caret, x.rest.parentNode);
        const text = x.b.text;
        for (let i = 0; i < text.length; i++) {
          if (my !== run) return;
          if (skipping) break;
          const ch = text[i];
          x.shown.data = text.slice(0, i + 1);
          x.rest.data = text.slice(i + 1);
          if (i % 3 === 0 && ch !== ' ') A.sfx.play('type');  // soft typewriter ticks
          await wait(/[.!?]/.test(ch) ? PAUSE_STOP : /[,;:]/.test(ch) ? PAUSE_COMMA : TYPE_MS);
        }
        caret.remove();
        if (skipping) { showAll(); break; }
        await wait(320);
      }
      if (my !== run) return;
      finish();
    }

    /** The finale: big "Happy 1st anniversary", hearts and the two buttons. */
    function finish() {
      skipBtn.classList.add('done');   // fades out but keeps its space, so the paper doesn't shrink
      end.hidden = false;
      replay(end, 'pop');
      A.sfx.play('fanfare');
      hearts();
    }

    /** Hearts floating up the screen. */
    function hearts() {
      const box = h('div', { class: 'hearts', 'aria-hidden': 'true' });
      for (let i = 0; i < 26; i++) {
        box.append(h('span', { style: `--x:${Math.random() * 100}%;--d:${(Math.random() * 1.6).toFixed(2)}s;--s:${(0.7 + Math.random() * 0.9).toFixed(2)}` }, Math.random() < 0.5 ? '♥' : '♡'));
      }
      document.body.append(box);
      setTimeout(() => box.remove(), 5400);
    }

    env.addEventListener('click', open);
    skipBtn.addEventListener('click', () => { skipping = true; });
    $('#letterAgain').addEventListener('click', () => { play(false); });
    $('#letterHub').addEventListener('click', onHub);

    return { show: reset, hide: () => { run++; } };
  };
})(window.Anniv = window.Anniv || {});
