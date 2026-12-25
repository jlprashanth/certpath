// Skill flow: lesson (one screen) → 5–8 questions with full feedback → summary.
import { h, paragraphs, inlineRich, focusEl } from '../dom.js';
import { t } from '../i18n.js';
import { courseProgress, updateCourse } from '../store.js';
import { recordAnswer, answersLeftToClear, pickSkillQuestions, nextSkill } from '../learning.js';
import { withCourse, coursePath, notFound, scenarioName } from './common.js';
import { questionView } from './question.js';
import { PICKER_EVERYWHERE, localizeLesson, localizeQuestion } from '../translate.js';
import { currentTranslation, languagePicker, tagLang, translationNote } from './language.js';

export default async function skillView({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const skill = course.skillsById.get(params.skillId);
  if (!skill) return notFound(t('errorSkillNotFound'));

  const cp = courseProgress(course.id);
  const lesson = (course.lessonsBySkill.get(skill.id) ?? [])[0] ?? null;
  const questions = pickSkillQuestions(course, cp, skill.id);
  const missions = course.missionsBySkill.get(skill.id) ?? [];
  const results = []; // { q, tag, correct }
  let tr = await currentTranslation(course); // changes with the lesson's language picker

  updateCourse(course.id, (c) => { c.lastSkillId = skill.id; });

  const container = h('div', { class: 'flow' });
  const view = {
    title: `${skill.id} ${skill.title}`,
    back: coursePath(course),
    focusMode: true,
    heading: null,
    node: container,
  };

  function show({ node, heading }) {
    container.replaceChildren(node);
    view.heading = heading;
    window.scrollTo({ top: 0 });
    focusEl(heading);
  }

  // Each example is a collapsible item; the first starts open.
  function examplesSection(examples, tag) {
    return h('section', { class: 'lesson-section examples' },
      h('h2', {}, t('lessonExamples')),
      examples.map((ex, i) => h('details', { class: 'example-item', open: i === 0 },
        tagLang(h('summary', {}, ex.title), tag),
        ex.body ? tagLang(paragraphs(ex.body, 'example-body'), tag) : null,
        ex.why ? h('div', { class: 'example-why' }, h('h3', {}, t('lessonWhyItWorks')), tagLang(paragraphs(ex.why), tag)) : null)));
  }

  // The part of the lesson that changes with the language.
  function lessonBody(loc) {
    const s = loc.item.sections;
    const section = (key, label, cls) => h('section', { class: `lesson-section ${cls}` }, h('h2', {}, label), tagLang(paragraphs(s[key]), loc.tag));
    // New format: "examples" (2–3 collapsible items). Old format: one "example" string, shown as before.
    const examples = Array.isArray(s.examples) ? s.examples.filter((ex) => ex && (ex.title || ex.body)) : [];
    const hasExamples = examples.length > 0;
    return [
      translationNote(loc, 'lesson'),
      s.inShort ? section('inShort', t('lessonInShort'), 'big-idea') : null,
      section('plainWords', t('lessonPlainWords'), 'plain'),
      hasExamples ? examplesSection(examples, loc.tag) : null,
      section('ruleOfThumb', t('lessonRuleOfThumb'), 'rule'),
      !hasExamples && s.example ? section('example', t('lessonExample'), 'example') : null,
      section('commonTrap', t('lessonCommonTrap'), 'trap'),
    ].filter(Boolean);
  }

  function lessonStep() {
    const heading = h('h1');
    const body = h('div', { class: 'stack' });
    // Redraws in place, so the picker keeps focus and open examples stay open.
    const draw = () => {
      const loc = localizeLesson(lesson, tr);
      const open = [...body.querySelectorAll('.example-item')].map((el) => el.open);
      heading.textContent = loc.item.title;
      heading.lang = 'en';
      tagLang(heading, loc.tag);
      body.replaceChildren(...lessonBody(loc));
      if (open.length) body.querySelectorAll('.example-item').forEach((el, i) => { el.open = Boolean(open[i]); });
    };
    let picks = 0;
    const changeLanguage = async () => {
      const pick = ++picks;
      const loaded = await currentTranslation(course);
      if (pick !== picks) return; // another language was picked meanwhile
      tr = loaded;
      draw();
    };
    draw();
    return {
      heading,
      node: h('article', { class: 'lesson stack' },
        h('p', { class: 'eyebrow' }, t('lessonEyebrow', { skill: skill.id, minutes: lesson.estimatedMinutes })),
        heading,
        lesson.reviewed === false ? h('p', { class: 'draft-note' }, t('lessonNotReviewed')) : null,
        PICKER_EVERYWHERE ? languagePicker({ compact: true, onChange: changeLanguage }) : null,
        body,
        h('div', { class: 'actions' },
          h('button', {
            class: 'btn primary block',
            type: 'button',
            onclick: () => {
              updateCourse(course.id, (c) => { c.lessonsSeen[lesson.id] = new Date().toISOString(); });
              next(0);
            },
          }, questions.length ? t('lessonStartQuestions', { n: questions.length }) : t('lessonFinish')))),
    };
  }

  function questionStep(i) {
    const explained = localizeQuestion(questions[i], tr);
    const q = explained.item;
    const last = i === questions.length - 1;
    return questionView({
      question: q,
      explained,
      eyebrow: `${t('questionEyebrow', { n: i + 1, total: questions.length })} · ${skill.id} ${skill.title}`,
      scenario: scenarioName(course, q),
      onSubmit: (isCorrect) => {
        results.push({ q, tag: explained.tag, correct: isCorrect });
        let outcome = 'none';
        let left = 0;
        updateCourse(course.id, (c) => {
          outcome = recordAnswer(c, q.id, isCorrect);
          left = answersLeftToClear(c, q.id);
        });
        return { outcome, left };
      },
      nextLabel: last ? t('seeSummary') : t('nextQuestion'),
      onNext: () => next(i + 1),
    });
  }

  function summaryStep() {
    const correct = results.filter((r) => r.correct).length;
    const missed = results.length - correct;
    const recap = lesson ? localizeLesson(lesson, tr) : null;
    const upNext = nextSkill(course, courseProgress(course.id), skill.id);
    const heading = h('h1', {}, t('summaryTitle'));
    return {
      heading,
      node: h('section', { class: 'summary stack' },
        h('p', { class: 'eyebrow' }, `${skill.id} ${skill.title}`),
        heading,
        results.length
          ? h('p', { class: 'score' }, t('summaryScore', { correct, total: results.length }))
          : h('p', {}, t('summaryNoQuestions')),
        missed ? h('p', { class: 'muted' }, t('summaryMissed', { n: missed })) : null,
        recap?.item.sections.inShort
          ? h('section', { class: 'lesson-section big-idea remember' }, h('h2', {}, t('summaryRemember')), tagLang(paragraphs(recap.item.sections.inShort), recap.tag))
          : null,
        results.length ? [
          h('h2', {}, t('summaryTakeaways')),
          h('ul', { class: 'takeaway-list', role: 'list' }, results.map((r) =>
            h('li', { class: r.correct ? 'good' : 'bad' },
              h('span', { class: 'mark', 'aria-hidden': 'true' }, r.correct ? '✓' : '✗'),
              h('span', { class: 'visually-hidden' }, r.correct ? t('resultCorrect') : t('resultIncorrect')),
              tagLang(h('span', {}, inlineRich(r.q.takeaway)), r.tag)))),
        ] : null,
        h('div', { class: 'actions stack-sm' },
          upNext && upNext.id !== skill.id
            ? h('a', { class: 'btn primary block', href: coursePath(course, 'skill', upNext.id) }, t('summaryNextSkill', { skill: `${upNext.id} ${upNext.title}` }))
            : null,
          missions.length ? h('a', { class: 'btn block', href: coursePath(course, 'mission', missions[0].id) }, t('summaryTryMission')) : null,
          h('a', { class: 'btn block', href: coursePath(course) }, t('summaryBackToCourse')),
          h('button', { class: 'btn ghost block', type: 'button', onclick: () => { results.length = 0; start(); } }, t('summaryRedo')))),
    };
  }

  function next(i) {
    if (i < questions.length) show(questionStep(i));
    else show(summaryStep());
  }

  function emptyStep() {
    const heading = h('h1', {}, t('skillEmptyTitle'));
    return {
      heading,
      node: h('section', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${skill.id} ${skill.title}`),
        heading,
        h('p', {}, t('skillEmptyText')),
        missions.length ? h('a', { class: 'btn block', href: coursePath(course, 'mission', missions[0].id) }, t('summaryTryMission')) : null,
        h('a', { class: 'btn block', href: coursePath(course) }, t('summaryBackToCourse'))),
    };
  }

  function start() {
    if (lesson) show(lessonStep());
    else if (questions.length) next(0);
    else show(emptyStep());
  }

  // First screen: rendered here so the app can place it, then focus its heading.
  const first = lesson ? lessonStep() : questions.length ? questionStep(0) : emptyStep();
  container.replaceChildren(first.node);
  view.heading = first.heading;
  return view;
}
