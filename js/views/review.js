// Review mistakes: due items first, then (optionally) early practice.
import { h, focusEl } from '../dom.js';
import { t } from '../i18n.js';
import { courseProgress, updateCourse } from '../store.js';
import { recordAnswer, answersLeftToClear, reviewQueue } from '../learning.js';
import { withCourse, coursePath, scenarioName } from './common.js';
import { questionView } from './question.js';
import { localizeQuestion } from '../translate.js';
import { currentTranslation } from './language.js';

const MAX_PER_SESSION = 10;

export default async function reviewView({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const tr = await currentTranslation(course);

  const container = h('div', { class: 'flow' });
  const view = { title: t('reviewTitle'), back: coursePath(course), focusMode: true, heading: null, node: container };

  function show({ node, heading }, focus = true) {
    container.replaceChildren(node);
    view.heading = heading;
    if (focus) {
      window.scrollTo({ top: 0 });
      focusEl(heading);
    }
  }

  function introStep() {
    const { due, later } = reviewQueue(course, courseProgress(course.id));
    const heading = h('h1', {}, t('reviewTitle'));
    const total = due.length + later.length;
    const counts = h('ul', { class: 'stat-list', role: 'list' },
      h('li', {}, h('strong', {}, t('reviewDueNow', { n: due.length }))),
      h('li', {}, t('reviewLater', { n: later.length })));
    return {
      heading,
      node: h('section', { class: 'stack' },
        h('p', { class: 'eyebrow' }, course.code),
        heading,
        h('p', {}, t('reviewIntro')),
        total === 0
          ? h('p', { class: 'empty' }, t('reviewEmpty'))
          : [
            counts,
            due.length === 0 ? h('p', { class: 'muted' }, t('reviewEarlyNote')) : null,
            h('button', {
              class: 'btn primary block',
              type: 'button',
              onclick: () => run([...due, ...later].slice(0, MAX_PER_SESSION).map((i) => i.qid)),
            }, due.length ? t('reviewStart') : t('reviewPracticeEarly')),
          ],
        h('a', { class: 'btn block', href: coursePath(course) }, t('summaryBackToCourse'))),
    };
  }

  function questionProps(q) {
    const loc = localizeQuestion(q, tr);
    return { question: loc.item, explained: loc };
  }

  function run(qids) {
    const results = [];
    const outcomes = [];
    const step = (i) => {
      if (i >= qids.length) return show(doneStep(results, outcomes));
      const q = course.questionsById.get(qids[i]);
      show(questionView({
        ...questionProps(q),
        eyebrow: t('reviewEyebrow', { n: i + 1, total: qids.length }),
        scenario: scenarioName(course, q),
        onSubmit: (isCorrect) => {
          results.push(isCorrect);
          let outcome = 'none';
          let left = 0;
          updateCourse(course.id, (c) => {
            outcome = recordAnswer(c, q.id, isCorrect);
            left = answersLeftToClear(c, q.id);
          });
          outcomes.push(outcome);
          return { outcome, left };
        },
        nextLabel: i === qids.length - 1 ? t('seeSummary') : t('nextQuestion'),
        onNext: () => step(i + 1),
      }));
    };
    step(0);
  }

  function doneStep(results, outcomes) {
    const correct = results.filter(Boolean).length;
    const cleared = outcomes.filter((o) => o === 'cleared').length;
    const { due, later } = reviewQueue(course, courseProgress(course.id));
    const heading = h('h1', {}, t('reviewDoneTitle'));
    return {
      heading,
      node: h('section', { class: 'stack' },
        heading,
        h('p', { class: 'score' }, t('reviewDoneText', { correct, total: results.length })),
        cleared ? h('p', {}, t('reviewDoneCleared', { n: cleared })) : null,
        h('p', { class: 'muted' }, t('reviewRemaining', { n: due.length + later.length })),
        h('a', { class: 'btn primary block', href: coursePath(course) }, t('summaryBackToCourse'))),
    };
  }

  show(introStep(), false);
  return view;
}
