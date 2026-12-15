/* ==========================================================================
   quiz.js: SCREEN 7, typed-answer quiz about you.
   --------------------------------------------------------------------------
   Rules: 1st wrong answer → hint. 2nd wrong answer → reveal + joke.
   Score = number of correct answers. Streak = correct answers in a row.

   ✏️ Questions, answers, hints, jokes, praise lines and end messages are
      in content.js → quiz. Messages for a correct 2nd try: AFTER_HINT below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, h, fill, store, vibrate, rand, replay, burstAt } = A.util;

  const AFTER_HINT = ['Got it on the second try!', 'There we go 💪', 'Hint worked!'];
  const GENERIC_JOKES = ['We will discuss this on our next call.', 'I am telling everyone.', 'Wow. Just wow. 😤'];

  /** Make answers comparable: lowercase, no accents/punctuation, no "the/a/my". */
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(the|a|an|my) /, '');
  }
  /** Number of single-letter edits between two words (for typo tolerance). */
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
  /** Is her typed answer close enough to one of the accepted answers? */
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

  A.initQuiz = function ({ onExit }) {
    const qs = ((C.quiz && C.quiz.questions) || []).map((q) => Object.assign({}, q, { answers: [].concat(q.answers || []) }));
    const praise = (C.quiz && C.quiz.praise && C.quiz.praise.length) ? C.quiz.praise : ['Correct!'];
    const card = $('#quizCard');
    let i, tries, score, firstTry, streak, best;

    function reset() { i = 0; tries = 0; score = 0; firstTry = 0; streak = 0; best = 0; }

    /** Update "Question 3 of 8", the streak badge and the progress bar. */
    function meta() {
      $('#quizCount').textContent = i < qs.length ? `Question ${i + 1} of ${qs.length}` : 'Done!';
      const st = $('#quizStreak');
      st.textContent = `🔥 ${streak}`;
      st.setAttribute('aria-label', `Streak: ${streak}`);
      $('#quizProgress').style.width = `${(Math.min(i, qs.length) / qs.length) * 100}%`;
    }

    /** Show the current question with its answer box. */
    function question() {
      meta();
      tries = 0;
      const q = qs[i];
      const input = h('input', { id: 'quizInput', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', placeholder: 'Type your answer' });
      const feedback = h('p', { class: 'quiz-feedback', 'aria-live': 'polite' });
      const check = h('button', { type: 'submit', class: 'btn btn-primary', 'data-sfx': 'none' }, 'Check');
      const nextBtn = h('button', { type: 'button', class: 'btn btn-primary', hidden: true, onclick: advance }, i === qs.length - 1 ? 'See my score' : 'Next question');
      const form = h('form', { class: 'quiz-form', novalidate: true },
        h('label', { for: 'quizInput', class: 'quiz-q' }, fill(q.q)),
        input, feedback, h('div', { class: 'row-gap' }, check, nextBtn));

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (check.hidden) advance();
        else if (input.value.trim()) submit();
        else replay(input, 'shake');      // empty answer: wiggle the box
      });

      /** Check her answer and react. */
      function submit() {
        tries++;
        if (matches(input.value, q.answers)) {
          // ✅ Correct
          score++; streak++; best = Math.max(best, streak);
          if (tries === 1) firstTry++;
          feedback.className = 'quiz-feedback good';
          feedback.textContent = tries === 1 ? fill(praise[i % praise.length]) : AFTER_HINT[i % AFTER_HINT.length];
          A.sfx.play('correct');
          burstAt(input, { count: 12 });
          replay($('#quizStreak'), 'bump');
          done();
        } else if (tries === 1) {
          // ❌ First miss: hint
          A.sfx.play('wrong');
          vibrate(50);
          replay(input, 'shake');
          feedback.className = 'quiz-feedback hint';
          feedback.textContent = `Not quite. Hint: ${fill(q.hint || 'think harder 😏')}`;
          input.select();
        } else {
          // ❌ Second miss: reveal the answer + joke
          streak = 0;
          A.sfx.play('error');
          feedback.className = 'quiz-feedback reveal';
          feedback.replaceChildren(
            h('span', {}, 'It was '), h('strong', {}, fill(q.answers[0] || '?')), h('span', {}, '. '),
            h('span', {}, fill(q.joke || GENERIC_JOKES[i % GENERIC_JOKES.length])));
          done();
        }
        replay(feedback, 'pop');
        meta();
      }
      /** Lock the answer and show the "Next" button. */
      function done() {
        input.readOnly = true;
        check.hidden = true;
        nextBtn.hidden = false;
        nextBtn.focus();
      }
      card.replaceChildren(form);
      replay(card, 'pop');
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    }

    function advance() {
      i++;
      if (i < qs.length) question(); else results();
    }

    /** The end screen: score, best streak and your message. */
    function results() {
      meta();
      if (score > store.get('quizBest', 0)) store.set('quizBest', score);
      const tier = ((C.quiz && C.quiz.results) || []).slice().sort((a, b) => b.min - a.min).find((r) => score >= r.min);
      card.replaceChildren(
        h('div', { class: 'quiz-result' },
          h('p', { class: 'eyebrow' }, 'Your score'),
          h('p', { class: 'big-score' }, `${score}`, h('span', {}, ` / ${qs.length}`)),
          h('p', { class: 'muted' }, `${firstTry} on the first try · best streak ${best} 🔥`),
          tier ? h('p', { class: 'quiz-msg' }, fill(tier.text)) : null,
          h('div', { class: 'row-gap' },
            h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { reset(); question(); } }, 'Play again'),
            h('button', { type: 'button', class: 'btn btn-primary', onclick: onExit }, 'Back to hub'))));
      replay(card, 'pop');
      A.sfx.play('fanfare');
      setTimeout(() => burstAt(card.querySelector('.big-score'), { count: 22 }), 150);
    }

    reset();
    if (qs.length) question(); else card.textContent = 'Add questions in content.js';
    return {};
  };
})(window.Anniv = window.Anniv || {});
