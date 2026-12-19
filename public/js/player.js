/* ==========================================================================
   player.js: the background music player.
   --------------------------------------------------------------------------
   There is ONE <audio> element for the whole site, so the music keeps
   playing while she moves between screens. The song list comes from
   content.js → songs. Music starts when she taps "Enter" on screen 3
   (browsers block music that starts on its own).

   Other files use it like this:
     A.player.start()       start the playlist (must happen inside a tap)
     A.player.toggle()      play / pause
     A.player.next() / prev()
     A.player.playIndex(2)  play the 3rd song
     A.player.subscribe(fn) get told whenever something changes
     A.player.cover(i)      the album cover for song i (image or placeholder)

   Volume limiter: the songs play through a limiter, so a song that is
   mastered much louder than the others, or a loud chorus, is pulled down to
   a comfortable level instead of blasting. Quiet parts are left alone.
   ✏️ Settings: LIMITER below (on: false turns it off).
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, fill, toast } = A.util;

  const prep = (list) => (list || []).map((s) => Object.assign({}, s, { reason: fill(s.reason || '') }));
  const tracks = prep(C.songs);
  const audio = new Audio();
  audio.preload = 'none';

  /* ✏️ The volume limiter.
       threshold: how loud (in dB, 0 = the loudest a file can be) the music
                  may get before it is held back. -18 holds back more
                  (everything more even), -10 less (only the loudest bits).
       ratio:     how firmly it holds back (20 = like a hard ceiling).
       knee:      how gently it starts holding back (dB).
       attack / release: how fast it reacts and lets go (seconds).
     Anything quieter than the threshold plays exactly as before.         */
  const LIMITER = { on: true, threshold: -14, knee: 10, ratio: 12, attack: 0.005, release: 0.3 };
  let lim = null;   // { ctx, comp, out } once set up (on her first tap)
  /** Route the music through the limiter. Runs once, inside a tap. */
  function setUpLimiter() {
    if (lim || !LIMITER.on) return;
    // Opened by double-clicking index.html (file://): the browser would mute
    // music that goes through the limiter, so play it plainly there.
    if (location.protocol === 'file:') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { LIMITER.on = false; return; }
    try {
      const ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = LIMITER.threshold;
      comp.knee.value = LIMITER.knee;
      comp.ratio.value = LIMITER.ratio;
      comp.attack.value = LIMITER.attack;
      comp.release.value = LIMITER.release;
      // Browsers add an automatic boost ("make-up gain") after a compressor,
      // which would make quiet songs LOUDER. `out` takes that boost back off.
      const out = ctx.createGain();
      out.gain.value = 0.45;   // close estimate until it is measured exactly
      ctx.createMediaElementSource(audio).connect(comp);
      comp.connect(out);
      out.connect(ctx.destination);
      lim = { ctx, comp, out };
      player.limiter = out;
      measureBoost().then((g) => { if (g) out.gain.value = 1 / g; }).catch(() => {});
    } catch (e) { LIMITER.on = false; }   // not supported: plain playback, no limiter
  }
  /** How much the browser's compressor boosts a quiet sound (silently, in a
      quick offline test run with the same settings). */
  async function measureBoost() {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return 0;
    const rate = 22050, n = rate / 2;
    const off = new OAC(1, n, rate);
    const buf = off.createBuffer(1, n, rate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = 0.01 * Math.sin(2 * Math.PI * 440 * i / rate);   // -40 dB: well below the threshold
    const src = off.createBufferSource(); src.buffer = buf;
    const comp = off.createDynamicsCompressor();
    ['threshold', 'knee', 'ratio', 'attack', 'release'].forEach((k) => { comp[k].value = LIMITER[k]; });
    src.connect(comp); comp.connect(off.destination); src.start();
    const res = (await off.startRendering()).getChannelData(0);
    let a = 0, b = 0;
    for (let i = n >> 1; i < n; i++) { a += res[i] * res[i]; b += d[i] * d[i]; }   // the settled second half
    const g = Math.sqrt(a / b);
    return g > 0.5 && g < 20 ? g : 0;
  }
  /** The limiter's engine can be paused by the phone (e.g. after a call): wake it. */
  function wakeLimiter() {
    if (lim && lim.ctx.state !== 'running') lim.ctx.resume().catch(() => {});
  }
  audio.addEventListener('play', wakeLimiter);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !audio.paused) wakeLimiter(); });

  let index = 0;          // which song is selected
  let started = false;    // has the music been started at least once?
  let failStreak = 0;     // how many songs failed to load in a row
  const subs = new Set(); // functions to call when the state changes

  /** A song can play only if it has an audio file (src). */
  const playable = (t) => !!(t && t.src && String(t.src).trim() !== '');

  /** The current state, sent to every subscriber. */
  function state() {
    return {
      index,
      track: tracks[index],
      playing: !audio.paused && !audio.ended,
      progress: audio.duration ? audio.currentTime / audio.duration : 0,
      started,
    };
  }
  function emit() { const s = state(); subs.forEach((fn) => fn(s)); }

  /** Select song number i and load its file. Returns false if it has none. */
  function load(i) {
    index = (i + tracks.length) % tracks.length;
    const t = tracks[index];
    if (!playable(t)) { audio.removeAttribute('src'); audio.load(); emit(); return false; }
    audio.src = t.src;
    setLockScreenInfo(t);
    emit();
    return true;
  }

  /** Song title + controls on the phone's lock screen. */
  function setLockScreenInfo(t) {
    if (!('mediaSession' in navigator)) return;
    try {
      const artwork = t.cover ? [{ src: new URL(t.cover, location.href).href, sizes: '512x512' }] : [];
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || '', album: 'Our songs', artwork });
      navigator.mediaSession.setActionHandler('previoustrack', () => player.prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => player.next());
      navigator.mediaSession.setActionHandler('play', () => audio.play());
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    } catch (e) { /* not supported */ }
  }

  function tryPlay() {
    setUpLimiter();
    wakeLimiter();
    const p = audio.play();
    if (p && p.catch) p.catch(() => emit());
  }

  /** Gently raise the volume when the music starts. */
  let fadeId = 0;
  function fadeIn() {
    clearInterval(fadeId);
    audio.volume = 0;
    let v = 0;
    fadeId = setInterval(() => {
      v = Math.min(1, v + 0.05);
      audio.volume = v;
      if (v >= 1) clearInterval(fadeId);
    }, 80);
  }

  /** Move to the next (dir = 1) or previous (dir = -1) song that has a file. */
  function step(dir) {
    if (!tracks.length) return;
    for (let n = 1; n <= tracks.length; n++) {
      const i = (index + dir * n + tracks.length * n) % tracks.length;
      if (playable(tracks[i])) {
        load(i);
        if (started) tryPlay();
        return;
      }
    }
    load(index + dir); // nothing playable: just move the highlight
  }

  audio.addEventListener('play', emit);
  audio.addEventListener('pause', emit);
  audio.addEventListener('playing', () => { failStreak = 0; emit(); });
  audio.addEventListener('ended', () => player.next());  // playlist loops
  audio.addEventListener('error', () => {
    if (!audio.getAttribute('src')) return;
    const bad = audio.getAttribute('src');
    console.warn(`Song not found or can't be played: ${bad} (check the file in public/${bad})`);
    failStreak++;
    if (failStreak < tracks.length) player.next();
    else { toast(`Could not load the songs. Is "${bad}" in the audio folder?`, 7000); emit(); }
  });
  let lastTick = 0;
  audio.addEventListener('timeupdate', () => {
    const now = performance.now();
    if (now - lastTick > 400) { lastTick = now; emit(); }
  });

  /* ✏️ Placeholder cover colours (used when a song has no cover image yet) */
  const COVER_COLORS = [['#F0568C', '#C2185B'], ['#FF8A4C', '#F0568C'], ['#F6C026', '#FF8A4C'], ['#B07CE8', '#F0568C'], ['#5FB98A', '#2E8B6E'], ['#6FA8E8', '#B07CE8']];

  /**
   * The album cover for song i, as an element.
   * Uses the song's `cover` image from content.js, or a placeholder
   * (coloured square with a little vinyl record) if there is none.
   */
  function cover(i, cls = '') {
    const t = tracks[i] || {};
    const box = document.createElement('span');
    box.className = `cover ${cls}`;
    box.setAttribute('aria-hidden', 'true');
    const [c1, c2] = COVER_COLORS[i % COVER_COLORS.length];
    const placeholder = () => {
      box.classList.add('cover-ph');
      box.style.setProperty('--c1', c1);
      box.style.setProperty('--c2', c2);
      box.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="24" cy="20" r="13" fill="#2A1520" opacity=".9"/><circle cx="24" cy="20" r="10" fill="none" stroke="#fff" stroke-opacity=".12"/><circle cx="24" cy="20" r="7" fill="none" stroke="#fff" stroke-opacity=".12"/><circle cx="24" cy="20" r="4" fill="#fff" fill-opacity=".85"/><circle cx="24" cy="20" r="1" fill="#2A1520"/><path d="M8 27V14l8-2v11" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="27" r="2.5" fill="#fff"/><circle cx="14.5" cy="23" r="2.5" fill="#fff"/></svg>';
    };
    if (t.cover) {
      const img = document.createElement('img');
      img.src = t.cover;
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => { img.remove(); placeholder(); }; // file missing → placeholder
      box.append(img);
    } else placeholder();
    return box;
  }

  const player = {
    tracks,
    cover,
    subscribe(fn) { subs.add(fn); fn(state()); return () => subs.delete(fn); },
    /** Start the playlist. Must be called inside a tap handler. */
    start() {
      if (started) return;
      started = true;
      const first = tracks.findIndex(playable);
      if (first === -1) { emit(); return; }
      load(first);
      fadeIn();
      tryPlay();
    },
    /** Play song i (or pause/resume it if it is already the current one). */
    playIndex(i) {
      started = true;
      if (i === index && audio.getAttribute('src')) { player.toggle(); return; }
      if (!load(i)) { toast('No audio file for this song yet.'); return; }
      audio.volume = 1;
      tryPlay();
    },
    toggle() {
      started = true;
      if (!audio.getAttribute('src')) {
        const i = playable(tracks[index]) ? index : tracks.findIndex(playable);
        if (i === -1) { toast('Add audio files in content.js to hear the songs.'); return; }
        load(i);
      }
      if (audio.paused) tryPlay(); else audio.pause();
    },
    next() { step(1); },
    prev() {
      if (audio.currentTime > 3) { audio.currentTime = 0; return; } // restart the song first
      step(-1);
    },
  };
  A.player = player;
})(window.Anniv = window.Anniv || {});
