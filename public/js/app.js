import { C, $, $$, fill, pick, store, session, resetAll, paintIcons, icon, toast } from './util.js';
import { player } from './player.js';
import { initPasscode } from './passcode.js';
import { initFace, initMatch } from './camera.js';
import { initSongs } from './songs.js';
import { initPhotos } from './photos.js';
import { initQuiz } from './quiz.js';
import { initGarden } from './garden.js';
import { initJar } from './jar.js';
import { initSpicy } from './spicy.js';
import { initLetter } from './letter.js';

/* ---- Creator helper: open the site with ?reset to start over ---- */
const params = new URLSearchParams(location.search);
if (params.has('reset')) {
  resetAll();
  history.replaceState(null, '', location.pathname);
}

/* ---- Fill simple text bindings ---- */
$$('[data-bind]').forEach((el) => { el.textContent = fill(pick(el.dataset.bind) ?? ''); });
paintIcons();

export const ROOMS = [
  { id: 'songs', label: 'Our songs', icon: 'music', tint: '#F9D9E3' },
  { id: 'photos', label: 'Photos', icon: 'photo', tint: '#FFE6D5' },
  { id: 'quiz', label: 'The quiz', icon: 'quiz', tint: '#EDE0FA' },
  { id: 'garden', label: 'Our garden', icon: 'flower', tint: '#FFF1C7' },
  { id: 'jar', label: 'Reason jar', icon: 'jar', tint: '#DDF0E4' },
  { id: 'spicy', label: 'Spicy corner', icon: 'flame', tint: '#F6CCD5' },
];
const ROOM_IDS = ROOMS.map((r) => r.id);

/* ---- Progress state ---- */
const opened = new Set(store.get('opened', []));
const allOpened = () => ROOM_IDS.every((id) => opened.has(id));
function markOpened(id) {
  if (opened.has(id)) return;
  const before = allOpened();
  opened.add(id);
  store.set('opened', [...opened]);
  if (!before && allOpened()) {
    store.set('letterJustUnlocked', true);
  }
}

/* ---- Router (hash based, so the phone's back button works) ---- */
const screens = {};
$$('.screen').forEach((el) => { screens[el.dataset.screen] = el; });
const hooks = {};      // screen name -> { show(), hide() }
let current = null;

export function go(name, { replace = false } = {}) {
  const hash = '#/' + name;
  if (location.hash === hash) { render(); return; }
  if (replace) history.replaceState(null, '', hash);
  else location.hash = hash;
  if (replace) render();
}

function guard(name) {
  const unlocked = session.get('unlocked') === '1';
  const entered = session.get('entered') === '1';
  if (!screens[name]) name = 'passcode';
  if (!unlocked) return 'passcode';
  if (name === 'passcode') return entered ? 'hub' : 'face';
  if (!entered && !['face', 'match'].includes(name)) return 'face';
  if (name === 'match' && !hooks.match.ready()) return 'face';
  if (name === 'letter' && !allOpened()) return 'hub';
  return name;
}

function render() {
  const wanted = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'passcode';
  const name = guard(wanted);
  if (name !== wanted) { history.replaceState(null, '', '#/' + name); }
  if (current === name) return;

  if (current) { screens[current].classList.remove('active'); hooks[current]?.hide?.(); }
  current = name;
  const el = screens[name];
  el.classList.add('active');

  const isRoom = ROOM_IDS.includes(name);
  $('#topbar').hidden = !(isRoom || name === 'hub');
  $('#backBtn').hidden = !isRoom;
  const dark = name === 'spicy';
  document.body.classList.toggle('theme-wine', dark);
  $('meta[name="theme-color"]').content = dark ? '#3A1A28' : '#FFF0F4';

  if (isRoom) markOpened(name);
  hooks[name]?.show?.();
  window.scrollTo(0, 0);
  el.querySelector('h1')?.focus({ preventScroll: true });
}
window.addEventListener('hashchange', render);

