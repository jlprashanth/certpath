// Unit tests for the review-queue rules and progress storage helpers.
// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  recordAnswer, reviewQueue, dueDate, pickSkillQuestions, sittingSize, answersLeftToClear,
  CLEAR_AFTER, PRACTICE_WINDOW_HOURS,
} from '../js/learning.js';
import en from '../js/strings/en.js';
import { migrate, SCHEMA_VERSION, StoreError } from '../js/store.js';

const day = (n, hour = 10, min = 0) => new Date(2026, 11, 1 + n, hour, min);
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
  recordAnswer(cp, 'q1', true, day(1));
  assert.deepEqual([cp.answers.q1.attempts, cp.answers.q1.correct, cp.answers.q1.last], [2, 1, true]);
});

test('the review message counts the right answers still needed', () => {
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0));
  assert.equal(answersLeftToClear(cp, 'q1'), CLEAR_AFTER);
  assert.equal(recordAnswer(cp, 'q1', true, day(1)), 'advanced');
  assert.equal(answersLeftToClear(cp, 'q1'), 2);
  assert.match(en.resultReviewStreak({ n: 2 }), /^Right again! 2 more right answers on later days clear it\.$/);
  assert.equal(recordAnswer(cp, 'q1', true, day(4)), 'advanced');
  assert.equal(answersLeftToClear(cp, 'q1'), 1);
  assert.match(en.resultReviewStreak({ n: 1 }), /^Right again! 1 more right answer on a later day clears it\.$/);
  assert.equal(recordAnswer(cp, 'q1', true, day(11)), 'cleared');
  assert.equal(answersLeftToClear(cp, 'q1'), 0);
});

test('a retry within 12 hours is practice: attempts and review update, the score does not', () => {
  assert.equal(PRACTICE_WINDOW_HOURS, 12);
  const cp = emptyCp();
  recordAnswer(cp, 'q1', false, day(0, 9));
  const counted = cp.answers.q1.lastAt;
  // "Redo this skill" right after seeing the answers: right, but only practice.
  recordAnswer(cp, 'q1', true, day(0, 9, 30));
  assert.deepEqual([cp.answers.q1.attempts, cp.answers.q1.correct], [2, 1]);
  assert.equal(cp.answers.q1.last, false, 'score still shows the first answer');
  assert.equal(cp.answers.q1.lastAt, counted);
  assert.ok(cp.review.q1, 'still in the review list');
  // A wrong practice answer still feeds the review list, but doesn't lower a counted right answer.
  recordAnswer(cp, 'q2', true, day(0, 9));
  assert.equal(recordAnswer(cp, 'q2', false, day(0, 10)), 'added');
  assert.equal(cp.answers.q2.last, true);
  assert.ok(cp.review.q2);
  // 12 hours after the last COUNTED answer (not the last practice) it counts again.
  recordAnswer(cp, 'q1', true, day(0, 20, 59));
  assert.equal(cp.answers.q1.last, false, 'just under 12 hours after the counted answer');
  recordAnswer(cp, 'q1', true, day(0, 21));
  assert.equal(cp.answers.q1.last, true, 'exactly 12 hours later counts');
  assert.equal(cp.answers.q1.lastAt, day(0, 21).toISOString());
  // A clock that moved backwards must not freeze the score.
  recordAnswer(cp, 'q1', false, day(-3));
  assert.equal(cp.answers.q1.last, false);
});

test('a skill sitting is max(5, unseen) questions, capped at 8', () => {
  const qs = (n) => Array.from({ length: n }, (_, i) => ({ id: `x${i + 1}` }));
  const cp = emptyCp();
  assert.equal(sittingSize(qs(3), cp), 5, 'small skills show everything they have');
  assert.equal(sittingSize(qs(6), cp), 6, 'a first sitting shows all 6');
  assert.equal(sittingSize(qs(12), cp), 8, 'capped at 8');
  for (const id of ['x1', 'x2', 'x3', 'x4']) recordAnswer(cp, id, true, day(0));
  assert.equal(sittingSize(qs(6), cp), 5, 'only 2 unseen, so the minimum of 5');
  const c = { questionsBySkill: new Map([['1.1', qs(6)]]) };
  assert.equal(pickSkillQuestions(c, emptyCp(), '1.1').length, 6);
  assert.equal(pickSkillQuestions(c, cp, '1.1').length, 5);
});

test('a skill sitting picks due reviews first, then unseen, then the rest', () => {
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
  assert.deepEqual(Object.keys(ok.courses.x).sort(), ['answers', 'lastSkillId', 'lessonsSeen', 'missions', 'mocks', 'review']);
  assert.throws(() => migrate({ hello: 1 }), (e) => e instanceof StoreError && e.code === 'invalid');
  assert.throws(() => migrate({ schemaVersion: SCHEMA_VERSION + 1 }), (e) => e instanceof StoreError && e.code === 'newer');
});

test('Start and Next skip skills in domains with no content yet', async () => {
  const { nextSkill } = await import('../js/learning.js');
  const skills = [
    { id: '1A', domainId: 'd1' }, { id: '1B', domainId: 'd1' },
    { id: '2A', domainId: 'd2' }, { id: '3A', domainId: 'd3' },
  ];
  const by = (pairs) => new Map(skills.map((s) => [s.id, pairs[s.id] ?? []]));
  // d2 has nothing yet; d1 and d3 have one question per skill.
  const c = {
    skills,
    questionsBySkill: by({ '1A': [{ id: 'q1' }], '1B': [{ id: 'q2' }], '3A': [{ id: 'q3' }] }),
    lessonsBySkill: by({}),
    missionsBySkill: by({}),
  };
  const cp = emptyCp();
  assert.equal(nextSkill(c, cp, null).id, '1A', 'Start opens the first skill with content');
  assert.equal(nextSkill(c, cp, '1B').id, '3A', 'Next after 1B skips the empty domain d2');
  cp.answers.q1 = { attempts: 1, correct: 1, last: true, lastAt: null };
  cp.answers.q2 = { attempts: 1, correct: 1, last: true, lastAt: null };
  cp.answers.q3 = { attempts: 1, correct: 1, last: true, lastAt: null };
  assert.equal(nextSkill(c, cp, null), null, 'nothing left: an empty skill is never "next"');
});
