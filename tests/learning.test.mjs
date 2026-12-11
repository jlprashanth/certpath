// Unit tests for the review-queue rules and progress storage helpers.
// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { recordAnswer, reviewQueue, dueDate, CLEAR_AFTER } from '../js/learning.js';
import { migrate, SCHEMA_VERSION, StoreError } from '../js/store.js';

const day = (n, hour = 10) => new Date(2026, 11, 1 + n, hour);
const emptyCp = () => ({ lessonsSeen: {}, answers: {}, review: {}, missions: {}, lastSkillId: null });
const course = { questionsById: new Map([['q1', {}], ['q2', {}]]) };

test('a missed question is due the next day (from midnight)', () => {
  const cp = emptyCp();
  assert.equal(recordAnswer(cp, 'q1', false, day(0, 23)), 'added');
  assert.equal(cp.review.q1.dueAt, dueDate(day(0), 1).toISOString());
  assert.equal(reviewQueue(course, cp, day(0, 23)).due.length, 0);
  assert.equal(reviewQueue(course, cp, day(1, 0)).due.length, 1);
});

test('right on day 1 → back in 3 days; right again → cleared', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0));
  assert.equal(recordAnswer(cp, 'q1', true, day(1)), 'advanced');
  assert.equal(cp.review.q1.dueAt, dueDate(day(1), 3).toISOString());
  assert.equal(CLEAR_AFTER, 2);
  assert.equal(recordAnswer(cp, 'q1', true, day(4)), 'cleared');
  assert.equal(cp.review.q1, undefined);
});

test('a wrong answer resets the streak and the schedule', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0));
  recordAnswer(cp, 'q1', true, day(1));
  assert.equal(recordAnswer(cp, 'q1', false, day(4)), 'reset');
  assert.deepEqual([cp.review.q1.step, cp.review.q1.streak], [0, 0]);
  assert.equal(cp.review.q1.dueAt, dueDate(day(4), 1).toISOString());
});

test('right answers before the due date do not change the schedule', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0));
  const before = { ...cp.review.q1 };
  assert.equal(recordAnswer(cp, 'q1', true, day(0, 12)), 'early');
  assert.deepEqual(cp.review.q1, before);
});

test('due items come before later ones; removed questions are skipped', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q2', false, day(0));
  recordAnswer(cp, 'q1', false, day(2));
  recordAnswer(cp, 'gone', false, day(0));
  const q = reviewQueue(course, cp, day(1));
  assert.deepEqual(q.due.map((i) => i.qid), ['q2']);
  assert.deepEqual(q.later.map((i) => i.qid), ['q1']);
});

test('answers keep attempts and the latest result', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0));
  recordAnswer(cp, 'q1', true, day(0));
  assert.deepEqual([cp.answers.q1.attempts, cp.answers.q1.correct, cp.answers.q1.last], [2, 1, true]);
});

test('migrate accepts current data, rejects junk and newer versions', () => {
  const ok = migrate({ schemaVersion: SCHEMA_VERSION, courses: { x: { answers: { q: {} } } } });
  assert.deepEqual(Object.keys(ok.courses.x).sort(), ['answers', 'lastSkillId', 'lessonsSeen', 'missions', 'review']);
  assert.throws(() => migrate({ hello: 1 }), (e) => e instanceof StoreError && e.code === 'invalid');
  assert.throws(() => migrate({ schemaVersion: SCHEMA_VERSION + 1 }), (e) => e instanceof StoreError && e.code === 'newer');
});
