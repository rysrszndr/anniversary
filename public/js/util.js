/* ==========================================================================
   util.js: small shared helpers used by every screen.
   --------------------------------------------------------------------------
   All the scripts share one global object, window.Anniv (called "A" inside
   each file). This file puts the helpers on A.util.
   You normally do not need to edit anything here.
   ========================================================================== */
(function (A) {
  'use strict';

  /** The content from content.js (or content.example.js). */
  const C = window.CONTENT || {};

  /** Find one element / many elements by CSS selector. */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Replace {nickname} and {creator} in a piece of text. */
  function fill(text = '') {
    return String(text)
      .split('{nickname}').join(C.nickname || '')
      .split('{creator}').join(C.creator || '');
  }

  /** Read a value from the content by a dotted path, e.g. "match.status". */
  function pick(path) {
    return path.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  }

  /* ---- Saved progress ----
     store   = remembered forever on her phone (localStorage)
     session = remembered until the tab is closed (sessionStorage)
     All keys start with "anniv." so ?reset can wipe exactly these.       */
  const PREFIX = 'anniv.';
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(PREFIX + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    },
  };
  const session = {
    get(key) { try { return sessionStorage.getItem(PREFIX + key); } catch (e) { return null; } },
    set(key, value) { try { sessionStorage.setItem(PREFIX + key, value); } catch (e) { /* ignore */ } },
  };
  /** Forget all progress (used by ?reset in the address bar). */
  function resetAll() {
    [localStorage, sessionStorage].forEach((s) => {
      try { Object.keys(s).filter((k) => k.startsWith(PREFIX)).forEach((k) => s.removeItem(k)); } catch (e) { /* ignore */ }
    });
  }

  /** True when the phone asks for less motion (accessibility setting). */
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Wait a number of milliseconds: await wait(500). */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /** Pick a random item from a list. */
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  /** Small phone vibration (Android only; iPhones ignore it). */
  function vibrate(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* ignore */ } }

  /** Restart a CSS animation class on an element (e.g. 'pop', 'shake'). */
  function replay(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; // forces the browser to notice the removal
    el.classList.add(cls);
  }

  /** Show a little message at the bottom of the screen for a few seconds. */
  let toastTimer;
  function toast(msg, ms = 2600) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  /** Create an element: h('div', { class: 'x', onclick: fn }, 'text', child). */
  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    children.flat().forEach((c) => { if (c != null) el.append(c); });
    return el;
  }

  /* ---- Icons (24x24 line icons that follow the text colour) ---- */
  const S = (p) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const F = (p) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${p}</svg>`;
  const ICONS = {
    back: S('<path d="M15 18l-6-6 6-6"/>'),
    fwd: S('<path d="M9 18l6-6-6-6"/>'),
    lock: S('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>'),
    unlock: S('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 7.6-1.8"/>'),
    del: S('<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>'),
    check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
    music: S('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
    photo: S('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>'),
    quiz: S('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.4"/><path d="M12 17h.01"/>'),
    flower: S('<circle cx="12" cy="8" r="2"/><circle cx="12" cy="4.4" r="1.9"/><circle cx="15.6" cy="8" r="1.9"/><circle cx="12" cy="11.6" r="1.9"/><circle cx="8.4" cy="8" r="1.9"/><path d="M12 13.5V21M12 18c-1.5-2-3.5-2.5-5-2M12 19c1.5-2 3.5-2.5 5-2"/>'),
    jar: S('<path d="M8.5 3h7M9.5 3v3C7 7 5.5 9 5.5 12v6a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-6c0-3-1.5-5-4-6V3"/><path d="M9 13h6M9 16.5h4"/>'),
    flame: S('<path d="M12 21c4 0 7-2.8 7-6.6 0-3.4-2.3-5.6-4-7.4-.4 2-1.4 3.2-2.6 3.6.4-3-1-6.2-3.6-7.6.2 3-1.6 5-3 6.8C4.6 11.3 5 12.6 5 14.4 5 18.2 8 21 12 21z"/>'),
    link: S('<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
    soundOn: S('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    soundOff: S('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
    play: F('<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.7L9.5 4.6A1 1 0 0 0 8 5.5z" fill="currentColor"/>'),
    pause: F('<rect x="6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/>'),
    prev: F('<rect x="5" y="5" width="2.6" height="14" rx="1" fill="currentColor"/><path d="M19 6.2v11.6a1 1 0 0 1-1.6.8L9.6 12.8a1 1 0 0 1 0-1.6l7.8-5.8a1 1 0 0 1 1.6.8z" fill="currentColor"/>'),
    next: F('<rect x="16.4" y="5" width="2.6" height="14" rx="1" fill="currentColor"/><path d="M5 6.2v11.6a1 1 0 0 0 1.6.8l7.8-5.8a1 1 0 0 0 0-1.6L6.6 5.4A1 1 0 0 0 5 6.2z" fill="currentColor"/>'),
  };
  /** Make a <span> holding one icon, e.g. icon('check'). */
  function icon(name) {
    const span = document.createElement('span');
    span.className = 'ico';
    span.innerHTML = ICONS[name] || '';
    return span;
  }
  /** Fill every <span data-icon="name"> in the page with its icon. */
  function paintIcons(root = document) {
    $$('[data-icon]', root).forEach((el) => { el.classList.add('ico'); el.innerHTML = ICONS[el.dataset.icon] || ''; });
  }

  /* ---- Celebrations ---- */

  /**
   * Little burst of hearts/sparkles flying out from a point on the screen.
   * x, y = screen position (e.g. the centre of a button).
   * Used for: correct quiz answers, blooming flowers, unlocking, the jar.
   */
  function burst(x, y, { count = 14, chars = ['♥', '✦', '♡', '✧'], colors = ['#F0568C', '#C2185B', '#F6C026', '#FF8A4C'] } = {}) {
    const layer = h('div', { class: 'burst', 'aria-hidden': 'true', style: `left:${x}px;top:${y}px` });
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 50 + Math.random() * 60;
      layer.append(h('span', {
        style: `--dx:${(Math.cos(angle) * dist).toFixed(0)}px;--dy:${(Math.sin(angle) * dist - 20).toFixed(0)}px;` +
               `--r:${(Math.random() * 360).toFixed(0)}deg;color:${rand(colors)};font-size:${10 + Math.random() * 12}px`,
      }, rand(chars)));
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 1100);
  }
  /** Same as burst(), centred on the part of an element that is on screen
      (so a long letter's hearts still pop where she can see them). */
  function burstAt(el, opts) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, innerHeight);
    burst(r.left + r.width / 2, bottom > top ? (top + bottom) / 2 : r.top + r.height / 2, opts);
  }

  /**
   * Fade-in effect: gives each direct child of `container` an increasing
   * delay so they appear one after another. The CSS class .stagger does
   * the actual animation (see styles.css, "Fade-ins").
   */
  function stagger(container) {
    if (!container) return;
    Array.from(container.children).forEach((el, i) => el.style.setProperty('--i', String(i)));
    replay(container, 'stagger');
  }

  /**
   * "Deal" effect: each child flies in from a slightly random spot below,
   * turning as it comes, and settles into place one after another (like
   * photos being laid on a table). Used for the photos, song cards and hub
   * tiles: any container with data-enter="deal" in index.html.
   * spread = how far/turned they start (data-spread="0.5" = calmer).
   */
  function deal(container, spread = Number(container && container.dataset.spread) || 1) {
    if (!container) return;
    Array.from(container.children).forEach((el, i) => {
      el.style.setProperty('--i', String(i));
      el.style.setProperty('--fx', `${((Math.random() - 0.5) * 70 * spread).toFixed(0)}px`);
      el.style.setProperty('--fy', `${((80 + Math.random() * 70) * spread).toFixed(0)}px`);
      el.style.setProperty('--fr', `${((Math.random() - 0.5) * 26 * spread).toFixed(1)}deg`);
    });
    replay(container, 'deal');
  }

  /**
   * Tap ripple: a soft circle that spreads from the finger on any element
   * with the class .btn, .tile, .icon-btn, .keypad button, .back-btn or .letter-card.
   */
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.btn, .tile, .icon-btn, .keypad button, .back-btn, .letter-card');
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.4;
    const dot = h('span', { class: 'ripple', style: `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px` });
    el.append(dot);
    setTimeout(() => dot.remove(), 650);
  }, { passive: true });

  /**
   * Scrolling title: puts `text` in `el` and, only if it is too long to fit,
   * slides it slowly left and back so the whole title can be read.
   * Safe to call often: nothing happens if the text did not change.
   * ✏️ Speed: MARQUEE_SPEED (pixels per second). Look: .mq in styles.css.
   */
  const MARQUEE_SPEED = 28;
  const marqueeRO = ('ResizeObserver' in window) ? new ResizeObserver((es) => es.forEach((e) => measureMarquee(e.target))) : null;
  function measureMarquee(el) {
    const inner = el.firstElementChild;
    if (!inner) return;
    el.classList.remove('mq-on');
    const on = el.clientWidth > 0 && inner.scrollWidth - el.clientWidth > 2;
    el.classList.toggle('mq-on', on);
    if (on) {
      const dist = Math.ceil(inner.scrollWidth - el.clientWidth);   // measured with the end padding
      el.style.setProperty('--mq-dist', `${-dist}px`);
      el.style.setProperty('--mq-dur', `${(3 + (dist / MARQUEE_SPEED) * 1.6).toFixed(1)}s`);   // includes a pause at each end
    }
  }
  function marquee(el, text) {
    text = String(text == null ? '' : text);
    if (el.dataset.mqText === text && el.firstElementChild) return;
    el.dataset.mqText = text;
    el.classList.add('mq');
    el.replaceChildren(h('span', { class: 'mq-inner' }, text));
    measureMarquee(el);
    if (marqueeRO && !el.dataset.mqWatched) { el.dataset.mqWatched = '1'; marqueeRO.observe(el); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measureMarquee(el));
  }

  A.util = { C, $, $$, fill, pick, store, session, resetAll, reducedMotion, wait, rand, vibrate, replay, toast, h, ICONS, icon, paintIcons, burst, burstAt, stagger, deal, marquee };
})(window.Anniv = window.Anniv || {});
