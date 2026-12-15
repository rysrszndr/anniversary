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
     A.player.enterSpicy()  pause our songs and play the spicy playlist
     A.player.leaveSpicy()  go back to our songs, where they left off

   Two playlists:
     main  = content.js → songs        (everywhere)
     spicy = content.js → spicy.songs  (only inside the spicy corner)
   When she opens the spicy corner, the current song fades out and a random
   spicy song starts. When she leaves, our song comes back from the exact
   spot where it stopped (and only plays on if it was playing before).
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, fill, toast } = A.util;

  const prep = (list) => (list || []).map((s) => Object.assign({}, s, { reason: fill(s.reason || '') }));
  const LISTS = { main: prep(C.songs), spicy: prep(C.spicy && C.spicy.songs) };
  let mode = 'main';      // which playlist is active: 'main' or 'spicy'
  let tracks = LISTS.main;
  let saved = null;       // where our song was when she entered the spicy corner
  const audio = new Audio();
  audio.preload = 'none';

  let index = 0;          // which song is selected
  let started = false;    // has the music been started at least once?
  let failStreak = 0;     // how many songs failed to load in a row
  const subs = new Set(); // functions to call when the state changes

  /** A song can play only if it has an audio file (src). */
  const playable = (t) => !!(t && t.src && String(t.src).trim() !== '');

  /** The current state, sent to every subscriber. */
  function state() {
    return {
      mode,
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
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || '', album: mode === 'spicy' ? 'Spicy corner' : 'Our songs', artwork });
      navigator.mediaSession.setActionHandler('previoustrack', () => player.prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => player.next());
      navigator.mediaSession.setActionHandler('play', () => audio.play());
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    } catch (e) { /* not supported */ }
  }

  function tryPlay() {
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
  /** Gently lower the volume, then pause. (iPhones ignore volume: it just pauses.) */
  function fadeOutThen(done) {
    clearInterval(fadeId);
    if (audio.paused) { done(); return; }
    let v = audio.volume;
    fadeId = setInterval(() => {
      v = Math.max(0, v - 0.1);
      audio.volume = v;
      if (v <= 0) { clearInterval(fadeId); audio.pause(); done(); }
    }, 40);
  }

  /** Switch to playlist 'main' or 'spicy' (just the list, nothing plays). */
  function useList(name) {
    mode = name;
    tracks = LISTS[name];
    player.tracks = tracks;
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
    failStreak++;
    if (failStreak < tracks.length) player.next();
    else { toast('Could not load the songs.'); emit(); }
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
  function cover(i, cls = '', list = mode) {
    const t = LISTS[list][i] || {};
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
    mainTracks: LISTS.main,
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

    /** Spicy corner opened: fade our song out, play a random spicy song. */
    enterSpicy() {
      if (mode === 'spicy') return;
      saved = {
        index,
        time: audio.currentTime || 0,
        wasPlaying: !audio.paused && !audio.ended,
        hadSrc: !!audio.getAttribute('src'),
      };
      const myTurn = ++switchTurn;
      fadeOutThen(() => {
        if (myTurn !== switchTurn) return;          // she already left again
        useList('spicy');
        const ok = tracks.map((t, i) => (playable(t) ? i : -1)).filter((i) => i >= 0);
        if (!ok.length) { audio.removeAttribute('src'); audio.load(); emit(); return; }   // no spicy songs yet: silence
        started = true;
        load(ok[Math.floor(Math.random() * ok.length)]);
        fadeIn();
        tryPlay();
      });
    },

    /** Left the spicy corner: our song comes back where it left off. */
    leaveSpicy() {
      if (mode !== 'spicy' && !saved) return;
      const back = saved;
      saved = null;
      const myTurn = ++switchTurn;
      fadeOutThen(() => {
        if (myTurn !== switchTurn) return;
        useList('main');
        if (!back || !back.hadSrc) { index = back ? back.index : 0; audio.removeAttribute('src'); audio.load(); emit(); return; }
        load(back.index);
        // jump to where it stopped once the file is ready
        audio.addEventListener('loadedmetadata', () => { try { audio.currentTime = back.time; } catch (e) { /* ignore */ } }, { once: true });
        if (back.wasPlaying) { fadeIn(); tryPlay(); }
      });
    },
  };
  let switchTurn = 0;   // cancels a half-finished switch if she goes in and out quickly
  A.player = player;
})(window.Anniv = window.Anniv || {});
