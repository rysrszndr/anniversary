/* ==========================================================================
   letter.js: SCREEN 11, the letter (unlocked after all 6 rooms).
   --------------------------------------------------------------------------
   Tap the envelope → it opens → the letter types itself out → the finale
   "Happy 1st anniversary" with "Read again" and "Back to hub".
   "Show it all" skips the typing.

   ✏️ The letter text is in content.js → letter.
   ✏️ Typing speed: TYPE_MS (per letter) and the pauses after . , below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, wait, reducedMotion, replay } = A.util;

  const TYPE_MS = 26;        // milliseconds per letter
  const PAUSE_STOP = 260;    // after . ! ?
  const PAUSE_COMMA = 140;   // after , ; :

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
      env.classList.remove('open');
      env.disabled = false;
      sheet.hidden = true;
      end.hidden = true;
      typed.replaceChildren();
    }

    /** Open the envelope, then start typing. */
    async function open() {
      env.disabled = true;
      env.classList.add('open');
      A.sfx.play('open');
      await wait(reducedMotion() ? 0 : 1400);
      stage.hidden = true;
      play();
    }

    /** Type the letter out, block by block. */
    async function play() {
      const my = ++run;
      skipping = reducedMotion();
      sheet.hidden = false;
      end.hidden = true;
      skipBtn.hidden = skipping;
      typed.replaceChildren();
      replay(sheet, 'rise');
      window.scrollTo({ top: 0 });
      await wait(skipping ? 0 : 500);
      for (const b of blocks) {
        if (my !== run) return;
        const p = h('p', { class: b.cls });
        typed.append(p);
        if (skipping) { p.textContent = b.text; continue; }
        const caret = h('span', { class: 'caret' });
        const node = document.createTextNode('');
        p.append(node, caret);
        for (let i = 0; i < b.text.length; i++) {
          if (my !== run) return;
          if (skipping) { node.data = b.text; break; }
          const ch = b.text[i];
          node.data += ch;
          if (i % 3 === 0 && ch !== ' ') A.sfx.play('type');  // soft typewriter ticks
          await wait(/[.!?]/.test(ch) ? PAUSE_STOP : /[,;:]/.test(ch) ? PAUSE_COMMA : TYPE_MS);
        }
        caret.remove();
        await wait(skipping ? 0 : 320);
      }
      if (my !== run) return;
      finish();
    }

    /** The finale: big "Happy 1st anniversary", hearts and the two buttons. */
    function finish() {
      skipBtn.hidden = true;
      end.hidden = false;
      replay(end, 'pop');
      A.sfx.play('fanfare');
      if (!reducedMotion()) hearts();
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
    $('#letterAgain').addEventListener('click', () => { play(); });
    $('#letterHub').addEventListener('click', onHub);

    return { show: reset, hide: () => { run++; } };
  };
})(window.Anniv = window.Anniv || {});
