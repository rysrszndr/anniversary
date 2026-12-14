// One <audio> element for the whole site, so music keeps playing across screens.
import { C, fill, toast } from './util.js';

const tracks = (C.songs || []).map((s) => ({ ...s, reason: fill(s.reason) }));
const audio = new Audio();
audio.preload = 'none';

let index = 0;
let started = false;
let failStreak = 0;
const subs = new Set();

const playable = (t) => t && t.src && String(t.src).trim() !== '';

function state() {
  const t = tracks[index];
  return {
    index,
    track: t,
    playing: !audio.paused && !audio.ended,
    progress: audio.duration ? audio.currentTime / audio.duration : 0,
    started,
  };
}
function emit() { const s = state(); subs.forEach((fn) => fn(s)); }

function load(i) {
  index = (i + tracks.length) % tracks.length;
  const t = tracks[index];
  if (!playable(t)) { audio.removeAttribute('src'); audio.load(); emit(); return false; }
  audio.src = t.src;
  setMediaSession(t);
  emit();
  return true;
}

function setMediaSession(t) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || '', album: 'Our songs' });
    navigator.mediaSession.setActionHandler('previoustrack', () => player.prev());
    navigator.mediaSession.setActionHandler('nexttrack', () => player.next());
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
  } catch {}
}

function tryPlay() {
  const p = audio.play();
  if (p && p.catch) p.catch(() => emit());
}

function fadeIn() {
  audio.volume = 0;
  let v = 0;
  const id = setInterval(() => {
    v = Math.min(1, v + 0.05);
    audio.volume = v;
    if (v >= 1) clearInterval(id);
  }, 80);
}

audio.addEventListener('play', emit);
audio.addEventListener('pause', emit);
audio.addEventListener('playing', () => { failStreak = 0; emit(); });
audio.addEventListener('ended', () => player.next());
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

export const player = {
  tracks,
  subscribe(fn) { subs.add(fn); fn(state()); return () => subs.delete(fn); },
  /** Must be called inside a tap handler (browsers block autoplay). */
  start() {
    if (started) return;
    started = true;
    const first = tracks.findIndex(playable);
    if (first === -1) { emit(); return; }
    load(first);
    fadeIn();
    tryPlay();
  },
  playIndex(i) {
    started = true;
    if (i === index && audio.getAttribute('src')) { this.toggle(); return; }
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
    audio.paused ? tryPlay() : audio.pause();
  },
  next() { step(1); },
  prev() {
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    step(-1);
  },
};

function step(dir) {
  if (!tracks.length) return;
  const wasPlaying = !audio.paused || started;
  for (let n = 1; n <= tracks.length; n++) {
    const i = (index + dir * n + tracks.length * n) % tracks.length;
    if (playable(tracks[i])) {
      load(i);
      if (wasPlaying) tryPlay();
      return;
    }
  }
  load(index + dir); // nothing playable: just move the highlight
}
