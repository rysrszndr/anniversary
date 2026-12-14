import { C, $, h, fill } from './util.js';

const TILTS = [-2.5, 1.8, 2.2, -1.6, -1.2, 2.6, 1.4, -2.2, 2, -1.8, 1.1, -2.4];
const PLACEHOLDER_TINTS = ['#F9D9E3', '#FFE6D5', '#FFF1C7', '#E6DDF7', '#DDF0E4', '#FCD3DE'];

export function initPhotos() {
  const photos = C.photos || [];
  const per = Math.max(2, C.photosPerPage || 6);
  const pages = Math.max(1, Math.ceil(photos.length / per));
  let page = 0;

  const grid = $('#polaroids');
  const dots = $('#photoDots');
  const prev = $('#photoPrev');
  const next = $('#photoNext');

  function card(p, i) {
    const front = h('span', { class: 'pol-face pol-front' },
      p.src
        ? h('img', { src: p.src, alt: '', loading: 'lazy', decoding: 'async' })
        : h('span', { class: 'pol-placeholder', style: `background:${PLACEHOLDER_TINTS[i % PLACEHOLDER_TINTS.length]}` }, `[Photo ${i + 1}]`),
      h('span', { class: 'pol-label' }, fill(p.label || '')));
    const back = h('span', { class: 'pol-face pol-back' }, h('span', { class: 'pol-caption' }, fill(p.caption || '')));
    const btn = h('button', {
      type: 'button', class: 'polaroid', 'aria-pressed': 'false',
      'aria-label': `Photo ${i + 1}${p.label ? ': ' + fill(p.label) : ''}. Tap to flip.`,
      style: `--tilt:${TILTS[i % TILTS.length]}deg`,
      onclick: () => {
        const flipped = btn.classList.toggle('flipped');
        btn.setAttribute('aria-pressed', String(flipped));
        btn.setAttribute('aria-label', flipped ? `Caption: ${fill(p.caption || '')}. Tap to flip back.` : `Photo ${i + 1}. Tap to flip.`);
      },
    }, h('span', { class: 'pol-inner' }, front, back));
    return btn;
  }

  function render(dir = 0) {
    const slice = photos.slice(page * per, page * per + per);
    grid.replaceChildren(...slice.map((p, k) => card(p, page * per + k)));
    grid.classList.remove('in-left', 'in-right');
    if (dir) { void grid.offsetWidth; grid.classList.add(dir > 0 ? 'in-right' : 'in-left'); }
    dots.replaceChildren(...Array.from({ length: pages }, (_, i) => h('span', { class: i === page ? 'on' : '' })));
    dots.setAttribute('aria-label', `Page ${page + 1} of ${pages}`);
    dots.setAttribute('role', 'img');
    prev.disabled = page === 0;
    next.disabled = page >= pages - 1;
    $('#photoPager').hidden = pages < 2;
  }
  function go(d) {
    const np = Math.min(pages - 1, Math.max(0, page + d));
    if (np === page) return;
    page = np;
    render(d);
  }
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // Swipe between pages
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

  render();
  return {};
}
