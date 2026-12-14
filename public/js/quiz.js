import { C, $, h, fill, store, vibrate } from './util.js';

const PRAISE = ['Correct! 🎉', 'Yes!! 💘', 'Nailed it.', 'Look at you go ✨', 'Obviously 😌'];
const AFTER_HINT = ['Got it on the second try!', 'There we go 💪', 'Hint worked!'];
const GENERIC_JOKES = ['We will discuss this on our next call.', 'I am telling everyone.', 'Wow. Just wow. 😤'];

/** lowercase, no accents, no punctuation, single spaces, no leading article */
function norm(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(the|a|an|my) /, '');
}
function lev(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function matches(input, answers) {
  const x = norm(input);
  if (!x) return false;
  return answers.some((ans) => {
    const y = norm(ans);
    if (!y) return false;
    if (x === y) return true;
    if (` ${x} `.includes(` ${y} `)) return true;            // "its pizza" contains "pizza"
    const tol = y.length >= 8 ? 2 : y.length >= 4 ? 1 : 0;   // forgive small typos
    return lev(x, y) <= tol;
  });
}

export function initQuiz({ onExit }) {
  const qs = (C.quiz?.questions || []).map((q) => ({ ...q, answers: [].concat(q.answers || []) }));
  const card = $('#quizCard');
  let i, tries, score, firstTry, streak, best;

  function reset() { i = 0; tries = 0; score = 0; firstTry = 0; streak = 0; best = 0; }

  function meta() {
    $('#quizCount').textContent = i < qs.length ? `Question ${i + 1} of ${qs.length}` : 'Done!';
    $('#quizStreak').textContent = `🔥 ${streak}`;
    $('#quizStreak').setAttribute('aria-label', `Streak: ${streak}`);
    $('#quizProgress').style.width = `${(Math.min(i, qs.length) / qs.length) * 100}%`;
  }

  function question() {
    meta();
    tries = 0;
    const q = qs[i];
    const input = h('input', { id: 'quizInput', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', placeholder: 'Type your answer' });
    const feedback = h('p', { class: 'quiz-feedback', 'aria-live': 'polite' });
    const check = h('button', { type: 'submit', class: 'btn btn-primary' }, 'Check');
    const nextBtn = h('button', { type: 'button', class: 'btn btn-primary', hidden: true, onclick: advance }, i === qs.length - 1 ? 'See my score' : 'Next question');
    const form = h('form', { class: 'quiz-form', novalidate: true },
      h('label', { for: 'quizInput', class: 'quiz-q' }, fill(q.q)),
      input, feedback, h('div', { class: 'row-gap' }, check, nextBtn));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (check.hidden) advance();
      else if (input.value.trim()) submit();
      else if (!input.value.trim()) { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); }
    });

    function submit() {
      tries++;
      if (matches(input.value, q.answers)) {
        score++; streak++; best = Math.max(best, streak);
        if (tries === 1) firstTry++;
        feedback.className = 'quiz-feedback good';
        feedback.textContent = tries === 1 ? PRAISE[i % PRAISE.length] : AFTER_HINT[i % AFTER_HINT.length];
        done();
      } else if (tries === 1) {
        vibrate(50);
        feedback.className = 'quiz-feedback hint';
        feedback.textContent = `Not quite. Hint: ${fill(q.hint || 'think harder 😏')}`;
        input.select();
      } else {
        streak = 0;
        feedback.className = 'quiz-feedback reveal';
        feedback.replaceChildren(
          h('span', {}, 'It was '), h('strong', {}, fill(q.answers[0] || '?')), h('span', {}, '. '),
          h('span', {}, fill(q.joke || GENERIC_JOKES[i % GENERIC_JOKES.length])));
        done();
      }
      meta();
    }
    function done() {
      input.readOnly = true;
      check.hidden = true;
      nextBtn.hidden = false;
      nextBtn.focus();
    }
    card.replaceChildren(form);
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  }

  function advance() {
    i++;
    if (i < qs.length) question(); else results();
  }

  function results() {
    meta();
    const prevBest = store.get('quizBest', 0);
    if (score > prevBest) store.set('quizBest', score);
    const tier = (C.quiz?.results || []).slice().sort((a, b) => b.min - a.min).find((r) => score >= r.min);
    card.replaceChildren(
      h('div', { class: 'quiz-result' },
        h('p', { class: 'eyebrow' }, 'Your score'),
        h('p', { class: 'big-score' }, `${score}`, h('span', {}, ` / ${qs.length}`)),
        h('p', { class: 'muted' }, `${firstTry} on the first try · best streak ${best} 🔥`),
        tier ? h('p', { class: 'quiz-msg' }, fill(tier.text)) : null,
        h('div', { class: 'row-gap' },
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { reset(); question(); } }, 'Play again'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: onExit }, 'Back to hub'))));
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  }

  reset();
  if (qs.length) question(); else card.textContent = 'Add questions in content.js';
  return {};
}
