// Unit tests for the content-check rules in scripts/content-rules.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { itemCodeProblems, questionTagProblems, taskCoverage, textFields, MIN_QUESTIONS_PER_TASK } from '../scripts/content-rules.mjs';

const ts = new Map([
  ['1.1', { id: '1.1', domainId: 'd1' }],
  ['1.6', { id: '1.6', domainId: 'd1' }],
  ['2.1', { id: '2.1', domainId: 'd2' }],
]);
const ctx = (over = {}) => ({ scenarioIds: new Set([1, 2, 3, 4, 5, 6]), taskStatements: ts, domainId: 'd1', skillCovers: ['1.1', '1.6'], ...over });

test('every text field of each item kind is checked', () => {
  const lesson = { sections: { inShort: 'a', plainWords: 'b', ruleOfThumb: 'c', commonTrap: 'd', examples: [{ title: 't', body: 'x', why: 'y' }] } };
  assert.deepEqual(textFields('lesson', lesson).map(([k]) => k), ['inShort', 'plainWords', 'ruleOfThumb', 'commonTrap', 'examples[0].title', 'examples[0].body', 'examples[0].why']);
  const q = { stem: 's', takeaway: 't', options: [{ id: 'a', text: 'x', why: 'y' }] };
  assert.deepEqual(textFields('question', q).map(([k]) => k), ['stem', 'takeaway', 'option a text', 'option a why']);
  const m = { goal: 'g', safetyNote: 'n', steps: ['1'], checklist: ['c'] };
  assert.deepEqual(textFields('mission', m).map(([k]) => k), ['goal', 'safetyNote', 'steps[0]', 'checklist[0]']);
});

test('unclosed fences and bad ```json are reported with where they are', () => {
  const q = { stem: 'Look:\n```json\n{"a": }\n```', takeaway: 'ok', options: [{ id: 'b', text: '```bash\nclaude -p', why: 'fine' }] };
  const p = itemCodeProblems('question', q);
  assert.equal(p.length, 2);
  assert.match(p[0], /^stem: ```json block on line 2 is not valid JSON/);
  assert.match(p[1], /^option b text: code fence opened on line 1/);
  assert.deepEqual(itemCodeProblems('mission', { goal: 'Use `--resume`.', steps: ['```json\n{"ok": true}\n```'], checklist: [], safetyNote: 'x' }), []);
});

test('scenario must be a whole number 1–6 and exist in the course', () => {
  assert.deepEqual(questionTagProblems({ scenario: 3, covers: ['1.1'] }, ctx()).errors, []);
  for (const bad of [0, 7, 2.5, '3']) {
    assert.match(questionTagProblems({ scenario: bad, covers: ['1.1'] }, ctx()).errors[0], /whole number from 1 to 6/);
  }
  assert.match(questionTagProblems({ scenario: 6, covers: ['1.1'] }, ctx({ scenarioIds: new Set([1, 2]) })).errors[0], /not in course.json/);
  // No scenario is fine (CCAO-F questions have none).
  assert.deepEqual(questionTagProblems({}, ctx({ taskStatements: new Map() })), { errors: [], warnings: [] });
});

test('covers must name task statements of the question’s own domain', () => {
  assert.match(questionTagProblems({ covers: ['9.9'] }, ctx()).errors[0], /unknown task statement "9.9"/);
  assert.match(questionTagProblems({ covers: ['2.1'] }, ctx()).errors[0], /belongs to d2, not d1/);
  assert.match(questionTagProblems({ covers: [] }, ctx()).errors[0], /non-empty array/);
  assert.match(questionTagProblems({ covers: ['1.6'] }, ctx({ skillCovers: ['1.1'] })).warnings[0], /its skill doesn't list/);
  assert.match(questionTagProblems({}, ctx()).warnings[0], /has no "covers"/);
});

test('task coverage: counts per statement, only for domains with content', () => {
  const list = [...ts.values()];
  const qs = [{ covers: ['1.1'] }, { covers: ['1.1', '1.6'] }, { covers: ['1.1', '1.1'] }, {}];
  const { rows, under } = taskCoverage(list, qs, new Set(['d1']));
  assert.deepEqual(rows, [{ id: '1.1', domainId: 'd1', count: 3 }, { id: '1.6', domainId: 'd1', count: 1 }]);
  assert.equal(MIN_QUESTIONS_PER_TASK, 2);
  assert.deepEqual(under.map((r) => r.id), ['1.6'], 'a task statement with one question is flagged; d2 has no content so 2.1 is not');
  assert.deepEqual(taskCoverage(list, qs, new Set()).rows, []);
});
