/* ==========================================================================
   sfx.js: sound effects (taps, chimes, pops, whooshes).
   --------------------------------------------------------------------------
   Every sound is generated in the browser (Web Audio), so there are no
   sound files to manage. To play one anywhere:   A.sfx.play('chime')

   Available sounds: tap, key, chime, error, shutter, whoosh, pop, sparkle,
   flip, paper, correct, wrong, thud, rise, reveal, open, type, fanfare

   ✏️ To change the overall loudness, edit VOLUME below.
   ✏️ To turn sounds off by default, set soundEffects: false in content.js.
   She can also mute them with the speaker button in the top bar.
   Note: an iPhone in silent mode mutes these sounds (the music still plays).
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, store } = A.util;

  const VOLUME = 0.32;               // 0 = silent, 1 = loudest
  let ctx = null;                    // the audio engine (created on first tap)
  let master = null;                 // master volume knob
  let noiseBuf = null;               // a reusable buffer of white noise
  let enabled = store.get('sfxOn', C.soundEffects !== false);

  /** Create the audio engine. Browsers only allow this after a tap. */
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = VOLUME;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /**
   * One musical "blip".
   * freq = pitch in Hz, dur = seconds, type = 'sine' | 'triangle' | 'square',
   * vol = 0..1, at = delay in seconds, slide = pitch to glide to (optional).
   */
  function tone(freq, dur, { type = 'sine', vol = 0.5, at = 0, slide = null, attack = 0.005 } = {}) {
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  /**
   * A puff of filtered noise (for swooshes, paper, camera shutter).
   * from/to = filter pitch sweep in Hz, q = how "whistly" it sounds.
   */
  function noise(dur, { vol = 0.4, at = 0, from = 1200, to = 1200, q = 1, type = 'bandpass' } = {}) {
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  /* ---- The sound library. ✏️ Tweak pitches/lengths here if you like. ---- */
  const SOUNDS = {
    tap: () => tone(660, 0.07, { type: 'triangle', vol: 0.25, slide: 520 }),
    key: () => tone(520 + Math.random() * 120, 0.06, { type: 'sine', vol: 0.3 }),
    chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.32, at: i * 0.08 })),
    error: () => { tone(220, 0.14, { type: 'square', vol: 0.08 }); tone(175, 0.2, { type: 'square', vol: 0.08, at: 0.12 }); },
    shutter: () => { noise(0.05, { vol: 0.6, from: 4000, to: 2000 }); noise(0.08, { vol: 0.4, at: 0.07, from: 2500, to: 1200 }); },
    whoosh: () => noise(0.7, { vol: 0.35, from: 300, to: 1800, q: 0.7 }),
    pop: () => { tone(900, 0.12, { vol: 0.35, slide: 300 }); tone(1600, 0.08, { vol: 0.1, at: 0.02 }); },
    sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.25, { vol: 0.12, at: 0.05 + i * 0.06 })),
    flip: () => noise(0.18, { vol: 0.3, from: 800, to: 3000, q: 0.8 }),
    paper: () => { noise(0.12, { vol: 0.3, from: 2500, to: 4000, q: 0.6 }); noise(0.15, { vol: 0.25, at: 0.1, from: 3000, to: 1800, q: 0.6 }); },
    correct: () => { tone(784, 0.18, { type: 'triangle', vol: 0.3 }); tone(1175, 0.35, { type: 'triangle', vol: 0.3, at: 0.1 }); },
    wrong: () => tone(330, 0.25, { type: 'sine', vol: 0.25, slide: 220 }),
    thud: () => { tone(140, 0.16, { vol: 0.45, slide: 70 }); noise(0.1, { vol: 0.15, from: 400, to: 200, type: 'lowpass' }); },
    rise: () => tone(300, 0.6, { type: 'sine', vol: 0.25, slide: 900, attack: 0.05 }),
    reveal: () => { tone(392, 0.4, { type: 'triangle', vol: 0.25 }); tone(587, 0.6, { type: 'triangle', vol: 0.25, at: 0.12 }); noise(0.5, { vol: 0.12, from: 2000, to: 6000 }); },
    open: () => { noise(0.4, { vol: 0.3, from: 600, to: 2400, q: 0.7 }); SOUNDS.chime(); },
    type: () => noise(0.025, { vol: 0.12, from: 3000, to: 2500, q: 2 }),
    fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.9 : 0.22, { type: 'triangle', vol: 0.3, at: [0, 0.12, 0.24, 0.36, 0.55, 0.67][i] })),
  };

  /* ---- Rising tone while she presses and holds (spicy corner) ---- */
  let holdOsc = null, holdGain = null;
  function holdStart() {
    if (!enabled || !ensure()) return;
    holdStop();
    holdOsc = ctx.createOscillator();
    holdGain = ctx.createGain();
    holdOsc.type = 'sine';
    holdOsc.frequency.setValueAtTime(220, ctx.currentTime);
    holdOsc.frequency.linearRampToValueAtTime(660, ctx.currentTime + 1.3);
    holdGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    holdGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.1);
    holdOsc.connect(holdGain).connect(master);
    holdOsc.start();
  }
  function holdStop() {
    if (!holdOsc) return;
    const t = ctx.currentTime;
    holdGain.gain.cancelScheduledValues(t);
    holdGain.gain.setValueAtTime(holdGain.gain.value, t);
    holdGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    holdOsc.stop(t + 0.1);
    holdOsc = null;
  }

  A.sfx = {
    /** Play a sound by name, e.g. A.sfx.play('pop'). Safe to call anytime. */
    play(name) {
      if (!enabled || !SOUNDS[name]) return;
      try { if (ensure()) SOUNDS[name](); } catch (e) { /* audio not available */ }
    },
    holdStart, holdStop,
    /** Turn sound effects on/off (remembered on her phone). */
    toggle() { enabled = !enabled; store.set('sfxOn', enabled); if (enabled) this.play('tap'); return enabled; },
    get enabled() { return enabled; },
    /** Wake the audio engine on the first tap (needed on iPhone). */
    unlock() { if (enabled) ensure(); },
  };

  /* Any button WITHOUT a data-sfx attribute gets the soft "tap" sound.
     Buttons with data-sfx="none" are silent here because their own
     screen plays a more specific sound (e.g. the keypad, the jar).      */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, a.track-link');
    if (!b || b.disabled || b.hasAttribute('data-sfx')) return;
    A.sfx.play('tap');
  });
  document.addEventListener('pointerdown', () => A.sfx.unlock(), { once: true, passive: true });
})(window.Anniv = window.Anniv || {});
