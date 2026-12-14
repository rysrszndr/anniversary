import { $, $$, vibrate, rand } from './util.js';

const NOPES = ['Nope, not that one.', 'Hmm. Try again?', 'Close... maybe?', 'That is not our day 🙈'];

export function initPasscode({ code, hint, onUnlock }) {
  const target = String(code || '').replace(/\D/g, '');
  const LEN = 6;
  let entry = '';
  let wrong = 0;
  let busy = false;

  const dots = $('#pcDots');
  const unlock = $('#pcUnlock');
  const msg = $('#pcMsg');
  const hintKey = $('#pcHintKey');
  const hintBox = $('#pcHint');

  function paint() {
    $$('span', dots).forEach((d, i) => d.classList.toggle('filled', i < entry.length));
    dots.setAttribute('aria-label', `${entry.length} of ${LEN} digits entered`);
    unlock.disabled = entry.length !== LEN || busy;
  }

  function press(key) {
    if (busy) return;
    if (key === 'del') entry = entry.slice(0, -1);
    else if (key === 'hint') { showHint(); return; }
    else if (/^\d$/.test(key) && entry.length < LEN) entry += key;
    msg.textContent = '';
    paint();
  }

  function showHint() {
    hintBox.textContent = hint || 'Think back to the very first day.';
    hintBox.hidden = false;
  }

  function tryUnlock() {
    if (entry.length !== LEN || busy) return;
    busy = true;
    if (entry === target) {
      dots.classList.add('success');
      msg.textContent = 'Unlocked ♡';
      paint();
      onUnlock(); // called inside the tap, so it may start audio
      return;
    }
    wrong++;
    vibrate([60, 40, 60]);
    dots.classList.remove('shake');
    void dots.offsetWidth; // restart the animation
    dots.classList.add('shake');
    msg.textContent = rand(NOPES);
    hintKey.hidden = false;
    if (wrong === 1) msg.textContent += ' Need a hint? Tap ?';
    if (wrong >= 3) showHint();
    setTimeout(() => { entry = ''; busy = false; dots.classList.remove('shake'); paint(); }, 550);
    paint();
  }

  $('#keypad').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-key]');
    if (b) press(b.dataset.key);
  });
  unlock.addEventListener('click', tryUnlock);

  // Desktop keyboard support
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
}
