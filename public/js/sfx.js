/* ==========================================================================
   sfx.js: sound effects, made to feel warm and gentle rather than "gamey".
   --------------------------------------------------------------------------
   Every sound is generated in the browser (Web Audio), so there are no
   sound files to manage. To play one anywhere:   A.sfx.play('chime')

   The palette (all quiet, with a soft room echo):
     • bell    : music-box / celesta notes (chimes, sparkles, celebrations)
     • kalimba : a soft thumb-piano pluck (keypad, right answers)
     • felt    : a muffled felt-piano note (taps, gentle "nope")
     • paper   : paper swoops (a sheet swishing through the air), slides,
                 unfolding, and scratching
     • breath  : airy swishes (page turns, breeze)
   Notes come from a pentatonic scale, so random notes always sound nice.

   Sounds you can play:
     tap, key, chime, error, shutter, whoosh, pop, sparkle, flip, paper,
     correct, wrong, thud, rise, reveal, type, fanfare, lid (jar), scratch,
     and for the letter: seal, open, slide, unfold

   ✏️ Overall loudness: VOLUME.   Room echo: ECHO (0 = dry, 0.5 = big hall).
   ✏️ To turn sounds off by default, set soundEffects: false in content.js.
   She can also mute them with the speaker button in the top bar.
   Note: an iPhone in silent mode mutes these sounds (the music still plays).
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, store } = A.util;

  const VOLUME = 0.9;                // 0 = silent, 1 = loudest
  const ECHO = 0.28;                 // how much soft room echo
  let ctx = null;                    // the audio engine (created on first tap)
  let master = null;                 // everything ends here (volume + soft top end)
  let verb = null;                   // the room echo (a convolver)
  let noiseBuf = null;               // a reusable buffer of white noise
  let enabled = store.get('sfxOn', C.soundEffects !== false);

  // Warm pentatonic notes (Hz): C D E G A over two octaves, plus a few extras
  const N = {
    A3: 220, C4: 261.6, E4: 329.6, F4: 349.2, G4: 392, A4: 440,
    C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, B5: 987.8,
    C6: 1046.5, D6: 1174.7, E6: 1318.5, G6: 1568, A6: 1760, C7: 2093,
  };
  const PENTA = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /** Create the audio engine. Browsers only allow this after a tap. */
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // master volume → gentle low-pass (takes the harsh edge off) → speakers
      const soft = ctx.createBiquadFilter();
      soft.type = 'lowpass'; soft.frequency.value = 7500; soft.Q.value = 0.4;
      master = ctx.createGain();
      master.gain.value = VOLUME;
      master.connect(soft).connect(ctx.destination);
      // white noise, reused by every "paper" and "breath" sound
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // room echo: a made-up "impulse response" of fading, softened noise
      const len = Math.floor(ctx.sampleRate * 1.8);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const x = ir.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < len; i++) {
          last = last * 0.6 + (Math.random() * 2 - 1) * 0.4;           // softened noise
          x[i] = last * Math.pow(1 - i / len, 3.2);
        }
      }
      verb = ctx.createConvolver();
      verb.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = ECHO;
      verb.connect(wet).connect(master);
    }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return ctx;
  }

  /** Send a voice to the speakers, plus some of it to the room echo. */
  function out(node, echo = 1) {
    node.connect(master);
    if (echo > 0) {
      const s = ctx.createGain();
      s.gain.value = echo;
      node.connect(s).connect(verb);
    }
  }

  /** One sine partial with a quick attack and a smooth fade. */
  function partial(freq, t, dur, vol, { attack = 0.004, type = 'sine', echo = 1, slide = null, filter = null } = {}) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + Math.min(dur, 0.12));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o.connect(g);
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = filter; f.Q.value = 0.3;
      node = g.connect(f);
    }
    out(node, echo);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  /* ---------- Instruments ---------- */

  /** Music-box / celesta note: clear, sweet, rings for a while. */
  function bell(freq, { at = 0, vol = 0.12, dur = 1.6, echo = 0.9 } = {}) {
    const t = ctx.currentTime + at;
    partial(freq, t, dur, vol, { echo });
    partial(freq * 2, t, dur * 0.45, vol * 0.28, { echo });
    partial(freq * 3.01, t, dur * 0.22, vol * 0.08, { echo });
  }

  /** Kalimba (thumb piano): a round pluck with a tiny "tine" sparkle on top. */
  function kalimba(freq, { at = 0, vol = 0.16, dur = 0.9, echo = 0.6 } = {}) {
    const t = ctx.currentTime + at;
    partial(freq, t, dur, vol, { attack: 0.003, echo });
    partial(freq * 2.76, t, 0.16, vol * 0.22, { attack: 0.002, echo });
    partial(freq * 5.4, t, 0.06, vol * 0.08, { attack: 0.001, echo: 0 });
  }

  /** Felt piano: muffled and cosy. */
  function felt(freq, { at = 0, vol = 0.12, dur = 0.5, echo = 0.4 } = {}) {
    const t = ctx.currentTime + at;
    partial(freq, t, dur, vol, { type: 'triangle', attack: 0.008, filter: 1400, echo });
    partial(freq * 2, t, dur * 0.4, vol * 0.2, { attack: 0.008, echo });
  }

  /** A soft chord that swells in and out (a little "aaah"). */
  function pad(freqs, { at = 0, vol = 0.035, dur = 1.8, echo = 1 } = {}) {
    const t = ctx.currentTime + at;
    freqs.forEach((f) => [-4, 4].forEach((cents) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f * Math.pow(2, cents / 1200);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      out(o.connect(g), echo);
      o.start(t); o.stop(t + dur + 0.05);
    }));
  }

  /** A short burst of filtered noise (the building block of paper and air). */
  function grain(t, dur, vol, freq, q, type = 'bandpass', echo = 0.25) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.004, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out(src.connect(f).connect(g), echo);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.02);
  }

  /** Paper crinkle: lots of tiny crackles of different brightness. */
  function crinkle(dur, { at = 0, vol = 0.12, density = 60, low = 1600, high = 6500 } = {}) {
    const t0 = ctx.currentTime + at;
    const n = Math.max(3, Math.round(density * dur));
    for (let i = 0; i < n; i++) {
      // crackles bunch up in the middle, like a hand crumpling paper
      const u = Math.random();
      const when = t0 + dur * (0.5 + 0.5 * Math.sin((u - 0.5) * Math.PI)) ;
      grain(when, 0.006 + Math.random() * 0.03, vol * (0.3 + Math.random() * 0.7),
        low + Math.random() * (high - low), 1.5 + Math.random() * 4);
    }
  }

  /** Airy swish: noise through a moving filter, fading in and out. */
  function breath(dur, { at = 0, vol = 0.1, from = 500, to = 2000, q = 0.7, type = 'bandpass', echo = 0.5 } = {}) {
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out(src.connect(f).connect(g), echo);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  /**
   * Paper swoop: a sheet of paper swishing through the air ("fwoosh").
   * The filter sweeps up to `peak` and back down, and the sound moves a
   * little from left to right, so it feels like something passing by.
   */
  function swoop(dur, { at = 0, vol = 0.22, from = 600, peak = 2600, to = 900, q = 1.2, pan = 0.45, echo = 0.35 } = {}) {
    const t = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(from, t);
    bp.frequency.exponentialRampToValueAtTime(peak, t + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = src.connect(bp).connect(g);
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(-pan, t);
      p.pan.linearRampToValueAtTime(pan, t + dur);
      node = node.connect(p);
    }
    out(node, echo);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
  }

  /* ---- The sound library. ✏️ Swap notes/instruments here if you like. ---- */
  const SOUNDS = {
    // any button: a soft felt note, slightly different each time
    tap: () => felt(pick([N.G5, N.A5, N.C6]), { vol: 0.07, dur: 0.28, echo: 0.25 }),
    // passcode keys: kalimba notes that always sound good together
    key: () => kalimba(pick(PENTA.slice(0, 6)), { vol: 0.13 }),
    // something unlocked / good news: a rising music-box arpeggio
    chime: () => [N.C5, N.E5, N.G5, N.B5, N.D6].forEach((f, i) => bell(f, { at: i * 0.085, vol: 0.09 })),
    // gentle "not quite": two soft notes stepping down
    error: () => { felt(N.E5, { vol: 0.1 }); felt(N.C5, { at: 0.14, vol: 0.1, dur: 0.6 }); },
    // camera: a soft mechanical click-clack
    shutter: () => {
      const t = ctx.currentTime;
      grain(t, 0.018, 0.35, 3200, 1.2, 'bandpass', 0.15);
      felt(N.A3, { vol: 0.08, dur: 0.15, echo: 0.1 });
      grain(t + 0.075, 0.025, 0.24, 2200, 1.2, 'bandpass', 0.2);
    },
    // page turn / breeze
    whoosh: () => breath(0.75, { vol: 0.2, from: 350, to: 1600, q: 0.6 }),
    // playful bubble
    pop: () => { const t = ctx.currentTime; partial(N.E5, t, 0.18, 0.09, { slide: N.C6, echo: 0.35 }); },
    // tiny twinkle
    sparkle: () => [N.E6, N.G6, N.C7].forEach((f, i) => bell(f, { at: 0.03 + i * 0.07, vol: 0.035, dur: 0.9 })),
    // a card or photo flipping over
    flip: () => swoop(0.24, { vol: 0.2, from: 1100, peak: 3600, to: 1700, pan: 0.3, echo: 0.2 }),
    // a slip of paper flying past
    paper: () => swoop(0.45, { vol: 0.24, from: 700, peak: 3000, to: 1000 }),
    // rubbing a scratch card: short, soft scratchy strokes
    scratch: () => {
      const t = ctx.currentTime;
      grain(t, 0.05 + Math.random() * 0.03, 0.1, 2600 + Math.random() * 2400, 0.9, 'bandpass', 0.05);
      grain(t + 0.025, 0.04, 0.06, 1500 + Math.random() * 1000, 1.2, 'bandpass', 0.05);
    },
    // right answer: two warm plucks going up
    correct: () => { kalimba(N.G5, { vol: 0.14 }); kalimba(N.C6, { at: 0.11, vol: 0.14, dur: 1.2 }); },
    // wrong answer: a playful little "aww", stepping down
    wrong: () => { felt(N.A4, { vol: 0.11 }); felt(N.F4, { at: 0.16, vol: 0.11, dur: 0.7 }); },
    // planting a seed: a soft pat of soil
    thud: () => {
      const t = ctx.currentTime;
      partial(150, t, 0.16, 0.16, { slide: 80, echo: 0.1, filter: 400 });
      crinkle(0.12, { vol: 0.05, density: 80, low: 300, high: 1200 });
    },
    // something growing / rising: a quick harp run upwards
    rise: () => PENTA.forEach((f, i) => kalimba(f, { at: i * 0.045, vol: 0.06, dur: 0.6 })),
    // a soft "aaah" when something is revealed
    reveal: () => { pad([N.F4, N.A4, N.C5, N.E5], { vol: 0.03, dur: 2 }); SOUNDS.sparkle(); },
    // letter typing: a very soft pen tick
    type: () => grain(ctx.currentTime, 0.014, 0.1, 2000 + Math.random() * 1500, 2.5, 'bandpass', 0.1),
    // the big moments: a little music-box tune over a warm chord
    fanfare: () => {
      const tune = [[N.C5, 0], [N.E5, 0.16], [N.G5, 0.32], [N.C6, 0.48], [N.B5, 0.8], [N.G5, 0.96], [N.A5, 1.12], [N.E6, 1.36]];
      tune.forEach(([f, at], i) => bell(f, { at, vol: 0.085, dur: i === tune.length - 1 ? 2.4 : 1.2 }));
      pad([N.C4, N.E4, N.G4, N.C5], { at: 0.3, vol: 0.022, dur: 2.8 });
    },

    // jar lid unscrewing: soft little twists, then a light glassy "tink"
    lid: () => {
      const t = ctx.currentTime;
      [0, 0.16, 0.32, 0.48].forEach((d, i) => {
        grain(t + d, 0.07, 0.16, 900 + i * 120, 3, 'bandpass', 0.15);
        grain(t + d + 0.02, 0.04, 0.08, 2600, 4, 'bandpass', 0.1);
      });
      bell(N.E6, { at: 0.6, vol: 0.05, dur: 0.8, echo: 0.5 });
    },

    /* ---- The letter ---- */
    // the wax seal coming off: a soft little crack
    seal: () => {
      const t = ctx.currentTime;
      grain(t, 0.02, 0.3, 1800, 1, 'bandpass', 0.2);
      grain(t + 0.03, 0.015, 0.2, 2600, 1.5, 'bandpass', 0.2);
      felt(N.C5, { at: 0.02, vol: 0.06, dur: 0.3 });
    },
    // the flap swinging open: a paper swoop that settles with a soft tick
    open: () => {
      swoop(0.42, { vol: 0.28, from: 500, peak: 2400, to: 800 });
      grain(ctx.currentTime + 0.4, 0.02, 0.06, 2200, 2, 'bandpass', 0.2);
    },
    // the letter sliding out of the envelope: a longer, smooth swoop
    slide: () => swoop(0.7, { vol: 0.26, from: 900, peak: 3200, to: 1500, q: 0.9, pan: 0.2 }),
    // the letter unfolding (swoop + a tiny crackle), with a warm chord
    unfold: () => {
      swoop(0.36, { vol: 0.22, from: 800, peak: 2800, to: 1200, pan: 0.3 });
      crinkle(0.12, { at: 0.2, vol: 0.07, density: 60 });
      pad([N.C5, N.E5, N.G5], { at: 0.3, vol: 0.025, dur: 2 });
      bell(N.G6, { at: 0.5, vol: 0.03, dur: 1.4 });
    },
  };

  /* ---- A warm swell while she presses and holds (spicy corner) ---- */
  let hold = null;
  function holdStart() {
    if (!enabled || !ensure()) return;
    holdStop();
    const t = ctx.currentTime;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(2400, t + 1.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.025, t + 0.4);
    const oscs = [N.A3, N.E4, N.A4].flatMap((fr) => [-6, 6].map((c) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(fr * Math.pow(2, c / 1200), t);
      o.frequency.exponentialRampToValueAtTime(fr * 1.5 * Math.pow(2, c / 1200), t + 1.3);   // rises a fifth
      o.connect(f);
      o.start(t);
      return o;
    }));
    out(f.connect(g), 0.8);
    hold = { g, oscs };
  }
  function holdStop() {
    if (!hold) return;
    const t = ctx.currentTime;
    const gain = hold.g.gain;
    // freeze the volume where it is right now, then fade it out smoothly
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(t);
    else { gain.cancelScheduledValues(t); gain.setValueAtTime(0.025, t); }
    gain.setTargetAtTime(0.0001, t, 0.07);
    hold.oscs.forEach((o) => o.stop(t + 0.3));
    hold = null;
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
    /** The list of sound names (handy for testing). */
    names: Object.keys(SOUNDS),
  };

  /* Any button WITHOUT a data-sfx attribute gets the soft "tap" sound.
     Buttons with data-sfx="none" are silent here because their own
     screen plays a more specific sound (e.g. the keypad, the jar).      */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, a.track-link, a.sc-link');
    if (!b || b.disabled || b.hasAttribute('data-sfx')) return;
    A.sfx.play('tap');
  });
  document.addEventListener('pointerdown', () => A.sfx.unlock(), { once: true, passive: true });
})(window.Anniv = window.Anniv || {});
