// Mock exam logic: weighted draw against the real content, scenarios,
// scoring, the clock, and the v1 → v2 storage migration.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  allocateByWeight, buildMock, scoreMock, timeLeftMs, isTimeUp, formatClock,
  isAnswerCorrect, attemptCounts, domainPct, answersToRecord, shouldDiscard, isCompleteAnswer,
} from '../js/mock.js';
import { migrate, SCHEMA_VERSION } from '../js/store.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Same indexes as js/data.js buildCourse(), built from the real content files.
function loadCourse(id) {
  const dir = join(ROOT, 'content', id);
  const course = JSON.parse(readFileSync(join(dir, 'course.json'), 'utf8'));
  const files = course.domainFiles.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
  const questions = files.flatMap((f) => f.questions ?? []);
  return {
    ...course,
    questions,
    domainsById: new Map(course.domains.map((d) => [d.id, d])),
    skillsById: new Map(course.skills.map((s) => [s.id, s])),
    questionsById: new Map(questions.map((q) => [q.id, q])),
  };
}

// Deterministic random so draws are repeatable.
function seeded(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const emptyCp = () => ({ answers: {}, review: {}, mocks: { active: null, last: null, history: [] } });
const domainOf = (course, qid) => course.skillsById.get(course.questionsById.get(qid).skillId).domainId;
const NOW = new Date('2026-12-22T10:00:00Z');

test('allocateByWeight splits by weight and sums to n', () => {
  const domains = [{ id: 'a', weight: 15 }, { id: 'b', weight: 20 }, { id: 'c', weight: 65 }];
  const out = allocateByWeight(domains, { a: 99, b: 99, c: 99 }, 70);
  assert.equal(out.a + out.b + out.c, 70);
  assert.deepEqual(out, { a: 11, b: 14, c: 45 });
});

test('allocateByWeight moves a shortfall to domains with spare questions', () => {
  const domains = [{ id: 'a', weight: 50 }, { id: 'b', weight: 50 }];
  const out = allocateByWeight(domains, { a: 10, b: 99 }, 40);
  assert.deepEqual(out, { a: 10, b: 30 });
});

test('CCAO-F mock: 70 unique questions, 120 minutes, every domain by weight', () => {
  const course = loadCourse('ccao-f');
  const m = buildMock(course, emptyCp(), { now: NOW, random: seeded() });
  assert.equal(m.qids.length, 70);
  assert.equal(new Set(m.qids).size, 70);
  assert.equal(m.minutes, 120);
  assert.equal(new Date(m.deadline) - new Date(m.startedAt), 120 * 60_000);
  assert.equal(m.scenarios, null);
  const counts = {};
  for (const qid of m.qids) counts[domainOf(course, qid)] = (counts[domainOf(course, qid)] ?? 0) + 1;
  for (const d of course.domains) {
    const expected = (70 * d.weight) / 100;
    assert.ok(Math.abs(counts[d.id] - expected) < 1, `${d.id}: ${counts[d.id]} vs ${expected}`);
  }
  // Every question has a stored option order that is a permutation of its options.
  for (const qid of m.qids) {
    const q = course.questionsById.get(qid);
    assert.deepEqual([...m.optionOrder[qid]].sort(), q.options.map((o) => o.id).sort());
  }
});

test('a second mock prefers questions that were not in the last one', () => {
  const course = loadCourse('ccao-f');
  const cp = emptyCp();
  const first = buildMock(course, cp, { now: NOW, random: seeded(1) });
  cp.mocks.last = { qids: first.qids };
  const second = buildMock(course, cp, { now: NOW, random: seeded(2) });
  const overlap = second.qids.filter((q) => first.qids.includes(q)).length;
  // The bank holds fewer than two full papers, so some questions must repeat, but no more than needed (+ domain rounding).
  assert.ok(overlap <= 70 - (course.questions.length - 70) + 6, `overlap ${overlap}`);
});

test('CCAR-F mock: 4 scenarios, grouped, time scaled when the bank is short', () => {
  const course = loadCourse('ccar-f');
  assert.equal(course.exam.scenariosPerExam, 4);
  for (let seed = 1; seed <= 20; seed++) {
    const m = buildMock(course, emptyCp(), { now: NOW, random: seeded(seed) });
    assert.equal(m.scenarios.length, 4);
    assert.ok(m.qids.length <= 60);
    const seq = m.qids.map((qid) => course.questionsById.get(qid).scenario);
    assert.ok(seq.every((s) => m.scenarios.includes(s)));
    // Grouped: once a scenario ends it never comes back.
    const order = seq.filter((s, i) => i === 0 || s !== seq[i - 1]);
    assert.equal(new Set(order).size, order.length, 'questions are grouped by scenario');
    assert.equal(m.minutes, m.qids.length >= 60 ? 120 : Math.round((120 * m.qids.length) / 60));
  }
});

test('isAnswerCorrect needs exactly the right set', () => {
  const q = { options: [{ id: 'a', correct: true }, { id: 'b', correct: true }, { id: 'c', correct: false }] };
  assert.equal(isAnswerCorrect(q, ['a', 'b']), true);
  assert.equal(isAnswerCorrect(q, ['b', 'a']), true);
  assert.equal(isAnswerCorrect(q, ['a']), false);
  assert.equal(isAnswerCorrect(q, ['a', 'c']), false);
  assert.equal(isAnswerCorrect(q, []), false);
});

test('scoreMock scores by domain; unanswered counts as wrong', () => {
  const course = loadCourse('ccao-f');
  const m = buildMock(course, emptyCp(), { now: NOW, random: seeded(7) });
  // Answer the first 35 correctly, leave the rest blank.
  for (const qid of m.qids.slice(0, 35)) {
    m.answers[qid] = course.questionsById.get(qid).options.filter((o) => o.correct).map((o) => o.id);
  }
  const counts = attemptCounts(m, course);
  assert.deepEqual(counts, { total: 70, answered: 35, unanswered: 35, flagged: 0 });
  const r = scoreMock(m, course, new Date(NOW.getTime() + 30 * 60_000));
  assert.equal(r.correct, 35);
  assert.equal(r.total, 70);
  assert.equal(r.pct, 50);
  assert.equal(r.usedMinutes, 30);
  assert.equal(r.timedOut, false);
  const sum = Object.values(r.byDomain).reduce((s, d) => s + d.total, 0);
  assert.equal(sum, 70);
  for (const d of course.domains) assert.notEqual(domainPct(r, d.id), null);
});

test('the clock never goes below zero and reports time up', () => {
  const m = { startedAt: NOW.toISOString(), deadline: new Date(NOW.getTime() + 60_000).toISOString(), minutes: 1 };
  assert.equal(timeLeftMs(m, NOW), 60_000);
  assert.equal(isTimeUp(m, NOW), false);
  assert.equal(timeLeftMs(m, new Date(NOW.getTime() + 120_000)), 0);
  assert.equal(isTimeUp(m, new Date(NOW.getTime() + 120_000)), true);
  assert.equal(formatClock(7_200_000), '2:00:00');
  assert.equal(formatClock(247_000), '4:07');
  assert.equal(formatClock(500), '0:01');
});

test('v1 progress migrates to v2 with empty mocks and keeps answers', () => {
  assert.equal(SCHEMA_VERSION, 2);
  const v1 = {
    schemaVersion: 1,
    courses: { 'ccao-f': { lessonsSeen: {}, answers: { q: { attempts: 1, correct: 1, last: true, lastAt: NOW.toISOString() } }, review: {}, missions: {}, lastSkillId: '1.1' } },
  };
  const v2 = migrate(v1);
  assert.equal(v2.schemaVersion, 2);
  assert.deepEqual(v2.courses['ccao-f'].mocks, { active: null, last: null, history: [] });
  assert.equal(v2.courses['ccao-f'].answers.q.correct, 1);
});

test('broken mock data is dropped on load instead of breaking the app', () => {
  const v2 = migrate({ schemaVersion: 2, courses: { x: { mocks: { active: { nope: 1 }, last: 'junk', history: [1, { pct: 50 }] } } } });
  assert.deepEqual(v2.courses.x.mocks, { active: null, last: null, history: [{ pct: 50 }] });
});

// A tiny course for the recording rules: one single-answer and one Select TWO question.
function tinyCourse() {
  const qs = [
    { id: 'one', skillId: 's', selectCount: 1, options: [{ id: 'a', correct: true }, { id: 'b', correct: false }] },
    { id: 'two', skillId: 's', selectCount: 2, options: [{ id: 'a', correct: true }, { id: 'b', correct: true }, { id: 'c', correct: false }] },
  ];
  return {
    domains: [{ id: 'd1', weight: 100 }],
    skillsById: new Map([['s', { id: 's', domainId: 'd1' }]]),
    questionsById: new Map(qs.map((q) => [q.id, q])),
  };
}
const attemptWith = (answers) => ({ qids: ['one', 'two'], answers, flagged: {} });

test('answersToRecord: blank is not recorded', () => {
  assert.deepEqual(answersToRecord(attemptWith({}), tinyCourse()), []);
  assert.deepEqual(answersToRecord(attemptWith({ one: [] }), tinyCourse()), []);
});

test('answersToRecord: Select TWO with one picked is not recorded', () => {
  assert.equal(isCompleteAnswer(tinyCourse().questionsById.get('two'), ['a']), false);
  assert.deepEqual(answersToRecord(attemptWith({ two: ['a'] }), tinyCourse()), []);
});

test('answersToRecord: answered wrong is recorded false', () => {
  assert.deepEqual(answersToRecord(attemptWith({ one: ['b'], two: ['a', 'c'] }), tinyCourse()),
    [{ qid: 'one', isCorrect: false }, { qid: 'two', isCorrect: false }]);
});

test('answersToRecord: answered right is recorded true', () => {
  assert.deepEqual(answersToRecord(attemptWith({ one: ['a'], two: ['b', 'a'] }), tinyCourse()),
    [{ qid: 'one', isCorrect: true }, { qid: 'two', isCorrect: true }]);
});

test('blank and partial answers still score as wrong in the mock itself', () => {
  const course = tinyCourse();
  const a = { ...attemptWith({ two: ['a'] }), startedAt: NOW.toISOString(), deadline: new Date(NOW.getTime() + 60_000).toISOString(), minutes: 1 };
  const r = scoreMock(a, course, NOW);
  assert.deepEqual(r.perQuestion, { one: false, two: false });
  assert.equal(r.pct, 0);
});

test('shouldDiscard: only when no question has a complete answer', () => {
  const course = tinyCourse();
  assert.equal(shouldDiscard(attemptWith({}), course), true);
  assert.equal(shouldDiscard(attemptWith({ two: ['a'] }), course), true);
  assert.equal(shouldDiscard(attemptWith({ one: ['b'] }), course), false);
});

test('questions removed from the content are left out of counts and records', () => {
  const course = tinyCourse();
  const a = { qids: ['gone', 'one', 'two'], answers: { gone: ['a'], one: ['a'] }, flagged: { gone: true } };
  assert.deepEqual(attemptCounts(a, course), { total: 2, answered: 1, unanswered: 1, flagged: 0 });
  assert.deepEqual(answersToRecord(a, course), [{ qid: 'one', isCorrect: true }]);
});
