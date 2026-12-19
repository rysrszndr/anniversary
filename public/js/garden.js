/* ==========================================================================
   garden.js: SCREEN 8, the illustrated garden.
   --------------------------------------------------------------------------
   What she can do:
   • Tap a bud            → it blooms (petals unfurl) and shows your note
   • Tap the soil         → plants a new flower that grows and blooms
   • Tap the sky          → a breeze blows through the whole garden
   Counter: "3 of 5 bloomed". Progress is remembered on her phone.

   ✏️ The notes, flower types and messages are in content.js → garden.
   ✏️ Look & feel you can tweak here: COLORS, the number of background
      flowers (BG_FLOWERS), grass, butterflies and the flower sizes.

   How it is drawn: three see-through layers stacked on top of each other.
     back  (static)  : sky, sun, hills, trees, fence, meadow
     mid   (moving)  : background flowers, soil, HER tappable flowers
     front (moving)  : big foreground flowers, tall grass, butterflies
   Everything sways with a small JavaScript loop (see "Wind" below). It sets
   each stem's rotation directly, which works the same on every phone and
   browser (CSS sway on SVG was unreliable on some iPhones and skipped
   entirely when the phone asks for reduced motion).
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, store, rand, toast, reducedMotion, replay, burstAt } = A.util;

  const NS = 'http://www.w3.org/2000/svg';
  const W = 360, H = 540;            // drawing size (scales to the screen)
  const SOIL_TOP = 372;              // where the soil bed starts
  const PLANT_MIN_Y = SOIL_TOP + 18; // planting area (top)
  const PLANT_MAX_Y = 468;           // planting area (bottom)
  const MAX_PLANTED = 14;            // how many flowers she can plant
  const BG_FLOWERS = 26;             // small flowers in the background field
  const SUNFLOWERS = 0.7;            // ✏️ share of sunflowers (0 to 1) in the background field and in flowers she plants

  /* ✏️ Colours */
  const COLORS = {
    stem: '#3F7D2F', stemLight: '#7AB85A', leafVein: '#2F6A25',
    pink: ['#C92F68', '#F0568C', '#FFA3C4'],      // gerbera pink: base, middle, tip
    orange: ['#DC5418', '#FF8A4C', '#FFC392'],    // gerbera orange
    sun: ['#E08A08', '#F6C026', '#FFE070'],       // sunflower
    sunBack: ['#C9740A', '#EBA716', '#F9CC3E'],
  };

  /* ---------- tiny SVG helpers ---------- */

  /** Create an SVG element: s('circle', { r: 5 }, child, ...). */
  function s(tag, attrs = {}, ...kids) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => { if (v != null) el.setAttribute(k, v); });
    kids.flat().forEach((k) => { if (k) el.append(k); });
    return el;
  }
  /** Repeatable random numbers, so the scenery looks the same every visit. */
  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const n1 = (v) => Number(v).toFixed(1);

  /* ---------- Wind: makes stems, flower heads and grass sway ----------
     Every swaying part is registered in SWAYERS with its own speed and
     strength. One loop (startWind) rotates them all around their base,
     about 60 times a second, while the garden screen is open.
     ✏️ Tweak the feel here:
       WIND.strength : overall sway size (1 = normal, 1.5 = windier)
       WIND.gust     : how far everything leans when she taps the sky (degrees)
       WIND.calm     : sway size used when her phone asks for reduced motion */
  const WIND = { strength: 1, gust: 12, calm: 0.5 };
  const SWAYERS = [];
  /** Register a <g> to sway around its own (0,0) point. */
  function addSwayer(el, { x = 180, amp = 3, period = 5, phase = 0, gust = 1 } = {}) {
    SWAYERS.push({ el, x, amp, w: (Math.PI * 2) / period, phase, gust });
  }
  /** A linear gradient going from the bottom (stops[0]) to the top. */
  function vGrad(id, stops) {
    return s('linearGradient', { id, x1: 0, y1: 1, x2: 0, y2: 0 },
      stops.map((c, i) => s('stop', { offset: n1(i / (stops.length - 1)), 'stop-color': c })));
  }
  function rGrad(id, stops, attrs = {}) {
    return s('radialGradient', Object.assign({ id }, attrs),
      stops.map(([o, c, op]) => s('stop', { offset: o, 'stop-color': c, 'stop-opacity': op == null ? 1 : op })));
  }

  /** All gradients used by the garden (shared by the three layers). */
  function gradients() {
    return s('defs', {},
      s('linearGradient', { id: 'gdSky', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#F9D3E1' }),
        s('stop', { offset: '.45', 'stop-color': '#FFE9DA' }),
        s('stop', { offset: '1', 'stop-color': '#FFF4DF' })),
      rGrad('gdGlow', [['0', '#FFE6A0', 0.95], ['.35', '#FFE0A0', 0.45], ['1', '#FFE0A0', 0]]),
      rGrad('gdSunDisc', [['0', '#FFF6D0'], ['.7', '#FFE08A'], ['1', '#FFC94D']]),
      s('linearGradient', { id: 'gdHillFar', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#CFE0CF' }), s('stop', { offset: '1', 'stop-color': '#BFD6BC' })),
      s('linearGradient', { id: 'gdHillMid', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#B9D89F' }), s('stop', { offset: '1', 'stop-color': '#9CC67F' })),
      s('linearGradient', { id: 'gdMeadow', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#A6D083' }), s('stop', { offset: '1', 'stop-color': '#79B05A' })),
      s('linearGradient', { id: 'gdSoil', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#7A4D33' }), s('stop', { offset: '.5', 'stop-color': '#6A4129' }), s('stop', { offset: '1', 'stop-color': '#4E2F1D' })),
      vGrad('gdSunPetal', COLORS.sun), vGrad('gdSunBack', COLORS.sunBack),
      vGrad('gdPinkPetal', COLORS.pink), vGrad('gdPinkInner', [COLORS.pink[0], COLORS.pink[1]]),
      vGrad('gdOrangePetal', COLORS.orange), vGrad('gdOrangeInner', [COLORS.orange[0], COLORS.orange[1]]),
      rGrad('gdSunDiscFill', [['0', '#5C4A16'], ['.25', '#3A2410'], ['.75', '#4E2F15'], ['1', '#7A4E1E']]),
      rGrad('gdGerDisc', [['0', '#2A1206'], ['.6', '#4A240C'], ['1', '#7A4A12']]),
      s('linearGradient', { id: 'gdLeaf', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#86C462' }), s('stop', { offset: '1', 'stop-color': '#4C8C38' })),
      s('linearGradient', { id: 'gdLeafFg', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: '0', 'stop-color': '#5FA046' }), s('stop', { offset: '1', 'stop-color': '#2F6824' })),
      s('linearGradient', { id: 'gdBud', x1: 0, y1: 0, x2: 1, y2: 0 },
        s('stop', { offset: '0', 'stop-color': '#4E8F3A' }), s('stop', { offset: '.5', 'stop-color': '#8CCB66' }), s('stop', { offset: '1', 'stop-color': '#4E8F3A' })),
    );
  }

  /* ---------- flower parts ---------- */

  /** A sunflower petal (pointy), pointing up from (0,0). */
  const sunPetalPath = (L, w) => `M0 0C${n1(-w)} ${n1(-L * 0.25)} ${n1(-w * 0.9)} ${n1(-L * 0.7)} 0 ${n1(-L)}C${n1(w * 0.9)} ${n1(-L * 0.7)} ${n1(w)} ${n1(-L * 0.25)} 0 0Z`;
  /** A gerbera petal (long, slightly notched tip), pointing up from (0,0). */
  const gerPetalPath = (L, w) => `M${n1(-w)} 0C${n1(-w)} ${n1(-L * 0.5)} ${n1(-w * 1.15)} ${n1(-L * 0.9)} ${n1(-w * 0.45)} ${n1(-L)}Q0 ${n1(-L * 0.95)} ${n1(w * 0.45)} ${n1(-L)}C${n1(w * 1.15)} ${n1(-L * 0.9)} ${n1(w)} ${n1(-L * 0.5)} ${n1(w)} 0Z`;
  /** A broad leaf pointing right from (0,0), length L. */
  const leafPath = (L) => `M0 0C${n1(L * 0.15)} ${n1(-L * 0.2)} ${n1(L * 0.35)} ${n1(-L * 0.34)} ${n1(L * 0.6)} ${n1(-L * 0.31)}C${n1(L * 0.86)} ${n1(-L * 0.28)} ${n1(L)} ${n1(-L * 0.1)} ${n1(L * 1.06)} 0C${n1(L * 0.9)} ${n1(L * 0.13)} ${n1(L * 0.6)} ${n1(L * 0.22)} ${n1(L * 0.36)} ${n1(L * 0.16)}C${n1(L * 0.18)} ${n1(L * 0.12)} ${n1(L * 0.06)} ${n1(L * 0.06)} 0 0Z`;
  /** A long wavy gerbera leaf pointing right from (0,0). */
  const lobedLeafPath = (L) => `M0 0C${n1(L * 0.1)} ${n1(-L * 0.12)} ${n1(L * 0.2)} ${n1(-L * 0.2)} ${n1(L * 0.32)} ${n1(-L * 0.19)}C${n1(L * 0.38)} ${n1(-L * 0.26)} ${n1(L * 0.48)} ${n1(-L * 0.26)} ${n1(L * 0.55)} ${n1(-L * 0.2)}C${n1(L * 0.63)} ${n1(-L * 0.25)} ${n1(L * 0.75)} ${n1(-L * 0.22)} ${n1(L * 0.81)} ${n1(-L * 0.15)}C${n1(L * 0.92)} ${n1(-L * 0.13)} ${n1(L)} ${n1(-L * 0.06)} ${n1(L * 1.04)} 0C${n1(L * 0.88)} ${n1(L * 0.08)} ${n1(L * 0.68)} ${n1(L * 0.1)} ${n1(L * 0.48)} ${n1(L * 0.08)}C${n1(L * 0.28)} ${n1(L * 0.07)} ${n1(L * 0.12)} ${n1(L * 0.05)} 0 0Z`;

  /** One leaf with its veins. side = 1 (right) or -1 (left). */
  function leaf(x, y, L, angle, side, lobed, fillId) {
    const g = s('g', { transform: `translate(${n1(x)} ${n1(y)}) scale(${side} 1) rotate(${angle})` });
    g.append(s('path', { d: lobed ? lobedLeafPath(L) : leafPath(L), fill: `url(#${fillId})` }));
    g.append(s('path', { d: `M1 0Q${n1(L * 0.5)} ${n1(-L * 0.05)} ${n1(L)} 0`, stroke: COLORS.leafVein, 'stroke-width': 0.9, fill: 'none', opacity: 0.55 }));
    if (L > 22) {
      [0.3, 0.5, 0.7].forEach((t) => {
        g.append(s('path', { d: `M${n1(L * t)} ${n1(-L * 0.02)}l${n1(L * 0.1)} ${n1(-L * 0.12)}M${n1(L * t)} ${n1(-L * 0.01)}l${n1(L * 0.09)} ${n1(L * 0.1)}`, stroke: COLORS.leafVein, 'stroke-width': 0.6, opacity: 0.35, fill: 'none' }));
      });
    }
    return g;
  }

  /** A ring of petals around the centre. Each petal unfurls with a delay. */
  function petalRing(count, L, w, r0, fillId, pathFn, offset, delay0) {
    const g = s('g');
    for (let i = 0; i < count; i++) {
      const wrap = s('g', { transform: `rotate(${n1(offset + (360 / count) * i)}) translate(0 ${-r0})` });
      wrap.append(s('path', { class: 'petal', d: pathFn(L * (0.94 + ((i * 7) % 5) * 0.03), w), fill: `url(#${fillId})`, style: `--d:${delay0 + i * 14}` }));
      g.append(wrap);
    }
    return g;
  }

  /** The open flower head. detail = 'high' | 'mid' | 'low'. */
  function bloomHead(type, color, detail) {
    const g = s('g', { class: 'bloom' });
    const hi = detail === 'high', mid = detail === 'mid';
    if (type === 'sunflower') {
      const n = hi ? 18 : mid ? 15 : 12;
      g.append(
        petalRing(n, 24, 6.4, 12, 'gdSunBack', sunPetalPath, 180 / n, 0),
        petalRing(n, 22, 5.8, 12, 'gdSunPetal', sunPetalPath, 0, 120),
      );
      const disc = s('g', { class: 'disc' }, s('circle', { r: 16.5, fill: 'url(#gdSunDiscFill)' }));
      const seeds = hi ? 80 : mid ? 36 : 0;
      for (let i = 1; i <= seeds; i++) {           // seeds in a golden-angle spiral
        const a = i * 2.39996, r = 1.75 * Math.sqrt(i);
        if (r > 15.5) break;
        disc.append(s('circle', { cx: n1(Math.cos(a) * r), cy: n1(Math.sin(a) * r), r: n1(0.5 + r * 0.04), fill: i % 3 ? '#2B1708' : '#5A3A16' }));
      }
      disc.append(s('circle', { r: 16.5, fill: 'none', stroke: '#8A5A20', 'stroke-width': 1.2, opacity: 0.6 }));
      g.append(disc);
    } else {
      const fillOuter = color === 'orange' ? 'gdOrangePetal' : 'gdPinkPetal';
      const fillInner = color === 'orange' ? 'gdOrangeInner' : 'gdPinkInner';
      g.append(petalRing(hi ? 26 : mid ? 20 : 16, 19, 3.4, 7.5, fillOuter, gerPetalPath, 0, 0));
      if (detail !== 'low') g.append(petalRing(hi ? 20 : 14, 10, 2.2, 6, fillInner, gerPetalPath, 9, 150));
      const disc = s('g', { class: 'disc' }, s('circle', { r: 8.5, fill: 'url(#gdGerDisc)' }));
      const florets = hi ? 18 : mid ? 12 : 0;
      for (let i = 0; i < florets; i++) {
        const a = (Math.PI * 2 * i) / florets;
        disc.append(s('circle', { cx: n1(Math.cos(a) * 6.6), cy: n1(Math.sin(a) * 6.6), r: 1.1, fill: '#E9C640' }));
      }
      disc.append(s('circle', { r: 3.4, fill: '#24100A' }));
      g.append(disc);
    }
    return g;
  }

  /** The closed bud (shown before she taps). */
  function budHead(type, color) {
    const outer = s('g', { class: 'bud' });
    const g = s('g', { transform: 'scale(1.35)' });   // ✏️ bud size
    outer.append(g);
    if (type === 'sunflower') {
      [-14, 0, 14].forEach((a) => g.append(s('path', { d: 'M0 2C-2 -4 -1 -10 0 -14C1 -10 2 -4 0 2Z', fill: COLORS.sun[1], transform: `rotate(${a})` })));
      [-48, -32, -16, 0, 16, 32, 48].forEach((a) => g.append(s('path', {
        d: 'M0 7C-5.5 1 -4.5 -9 0 -15C4.5 -9 5.5 1 0 7Z', fill: 'url(#gdBud)', stroke: '#3C7A2C', 'stroke-width': 0.6,
        transform: `rotate(${a} 0 7)`,
      })));
      g.append(s('ellipse', { cx: 0, cy: 6, rx: 8.5, ry: 4.5, fill: '#4E8F3A' }));
    } else {
      const c = color === 'orange' ? COLORS.orange[1] : COLORS.pink[1];
      [-22, -10, 2, 14, 24].forEach((a) => g.append(s('path', { d: 'M-1.6 2L-1.4 -12Q0 -14 1.4 -12L1.6 2Z', fill: c, transform: `rotate(${a} 0 2)` })));
      g.append(s('path', { d: 'M-8 1C-8 -6 8 -6 8 1C6 8 -6 8 -8 1Z', fill: 'url(#gdBud)', stroke: '#3C7A2C', 'stroke-width': 0.6 }));
      [-6, -2, 2, 6].forEach((x) => g.append(s('path', { d: `M${x} -2l${x > 0 ? 2 : -2} -5`, stroke: '#4E8F3A', 'stroke-width': 1.6, 'stroke-linecap': 'round' })));
    }
    return outer;
  }

  /** Point on the stem curve at t (0 = base, 1 = top). */
  function stemPoint(b, hgt, hx, t) {
    const u = 1 - t;
    const x = 3 * u * u * t * b + 3 * u * t * t * (-0.6 * b) + t * t * t * hx;
    const y = 3 * u * u * t * (-0.35 * hgt) + 3 * u * t * t * (-0.7 * hgt) + t * t * t * (-hgt);
    return [x, y];
  }

  /**
   * Draw a whole flower.
   * f = { type, color, x, y (base on the ground), h (stem height),
   *       scale, detail, open, interactive, leafFill, shadow }
   * Returns { outer, flower, head }.
   */
  function makeFlower(f) {
    const rnd = seeded(Math.round(f.x * 13 + f.y * 7));
    const hgt = f.h;
    const b = f.bend != null ? f.bend : (rnd() < 0.5 ? -1 : 1) * (4 + rnd() * 6);
    const hx = b * 0.45;
    const isSun = f.type === 'sunflower';
    const leafFill = f.leafFill || 'gdLeaf';

    const outer = s('g', { transform: `translate(${n1(f.x)} ${n1(f.y)}) scale(${f.scale || 1})` });
    if (f.shadow) outer.append(s('ellipse', { cx: 2, cy: 1, rx: isSun ? 16 : 13, ry: 3.5, fill: '#2E1A0E', opacity: 0.28 }));
    const grow = s('g', { class: 'grow' });
    const sway = s('g', { class: 'sway' });
    addSwayer(sway, { x: f.x, amp: (f.amp || 2.6) + rnd() * 1.4, period: 3.6 + rnd() * 2.6, phase: rnd() * 6.3 });
    const flower = s('g', { class: `flower${f.open ? ' open' : ''}${f.interactive ? ' tappable' : ''}` });

    // Leaves: gerberas have long leaves at the base, sunflowers along the stem
    if (isSun) {
      [[0.3, 1, 30], [0.52, -1, 26], [0.72, 1, 20]].forEach(([t, side, L]) => {
        const [lx, ly] = stemPoint(b, hgt, hx, t);
        flower.append(leaf(lx, ly, L * (0.85 + rnd() * 0.3), -18 - rnd() * 20, side, false, leafFill));
      });
    } else {
      [[1, -12, 30], [1, -38, 24], [-1, -16, 28], [-1, -44, 22]].forEach(([side, ang, L]) => {
        flower.append(leaf(0, 0, L * (0.85 + rnd() * 0.3), ang, side, true, leafFill));
      });
    }

    // Stem: a darker stroke plus a thin highlight, so it looks round
    const d = `M0 0C${n1(b)} ${n1(-hgt * 0.35)} ${n1(-0.6 * b)} ${n1(-hgt * 0.7)} ${n1(hx)} ${n1(-hgt)}`;
    flower.append(
      s('path', { d, stroke: COLORS.stem, 'stroke-width': isSun ? 5 : 3.4, fill: 'none', 'stroke-linecap': 'round' }),
      s('path', { d, stroke: COLORS.stemLight, 'stroke-width': isSun ? 1.5 : 1, fill: 'none', 'stroke-linecap': 'round', transform: 'translate(-1 0)', opacity: 0.8 }),
    );

    // Head: tilted a little and slightly squashed, as if facing the sun
    const tilt = (rnd() - 0.5) * 18 + b;
    const headPos = s('g', { transform: `translate(${n1(hx)} ${n1(-hgt)}) rotate(${n1(tilt)}) scale(${isSun ? 1.08 : 1} ${isSun ? 0.94 : 0.92})` });
    const nod = s('g', { class: 'nod' });   // the head also nods a little on its own
    addSwayer(nod, { x: f.x, amp: 3.5 + rnd() * 2, period: 4 + rnd() * 3, phase: rnd() * 6.3, gust: 0.5 });
    nod.append(budHead(f.type, f.color), bloomHead(f.type, f.color, f.detail || 'high'));
    headPos.append(nod);
    flower.append(headPos);
    if (f.interactive) flower.append(s('circle', { class: 'hit', cx: n1(hx), cy: n1(-hgt), r: 30, fill: 'transparent' }));

    sway.append(flower);
    grow.append(sway);
    outer.append(grow);
    return { outer, flower, head: headPos };
  }

  /** A clump of grass blades that sway together. */
  function grassClump(x, y, rnd, { n = 6, hgt = 22, spread = 12, colors = ['#4F8F38', '#6BAA4F', '#3E7A2E', '#83C062'] } = {}) {
    const g = s('g', { transform: `translate(${n1(x)} ${n1(y)})` });
    const sw = s('g', { class: 'sway' });
    addSwayer(sw, { x, amp: 4 + rnd() * 3.5, period: 2.8 + rnd() * 2, phase: rnd() * 6.3, gust: 1.3 });
    for (let i = 0; i < n; i++) {
      const bx = (rnd() - 0.5) * spread;
      const bh = hgt * (0.55 + rnd() * 0.55);
      const tip = bx + (rnd() - 0.5) * hgt * 0.7;
      const w = 1 + rnd() * 1.3;
      sw.append(s('path', {
        d: `M${n1(bx - w)} 0Q${n1(bx + (tip - bx) * 0.3)} ${n1(-bh * 0.55)} ${n1(tip)} ${n1(-bh)}Q${n1(bx + (tip - bx) * 0.3 + w * 0.7)} ${n1(-bh * 0.55)} ${n1(bx + w)} 0Z`,
        fill: colors[Math.floor(rnd() * colors.length)],
      }));
    }
    g.append(sw);
    return g;
  }

  /** A butterfly that flutters along a looping path (SVG animation). */
  function butterfly(path, dur, color, delay) {
    const wing = (side) => s('g', {},
      s('path', { d: `M0 0C${side * 6} -9 ${side * 13} -8 ${side * 11} -1C${side * 10} 2 ${side * 4} 2 0 0Z`, fill: color, stroke: '#3A1A28', 'stroke-width': 0.5 }),
      s('path', { d: `M0 0C${side * 7} 2 ${side * 9} 8 ${side * 4} 9C${side * 2} 9 ${side * 1} 4 0 0Z`, fill: color, opacity: 0.85, stroke: '#3A1A28', 'stroke-width': 0.5 }),
      s('circle', { cx: side * 7, cy: -4, r: 1.3, fill: '#fff', opacity: 0.8 }));
    const flap = (side) => {
      const g = s('g', {}, wing(side));
      g.append(s('animateTransform', { attributeName: 'transform', type: 'scale', values: '1 1;0.25 1;1 1', dur: '0.32s', repeatCount: 'indefinite', begin: `${delay}s` }));
      return g;
    };
    const bf = s('g', { class: 'butterfly' }, s('g', { transform: 'scale(1.7)' },
      flap(-1), flap(1),
      s('ellipse', { rx: 1.1, ry: 5, fill: '#3A1A28' }),
      s('path', { d: 'M0 -4l-2 -4M0 -4l2 -4', stroke: '#3A1A28', 'stroke-width': 0.6, fill: 'none' })));
    bf.append(s('animateMotion', { path, dur: `${dur}s`, repeatCount: 'indefinite', begin: `${delay}s`, rotate: '0' }));
    return bf;
  }

  /* ======================================================================
     Build the scene
     ====================================================================== */
  A.initGarden = function () {
    const g = C.garden || {};
    const defs = (g.flowers || []).slice(0, 7);
    const total = defs.length;
    const bloomed = new Set(store.get('gardenBloomed', []));
    const planted = store.get('gardenPlanted', []).map((p) => Object.assign({}, p, { y: Math.min(PLANT_MAX_Y, Math.max(PLANT_MIN_Y, p.y)) }));
    const wrap = $('#garden');
    const note = $('#gardenNote');
    const rnd = seeded(2024);
    let noteTimer;

    const svgAttrs = (cls) => ({ viewBox: `0 0 ${W} ${H}`, class: `garden-layer ${cls}`, preserveAspectRatio: 'xMidYMid slice' });

    /* ---- BACK layer: sky, sun, hills, trees, fence, meadow (static) ---- */
    const back = s('svg', Object.assign(svgAttrs('g-back'), { 'aria-hidden': 'true' }), gradients());
    back.append(
      s('rect', { width: W, height: H, fill: 'url(#gdSky)' }),
      s('circle', { cx: 282, cy: 96, r: 120, fill: 'url(#gdGlow)' }),
      s('circle', { cx: 282, cy: 96, r: 24, fill: 'url(#gdSunDisc)' }),
      s('path', { d: 'M0 236C50 206 96 214 140 226C190 240 230 200 280 206C318 210 340 222 360 230V320H0Z', fill: 'url(#gdHillFar)' }),
    );
    // distant trees on the hill
    [[30, 242, 13], [44, 236, 10], [218, 226, 12], [232, 222, 15], [248, 228, 10], [320, 232, 11]].forEach(([x, y, r]) => {
      back.append(s('rect', { x: x - 1.2, y, width: 2.4, height: r * 0.9, fill: '#8DA98A' }),
        s('circle', { cx: x, cy: y - r * 0.4, r, fill: '#A8C6A2' }),
        s('circle', { cx: x - r * 0.35, cy: y - r * 0.6, r: r * 0.55, fill: '#B9D3B2', opacity: 0.8 }));
    });
    back.append(s('path', { d: 'M0 268C70 240 130 252 190 262C250 272 300 248 360 256V330H0Z', fill: 'url(#gdHillMid)' }));
    // white picket fence
    const fence = s('g', { opacity: 0.95 });
    fence.append(s('rect', { x: 0, y: 292, width: W, height: 4, fill: '#E8DACA' }), s('rect', { x: 0, y: 312, width: W, height: 4, fill: '#E8DACA' }));
    for (let x = 2; x < W; x += 17) {
      fence.append(s('path', { d: `M${x} 330V286l5 -7l5 7V330Z`, fill: '#FBF5EC', stroke: '#D6C2AA', 'stroke-width': 0.8 }));
    }
    back.append(fence);
    back.append(s('path', { d: 'M0 304C60 296 120 308 180 302C240 296 300 306 360 300V400H0Z', fill: 'url(#gdMeadow)' }));
    // tiny far-away flowers dotted over the meadow
    for (let i = 0; i < 110; i++) {
      const y = 308 + Math.pow(rnd(), 0.8) * 66;
      back.append(s('circle', { cx: n1(rnd() * W), cy: n1(y), r: n1(0.8 + (y - 300) / 40), fill: rand(['#FFD84A', '#F7A1C0', '#FFB27A', '#FFFFFF', '#F0568C']), opacity: 0.9 }));
    }

    /* ---- MID layer: background flowers, soil, her flowers ---- */
    const mid = s('svg', Object.assign(svgAttrs('g-mid'), { role: 'group', 'aria-label': 'Garden' }));
    // the background flower field (small, drawn simply, already open)
    const bgLayer = s('g', { class: 'g-bgflowers', 'pointer-events': 'none' });
    const bg = [];
    for (let i = 0; i < BG_FLOWERS; i++) {
      const y = 322 + rnd() * 46;
      const depth = (y - 322) / 46;                       // 0 = far, 1 = near
      const isSun = rnd() < SUNFLOWERS;
      bg.push({
        type: isSun ? 'sunflower' : 'gerbera', color: rnd() < 0.5 ? 'pink' : 'orange',
        x: (i + rnd()) * (W / BG_FLOWERS), y, h: 70 + rnd() * 60,
        scale: 0.3 + depth * 0.22, detail: 'low', open: true, amp: 2.5,
      });
    }
    bg.sort((a, c) => a.y - c.y).forEach((f) => bgLayer.append(makeFlower(f).outer));
    mid.append(bgLayer);

    // the soil bed (tap it to plant)
    const soil = s('path', { class: 'soil', d: `M0 ${SOIL_TOP + 4}C40 ${SOIL_TOP - 6} 90 ${SOIL_TOP + 2} 140 ${SOIL_TOP - 2}C200 ${SOIL_TOP - 8} 260 ${SOIL_TOP + 4} 310 ${SOIL_TOP - 3}C330 ${SOIL_TOP - 5} 350 ${SOIL_TOP} 360 ${SOIL_TOP + 2}V${H}H0Z`, fill: 'url(#gdSoil)' });
    mid.append(soil);
    const soilDecor = s('g', { 'pointer-events': 'none' });
    for (let k = 0; k < 6; k++) {                          // furrows
      const y = SOIL_TOP + 18 + k * 24;
      soilDecor.append(s('path', { d: `M-10 ${y}C80 ${y - 6} 180 ${y + 6} 370 ${y - 2}`, stroke: '#3E2416', 'stroke-width': 2 + k * 0.4, fill: 'none', opacity: 0.28 }),
        s('path', { d: `M-10 ${y - 3}C80 ${y - 9} 180 ${y + 3} 370 ${y - 5}`, stroke: '#9A6A4A', 'stroke-width': 1, fill: 'none', opacity: 0.25 }));
    }
    for (let i = 0; i < 46; i++) {                         // pebbles
      const y = SOIL_TOP + 10 + rnd() * (H - SOIL_TOP - 14);
      soilDecor.append(s('ellipse', { cx: n1(rnd() * W), cy: n1(y), rx: n1(1.2 + rnd() * 2.4), ry: n1(0.8 + rnd() * 1.2), fill: rand(['#8C6448', '#5A3A26', '#A47B5B']), opacity: 0.75 }));
    }
    mid.append(soilDecor);
    // grass along the edge of the soil
    const edgeGrass = s('g', { 'pointer-events': 'none' });
    for (let i = 0; i < 22; i++) edgeGrass.append(grassClump(i * (W / 22) + rnd() * 10, SOIL_TOP + 4 + rnd() * 6, rnd, { n: 6, hgt: 16 + rnd() * 12, spread: 14 }));
    mid.append(edgeGrass);

    const layer = s('g', { class: 'flowers' });            // her tappable flowers go here
    mid.append(layer);

    /* ---- FRONT layer: big foreground flowers, tall grass, butterflies ---- */
    const front = s('svg', Object.assign(svgAttrs('g-front'), { 'aria-hidden': 'true' }));
    const fgr = seeded(77);
    [
      { type: 'sunflower', x: 14, y: 612, h: 100, scale: 1.55, bend: 6 },
      { type: 'gerbera', color: 'pink', x: 346, y: 606, h: 90, scale: 1.45, bend: -5 },
      { type: 'sunflower', x: 292, y: 600, h: 62, scale: 1.15, bend: 4 },
    ].forEach((f) => front.append(makeFlower(Object.assign({ detail: 'mid', open: true, amp: 1.6, leafFill: 'gdLeafFg' }, f)).outer));
    for (let i = 0; i < 12; i++) {
      front.append(grassClump(i * 32 + fgr() * 16, H + 2, fgr, { n: 8, hgt: 46 + fgr() * 40, spread: 26, colors: ['#3E7A2E', '#4F8F38', '#2F6824', '#5E9E45'] }));
    }
    if (!reducedMotion()) {
      front.append(
        butterfly('M60 300C120 230 200 290 250 240S330 160 300 120S180 120 120 180S20 340 60 300Z', 22, '#F78DB0', 0),
        butterfly('M300 260C240 300 180 220 140 250S60 300 80 200S220 140 300 260Z', 27, '#FFC392', 3),
      );
    }

    /* ---- Clouds and drifting petals (separate, so they animate smoothly) ---- */
    const clouds = h('div', { class: 'g-clouds', 'aria-hidden': 'true' });
    [['c1', 14, 10], ['c2', 4, 52], ['c3', 24, 70]].forEach(([cls, top, left]) => {
      const c = h('span', { class: `g-cloud ${cls}`, style: `top:${top}%;left:${left}%` });
      c.innerHTML = '<svg viewBox="0 0 120 50"><path d="M18 44C6 44 2 34 9 28C6 18 18 12 26 17C30 6 48 3 56 14C64 6 82 8 84 21C96 18 108 26 104 36C112 40 108 46 100 46Z" fill="#fff"/></svg>';
      clouds.append(c);
    });
    const petals = h('div', { class: 'g-petals', 'aria-hidden': 'true' });
    for (let i = 0; i < 7; i++) {
      petals.append(h('span', { style: `--x:${n1(rnd() * 90)}%;--t:${n1(9 + rnd() * 7)}s;--del:${n1(-rnd() * 14)}s;--c:${rand(['#F78DB0', '#FFC392', '#FFE070', '#F0568C'])}` }));
    }

    wrap.prepend(back, clouds, mid, front, petals, h('div', { class: 'g-vignette', 'aria-hidden': 'true' }));

    /* ---- Her tappable flowers ---- */
    const items = [];  // every flower in the mid layer, kept sorted by depth
    const spread = (W - 80) / Math.max(1, total - 1);
    defs.forEach((d, i) => {
      const f = {
        type: d.type === 'gerbera' ? 'gerbera' : 'sunflower', color: d.color,
        x: total === 1 ? W / 2 : 40 + spread * i,
        y: SOIL_TOP + 26 + ((i * 29) % 46),
        h: 168 + ((i * 47) % 64),
        detail: 'high', interactive: true, shadow: true,
        open: bloomed.has(i),
      };
      const fl = makeFlower(f);
      fl.flower.setAttribute('tabindex', '0');
      fl.flower.setAttribute('role', 'button');
      fl.flower.setAttribute('aria-label', bloomed.has(i) ? `Flower ${i + 1}, bloomed. Tap to read the note.` : `Flower ${i + 1}, a closed bud. Tap to bloom.`);
      const open = () => bloom(i, fl, f, fill(d.note));
      fl.flower.addEventListener('click', (e) => { e.stopPropagation(); open(); });
      fl.flower.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      items.push({ y: f.y, outer: fl.outer });
    });

    /** Add a flower she planted. animate = grow it now (true) or show it grown. */
    function addPlanted(p, animate) {
      const f = Object.assign({}, p, { detail: 'mid', interactive: true, shadow: true, scale: p.scale || 0.82, open: !animate });
      const fl = makeFlower(f);
      fl.flower.setAttribute('tabindex', '0');
      fl.flower.setAttribute('role', 'button');
      fl.flower.setAttribute('aria-label', 'A flower you planted. Tap to read the note.');
      if (animate) {
        fl.outer.querySelector('.grow').classList.add('sprout');
        setTimeout(() => { fl.flower.classList.add('open'); A.sfx.play('pop'); }, 750);
      }
      const show = (e) => { if (e) e.stopPropagation(); A.sfx.play('sparkle'); showNote(fl, fill(p.note)); };
      fl.flower.addEventListener('click', show);
      fl.flower.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
      items.push({ y: f.y, outer: fl.outer });
      return fl;
    }
    planted.forEach((p) => addPlanted(p, false));
    sortLayer();

    /** Flowers lower on the screen are closer, so they are drawn on top. */
    function sortLayer() {
      items.sort((a, c) => a.y - c.y);
      layer.replaceChildren(...items.map((it) => it.outer));
    }

    /** Open bud number i (first time only), then show its note. */
    function bloom(i, fl, f, text) {
      if (!fl.flower.classList.contains('open')) {
        fl.flower.classList.add('open');
        fl.flower.setAttribute('aria-label', `Flower ${i + 1}, bloomed. Tap to read the note.`);
        bloomed.add(i);
        store.set('gardenBloomed', Array.from(bloomed));
        A.sfx.play('pop');
        setTimeout(() => A.sfx.play('sparkle'), 180);
        setTimeout(() => burstAt(fl.head, { count: 12, chars: ['✦', '✧', '♥'] }), 250);
        count(true);
      } else {
        A.sfx.play('sparkle');
      }
      showNote(fl, text);
    }

    /** Show the note bubble just above a flower head. It is measured first and
        kept fully inside the garden, so long notes are never cut off; its
        little arrow still points at the flower. Long notes stay longer. */
    function showNote(fl, text) {
      note.textContent = text;
      note.style.left = '50%';
      note.style.top = '50%';
      note.hidden = false;
      const box = wrap.getBoundingClientRect();
      const hb = fl.head.getBoundingClientRect();
      const nw = note.offsetWidth, nh = note.offsetHeight, edge = 10;
      const fx = hb.left + hb.width / 2 - box.left;                       // the flower, across
      const cx = Math.min(box.width - edge - nw / 2, Math.max(edge + nw / 2, fx));
      const bottom = Math.min(box.height - edge, Math.max(edge + nh, hb.top - box.top - 6));
      note.style.left = `${cx}px`;
      note.style.top = `${bottom}px`;
      note.style.setProperty('--arrow', `${Math.min(nw - 18, Math.max(18, fx - (cx - nw / 2)))}px`);
      replay(note, 'pop');
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => { note.hidden = true; }, Math.min(14000, 4000 + text.length * 55));   // ✏️ how long a note stays
    }

    /** Tap on the soil: plant a new flower where she tapped. */
    soil.addEventListener('click', (e) => {
      e.stopPropagation();
      if (planted.length >= MAX_PLANTED) { toast('The garden is full! 🌼'); return; }
      const pt = mid.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(mid.getScreenCTM().inverse());
      const isSun = Math.random() < SUNFLOWERS;
      const item = {
        type: isSun ? 'sunflower' : 'gerbera',
        color: isSun ? undefined : rand(['pink', 'orange']),
        x: Math.round(Math.min(W - 20, Math.max(20, p.x))),
        y: Math.round(Math.max(PLANT_MIN_Y, Math.min(PLANT_MAX_Y, p.y))),
        h: 110 + Math.round(Math.random() * 60),
        note: rand((g.plantedNotes && g.plantedNotes.length) ? g.plantedNotes : ['♡']),
      };
      planted.push(item);
      store.set('gardenPlanted', planted);
      A.sfx.play('thud');
      const fl = addPlanted(item, true);
      sortLayer();
      setTimeout(() => showNote(fl, fill(item.note)), 1100);
    });

    /** Tap on the sky (empty space): a breeze blows through the garden. */
    let gustTimer;
    mid.addEventListener('click', (e) => {
      if (e.target !== mid) return;
      note.hidden = true;
      A.sfx.play('whoosh');
      gustAt = performance.now() / 1000;     // the wind loop does the leaning
      wrap.classList.remove('gust');
      void wrap.offsetWidth;
      wrap.classList.add('gust');
      clearTimeout(gustTimer);
      gustTimer = setTimeout(() => wrap.classList.remove('gust'), 2600);
    });

    /** Update "3 of 5 bloomed" and celebrate when all have bloomed. */
    function count(celebrate) {
      const n = Array.from(bloomed).filter((i) => i < total).length;
      $('#gardenCount').textContent = `${n} of ${total} bloomed`;
      const done = $('#gardenDone');
      if (n === total && total) {
        done.textContent = fill(g.doneMessage || 'Everything bloomed!');
        done.hidden = false;
        if (celebrate) {
          replay(wrap, 'celebrate');
          setTimeout(() => { A.sfx.play('fanfare'); burstAt(done, { count: 24 }); }, 600);
        }
      }
    }
    count(false);

    /* ---- The wind loop ----
       angle = gentle personal sway + a slow breeze that rolls across the
       garden from left to right + a gust after she taps the sky. */
    let raf = 0;
    let gustAt = -99;
    function startWind() {
      if (raf) return;
      const calm = reducedMotion() ? WIND.calm : 1;
      const frame = (now) => {
        raf = requestAnimationFrame(frame);
        const t = now / 1000;
        const breeze = 0.75 + 0.35 * Math.sin(t * 0.55);          // stronger and weaker spells
        for (const sw of SWAYERS) {
          const roll = Math.sin(t * 0.7 - sw.x / 90) * 1.6;        // wave travelling across
          let a = (Math.sin(t * sw.w + sw.phase) * sw.amp * breeze + roll) * WIND.strength * calm;
          const u = t - gustAt - sw.x / 900;                       // gust reaches the right side a bit later
          if (u > 0 && u < 3.2) a += WIND.gust * sw.gust * calm * Math.exp(-1.25 * u) * Math.sin(u * 5.6);
          sw.el.setAttribute('transform', `rotate(${a.toFixed(2)})`);
        }
      };
      raf = requestAnimationFrame(frame);
    }
    function stopWind() { cancelAnimationFrame(raf); raf = 0; }

    return {
      show() { startWind(); },
      hide() { note.hidden = true; stopWind(); },
    };
  };
})(window.Anniv = window.Anniv || {});
