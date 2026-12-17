/* ==========================================================================
   passcode.js: SCREEN 1, the 6-digit keypad (MMDDYY).
   --------------------------------------------------------------------------
   ✏️ The code, the hint and the "wrong code" pop-up texts are in content.js:
      passcode, passcodeHint, passcodeWrongTitle, passcodeWrong,
      passcodeRetry, passcodeIncomplete.
   Unlock can always be tapped: a wrong (or unfinished) code shakes the dots
   and pops up "Wrong passcode" with a "Guess again" button.
   This is a cute gate, not real security (it runs in the browser).
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, $$, fill, vibrate, rand, replay, burstAt } = A.util;

  /**
   * Set up the keypad.
   * code     = the right code (digits only are used)
   * hint     = text shown when she taps "?"
   * onUnlock = called the moment the right code is entered (inside the tap,
   *            so the music is allowed to start)
   */
  A.initPasscode = function ({ code, hint, onUnlock }) {
    const target = String(code || '').replace(/\D/g, '');
    const LEN = 6;
    const wrongLines = (C.passcodeWrong && C.passcodeWrong.length) ? C.passcodeWrong.map(fill) : ['Nope, try again.'];
    let entry = '';    // digits typed so far
    let wrong = 0;     // number of wrong attempts
    let busy = false;  // true while an animation is running

    const dots = $('#pcDots');
    const unlock = $('#pcUnlock');
    const msg = $('#pcMsg');
    const hintKey = $('#pcHintKey');
    const hintBox = $('#pcHint');
    const pop = $('#pcWrong');

    /** Fill in the dots to match what has been typed. */
    function paint() {
      $$('span', dots).forEach((d, i) => d.classList.toggle('filled', i < entry.length));
      dots.setAttribute('aria-label', `${entry.length} of ${LEN} digits entered`);
      unlock.classList.toggle('ready', entry.length === LEN && !busy);
    }

    /** Handle one key: a digit, "del" (backspace) or "hint". */
    function press(key) {
      if (busy) return;
      if (key === 'hint') { showHint(); return; }
      if (key === 'del') entry = entry.slice(0, -1);
      else if (/^\d$/.test(key) && entry.length < LEN) entry += key;
      A.sfx.play('key');
      msg.textContent = '';
      paint();
    }

    function showHint() {
      A.sfx.play('sparkle');
      hintBox.textContent = hint || 'Think back to the very first day.';
      hintBox.hidden = false;
      replay(hintBox, 'pop');
    }

    /** The "wrong passcode" pop-up. */
    function showWrong(text) {
      $('#pcWrongTitle').textContent = fill(C.passcodeWrongTitle || 'Wrong passcode');
      $('#pcWrongText').textContent = text;
      $('#pcRetry').textContent = fill(C.passcodeRetry || 'Guess again');
      const hb = $('#pcWrongHint');
      hb.hidden = wrong < 3;                          // after 3 misses, the hint shows in the pop-up
      hb.textContent = `💡 ${hint || 'Think back to the very first day.'}`;
      pop.classList.remove('closing');
      pop.hidden = false;
      pop.querySelector('.intro-card').focus({ preventScroll: true });
    }
    function closeWrong() {
      if (pop.hidden || pop.classList.contains('closing')) return;
      A.sfx.play('tap');
      pop.classList.add('closing');
      setTimeout(() => {
        pop.hidden = true;
        pop.classList.remove('closing');
        entry = ''; busy = false; dots.classList.remove('shake'); paint();
        unlock.focus({ preventScroll: true });
      }, 300);
    }
    $('#pcRetry').addEventListener('click', closeWrong);
    $('#pcWrongBackdrop').addEventListener('click', closeWrong);
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); closeWrong(); } });

    /** Check the code when she taps Unlock (or presses Enter). */
    function tryUnlock() {
      if (busy) return;
      busy = true;
      if (entry === target) {
        // ✅ Right code
        dots.classList.add('success');
        msg.textContent = 'Unlocked ♡';
        A.sfx.play('chime');
        burstAt(dots, { count: 18 });
        paint();
        onUnlock();
        return;
      }
      // ❌ Wrong (or not all 6 digits): shake, buzz, then the pop-up
      const short = entry.length !== LEN;
      if (!short) wrong++;
      A.sfx.play('error');
      vibrate([60, 40, 60]);
      replay(dots, 'shake');
      hintKey.hidden = false;                          // the ? key appears for a hint
      msg.textContent = 'Need a hint? Tap ?';
      if (wrong >= 3) showHint();                      // after 3 misses, the hint stays on screen too
      paint();
      setTimeout(() => showWrong(short ? fill(C.passcodeIncomplete || "It's 6 numbers.") : rand(wrongLines)), 420);
    }

    $('#keypad').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-key]');
      if (b) press(b.dataset.key);
    });
    unlock.addEventListener('click', tryUnlock);

    // Computer keyboard: digits, Backspace and Enter work too
    document.addEventListener('keydown', (e) => {
      if (!document.querySelector('[data-screen="passcode"].active')) return;
      if (!pop.hidden) return;                       // the pop-up handles its own keys
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter' && pop.hidden) { e.preventDefault(); tryUnlock(); }
    });

    paint();
    return {
      show() { entry = ''; busy = false; pop.hidden = true; dots.classList.remove('success'); paint(); },
    };
  };
})(window.Anniv = window.Anniv || {});
