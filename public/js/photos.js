/* ==========================================================================
   photos.js: SCREEN 6, the polaroids.
   --------------------------------------------------------------------------
   1. One big polaroid at a time ("3 of 10"). Arrows, swipe or the dots move
      between them; tap a photo to flip it and read the caption on the back.
   2. On the last photo, "See them all together ♡" deals every photo into a
      grid. "One by one again" starts over.
   Every visit starts one by one. Once she has reached the end, a small
   "Skip to all photos" link lets her jump straight to the grid.

   ✏️ Photos, labels and captions: content.js → photos.
      The little tilt of each polaroid: TILTS below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, replay, deal, store } = A.util;

  const TILTS = [-2.5, 1.8, 2.2, -1.6, -1.2, 2.6, 1.4, -2.2, 2, -1.8, 1.1, -2.4];     // degrees
  const PLACEHOLDER_TINTS = ['#F9D9E3', '#FFE6D5', '#FFF1C7', '#E6DDF7', '#DDF0E4', '#FCD3DE'];

  A.initPhotos = function () {
    const photos = C.photos || [];
    let cur = 0;          // which photo is showing (one-by-one mode)
    let all = false;      // true = the grid with every photo

    const grid = $('#polaroids');
    const dots = $('#photoDots');
    const prev = $('#photoPrev');
    const next = $('#photoNext');
    const count = $('#photoCount');
    const allBtn = $('#photoAll');
    const skipBtn = $('#photoSkip');
    const againBtn = $('#photoAgain');

    /** Build one polaroid (front = photo + label, back = caption). */
    function card(p, i) {
      const placeholder = () => h('span', { class: 'pol-placeholder', style: `background:${PLACEHOLDER_TINTS[i % PLACEHOLDER_TINTS.length]}` }, `[Photo ${i + 1}]`);
      const img = p.src ? h('img', { src: p.src, alt: '', loading: i < 2 ? 'eager' : 'lazy', decoding: 'async' }) : null;
      if (img) img.onerror = () => img.replaceWith(placeholder());   // file missing or misspelled → coloured square
      const front = h('span', { class: 'pol-face pol-front' },
        img || placeholder(),
        h('span', { class: 'pol-label' }, fill(p.label || '')));
      const back = h('span', { class: 'pol-face pol-back' }, h('span', { class: 'pol-caption' }, fill(p.caption || '')));
      const btn = h('button', {
        type: 'button', class: 'polaroid', 'aria-pressed': 'false', 'data-sfx': 'none',
        'aria-label': `Photo ${i + 1}${p.label ? ': ' + fill(p.label) : ''}. Tap to flip.`,
        style: `--tilt:${TILTS[i % TILTS.length]}deg`,
        onclick: () => {
          const flipped = btn.classList.toggle('flipped');
          A.sfx.play('flip');
          btn.setAttribute('aria-pressed', String(flipped));
          btn.setAttribute('aria-label', flipped ? `Caption: ${fill(p.caption || '')}. Tap to flip back.` : `Photo ${i + 1}. Tap to flip.`);
        },
      }, h('span', { class: 'pol-inner' }, front, back));
      return btn;
    }

    const cards = photos.map((p, i) => card(p, i));
    grid.replaceChildren(...cards);

    /** One by one: show photo i. dir = 1 (came from the right), -1, or 0. */
    function showOne(i, dir) {
      cur = i;
      cards.forEach((c, k) => {
        c.classList.toggle('current', k === i);
        if (k !== i) { c.classList.remove('flipped'); c.setAttribute('aria-pressed', 'false'); }   // others back to the photo side
      });
      grid.classList.remove('in-left', 'in-right');
      // moving between photos slides them in; the deal-in entrance is only
      // for the first one (otherwise photo 10 would wait for its turn)
      if (dir) { grid.classList.remove('deal'); replay(grid, dir > 0 ? 'in-right' : 'in-left'); }
      count.textContent = `${i + 1} of ${photos.length}`;
      dots.replaceChildren(...photos.map((_, k) => h('span', { class: k === i ? 'on' : '' })));
      dots.setAttribute('aria-label', `Photo ${i + 1} of ${photos.length}`);
      dots.setAttribute('role', 'img');
      prev.disabled = i === 0;
      next.disabled = i >= photos.length - 1;
      const last = i >= photos.length - 1;
      allBtn.hidden = !last;                                   // the end: offer the grid
      skipBtn.hidden = last || !store.get('photosSeenAll', false);
      againBtn.hidden = true;
    }

    /** Move one photo forward (d = 1) or back (d = -1). */
    function go(d) {
      if (all) return;
      const n = Math.min(photos.length - 1, Math.max(0, cur + d));
      if (n === cur) return;
      A.sfx.play('whoosh');
      showOne(n, d);
    }

    /** Start (again) one by one, at the first photo. */
    function startOne(animate) {
      all = false;
      grid.classList.add('one');
      $('#photoPager').hidden = photos.length < 2;
      showOne(0, 0);
      if (animate) deal(grid);
    }

    /** The end: every photo together, dealt into a grid. */
    function showAll() {
      all = true;
      store.set('photosSeenAll', true);
      grid.classList.remove('one', 'in-left', 'in-right');
      cards.forEach((c) => c.classList.remove('current'));
      $('#photoPager').hidden = true;
      allBtn.hidden = true;
      skipBtn.hidden = true;
      againBtn.hidden = false;
      count.textContent = `All ${photos.length} of us ♡`;
      A.sfx.play('reveal');
      deal(grid);
      $('#photosTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    allBtn.addEventListener('click', showAll);
    skipBtn.addEventListener('click', showAll);
    againBtn.addEventListener('click', () => { A.sfx.play('whoosh'); startOne(true); $('#photosTitle').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    // Swipe left/right on the photos to change page
    let sx = null, sy = null;
    const vp = $('#photoViewport');
    vp.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    vp.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
    });

    startOne(false);
    return {
      /** Every visit starts one by one (app.js then deals the first photo in). */
      show() { startOne(false); },
    };
  };
})(window.Anniv = window.Anniv || {});