/* ---- Hub ---- */
function buildHub() {
  const tiles = $('#tiles');
  tiles.replaceChildren(...ROOMS.map((r) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile';
    b.dataset.room = r.id;
    b.style.setProperty('--tint', r.tint);
    b.append(
      Object.assign(document.createElement('span'), { className: 'tile-icon' }),
      Object.assign(document.createElement('span'), { className: 'tile-label', textContent: r.label }),
      Object.assign(document.createElement('span'), { className: 'tile-check', ariaHidden: 'true' }),
    );
    b.querySelector('.tile-icon').append(icon(r.icon));
    b.querySelector('.tile-check').append(icon('check'));
    b.addEventListener('click', () => go(r.id));
    return b;
  }));
  $('#letterCard').addEventListener('click', () => {
    if (allOpened()) go('letter');
    else {
      const left = ROOMS.filter((r) => !opened.has(r.id)).map((r) => r.label);
      toast(`Still sealed. Open ${left.length === 1 ? left[0] : left.length + ' more rooms'} first.`);
    }
  });
}
function updateHub() {
  $$('.tile').forEach((t) => {
    const done = opened.has(t.dataset.room);
    t.classList.toggle('done', done);
    t.setAttribute('aria-label', `${t.querySelector('.tile-label').textContent}${done ? ', opened' : ''}`);
  });
  const n = ROOM_IDS.filter((id) => opened.has(id)).length;
  const card = $('#letterCard');
  const unlocked = n === ROOM_IDS.length;
  card.classList.toggle('unlocked', unlocked);
  card.setAttribute('aria-disabled', String(!unlocked));
  $('#letterProgressText').textContent = unlocked ? 'Unlocked. Tap to open it.' : `${n} of ${ROOM_IDS.length} opened`;
  $('#letterProgress').style.width = `${(n / ROOM_IDS.length) * 100}%`;
  $('#letterLock').replaceChildren(icon(unlocked ? 'unlock' : 'lock'));
  if (unlocked && store.get('letterJustUnlocked', false)) {
    store.set('letterJustUnlocked', false);
    card.classList.add('celebrate');
    setTimeout(() => toast('💌 The letter is unlocked!', 3500), 400);
  }
}
hooks.hub = { show: updateHub };

/* ---- Music pill (top bar) ---- */
$('#backBtn').addEventListener('click', () => go('hub'));
$('#pillToggle').addEventListener('click', () => player.toggle());
$('#pillTitle').addEventListener('click', () => go('songs'));
player.subscribe((s) => {
  const btn = $('#pillToggle');
  btn.innerHTML = '';
  btn.append(icon(s.playing ? 'pause' : 'play'));
  btn.setAttribute('aria-label', s.playing ? 'Pause music' : 'Play music');
  $('#musicPill').classList.toggle('playing', s.playing);
  $('#pillText').textContent = s.track ? s.track.title : 'Music';
});

/* ---- Screens ---- */
hooks.passcode = initPasscode({
  code: C.passcode,
  hint: fill(C.passcodeHint),
  onUnlock() {
    session.set('unlocked', '1');
    // Returning visitor who already did the face check: straight to the hub.
    if (store.get('scanned', false)) {
      session.set('entered', '1');
      player.start();   // still inside the Unlock tap, so audio is allowed
      setTimeout(() => go('hub', { replace: true }), 650);
    } else {
      setTimeout(() => go('face', { replace: true }), 650);
    }
  },
});
hooks.match = initMatch({
  onEnter() {
    player.start();                 // first real tap: allowed to start audio
    session.set('entered', '1');
    store.set('scanned', true);
    go('hub', { replace: true });
  },
  onRetake() { go('face', { replace: true }); },
});
hooks.face = initFace({
  onDone(result) {
    hooks.match.setResult(result);
    go('match', { replace: true });
  },
});
hooks.songs = initSongs();
hooks.photos = initPhotos();
hooks.quiz = initQuiz({ onExit: () => go('hub') });
hooks.garden = initGarden();
hooks.jar = initJar();
hooks.spicy = initSpicy();
hooks.letter = initLetter({ onHub: () => go('hub') });

buildHub();
render();
