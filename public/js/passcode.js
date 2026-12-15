/* ==========================================================================
   passcode.js: SCREEN 1, the 6-digit keypad (MMDDYY).
   --------------------------------------------------------------------------
   ✏️ The code, the hint and the "wrong code" messages are in content.js:
      passcode, passcodeHint, passcodeWrong.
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

    /** Fill in the dots to match what has been typed. */
    function paint() {
      $$('span', dots).forEach((d, i) => d.classList.toggle('filled', i < entry.length));
      dots.setAttribute('aria-label', `${entry.length} of ${LEN} digits entered`);
      unlock.disabled = entry.length !== LEN || busy;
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

    /** Check the code when she taps Unlock (or presses Enter). */
    function tryUnlock() {
      if (entry.length !== LEN || busy) return;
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
      // ❌ Wrong code: shake, buzz, offer the hint
      wrong++;
      A.sfx.play('error');
      vibrate([60, 40, 60]);
      replay(dots, 'shake');
      msg.textContent = rand(wrongLines) + (wrong === 1 ? ' Need a hint? Tap ?' : '');
      hintKey.hidden = false;
      if (wrong >= 3) showHint(); // after 3 misses, show the hint anyway
      setTimeout(() => { entry = ''; busy = false; dots.classList.remove('shake'); paint(); }, 550);
      paint();
    }

    $('#keypad').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-key]');
      if (b) press(b.dataset.key);
    });
    unlock.addEventListener('click', tryUnlock);

    // Computer keyboard: digits, Backspace and Enter work too
    document.addEventListener('keydown', (e) => {
      if (!document.querySelector('[data-screen="passcode"].active')) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter' && entry.length === LEN) { e.preventDefault(); tryUnlock(); }
    });

    paint();
    return {
      show() { entry = ''; busy = false; dots.classList.remove('success'); paint(); },
    };
  };
})(window.Anniv = window.Anniv || {});
