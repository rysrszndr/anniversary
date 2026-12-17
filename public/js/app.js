/* ==========================================================================
   app.js: starts everything and moves between screens.
   --------------------------------------------------------------------------
   Screen order:
     1 passcode → 2 face → 3 match → 4 hub → rooms (5–10, any order)
     → 11 letter (only after all 6 rooms are opened)

   The address bar shows the screen (#/hub, #/garden, …) so the phone's back
   button works. Add ?reset to the address to forget all progress.

   ✏️ To rename a room or change its icon/colour, edit ROOMS below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, $$, fill, pick, store, session, resetAll, paintIcons, icon, toast, stagger, deal, burstAt, replay } = A.util;
  const player = A.player;

  /* ---- ?reset in the address bar: start over (handy while testing) ---- */
  if (new URLSearchParams(location.search).has('reset')) {
    resetAll();
    history.replaceState(null, '', location.pathname);
  }

  /* ---- Fill simple texts: any element with data-bind="path.in.content" ---- */
  $$('[data-bind]').forEach((el) => { el.textContent = fill(pick(el.dataset.bind) || ''); });
  paintIcons();

  /* ✏️ The six rooms on the hub: id (don't change), label, icon, tile colour */
  const ROOMS = [
    { id: 'songs', label: 'Our songs', icon: 'music', tint: '#F9D9E3' },
    { id: 'photos', label: 'Photos', icon: 'photo', tint: '#FFE6D5' },
    { id: 'quiz', label: 'The quiz', icon: 'quiz', tint: '#EDE0FA' },
    { id: 'garden', label: 'Our garden', icon: 'flower', tint: '#FFF1C7' },
    { id: 'jar', label: 'Reason jar', icon: 'jar', tint: '#DDF0E4' },
    { id: 'spicy', label: 'Spicy corner', icon: 'flame', tint: '#F6CCD5' },
  ];
  const ROOM_IDS = ROOMS.map((r) => r.id);

  /* ---- Which rooms has she opened? (remembered on her phone) ---- */
  const opened = new Set(store.get('opened', []));
  const allOpened = () => ROOM_IDS.every((id) => opened.has(id));
  function markOpened(id) {
    if (opened.has(id)) return;
    const before = allOpened();
    opened.add(id);
    store.set('opened', Array.from(opened));
    if (!before && allOpened()) store.set('letterJustUnlocked', true);  // celebrate on the hub
  }

  /* ======================================================================
     Router: shows one screen at a time
     ====================================================================== */
  const screens = {};
  $$('.screen').forEach((el) => { screens[el.dataset.screen] = el; });
  const hooks = {};     // screen name → { show(), hide() } from each screen's file
  let current = null;

  /** Go to a screen by name, e.g. go('hub'). replace = don't add a history step. */
  function go(name, { replace = false } = {}) {
    const hash = '#/' + name;
    if (location.hash === hash) { render(); return; }
    if (replace) { history.replaceState(null, '', hash); render(); }
    else location.hash = hash;
  }

  /** Decide which screen she is allowed to see (no skipping ahead). */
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

  /** Show the screen named in the address bar. */
  /* ======================================================================
     Room pop-ups: "what's in this room" (✏️ text: content.js → intros)
     Shown the first time she opens each room (or every time, if
     intros.everyVisit is true). The ⓘ next to the room's name shows it again.
     ====================================================================== */
  const INTROS = C.intros || {};
  const introBox = $('#introOverlay');
  let introFor = null, introTimer = null;

  function showIntro(name) {
    const it = INTROS[name];
    if (!it) return;
    introFor = name;
    $('#introEmoji').textContent = it.emoji || '♡';
    $('#introTitle').textContent = fill(it.title || '');
    $('#introText').textContent = fill(it.text || '');
    $('#introOk').textContent = fill(INTROS.button || "Let's go ♡");
    introBox.classList.remove('closing');
    introBox.hidden = false;
    A.sfx.play('pop');
    setTimeout(() => A.sfx.play('sparkle'), 180);
    $('#introCard').focus({ preventScroll: true });
    store.set(`intro.${name}`, true);
  }
  function closeIntro(instant) {
    clearTimeout(introTimer);
    if (introBox.hidden) return;
    const back = introFor;
    introFor = null;
    if (instant) { introBox.hidden = true; return; }
    introBox.classList.add('closing');
    A.sfx.play('tap');
    setTimeout(() => {
      introBox.hidden = true;
      introBox.classList.remove('closing');
      const h1 = screens[back] && screens[back].querySelector('h1');
      if (h1 && current === back) h1.focus({ preventScroll: true });
    }, 300);
  }
  /** Called on every screen change: pop up after the room has faded in. */
  function maybeIntro(name) {
    closeIntro(true);
    if (!INTROS[name] || (!INTROS.everyVisit && store.get(`intro.${name}`, false))) return;
    introTimer = setTimeout(() => { if (current === name) showIntro(name); }, 650);
  }
  $('#introOk').addEventListener('click', () => closeIntro());
  $('#introBackdrop').addEventListener('click', () => closeIntro());
  introBox.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeIntro(); });
  // the ⓘ button next to each room's name
  Object.keys(screens).forEach((name) => {
    const el = screens[name];
    if (!INTROS[name] || !el.classList.contains('room')) return;
    const stack = el.querySelector('.stack');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'intro-btn';
    btn.dataset.sfx = 'none';
    btn.setAttribute('aria-label', 'What is this room?');
    btn.innerHTML = '<span aria-hidden="true">i</span>';
    btn.addEventListener('click', () => showIntro(name));
    stack.prepend(btn);
  });

  /* ======================================================================
     Screens that don't scroll: passcode, face check, match card and hub.
     They stay still (no scrolling, no bounce); the rooms and the letter
     scroll as normal. If a locked screen ever doesn't fit (a very small
     phone, or the passcode hint showing), scrolling stays on for it so
     nothing is cut off. ✏️ Add or remove screen names in NO_SCROLL.
     ====================================================================== */
  const NO_SCROLL = ['passcode', 'face', 'match', 'hub'];
  function fitLock() {
    const root = document.documentElement;
    root.classList.remove('no-scroll');
    if (!NO_SCROLL.includes(current)) return;
    if (root.scrollHeight <= window.innerHeight + 1) root.classList.add('no-scroll');
  }
  window.addEventListener('resize', fitLock);
  if (window.ResizeObserver) new ResizeObserver(fitLock).observe($('#main'));

  function render() {
    const wanted = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'passcode';
    const name = guard(wanted);
    if (name !== wanted) history.replaceState(null, '', '#/' + name);
    if (current === name) return;

    if (current) {
      screens[current].classList.remove('active');
      if (hooks[current] && hooks[current].hide) hooks[current].hide();
    }
    current = name;
    const el = screens[name];
    el.classList.add('active');

    const isRoom = ROOM_IDS.includes(name);
    $('#topbar').hidden = !(isRoom || name === 'hub');
    $('#backBtn').hidden = !isRoom;
    const dark = name === 'spicy';
    document.body.classList.toggle('theme-wine', dark);
    $('meta[name="theme-color"]').content = dark ? '#3A1A28' : '#FFF0F4';
    document.body.dataset.screen = name;

    if (isRoom) markOpened(name);
    if (hooks[name] && hooks[name].show) hooks[name].show();
    // Entrance: the screen fades in, its parts drift up one by one (stagger),
    // and card grids (data-enter="deal") fly in and settle into place.
    // ✏️ Speeds are in styles.css → "Entrances".
    stagger(el.querySelector('.stack'));
    el.querySelectorAll('[data-enter="deal"]').forEach((c) => deal(c));
    window.scrollTo(0, 0);
    fitLock();
    const h1 = el.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
    maybeIntro(name);
  }
  window.addEventListener('hashchange', render);

  /* ======================================================================
     Hub (screen 4)
     ====================================================================== */
  function buildHub() {
    $('#tiles').replaceChildren(...ROOMS.map((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.dataset.room = r.id;
      b.style.setProperty('--tint', r.tint);
      const ic = document.createElement('span'); ic.className = 'tile-icon'; ic.append(icon(r.icon));
      const lb = document.createElement('span'); lb.className = 'tile-label'; lb.textContent = r.label;
      const ck = document.createElement('span'); ck.className = 'tile-check'; ck.setAttribute('aria-hidden', 'true'); ck.append(icon('check'));
      b.append(ic, lb, ck);
      b.addEventListener('click', () => go(r.id));
      return b;
    }));

    // The letter card: locked until all six rooms are opened
    const card = $('#letterCard');
    card.addEventListener('click', () => {
      if (allOpened()) { A.sfx.play('chime'); go('letter'); return; }
      A.sfx.play('error');
      replay(card, 'shake');
      const left = ROOMS.filter((r) => !opened.has(r.id)).map((r) => r.label);
      toast(`Still sealed. Open ${left.length === 1 ? left[0] : left.length + ' more rooms'} first.`);
    });
  }

  /** Refresh the ticks on the tiles and the letter progress bar. */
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
      setTimeout(() => {
        replay(card, 'celebrate');
        A.sfx.play('fanfare');
        burstAt(card, { count: 26 });
        toast('💌 The letter is unlocked!', 3500);
      }, 500);
    }
  }
  hooks.hub = { show: updateHub };

  /* ======================================================================
     Top bar: back button, sound-effects button, music pill
     ====================================================================== */
  $('#backBtn').addEventListener('click', () => go('hub'));
  $('#pillToggle').addEventListener('click', () => player.toggle());
  $('#pillTitle').addEventListener('click', () => go('songs'));
  let pillCover = -1;
  player.subscribe((s) => {
    if (`${s.mode}${s.index}` !== pillCover) {           // tiny round cover in the pill
      pillCover = `${s.mode}${s.index}`;
      $('#pillCover').replaceChildren(player.cover(s.index));
    }
    const btn = $('#pillToggle');
    btn.replaceChildren(icon(s.playing ? 'pause' : 'play'));
    btn.setAttribute('aria-label', s.playing ? 'Pause music' : 'Play music');
    $('#musicPill').classList.toggle('playing', s.playing);
    $('#pillText').textContent = s.track ? s.track.title : 'Music';
  });
  /** Sound effects on/off button. */
  function paintSfx() {
    const b = $('#sfxToggle');
    b.replaceChildren(icon(A.sfx.enabled ? 'soundOn' : 'soundOff'));
    b.setAttribute('aria-label', A.sfx.enabled ? 'Turn sound effects off' : 'Turn sound effects on');
    b.setAttribute('aria-pressed', String(!A.sfx.enabled));
  }
  $('#sfxToggle').addEventListener('click', () => { A.sfx.toggle(); paintSfx(); });
  paintSfx();

  /* ======================================================================
     Start every screen
     ====================================================================== */
  hooks.passcode = A.initPasscode({
    code: C.passcode,
    hint: fill(C.passcodeHint),
    onUnlock() {
      session.set('unlocked', '1');
      if (store.get('scanned', false)) {
        // Coming back later: skip the face check, straight to the hub
        session.set('entered', '1');
        player.start();               // still inside the Unlock tap, so music may start
        setTimeout(() => go('hub', { replace: true }), 700);
      } else {
        setTimeout(() => go('face', { replace: true }), 700);
      }
    },
  });
  hooks.match = A.initMatch({
    onEnter() {
      player.start();                 // first real tap: allowed to start the music
      A.sfx.play('chime');
      session.set('entered', '1');
      store.set('scanned', true);
      go('hub', { replace: true });
    },
    onRetake() { go('face', { replace: true }); },
  });
  hooks.face = A.initFace({
    onDone(result) {
      hooks.match.setResult(result);
      go('match', { replace: true });
    },
  });
  hooks.songs = A.initSongs();
  hooks.photos = A.initPhotos();
  hooks.quiz = A.initQuiz({ onExit: () => go('hub') });
  hooks.garden = A.initGarden();
  hooks.jar = A.initJar();
  hooks.spicy = A.initSpicy();
  hooks.letter = A.initLetter({ onHub: () => go('hub') });

  /* ---- Soft floating hearts in the background of every screen ---- */
  const ambient = document.createElement('div');
  ambient.className = 'ambient';
  ambient.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 12; i++) {
    const sp = document.createElement('span');
    sp.textContent = i % 3 ? '♥' : '✦';
    sp.style.cssText = `--x:${(i * 8.3 + Math.random() * 6).toFixed(1)}%;--t:${(14 + Math.random() * 12).toFixed(1)}s;--del:${(-Math.random() * 20).toFixed(1)}s;--s:${(0.6 + Math.random() * 0.9).toFixed(2)}`;
    ambient.append(sp);
  }
  $('#app').prepend(ambient);

  buildHub();
  render();
  document.documentElement.classList.add('ready');      // fades the page in
})(window.Anniv = window.Anniv || {});
