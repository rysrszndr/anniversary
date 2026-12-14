import { C, $, h, fill, store, rand, vibrate, reducedMotion } from './util.js';

const HOLD_MS = 1300;

export function initSpicy() {
  const sp = C.spicy || {};
  const notes = (sp.notes || []).map(fill);
  const coupons = sp.coupons || [];
  const truths = (sp.truths || []).map(fill);
  const dares = (sp.dares || []).map(fill);

  const gate = $('#spicyGate');
  const content = $('#spicyContent');
  const holdBtn = $('#holdBtn');
  $('#spicyWarning').textContent = fill(sp.warning || '18+ only.');

  /* ---- Press and hold ---- */
  let raf = null, t0 = 0;
  function setP(p) { holdBtn.style.setProperty('--p', p.toFixed(3)); }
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
    raf = requestAnimationFrame(tick);
  }
  function cancel() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = null;
    holdBtn.classList.remove('holding');
    setP(0);
  }
  holdBtn.addEventListener('pointerdown', (e) => { holdBtn.setPointerCapture?.(e.pointerId); start(e); });
  holdBtn.addEventListener('pointerup', cancel);
  holdBtn.addEventListener('pointercancel', cancel);
  holdBtn.addEventListener('lostpointercapture', cancel);
  holdBtn.addEventListener('keydown', start);
  holdBtn.addEventListener('keyup', cancel);
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  holdBtn.addEventListener('click', (e) => e.preventDefault());

  function reveal() {
    vibrate([30, 30, 60]);
    holdBtn.classList.remove('holding');
    gate.hidden = true;
    content.hidden = false;
    content.classList.remove('reveal'); void content.offsetWidth; content.classList.add('reveal');
    $('#spicyNoteNext').focus({ preventScroll: true });
  }

  /* ---- Flirty notes ---- */
  let ni = 0;
  function paintNote() {
    $('#spicyNote').textContent = notes[ni] || '[Add flirty notes in content.js]';
    $('#spicyNoteCount').textContent = notes.length ? `${ni + 1} of ${notes.length}` : '';
  }
  $('#spicyNoteNext').addEventListener('click', () => {
    ni = (ni + 1) % Math.max(1, notes.length);
    paintNote();
    const t = $('#spicyNote');
    t.classList.remove('fade'); void t.offsetWidth; t.classList.add('fade');
  });

  /* ---- Coupons ---- */
  const claimed = new Set(store.get('coupons', []));
  function paintCoupons() {
    $('#coupons').replaceChildren(...coupons.map((c, i) => {
      const done = claimed.has(i);
      return h('li', { class: `coupon${done ? ' claimed' : ''}` },
        h('div', { class: 'coupon-body' },
          h('span', { class: 'coupon-kicker' }, 'Coupon'),
          h('span', { class: 'coupon-title' }, fill(c.title)),
          c.detail ? h('span', { class: 'coupon-detail' }, fill(c.detail)) : null),
        h('button', {
          type: 'button', class: 'coupon-btn', 'aria-pressed': String(done),
          onclick: () => {
            claimed.has(i) ? claimed.delete(i) : claimed.add(i);
            store.set('coupons', [...claimed]);
            paintCoupons();
          },
        }, done ? 'Claimed ✓' : 'Redeem'));
    }));
  }

  /* ---- Truth or dare spinner ---- */
  const spinner = $('#spinner');
  const SEGMENTS = 8;
  spinner.replaceChildren(...Array.from({ length: SEGMENTS }, (_, i) =>
    h('span', { class: 'seg-label', style: `--a:${(360 / SEGMENTS) * i + 360 / SEGMENTS / 2}deg` }, i % 2 ? 'Dare' : 'Truth')));
  let angle = 0, spinning = false;
  $('#spinBtn').addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    $('#tdResult').hidden = true;
    const seg = Math.floor(Math.random() * SEGMENTS);
    const segDeg = 360 / SEGMENTS;
    // The pointer is at the top; rotate so that the middle of `seg` lands under it.
    const target = 360 - (seg * segDeg + segDeg / 2) + (Math.random() - 0.5) * segDeg * 0.6;
    angle = angle - (angle % 360) + 360 * (reducedMotion() ? 1 : 5) + target;
    spinner.style.transform = `rotate(${angle}deg)`;
    setTimeout(() => {
      const isDare = seg % 2 === 1;
      const list = isDare ? dares : truths;
      $('#tdKind').textContent = isDare ? 'Dare' : 'Truth';
      $('#tdKind').className = `td-kind ${isDare ? 'dare' : 'truth'}`;
      $('#tdText').textContent = list.length ? rand(list) : '[Add truths and dares in content.js]';
      $('#tdResult').hidden = false;
      $('#tdResult').classList.remove('pop'); void $('#tdResult').offsetWidth; $('#tdResult').classList.add('pop');
      $('#spinBtn').textContent = 'Spin again';
      spinning = false;
    }, reducedMotion() ? 300 : 3300);
  });

  paintNote();
  paintCoupons();

  return {
    show() { cancel(); gate.hidden = false; content.hidden = true; setP(0); },
    hide() { cancel(); },
  };
}
