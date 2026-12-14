import { C, $, h, fill, wait, reducedMotion } from './util.js';

export function initLetter({ onHub }) {
  const L = C.letter || {};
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
  $('#letterFull').replaceChildren(...blocks.map((b) => h('p', {}, b.text)));

  let run = 0;      // increments to cancel an in-flight typewriter
  let skipping = false;

  function reset() {
    run++;
    stage.hidden = false;
    env.classList.remove('open');
    env.disabled = false;
    sheet.hidden = true;
    end.hidden = true;
    typed.replaceChildren();
  }

  async function open() {
    env.disabled = true;
    env.classList.add('open');
    await wait(reducedMotion() ? 0 : 1400);
    stage.hidden = true;
    play();
  }

  async function play() {
    const my = ++run;
    skipping = reducedMotion();
    sheet.hidden = false;
    end.hidden = true;
    skipBtn.hidden = skipping;
    typed.replaceChildren();
    sheet.classList.remove('rise'); void sheet.offsetWidth; sheet.classList.add('rise');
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
        node.data += b.text[i];
        const ch = b.text[i];
        await wait(/[.!?]/.test(ch) ? 260 : /[,;:]/.test(ch) ? 140 : 26);
      }
      caret.remove();
      await wait(skipping ? 0 : 320);
    }
    if (my !== run) return;
    skipBtn.hidden = true;
    end.hidden = false;
    end.classList.remove('pop'); void end.offsetWidth; end.classList.add('pop');
    if (!reducedMotion()) hearts();
  }

  function hearts() {
    const box = h('div', { class: 'hearts', 'aria-hidden': 'true' });
    for (let i = 0; i < 24; i++) {
      box.append(h('span', { style: `--x:${Math.random() * 100}%;--d:${(Math.random() * 1.6).toFixed(2)}s;--s:${(0.7 + Math.random() * 0.9).toFixed(2)}` }, Math.random() < 0.5 ? '♥' : '♡'));
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 5200);
  }

  env.addEventListener('click', open);
  skipBtn.addEventListener('click', () => { skipping = true; });
  $('#letterAgain').addEventListener('click', () => { play(); });
  $('#letterHub').addEventListener('click', onHub);

  return { show: reset, hide: () => { run++; } };
}
