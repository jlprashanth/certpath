// Unit tests for lesson languages: js/translate.js (what the app shows) and
// scripts/translation-rules.mjs (what the content check reports).
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyTranslation, mergeTranslation, localizeLesson, localizeQuestion, languageOf, keepEndings } from '../js/translate.js';
import { sourceHash, translationProblems } from '../scripts/translation-rules.mjs';

const lesson = {
  id: 'l-1', skillId: '1.1', title: 'T',
  sections: { inShort: 'a', plainWords: 'b\n• one\n• two', ruleOfThumb: 'c', commonTrap: 'd', examples: [{ title: 'e', body: 'Run `ls` 20 times', why: 'w' }] },
};
const question = {
  id: 'q-1', stem: 'Stem', selectCount: 1, takeaway: 'tk',
  options: [{ id: 'a', text: 'A', correct: true, why: 'yes' }, { id: 'b', text: 'B', correct: false, why: 'no, 30%' }],
};
const teLesson = (over = {}) => ({
  sourceHash: sourceHash('lesson', lesson), reviewed: false, title: 'T te',
  sections: { inShort: 'a te', plainWords: 'b te\n• okati\n• rendu', ruleOfThumb: 'c te', commonTrap: 'd te', examples: [{ title: 'e te', body: '`ls` ni 20 saarlu run cheyyi', why: 'w te' }], ...over },
});
const teQuestion = (over = {}) => ({ sourceHash: sourceHash('question', question), reviewed: true, whys: { a: 'avunu', b: 'kaadu, 30%' }, takeaway: 'tk te', ...over });
const tr = (l, q) => mergeTranslation('te', [{ lessons: l ? { 'l-1': l } : {}, questions: {} }, { lessons: {}, questions: q ? { 'q-1': q } : {} }]);

test('unknown or missing language falls back to English', () => {
  assert.equal(languageOf(null).code, 'en');
  assert.equal(languageOf('xx').code, 'en');
  assert.equal(languageOf('ta').tag, 'ta-Latn');
});

test('a translated lesson replaces title and sections; the original is untouched', () => {
  const r = localizeLesson(lesson, tr(teLesson()));
  assert.equal(r.status, 'draft');
  assert.equal(r.tag, 'te-Latn');
  assert.equal(r.item.title, 'T te');
  assert.equal(r.item.skillId, '1.1');
  assert.equal(lesson.title, 'T');
});

test('English, missing and incomplete translations show the English text', () => {
  assert.deepEqual(localizeLesson(lesson, emptyTranslation('en')), { item: lesson, tag: null, status: 'english' });
  assert.deepEqual(localizeLesson(lesson, tr()), { item: lesson, tag: null, status: 'missing' });
  assert.equal(localizeLesson(lesson, tr(teLesson({ commonTrap: '' }))).item, lesson);
  assert.equal(localizeLesson(lesson, tr(teLesson({ examples: [] }))).item, lesson);
  assert.equal(localizeQuestion(question, tr(null, teQuestion({ whys: { a: 'x' } }))).status, 'missing');
});

test('a translated question keeps the English stem, options and right answers', () => {
  // Even a file that tries to change them can't.
  const r = localizeQuestion(question, tr(null, { ...teQuestion(), stem: 'X', options: [{ id: 'b', correct: true }] }));
  assert.equal(r.status, 'ready');
  assert.equal(r.item.stem, 'Stem');
  assert.deepEqual(r.item.options.map((o) => [o.id, o.text, o.correct, o.why]), [['a', 'A', true, 'avunu'], ['b', 'B', false, 'kaadu, 30%']]);
  assert.equal(r.item.takeaway, 'tk te');
});

test('Tanglish endings stay with their word', () => {
  assert.equal(keepEndings('prompt-la Claude-ku 60-person two-sentence - x'), 'prompt\u2011la Claude\u2011ku 60-person two-sentence - x');
});

test('good translations have no problems', () => {
  assert.deepEqual(translationProblems('lesson', lesson, teLesson()), { errors: [], warnings: [] });
  assert.deepEqual(translationProblems('question', question, teQuestion()), { errors: [], warnings: [] });
});

test('the check reports missing parts, script letters, changed code and lists', () => {
  const errs = (over) => translationProblems('lesson', lesson, teLesson(over)).errors.join('\n');
  assert.match(errs({ inShort: '' }), /"sections.inShort" is missing/);
  assert.match(errs({ inShort: 'తెలుగు' }), /Indian-script/);
  assert.match(errs({ inShort: 'தமிழ்' }), /Indian-script/);
  assert.match(errs({ plainWords: 'b te\n• okati' }), /1 list item\(s\), but the English has 2/);
  assert.match(errs({ examples: [{ title: 'e', body: '`dir` 20', why: 'w' }] }), /inline code/);
  assert.match(errs({ examples: [...teLesson().sections.examples, { title: 'x', body: 'x', why: 'x' }] }), /more examples/);
  const q = translationProblems('question', question, teQuestion({ whys: { a: 'x', z: 'y' } })).errors.join('\n');
  assert.match(q, /"whys.b" is missing/);
  assert.match(q, /no option "z"/);
  const fenced = { ...question, takeaway: '```json\n{"a": 1}\n```' };
  assert.match(translationProblems('question', fenced, teQuestion({ takeaway: '```json\n{"a": 2}\n```' })).errors.join(), /code blocks must be the same/);
});

test('changed English and lost numbers give warnings', () => {
  const changed = { ...question, options: question.options.map((o) => ({ ...o, correct: !o.correct })) };
  assert.match(translationProblems('question', changed, teQuestion()).warnings[0], /English changed/);
  assert.match(translationProblems('question', question, teQuestion({ whys: { a: 'x', b: 'kaadu' } })).warnings[0], /30/);
  assert.match(translationProblems('question', question, teQuestion({ sourceHash: '' })).errors[0], /stamp-translations/);
});
