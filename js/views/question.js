// One question: options → Submit → every option marked right/wrong with its
// "why", plus the takeaway. Used by the skill flow and the review session.
import { h, focusEl, paragraphs, inlineRich } from '../dom.js';
import { t } from '../i18n.js';
import { shuffle } from '../learning.js';
import { tagLang, translationNote } from './language.js';

const LETTERS = 'ABCDEFGHIJ';
let uid = 0;

/**
 * @param {object} opts
 * @param {object} opts.question   question from content
 * @param {{tag:string|null,status:string}} [opts.explained]  language of the whys and takeaway (from localizeQuestion)
 * @param {string} opts.eyebrow    e.g. "Question 1 of 3"
 * @param {string} [opts.scenario] scenario name shown above the stem (e.g. "Scenario 3: …"), if the question has one
 * @param {(isCorrect:boolean)=>{outcome:string,left:number}} opts.onSubmit  records the answer; returns the review
 *   outcome and how many more right answers clear the question
 * @param {string} opts.nextLabel  label for the button after feedback
 * @param {()=>void} opts.onNext
 */
export function questionView({ question: q, explained = { tag: null, status: 'english' }, eyebrow, scenario = null, onSubmit, nextLabel, onNext }) {
  const id = `q${++uid}`;
  const multi = q.selectCount > 1;
  const options = q.shuffleOptions === false ? q.options : shuffle(q.options);
  const selected = new Set();

  const instruction = multi ? t('selectN', { n: q.selectCount }) : t('chooseOne');
  const counter = multi ? h('p', { class: 'counter', 'aria-live': 'polite' }, t('selectedCount', { selected: 0, n: q.selectCount })) : null;
  const submit = h('button', { class: 'btn primary block', type: 'submit', disabled: true }, t('submit'));

  const optionEls = options.map((o, i) => {
    const input = h('input', {
      type: multi ? 'checkbox' : 'radio',
      name: `${id}-opt`,
      value: o.id,
      id: `${id}-${o.id}`,
      onchange: () => {
        if (multi) {
          if (input.checked) selected.add(o.id);
          else selected.delete(o.id);
        } else {
          selected.clear();
          selected.add(o.id);
        }
        submit.disabled = selected.size !== q.selectCount;
        if (counter) counter.textContent = t('selectedCount', { selected: selected.size, n: q.selectCount });
      },
    });
    const label = h('label', { class: 'option', for: `${id}-${o.id}` },
      input,
      h('span', { class: 'letter', 'aria-hidden': 'true' }, LETTERS[i]),
      h('span', { class: 'option-text' }, inlineRich(o.text)));
    return { o, input, label, wrap: h('li', { class: 'option-item' }, label) };
  });

  const form = h('form', {
    class: 'question-form',
    onsubmit: (e) => {
      e.preventDefault();
      if (selected.size !== q.selectCount || form.dataset.answered) return;
      form.dataset.answered = 'true';
      showFeedback();
    },
  },
  h('fieldset', { class: 'options-fieldset' },
    h('legend', { class: `select-badge${multi ? ' multi' : ''}` }, instruction),
    h('ol', { class: 'options', role: 'list' }, optionEls.map((x) => x.wrap))),
  counter,
  submit);

  const heading = h('h1', { class: 'eyebrow-heading' }, eyebrow);
  const root = h('article', { class: 'question', 'aria-labelledby': `${id}-h` },
    heading,
    scenario ? h('p', { class: 'scenario-label' }, scenario) : null,
    h('div', { class: 'stem', id: `${id}-stem` }, paragraphs(q.stem)),
    q.reviewed === false ? h('p', { class: 'draft-note' }, t('questionNotReviewed')) : null,
    form);
  heading.id = `${id}-h`;

  function showFeedback() {
    const isCorrect = q.options.every((o) => o.correct === selected.has(o.id));
    const { outcome, left } = onSubmit(isCorrect);

    for (const { o, input, label, wrap } of optionEls) {
      input.disabled = true;
      const chosen = selected.has(o.id);
      wrap.classList.add(o.correct ? 'is-correct' : 'is-incorrect');
      if (chosen) wrap.classList.add('is-chosen');
      label.after(h('div', { class: 'option-feedback' },
        h('p', { class: 'verdict' },
          h('span', { 'aria-hidden': 'true' }, o.correct ? '✓ ' : '✗ '),
          o.correct ? t('optionCorrect') : t('optionIncorrect'),
          chosen ? h('span', { class: 'chosen-tag' }, t('optionYourChoice')) : null),
        h('div', { class: 'why' }, tagLang(paragraphs(o.why), explained.tag))));
    }
    submit.remove();
    counter?.remove();

    const outcomeText = {
      added: t('resultAddedToReview'),
      reset: t('resultAddedToReview'),
      advanced: t('resultReviewStreak', { n: left }),
      cleared: t('resultCleared'),
    }[outcome];
    const resultHeading = h('h2', { class: `result ${isCorrect ? 'good' : 'bad'}` },
      h('span', { 'aria-hidden': 'true' }, isCorrect ? '✓ ' : '✗ '),
      isCorrect ? t('resultCorrect') : t('resultIncorrect'));
    const result = h('div', { class: 'feedback' },
      resultHeading,
      outcomeText ? h('p', { class: 'muted' }, outcomeText) : null,
      translationNote(explained, 'why'));
    const takeaway = h('section', { class: 'takeaway', 'aria-labelledby': `${id}-tk` },
      h('h3', { id: `${id}-tk` }, t('takeaway')),
      tagLang(paragraphs(q.takeaway), explained.tag));
    const next = h('button', { class: 'btn primary block', type: 'button', onclick: onNext }, nextLabel);

    // Verdict above the options; every option's "why" inline; takeaway last.
    form.before(result);
    form.after(takeaway, h('div', { class: 'actions' }, next));
    focusEl(resultHeading);
    resultHeading.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  return { node: root, heading };
}
