/* ==========================================================================
   jar.js: SCREEN 9, the things-I-love jar.
   --------------------------------------------------------------------------
   Tap the jar (or "Grab another"), one smooth chain:
     1. the lid unscrews (its ridges roll) and lifts off in a soft arc
     2. a folded paper rises out of the pile, up through the neck and out
     3. that same paper (folded in quarters) floats to the middle and opens
        in 3D like real paper: down, then sideways, into the reason card
        (see unfoldFrom). "Close" or "Grab another".
     4. the lid arcs back on, and the paper level in the jar drops a little
   Counter: "14 of 52 grabbed". The jar starts almost full and the paper
   level drops as she grabs. Once all are grabbed it picks random ones.

   ✏️ The notes are in content.js → jar.things.
   ✏️ Animation timings: JAR_TIMES (milliseconds).
   ✏️ Look & feel you can tweak here: PAPERS (slip colours), FULL_TOP (how
      high the slips reach when full), SLIP sizes, and the lid/ribbon
      colours inside jarSvg().
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, store, burstAt, wait } = A.util;

  /* ✏️ How long each step of the grab takes (ms) */
  const JAR_TIMES = { lid: 1100, pullAt: 900, rise: 900, unfold: 1700, lidOn: 650 };

  /* ✏️ Paper colours: [paper, fold/edge shade] */
  const PAPERS = [
    ['#FFFDF7', '#E6DCCF'], ['#FDE2EA', '#EBBACB'], ['#FFF0C9', '#E8D193'],
    ['#FFE1D2', '#EBB9A2'], ['#F1E6FF', '#D3C0EC'], ['#DFF2E5', '#B5D9C1'],
  ];
  const FLOOR = 283;      // inside bottom of the jar (drawing units)
  const FULL_TOP = 100;   // ✏️ how high the slips reach when the jar is full
  const SLIP = { w: 32, h: 11, rowGap: 5.6, colGap: 18 };  // ✏️ slip size & packing

  /** Repeatable random numbers, so the slips don't jump around between taps. */
  function seeded(seed) { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

  /* The jar's outline, and the inside (a few px smaller, for the glass thickness) */
  const OUTER = 'M92 60H168V84C168 92 176 98 188 104C202 111 210 124 210 142V262C210 281 198 293 179 293H81C62 293 50 281 50 262V142C50 124 58 111 72 104C84 98 92 92 92 84Z';
  const INNER = 'M97 64H163V86C163 95 172 102 184 108C197 115 205 127 205 144V259C205 274 195 284 180 284H80C65 284 55 274 55 259V144C55 127 63 115 76 108C88 102 97 95 97 86Z';

  /**
   * The paper slips inside, filled from the bottom up to `fraction`
   * (1 = almost full, 0 = empty). Returns SVG markup.
   */
  function slipsMarkup(fraction) {
    if (fraction <= 0) return '';
    const r = seeded(11);
    const level = FLOOR - (FLOOR - FULL_TOP) * fraction;   // top of the paper pile
    let out = '';
    for (let y = FLOOR + 2, row = 0; y > level - 6; y -= SLIP.rowGap, row++) {
      for (let x = 46 + (row % 2) * (SLIP.colGap / 2); x < 216; x += SLIP.colGap) {
        const jx = x + (r() - 0.5) * 8;
        const jy = y + (r() - 0.5) * 4;
        // a bumpy top surface, like a real pile of paper
        const surface = level + Math.sin(jx / 17) * 4 + (r() - 0.5) * 6;
        if (jy < surface) { r(); r(); r(); continue; }
        const [paper, shade] = PAPERS[Math.floor(r() * PAPERS.length)];
        const w = SLIP.w * (0.8 + r() * 0.35);
        const hh = SLIP.h * (0.85 + r() * 0.3);
        const rot = r() < 0.22 ? 60 + r() * 60 : (r() - 0.5) * 80;  // mostly lying down, some standing
        out += `<g transform="translate(${jx.toFixed(1)} ${jy.toFixed(1)}) rotate(${rot.toFixed(0)})">` +
          `<rect x="${(-w / 2).toFixed(1)}" y="${(-hh / 2 + 1.2).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="1.4" fill="#6B3A4A" opacity=".18"/>` +
          `<rect x="${(-w / 2).toFixed(1)}" y="${(-hh / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="1.4" fill="${paper}" stroke="${shade}" stroke-width=".7"/>` +
          `<path d="M0 ${(-hh / 2).toFixed(1)}V${(hh / 2).toFixed(1)}" stroke="${shade}" stroke-width=".8"/>` +
          `<rect x="0" y="${(-hh / 2).toFixed(1)}" width="${(w / 2).toFixed(1)}" height="${hh.toFixed(1)}" fill="${shade}" opacity=".28"/>` +
          '</g>';
      }
    }
    return out;
  }

  /** The whole jar drawing (glass, lid, ribbon, tag). Slips go in #jarSlips. */
  function jarSvg() {
    return `<svg viewBox="0 0 260 320" class="jar-svg" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="jarInner"><path d="${INNER}"/></clipPath>
        <linearGradient id="noteShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#C9A898" stop-opacity=".25"/>
        </linearGradient>
        <clipPath id="lidBand"><rect x="87" y="38" width="86" height="26"/></clipPath>
        <filter id="jarBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
        <linearGradient id="jarGlass" x1="0" x2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset=".07" stop-color="#E4EEF2" stop-opacity=".35"/>
          <stop offset=".3" stop-color="#fff" stop-opacity=".04"/><stop offset=".7" stop-color="#fff" stop-opacity=".02"/>
          <stop offset=".93" stop-color="#DCE8EE" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/>
        </linearGradient>
        <radialGradient id="jarDepth" cx=".5" cy=".55" r=".6">
          <stop offset=".55" stop-color="#4A2433" stop-opacity="0"/><stop offset="1" stop-color="#4A2433" stop-opacity=".22"/>
        </radialGradient>
        <linearGradient id="jarStreak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity=".9"/>
          <stop offset=".8" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="jarBase" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#CFE0E8" stop-opacity=".6"/>
        </linearGradient>
        <linearGradient id="lidMetal" x1="0" x2="1">
          <stop offset="0" stop-color="#B9786A"/><stop offset=".18" stop-color="#F6D6C9"/><stop offset=".38" stop-color="#D99C8B"/>
          <stop offset=".6" stop-color="#F2C8B8"/><stop offset=".82" stop-color="#C08070"/><stop offset="1" stop-color="#E7B7A6"/>
        </linearGradient>
        <linearGradient id="lidTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FBE3D9"/><stop offset="1" stop-color="#D9A493"/>
        </linearGradient>
        <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F57AA4"/><stop offset=".5" stop-color="#E0457F"/><stop offset="1" stop-color="#B8155A"/>
        </linearGradient>
        <linearGradient id="kraft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#E9D2AE"/><stop offset="1" stop-color="#D2B184"/>
        </linearGradient>
      </defs>

      <!-- shadow on the table, with a soft pink light passing through the glass -->
      <ellipse cx="130" cy="299" rx="88" ry="9" fill="#3A1A28" opacity=".28" filter="url(#jarBlur)"/>
      <ellipse cx="150" cy="303" rx="46" ry="5" fill="#F7A1C0" opacity=".35" filter="url(#jarBlur)"/>

      <!-- inside: back glass tint, the slips, depth shading -->
      <g clip-path="url(#jarInner)">
        <rect x="40" y="56" width="180" height="240" fill="#F4F8FA" opacity=".55"/>
        <g id="jarSlips"></g>
        <rect x="40" y="56" width="180" height="240" fill="url(#jarDepth)"/>
      </g>

      <!-- the slip she pulls out (moved to the top of the pile on each grab) -->
      <g id="jarPull" transform="translate(130 120)">
        <!-- the reason, folded in quarters: the same paper and proportions as the card -->
        <g class="jp-inner">
          <rect x="-15" y="-9.5" width="30" height="22" rx="1.2" fill="#6B3A4A" opacity=".18"/>
          <rect class="jp-paper" x="-15" y="-11" width="30" height="22" rx="1.2" fill="#FFFDF6" stroke="#EAD9CF" stroke-width=".6"/>
          <path d="M-14 -6H14M-14 -1.5H14M-14 3H14M-14 7.5H14" stroke="#F6D3DE" stroke-width=".55"/>
          <path d="M-15 9.6H15" stroke="#E3CFC3" stroke-width=".9" opacity=".8"/>
          <rect x="-15" y="-11" width="30" height="22" rx="1.2" fill="url(#noteShade)"/>
          <circle cx="0" cy="10.4" r="3.6" fill="#E0457F"/>
          <path d="M0 11.6c-.9-.6-2-1.4-2-2.3 0-.9 1.2-1.3 2-.4.8-.9 2-.5 2 .4 0 .9-1.1 1.7-2 2.3z" fill="#fff" opacity=".9"/>
        </g>
      </g>

      <!-- the glass itself -->
      <path d="${OUTER}" fill="url(#jarGlass)" stroke="#BFD0D8" stroke-width="2.5"/>
      <path d="${INNER}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".75"/>
      <path d="M55 268C58 282 66 286 80 286H180C194 286 202 282 205 268V284C202 290 194 292 180 292H80C66 292 58 290 55 284Z" fill="url(#jarBase)"/>
      <path d="M60 150C60 132 66 120 80 111" stroke="url(#jarStreak)" stroke-width="7" stroke-linecap="round" fill="none"/>
      <rect x="61" y="158" width="7" height="96" rx="3.5" fill="url(#jarStreak)" opacity=".85"/>
      <rect x="73" y="170" width="2.5" height="60" rx="1.2" fill="#fff" opacity=".5"/>
      <rect x="192" y="150" width="4" height="104" rx="2" fill="url(#jarStreak)" opacity=".45"/>
      <path d="M96 70H164M96 76H164M96 82H164" stroke="#fff" stroke-width="1.6" opacity=".55"/>
      <path d="M95 73H165M95 79H165" stroke="#A9BEC8" stroke-width=".8" opacity=".5"/>

      <!-- satin ribbon around the neck, with a bow -->
      <path d="M90 86C110 92 150 92 170 86V95C150 101 110 101 90 95Z" fill="url(#ribbon)"/>
      <path d="M92 88C112 93 148 93 168 88" stroke="#fff" stroke-width="1" opacity=".45" fill="none"/>
      <g transform="translate(152 94)">
        <path d="M0 0C-4 10 -10 22 -14 30L-8 29L-5 34C-2 22 1 10 2 1Z" fill="#C21C60"/>
        <path d="M2 0C8 9 14 20 20 27L14 28L13 33C8 21 4 10 1 1Z" fill="#B8155A"/>
        <path d="M0 0C-10 -12 -26 -12 -24 -2C-22 6 -10 4 0 0Z" fill="url(#ribbon)" stroke="#A3124C" stroke-width=".8"/>
        <path d="M0 0C10 -12 26 -12 24 -2C22 6 10 4 0 0Z" fill="url(#ribbon)" stroke="#A3124C" stroke-width=".8"/>
        <path d="M-20 -5C-15 -9 -8 -7 -3 -2M20 -5C15 -9 8 -7 3 -2" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>
        <ellipse cx="0" cy="0" rx="4.5" ry="4" fill="#D93C74" stroke="#A3124C" stroke-width=".8"/>
      </g>

      <!-- kraft paper tag on a string -->
      <path d="M150 98C146 112 132 122 118 128" stroke="#9C7B5A" stroke-width="1.2" fill="none"/>
      <g transform="translate(78 124) rotate(-8)">
        <path d="M0 6L10 0H66V34H10L0 28Z" fill="url(#kraft)" stroke="#B8946A" stroke-width="1"/>
        <circle cx="9" cy="17" r="2.6" fill="#F4ECE0" stroke="#B8946A" stroke-width=".8"/>
        <text x="40" y="22" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="700" font-size="13" fill="#7A3A4C">I love</text>
        <path d="M58 9.5c1.2-1.6 3.6-.8 3.2 1.1-.3 1.4-2.2 2.6-3.2 3.2-1-.6-2.9-1.8-3.2-3.2-.4-1.9 2-2.7 3.2-1.1z" fill="#D93C74"/>
      </g>

      <!-- metal screw lid (lifts when she taps) -->
      <g class="jar-lid">
        <rect x="86" y="38" width="88" height="26" rx="4" fill="url(#lidMetal)" stroke="#A86A5C" stroke-width="1"/>
        <g clip-path="url(#lidBand)"><path class="lid-ridges" d="M92 40V62M98 40V62M104 40V62M110 40V62M116 40V62M122 40V62M128 40V62M134 40V62M140 40V62M146 40V62M152 40V62M158 40V62M164 40V62M170 40V62M176 40V62" stroke="#A86A5C" stroke-width=".8" opacity=".55"/></g>
        <rect x="86" y="58" width="88" height="6" rx="2" fill="#B97A6A" opacity=".55"/>
        <rect x="84" y="31" width="92" height="10" rx="5" fill="url(#lidTop)" stroke="#B97A6A" stroke-width="1"/>
        <rect x="92" y="33" width="40" height="2.5" rx="1.2" fill="#fff" opacity=".7"/>
      </g>
    </svg>`;
  }

  A.initJar = function () {
    const things = ((C.jar && (C.jar.things || C.jar.reasons)) || []).map(fill);
    const total = things.length;
    const grabbed = new Set(store.get('jarGrabbed', []).filter((i) => i < total)); // numbers already seen
    const btn = $('#jarBtn');
    const overlay = $('#slipOverlay');
    const card = $('#slipCard');
    const again = $('#jarAgain');
    let busy = false;
    let run = 0;   // bumps when she leaves the screen, so a half-finished grab stops

    btn.innerHTML = jarSvg();
    const slips = btn.querySelector('#jarSlips');
    const pull = btn.querySelector('#jarPull');
    const pullInner = pull.querySelector('.jp-inner');

    /** Refill the paper to match how many notes are left, and the counter. */
    function paintJar() {
      const left = total - grabbed.size;
      const fraction = left <= 0 ? 0 : Math.max(0.07, left / Math.max(1, total));
      slips.innerHTML = slipsMarkup(fraction);
      // put the "next" slip on top of the pile, ready to be pulled out
      const top = FLOOR - (FLOOR - FULL_TOP) * Math.max(fraction, 0.07) - 4;
      pull.setAttribute('transform', `translate(130 ${top.toFixed(1)})`);
      pullInner.style.setProperty('--rise', `${(18 - top).toFixed(1)}px`);   // up to just above the rim
      $('#jarCount').textContent = `${grabbed.size} of ${total} grabbed`;
    }

    /** Show / hide the reason card in the middle of the screen. */
    function fillCard(idx, all) {
      $('#slipNum').textContent = `I love`;   // ✏️ the line above each note (add #${idx + 1} for its number)
      $('#slipText').textContent = things[idx];
      if (all) $('#jarCount').textContent = `All ${total} grabbed! Grabbing favourites again ♡`;
    }
    function closeCard(then) {
      if (overlay.hidden) { if (then) then(); return; }
      overlay.classList.add('closing');
      setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove('closing', 'show');
        if (then) then(); else btn.focus({ preventScroll: true });
      }, 280);
    }

    /**
     * The folded note: the paper from the jar floats to the middle and opens
     * like real paper. It is folded in quarters (same paper and proportions as
     * the card), so it is built from three pieces lying exactly where the
     * card will be:
     *    ┌────┬────┐   tl = top-left quarter (stays still)
     *    │ tl │    │   bl = bottom-left quarter, folded up over tl
     *    ├────┤ r  │   r  = right half, folded over the left half
     *    │ bl │    │
     *    └────┴────┘
     * 1. the packet (tl with bl folded on it, held by a heart sticker)
     *    floats from the jar to the middle; the sticker pops off
     * 2. bl swings down (now the left half is open)
     * 3. r swings open to the right (now the whole sheet is open)
     * 4. the real card (with the writing) fades in on top, the note goes.
     * The whole note slides as it opens so the paper stays centred.
     */
    function unfoldFrom(paperRect) {
      overlay.classList.add('show');
      overlay.hidden = false;
      card.style.opacity = '0';
      card.classList.add('folded');
      const c = card.getBoundingClientRect();             // where the open sheet will be
      if (!c.width || !paperRect.width) { card.style.opacity = ''; card.classList.remove('folded'); return Promise.resolve(); }
      const W = c.width, H = c.height;
      const piece = (cls, x, y, w, hh) => h('span', { class: `fn-piece ${cls}`,
        style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px;background-position:0 ${18 - y}px` });
      const tl = piece('fn-tl', 0, 0, W / 2, H / 2);
      const bl = piece('fn-bl', 0, H / 2, W / 2, H / 2);
      const r = piece('fn-r', W / 2, 0, W / 2, H);
      // a little heart sticker holding the fold shut (on the packet's folded edge)
      const seal = h('span', { class: 'fn-seal', style: `left:${W / 4}px;top:${H / 2}px` }, '♥');
      const note = h('div', { class: 'fold-note', style: `left:${c.left}px;top:${c.top}px;width:${W}px;height:${H}px` }, tl, bl, r, seal);
      document.body.append(note);

      const T = JAR_TIMES.unfold;
      const F1 = 0.42, F2 = 0.68, F3 = 0.94;              // end of: floating, first unfold, second unfold
      const sx = paperRect.width / (W / 2), sy = paperRect.height / (H / 2);
      const x0 = paperRect.left - c.left, y0 = paperRect.top - c.top;
      const ease = 'cubic-bezier(.45, 0, .2, 1)';
      const move = note.animate([
        { transform: `translate(${x0}px, ${y0}px) rotate(0deg) scale(${sx}, ${sy})`, easing: 'cubic-bezier(.3, .1, .2, 1)' },
        { transform: `translate(${W / 4}px, ${H / 4}px) rotate(-2deg) scale(1, 1)`, offset: F1, easing: ease },
        { transform: `translate(${W / 4}px, 0px) rotate(-1deg) scale(1, 1)`, offset: F2, easing: ease },
        { transform: 'translate(0px, 0px) rotate(0deg) scale(1, 1)', offset: F3 },
        { transform: 'translate(0px, 0px) rotate(0deg) scale(1, 1)' },
      ], { duration: T, fill: 'forwards' });
      bl.animate([
        { transform: 'perspective(900px) rotateX(-180deg)', filter: 'brightness(1)' },
        { transform: 'perspective(900px) rotateX(-180deg)', filter: 'brightness(1)', offset: F1, easing: ease },
        { transform: 'perspective(900px) rotateX(-90deg)', filter: 'brightness(.84)', offset: (F1 + F2) / 2, easing: ease },
        { transform: 'perspective(900px) rotateX(0deg)', filter: 'brightness(1)', offset: F2 },
        { transform: 'perspective(900px) rotateX(0deg)', filter: 'brightness(1)' },
      ], { duration: T, fill: 'forwards' });
      r.animate([
        { transform: 'perspective(1100px) rotateY(-180deg)', filter: 'brightness(1)', opacity: 0 },
        { transform: 'perspective(1100px) rotateY(-180deg)', filter: 'brightness(1)', opacity: 0, offset: F2 - 0.001 },
        { transform: 'perspective(1100px) rotateY(-180deg)', filter: 'brightness(1)', opacity: 1, offset: F2, easing: ease },
        { transform: 'perspective(1100px) rotateY(-90deg)', filter: 'brightness(.84)', opacity: 1, offset: (F2 + F3) / 2, easing: ease },
        { transform: 'perspective(1100px) rotateY(0deg)', filter: 'brightness(1)', opacity: 1, offset: F3 },
        { transform: 'perspective(1100px) rotateY(0deg)', filter: 'brightness(1)', opacity: 1 },
      ], { duration: T, fill: 'forwards' });
      seal.animate([
        { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
        { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1, offset: F1 - 0.06 },
        { transform: 'translate(-50%, -90%) scale(1.25) rotate(-14deg)', opacity: 1, offset: F1 - 0.02 },
        { transform: 'translate(-50%, -160%) scale(.5) rotate(10deg)', opacity: 0, offset: F1 + 0.06 },
        { transform: 'translate(-50%, -160%) scale(.5)', opacity: 0 },
      ], { duration: T, fill: 'forwards' });
      setTimeout(() => A.sfx.play('pop'), T * (F1 - 0.05));
      setTimeout(() => A.sfx.play('unfold'), T * F1);
      setTimeout(() => A.sfx.play('flip'), T * F2);
      return new Promise((res) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          // the real card (with the writing) fades in exactly on top
          card.style.transition = 'opacity .25s ease';
          card.style.opacity = '1';
          card.classList.remove('folded');
          setTimeout(() => { note.remove(); card.style.transition = ''; card.style.opacity = ''; }, 280);
          res();
        };
        move.onfinish = finish;
        move.oncancel = () => { note.remove(); card.style.opacity = ''; card.classList.remove('folded'); res(); };
        setTimeout(finish, T + 300);
      });
    }

    /** Pull out one reason (the whole animation, step by step). */
    async function grab() {
      if (busy || !total) return;
      busy = true;
      const me = ++run;
      const gone = () => me !== run;                    // she left the screen mid-way
      btn.classList.add('busy');
      const pool = Array.from(Array(total).keys()).filter((i) => !grabbed.has(i));
      const all = pool.length === 0;
      const idx = all ? Math.floor(Math.random() * total) : pool[Math.floor(Math.random() * pool.length)];
      grabbed.add(idx);
      store.set('jarGrabbed', Array.from(grabbed));
      fillCard(idx, all);

      // 1. the lid unscrews and lifts off in an arc (all one CSS animation)
      btn.classList.remove('lid-closing');
      btn.classList.add('lid-open');
      A.sfx.play('lid');
      setTimeout(() => A.sfx.play('pop'), JAR_TIMES.lid * 0.5);
      await wait(JAR_TIMES.pullAt);
      if (gone()) return;
      // 2. the folded paper rises out of the jar
      btn.classList.add('pulling');
      A.sfx.play('slide');
      await new Promise((res) => {                      // the exact end of the rise
        const t = setTimeout(res, JAR_TIMES.rise + 120);
        pullInner.addEventListener('animationend', () => { clearTimeout(t); res(); }, { once: true });
      });
      if (gone()) return;
      // 3. the card takes the paper's place and unfolds in the middle
      const paperRect = pull.querySelector('.jp-paper').getBoundingClientRect();
      const opened = unfoldFrom(paperRect);
      btn.classList.remove('pulling');                  // the same frame: the jar's paper hides as the note takes over
      paintJar();                                       // one slip less in the jar
      // 4. meanwhile the lid arcs back on
      await wait(250);
      if (gone()) return;
      btn.classList.remove('lid-open');
      btn.classList.add('lid-closing');
      setTimeout(() => A.sfx.play('lid'), JAR_TIMES.lidOn * 0.8);
      await opened;
      if (gone()) return;
      card.focus({ preventScroll: true });
      A.sfx.play('sparkle');
      burstAt(card, { count: 12, chars: ['♥', '♡', '✦'] });
      await wait(Math.max(0, JAR_TIMES.lidOn - JAR_TIMES.unfold + 250));
      btn.classList.remove('lid-closing', 'busy');
      busy = false;
    }

    btn.addEventListener('click', grab);
    again.addEventListener('click', () => closeCard(() => setTimeout(grab, 120)));
    $('#slipClose').addEventListener('click', () => closeCard());
    $('#slipBackdrop').addEventListener('click', () => closeCard());
    overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });
    paintJar();
    return {
      hide() {
        run++;                                          // stop a grab in progress
        busy = false;
        overlay.hidden = true;
        overlay.classList.remove('closing', 'show');
        card.classList.remove('folded');
        document.querySelectorAll('.fold-note').forEach((n) => n.remove());
        card.style.opacity = '';
        btn.classList.remove('busy', 'lid-open', 'lid-closing', 'pulling');
        paintJar();
      },
    };
  };
})(window.Anniv = window.Anniv || {});
