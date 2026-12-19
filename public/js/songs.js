/* ==========================================================================
   songs.js: SCREEN 5, "Our songs" as flip cards + the now-playing bar.
   --------------------------------------------------------------------------
   Each song is a card, like the photos:
     front : the album cover, title + artist bottom-left, ▶ button top-right
     back  : tap the cover to flip it and read why this song is about her
   The ▶ button plays/pauses that song. The bar at the bottom shows what is
   playing, with previous / play-pause / next.

   ✏️ The songs (title, artist, reason, audio file, cover, link) are in
      content.js → songs. Covers go in public/covers/, songs in public/audio/.
   ✏️ The little tilt of each card: TILTS below.
   The actual playing is done by player.js (which also draws the covers).
   ========================================================================== */
(function (A) {
  'use strict';
  const { $, h, icon } = A.util;

  const TILTS = [-1.8, 1.6, 1.2, -1.4, 0.8, -1.2, 1.8, -0.8];   // degrees

  A.initSongs = function () {
    const player = A.player;
    const list = $('#tracks');

    /** Build one flip card. */
    /** The back of a card never scrolls: a long reason gets smaller
        letters until it fits the card (✏️ smallest size: MIN_REASON_REM). */
    const MIN_REASON_REM = 0.68;
    function fitBack(back) {
      const reason = back.querySelector('.sc-reason');
      const hint = back.querySelector('.sc-hint');
      hint.hidden = false;
      let rem = 1.02;
      reason.style.fontSize = `${rem}rem`;
      while (back.scrollHeight > back.clientHeight + 1 && rem > MIN_REASON_REM) {
        rem -= 0.04;
        reason.style.fontSize = `${rem.toFixed(2)}rem`;
      }
      if (back.scrollHeight > back.clientHeight + 1) hint.hidden = true;   // last resort: drop "tap to flip back"
    }
    window.addEventListener('resize', () => list.querySelectorAll('.song-card.flipped .sc-back').forEach(fitBack));

    const cards = player.tracks.map((t, i) => {
      const by = t.artist ? ` by ${t.artist}` : '';

      // FRONT: cover, soft shade, title/artist, equaliser while playing
      const front = h('span', { class: 'sc-face sc-front' },
        player.cover(i, 'sc-cover'),
        h('span', { class: 'sc-shade' }),
        h('span', { class: 'sc-meta' },
          h('span', { class: 'sc-title' }, t.title),
          t.artist ? h('span', { class: 'sc-artist' }, t.artist) : null),
        h('span', { class: 'sc-eq', 'aria-hidden': 'true' }, h('span', { class: 'eq' }, h('i'), h('i'), h('i'))));

      // BACK: why this song
      const back = h('span', { class: 'sc-face sc-back' },
        h('span', { class: 'sc-back-title' }, t.title),
        h('span', { class: 'sc-reason' }, t.reason || '♡'),
        h('span', { class: 'sc-hint' }, 'tap to flip back'));

      const li = h('li', { class: 'song-card', style: `--tilt:${TILTS[i % TILTS.length]}deg` });

      // Tapping the card flips it
      const flip = h('button', {
        type: 'button', class: 'sc-flip', 'data-sfx': 'none', 'aria-pressed': 'false',
        'aria-label': `${t.title}${by}. Tap to read why.`,
        onclick: () => {
          const flipped = li.classList.toggle('flipped');
          if (flipped) fitBack(back);
          A.sfx.play('flip');
          flip.setAttribute('aria-pressed', String(flipped));
          flip.setAttribute('aria-label', flipped ? `Why: ${t.reason || ''}. Tap to flip back.` : `${t.title}${by}. Tap to read why.`);
        },
      }, h('span', { class: 'sc-inner' }, front, back));

      // The ▶ / ❚❚ button in the top-right corner
      const play = h('button', {
        type: 'button', class: 'sc-play', 'aria-label': `Play ${t.title}${by}`,
        onclick: () => player.playIndex(i),
      }, icon('play'));

      li.append(flip, play);

      // Optional link (e.g. Spotify), shown on the back of the card
      if (t.link) {
        li.append(h('a', {
          class: 'sc-link', href: t.link, target: '_blank', rel: 'noopener noreferrer',
          'aria-label': `Open ${t.title} in a music app`,
        }, icon('link')));
      }
      return { li, play, title: t.title, by };
    });
    list.replaceChildren(...cards.map((c) => c.li));
    // Long titles on the covers slide left and back so they can be read whole
    list.querySelectorAll('.sc-title, .sc-artist').forEach((el) => A.util.marquee(el, el.textContent));

    $('#npPrev').addEventListener('click', () => player.prev());
    $('#npNext').addEventListener('click', () => player.next());
    $('#npPlay').addEventListener('click', () => player.toggle());

    // Keep the cards and the now-playing bar in sync with the music
    let shownCover = -1;
    player.subscribe((s) => {
      if (s.started && s.index !== shownCover) {          // swap the cover in the bar
        shownCover = s.index;
        $('#npCover').replaceChildren(player.cover(s.index));
      }
      cards.forEach((c, i) => {
        const isCurrent = i === s.index && s.started;
        const isPlaying = i === s.index && s.playing;
        c.li.classList.toggle('current', isCurrent);
        c.li.classList.toggle('playing', isPlaying);
        c.play.replaceChildren(icon(isPlaying ? 'pause' : 'play'));
        c.play.setAttribute('aria-label', `${isPlaying ? 'Pause' : 'Play'} ${c.title}${c.by}`);
      });
      A.util.marquee($('#npTitle'), s.track && s.started ? s.track.title : 'Nothing playing yet');
      A.util.marquee($('#npArtist'), s.track && s.started ? (s.track.artist || '') : 'Tap ▶ to play');
      $('#npProgress').style.width = `${s.progress * 100}%`;
      $('#nowPlaying').classList.toggle('is-playing', s.playing);
      const playBtn = $('#npPlay');
      playBtn.replaceChildren(icon(s.playing ? 'pause' : 'play'));
      playBtn.setAttribute('aria-label', s.playing ? 'Pause' : 'Play');
    });

    return {};
  };
})(window.Anniv = window.Anniv || {});
