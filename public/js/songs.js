/* ==========================================================================
   songs.js: SCREEN 5, "Our songs" track list + the now-playing bar.
   --------------------------------------------------------------------------
   ✏️ The songs (title, artist, reason, audio file, cover, link) are in
      content.js → songs. Covers go in public/covers/. The actual playing is
      done by player.js (which also draws the covers: A.player.cover).
   ========================================================================== */
/*  Each row: [album cover] title / artist / reason   [open-link icon]
    While a song plays, its cover dims and shows bouncing equaliser bars.
   ========================================================================== */
(function (A) {
  'use strict';
  const { $, h, icon, stagger } = A.util;

  A.initSongs = function () {
    const player = A.player;
    const list = $('#tracks');

    // Build one row per song: number, title, artist, reason (+ optional link)
    const items = player.tracks.map((t, i) => {
      const btn = h('button', {
        type: 'button', class: 'track',
        'aria-label': `Play ${t.title}${t.artist ? ' by ' + t.artist : ''}`,
        onclick: () => player.playIndex(i),
      },
        h('span', { class: 'track-art' },
          player.cover(i, 'track-cover'),
          h('span', { class: 'cover-eq', 'aria-hidden': 'true' }, h('span', { class: 'eq' }, h('i'), h('i'), h('i')))),
        h('span', { class: 'track-main' },
          h('span', { class: 'track-title' }, t.title),
          t.artist ? h('span', { class: 'track-artist' }, t.artist) : null,
          t.reason ? h('span', { class: 'track-reason' }, t.reason) : null),
      );
      const li = h('li', {}, btn);
      if (t.link) {
        const a = h('a', { class: 'track-link', href: t.link, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Open ${t.title} in a music app` });
        a.append(icon('link'));
        li.append(a);
      }
      return li;
    });
    list.replaceChildren(...items);

    $('#npPrev').addEventListener('click', () => player.prev());
    $('#npNext').addEventListener('click', () => player.next());
    $('#npPlay').addEventListener('click', () => player.toggle());

    // Keep the list highlight and the now-playing bar in sync with the music
    let shownCover = -1;
    player.subscribe((s) => {
      if (s.started && s.index !== shownCover) {          // swap the cover in the bar
        shownCover = s.index;
        $('#npCover').replaceChildren(player.cover(s.index));
      }
      items.forEach((li, i) => {
        li.classList.toggle('current', i === s.index && s.started);
        li.classList.toggle('playing', i === s.index && s.playing);
      });
      $('#npTitle').textContent = s.track && s.started ? s.track.title : 'Nothing playing yet';
      $('#npArtist').textContent = s.track && s.started ? (s.track.artist || '') : 'Tap a song';
      $('#npProgress').style.width = `${s.progress * 100}%`;
      $('#nowPlaying').classList.toggle('is-playing', s.playing);
      const play = $('#npPlay');
      play.replaceChildren(icon(s.playing ? 'pause' : 'play'));
      play.setAttribute('aria-label', s.playing ? 'Pause' : 'Play');
    });

    return { show() { stagger(list); } };
  };
})(window.Anniv = window.Anniv || {});
