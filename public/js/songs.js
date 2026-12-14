import { $, h, icon } from './util.js';
import { player } from './player.js';

export function initSongs() {
  const list = $('#tracks');
  const items = player.tracks.map((t, i) => {
    const btn = h('button', { type: 'button', class: 'track', 'aria-label': `Play ${t.title}${t.artist ? ' by ' + t.artist : ''}`, onclick: () => player.playIndex(i) },
      h('span', { class: 'track-num', 'aria-hidden': 'true' },
        h('span', { class: 'n' }, String(i + 1)),
        h('span', { class: 'eq' }, h('i'), h('i'), h('i'))),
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

  player.subscribe((s) => {
    items.forEach((li, i) => {
      li.classList.toggle('current', i === s.index && s.started);
      li.classList.toggle('playing', i === s.index && s.playing);
    });
    $('#npTitle').textContent = s.track && s.started ? s.track.title : 'Nothing playing yet';
    $('#npArtist').textContent = s.track && s.started ? (s.track.artist || '') : 'Tap a song';
    $('#npProgress').style.width = `${s.progress * 100}%`;
    const play = $('#npPlay');
    play.replaceChildren(icon(s.playing ? 'pause' : 'play'));
    play.setAttribute('aria-label', s.playing ? 'Pause' : 'Play');
  });
  return {};
}
