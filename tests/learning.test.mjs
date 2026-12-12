// Unit tests for the review-queue rules and progress storage helpers.
// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { recordAnswer, reviewQueue, dueDate, pickSkillQuestions, CLEAR_AFTER } from '../js/learning.js';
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

test('right on day 1 → 3 days → 7 days; third right in a row → cleared', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0));
  assert.equal(CLEAR_AFTER, 3);
  assert.equal(recordAnswer(cp, 'q1', true, day(1)), 'advanced');
  assert.equal(cp.review.q1.dueAt, dueDate(day(1), 3).toISOString());
  assert.equal(recordAnswer(cp, 'q1', true, day(4)), 'advanced');
  assert.equal(cp.review.q1.dueAt, dueDate(day(4), 7).toISOString());
  assert.equal(recordAnswer(cp, 'q1', true, day(11)), 'cleared');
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

test('a skill sitting shows 5: due reviews first, then unseen, then the rest', () => {
  const ids = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
  const skillCourse = { questionsBySkill: new Map([['1.1', ids.map((id) => ({ id }))]]) };
  const cp = emptyCp();
  // s1, s2: answered right. s3: missed, not yet due. s7: missed, due now. s4–s6, s8: unseen.
  recordAnswer(cp, 's1', true, day(0));
  recordAnswer(cp, 's2', true, day(0));
  recordAnswer(cp, 's7', false, day(0));
  recordAnswer(cp, 's3', false, day(1));
  const pick = (max) => pickSkillQuestions(skillCourse, cp, '1.1', max, day(1, 12)).map((q) => q.id);
  // s7 is due; unseen ones fill the rest. Picked questions keep course order.
  assert.deepEqual(pick(5), ['s4', 's5', 's6', 's7', 's8']);
  assert.deepEqual(pick(3), ['s4', 's5', 's7']);
  // All seen, nothing due: the missed one (s3) comes before ones answered right.
  for (const id of ['s4', 's5', 's6', 's7', 's8']) recordAnswer(cp, id, true, day(1, 11));
  assert.deepEqual(pick(5), ['s1', 's2', 's3', 's4', 's5']);
  // Fewer than 5 questions: all of them.
  assert.equal(pickSkillQuestions(skillCourse, cp, 'none', 5, day(1)).length, 0);
});

test('migrate accepts current data, rejects junk and newer versions', () => {
  const ok = migrate({ schemaVersion: SCHEMA_VERSION, courses: { x: { answers: { q: {} } } } });
  assert.deepEqual(Object.keys(ok.courses.x).sort(), ['answers', 'lastSkillId', 'lessonsSeen', 'missions', 'review']);
  assert.throws(() => migrate({ hello: 1 }), (e) => e instanceof StoreError && e.code === 'invalid');
  assert.throws(() => migrate({ schemaVersion: SCHEMA_VERSION + 1 }), (e) => e instanceof StoreError && e.code === 'newer');
});
