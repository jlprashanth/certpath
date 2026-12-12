// Unit tests for the answer-cue checks in scripts/answer-cues.mjs.
// Run: node --test tests/answer-cues.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REASON_CLAUSE, hasReason, openerOf, isOddOneOut, oddOneOut, reasonGap, openerCues,
} from '../scripts/answer-cues.mjs';

const opt = (text, correct = false) => ({ text, correct });
const q = (id, ...options) => ({ id, options });

test('the reason-clause pattern is the agreed one', () => {
  assert.equal(String(REASON_CLAUSE), String(/\b(so that|so |since|because|as it|as they|as the|to keep|to save|to avoid|to make)\b/i));
  assert.ok(hasReason('Send it now, since the team is waiting.'));
  assert.ok(hasReason('Use a table so the team can scan it.'));
  assert.ok(!hasReason('Ask for twenty varied names.'));
});

test('a. odd one out: reasons on exactly the wrong options, or exactly the right ones', () => {
  const wrongOnly = q('w', opt('Check the source.', true), opt('Ask Claude, since it wrote it.'), opt('Skip it, because it is internal.'), opt('Delete it so nothing is wrong.'));
  const rightOnly = q('r', opt('Check the source, since it settles it.', true), opt('Ask Claude.'), opt('Skip it.'), opt('Delete it.'));
  const mixed = q('m', opt('Check the source, since it settles it.', true), opt('Ask Claude, since it wrote it.'), opt('Skip it.'), opt('Delete it.'));
  const partWrong = q('p', opt('Check the source.', true), opt('Ask Claude, since it wrote it.'), opt('Skip it, because it is internal.'), opt('Delete it.'));
  const none = q('n', opt('Check the source.', true), opt('Ask Claude.'), opt('Skip it.'));
  const all = q('a', opt('Check it, since…', true), opt('Ask, since…'), opt('Skip, since…'));
  assert.equal(isOddOneOut(wrongOnly), true);
  assert.equal(isOddOneOut(rightOnly), true);
  assert.equal(isOddOneOut(mixed), false);
  assert.equal(isOddOneOut(partWrong), false);
  assert.equal(isOddOneOut(none), false);
  assert.equal(isOddOneOut(all), false);
  // Select TWO: both right options carry a reason and no wrong one does.
  const two = q('t', opt('A, since x.', true), opt('B, so y.', true), opt('C.'), opt('D.'), opt('E.'));
  assert.equal(isOddOneOut(two), true);
});

test('a. odd one out warns above max(2, 15% of the questions) and lists the ids', () => {
  const odd = (id) => q(id, opt('Right.', true), opt('Wrong, since x.'), opt('Wrong, so y.'));
  const fine = (id) => q(id, opt('Right, since x.', true), opt('Wrong, since x.'), opt('Wrong.'));
  // 10 questions: limit is max(2, 1.5) = 2.
  const ten = [odd('o1'), odd('o2'), ...Array.from({ length: 8 }, (_, i) => fine(`f${i}`))];
  assert.deepEqual(oddOneOut(ten), { ids: ['o1', 'o2'], limit: 2, warn: false });
  ten[2] = odd('o3');
  assert.equal(oddOneOut(ten).warn, true);
  assert.deepEqual(oddOneOut(ten).ids, ['o1', 'o2', 'o3']);
  // 24 questions: limit is 3.6, so 3 is fine and 4 warns.
  const many = (n) => [...Array.from({ length: n }, (_, i) => odd(`o${i}`)), ...Array.from({ length: 24 - n }, (_, i) => fine(`f${i}`))];
  assert.equal(oddOneOut(many(3)).warn, false);
  assert.equal(oddOneOut(many(4)).warn, true);
});

test('b. gap: warns when right and wrong options differ by more than 25 points', () => {
  // Right: 1 of 2 with a reason (50%). Wrong: 3 of 4 (75%) → gap 25, no warning.
  const even = [
    q('1', opt('R, since x.', true), opt('W, since x.'), opt('W, so y.')),
    q('2', opt('R.', true), opt('W, because z.'), opt('W.')),
  ];
  const g = reasonGap(even);
  assert.deepEqual([g.correctPct, g.wrongPct, g.gap, g.warn], [50, 75, 25, false]);
  // Wrong: 4 of 4 (100%) → gap 50, warning.
  even[1].options[2] = opt('W, to save time.');
  const g2 = reasonGap(even);
  assert.deepEqual([g2.wrongPct, g2.gap, g2.warn], [100, 50, true]);
  assert.equal(reasonGap([]).warn, false);
});

test('c. opener: a first word used 5+ times whose right share is far from the overall share', () => {
  assert.equal(openerOf('  "Check" the dates.'), 'check');
  assert.equal(openerOf('Needs revision: fix it.'), 'needs');
  // 5 questions × 4 options: 5 right (25% overall). "Check" opens 5 options, 4 of them right (80%) → 55 points.
  const qs = Array.from({ length: 5 }, (_, i) => q(`q${i}`,
    opt(i < 4 ? 'Check the source.' : 'Read the source.', true),
    opt(i === 4 ? 'Check the font.' : 'Ask Claude.'),
    opt('Skip it.'),
    opt('Delete it.')));
  const c = openerCues(qs);
  assert.equal(c.overallPct, 25);
  const check = c.words.find((w) => w.word === 'check');
  assert.deepEqual([check.count, check.correct, check.correctPct, check.warn], [5, 4, 80, true]);
  // "Skip" opens 5 options, none right: 0% vs 25% → 25 points, no warning.
  assert.equal(c.words.find((w) => w.word === 'skip').warn, false);
  // Fewer than 5 options with the same opener are never reported.
  assert.equal(c.words.find((w) => w.word === 'read'), undefined);
  // Balanced: 2 of 5 "Check" options right (40% vs 25%) → no warning.
  qs[0].options[0].text = 'Read the source.';
  qs[1].options[0].text = 'Read the source.';
  qs[0].options[1].text = 'Check the font.';
  qs[1].options[1].text = 'Check the logo.';
  const c2 = openerCues(qs).words.find((w) => w.word === 'check');
  assert.deepEqual([c2.count, c2.correct, c2.warn], [5, 2, false]);
});
