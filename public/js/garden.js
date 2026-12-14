import { C, $, fill, store, rand, toast, reducedMotion } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const W = 360, H = 460, SOIL_Y = 352;
const COLORS = {
  sun: '#F6C026', sunDeep: '#E9A90E', pink: '#F0568C', pinkDeep: '#D93C74', pinkLight: '#F78DB0',
  orange: '#FF8A4C', orangeDeep: '#EB6A28', orangeLight: '#FFB083', stem: '#4E8B3A', leaf: '#6BAA4F',
};
const MAX_PLANTED = 14;

function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  kids.forEach((k) => el.append(k));
  return el;
}

function petals(n, rx, ry, cy, fill, stroke, offset = 0) {
  const g = s('g');
  for (let i = 0; i < n; i++) {
    g.append(s('ellipse', { cx: 0, cy, rx, ry, fill, stroke, 'stroke-width': 1, transform: `rotate(${offset + (360 / n) * i})` }));
  }
  return g;
}

function bloomHead(type, color) {
  const g = s('g', { class: 'bloom' });
  if (type === 'sunflower') {
    g.append(
      petals(16, 7.5, 19, -22, COLORS.sunDeep, '#D99A0A', 11.25),
      petals(16, 7, 18, -21, COLORS.sun, '#E3A50C'),
      s('circle', { r: 16, fill: '#6B3E1F' }),
      s('circle', { r: 11, fill: '#5A3218' }),
    );
    for (let i = 0; i < 14; i++) {
      const a = i * 137.5 * (Math.PI / 180), r = 2.6 * Math.sqrt(i + 1);
      g.append(s('circle', { cx: (Math.cos(a) * r).toFixed(1), cy: (Math.sin(a) * r).toFixed(1), r: 1.3, fill: '#3E2210' }));
    }
  } else {
    const c = color === 'orange'
      ? [COLORS.orange, COLORS.orangeDeep, COLORS.orangeLight]
      : [COLORS.pink, COLORS.pinkDeep, COLORS.pinkLight];
    g.append(
      petals(22, 4.6, 17, -17, c[0], c[1]),
      petals(18, 3, 9, -10, c[2], c[0], 10),
      s('circle', { r: 8.5, fill: COLORS.sun }),
      s('circle', { r: 5.5, fill: '#5A2E12' }),
    );
  }
  return g;
}

function budHead() {
  return s('g', { class: 'bud' },
    s('path', { d: 'M0 6 C -11 2 -10 -14 0 -20 C 10 -14 11 2 0 6 Z', fill: '#7CBF5B', stroke: '#4E8B3A', 'stroke-width': 1.5 }),
    s('path', { d: 'M0 6 C -4 -2 -3 -10 0 -16', fill: 'none', stroke: '#4E8B3A', 'stroke-width': 1.2 }),
    s('path', { d: 'M-7 3 l-5 4 M7 3 l5 4', stroke: '#4E8B3A', 'stroke-width': 2, 'stroke-linecap': 'round' }),
  );
}

/** Build one flower. x,y = where the stem meets the soil. */
function flowerEl(f, { label }) {
  const hgt = f.h;
  const bend = f.bend ?? 6;
  const outer = s('g', { transform: `translate(${f.x} ${f.y})`, class: 'flower-pos' });
  const grow = s('g', { class: 'grow' });
  const flower = s('g', { class: 'flower', tabindex: 0, role: 'button', 'aria-label': label });
  flower.append(
    s('path', { d: `M0 0 C ${-bend} ${-hgt / 3}, ${bend} ${(-2 * hgt) / 3}, 0 ${-hgt}`, stroke: COLORS.stem, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }),
    s('path', { d: `M1 ${-hgt * 0.34} c 16 -16 30 -10 34 -3 c -13 9 -24 10 -34 3 z`, fill: COLORS.leaf }),
    s('path', { d: `M-1 ${-hgt * 0.55} c -14 -14 -26 -9 -30 -3 c 12 8 21 9 30 3 z`, fill: COLORS.leaf }),
  );
  const head = s('g', { transform: `translate(0 ${-hgt}) scale(${f.type === 'sunflower' ? 1.05 : 0.95})` });
  head.append(budHead(), bloomHead(f.type, f.color));
  flower.append(head, s('circle', { cx: 0, cy: -hgt, r: 34, fill: 'transparent' }), s('rect', { x: -12, y: -hgt, width: 24, height: hgt, fill: 'transparent' }));
  grow.append(flower);
  outer.append(grow);
  return { outer, flower };
}

export function initGarden() {
  const g = C.garden || {};
  const defs = (g.flowers || []).slice(0, 8);
  const total = defs.length;
  const bloomed = new Set(store.get('gardenBloomed', []));
  const planted = store.get('gardenPlanted', []);
  const wrap = $('#garden');
  const note = $('#gardenNote');
  let noteTimer;

  /* ---- Scene ---- */
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'garden-svg', role: 'group', 'aria-label': 'Garden' });
  svg.append(s('defs', {},
    s('linearGradient', { id: 'gSky', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', 'stop-color': '#FFF7E6' }), s('stop', { offset: '1', 'stop-color': '#FFE1EA' })),
    s('linearGradient', { id: 'gSoil', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', 'stop-color': '#8B5A3C' }), s('stop', { offset: '1', 'stop-color': '#6E4530' })),
  ));
  svg.append(
    s('rect', { width: W, height: H, fill: 'url(#gSky)', rx: 0 }),
    s('circle', { cx: 300, cy: 70, r: 34, fill: '#FFD76A', opacity: 0.85, class: 'g-sun' }),
    s('circle', { cx: 300, cy: 70, r: 50, fill: '#FFD76A', opacity: 0.25 }),
    s('path', { d: 'M40 92 q 14 -16 30 -4 q 14 -12 26 2 q 12 2 8 12 h -70 q -8 -6 6 -10z', fill: '#fff', opacity: 0.9, class: 'g-cloud' }),
    s('path', { d: `M0 ${SOIL_Y - 50} Q 90 ${SOIL_Y - 110} 190 ${SOIL_Y - 60} T ${W} ${SOIL_Y - 70} V ${SOIL_Y + 10} H 0 Z`, fill: '#CFE7B4' }),
    s('path', { d: `M0 ${SOIL_Y - 20} Q 120 ${SOIL_Y - 60} 230 ${SOIL_Y - 25} T ${W} ${SOIL_Y - 30} V ${SOIL_Y + 10} H 0 Z`, fill: '#B3D995' }),
  );
  const soil = s('path', {
    d: `M0 ${SOIL_Y} Q 60 ${SOIL_Y - 10} 120 ${SOIL_Y} T 240 ${SOIL_Y} T ${W} ${SOIL_Y} V ${H} H 0 Z`,
    fill: 'url(#gSoil)', class: 'soil',
  });
  svg.append(soil);
  for (let i = 0; i < 40; i++) {
    svg.append(s('ellipse', { cx: (i * 53) % W + 6, cy: SOIL_Y + 18 + ((i * 37) % (H - SOIL_Y - 26)), rx: 3, ry: 1.6, fill: '#5C3A26', opacity: 0.5, 'pointer-events': 'none' }));
  }
  const layer = s('g', { class: 'flowers' });
  svg.append(layer);
  wrap.prepend(svg);

  /* ---- Original flowers ---- */
  const items = [];
  const spread = (W - 70) / Math.max(1, total - 1);
  defs.forEach((d, i) => {
    const f = {
      type: d.type === 'gerbera' ? 'gerbera' : 'sunflower',
      color: d.color,
      x: total === 1 ? W / 2 : 35 + spread * i,
      y: SOIL_Y + 22 + ((i * 29) % 44),
      h: 150 + ((i * 47) % 70),
      bend: i % 2 ? -7 : 7,
    };
    const { outer, flower } = flowerEl(f, { label: `Flower ${i + 1}, a closed bud. Tap to bloom.` });
    if (bloomed.has(i)) flower.classList.add('open');
    const open = () => bloom(i, flower, f, fill(d.note));
    flower.addEventListener('click', (e) => { e.stopPropagation(); open(); });
    flower.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    items.push({ y: f.y, outer });
  });

  /* ---- Planted flowers ---- */
  function addPlanted(p, animate) {
    const f = { ...p, h: p.h || 110, bend: p.bend ?? 5 };
    const { outer, flower } = flowerEl(f, { label: 'A flower you planted' });
    if (animate && !reducedMotion()) {
      outer.querySelector('.grow').classList.add('sprout');
      setTimeout(() => flower.classList.add('open'), 650);
    } else flower.classList.add('open');
    const show = (e) => { e?.stopPropagation(); showNote(f, fill(p.note)); };
    flower.addEventListener('click', show);
    flower.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    items.push({ y: f.y, outer });
  }
  planted.forEach((p) => addPlanted(p, false));
  sortLayer();

  function sortLayer() {
    items.sort((a, b) => a.y - b.y);
    layer.replaceChildren(...items.map((it) => it.outer));
  }

  function bloom(i, flower, f, text) {
    if (!flower.classList.contains('open')) {
      flower.classList.add('open');
      flower.setAttribute('aria-label', `Flower ${i + 1}, bloomed`);
      bloomed.add(i);
      store.set('gardenBloomed', [...bloomed]);
      count(true);
    }
    showNote(f, text);
  }

  function showNote(f, text) {
    note.textContent = text;
    const left = Math.min(78, Math.max(22, (f.x / W) * 100));
    const top = Math.max(2, ((f.y - f.h - 70) / H) * 100);
    note.style.left = `${left}%`;
    note.style.top = `${top}%`;
    note.hidden = false;
    note.classList.remove('pop'); void note.offsetWidth; note.classList.add('pop');
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.hidden = true; }, 4500);
  }

  soil.addEventListener('click', (e) => {
    if (planted.length >= MAX_PLANTED) { toast('The garden is full! 🌼'); return; }
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const isSun = Math.random() < 0.4;
    const item = {
      type: isSun ? 'sunflower' : 'gerbera',
      color: isSun ? undefined : rand(['pink', 'orange']),
      x: Math.round(Math.min(W - 20, Math.max(20, p.x))),
      y: Math.round(Math.max(SOIL_Y + 14, Math.min(H - 12, p.y))),
      h: 80 + Math.round(Math.random() * 60),
      bend: Math.random() < 0.5 ? -5 : 5,
      note: rand(g.plantedNotes?.length ? g.plantedNotes : ['♡']),
    };
    planted.push(item);
    store.set('gardenPlanted', planted);
    addPlanted(item, true);
    sortLayer();
    setTimeout(() => showNote(item, fill(item.note)), reducedMotion() ? 0 : 900);
  });
  wrap.addEventListener('click', (e) => { if (e.target !== soil) note.hidden = true; });

  function count(celebrate) {
    const n = [...bloomed].filter((i) => i < total).length;
    $('#gardenCount').textContent = `${n} of ${total} bloomed`;
    const done = $('#gardenDone');
    if (n === total && total) {
      done.textContent = fill(g.doneMessage || 'Everything bloomed!');
      done.hidden = false;
      if (celebrate) wrap.classList.add('celebrate');
    }
  }
  count(false);
  return { hide() { note.hidden = true; } };
}
