// Surface cues that give a question's answer away without reading it.
// Used by scripts/check-content.mjs (per-domain warnings) and tested in
// tests/answer-cues.test.mjs. Pure functions over question objects:
// { id, options: [{ text, correct }] }.

// A short "reason" tacked onto an option ("…so that…", "…since…").
export const REASON_CLAUSE = /\b(so that|so |since|because|as it|as they|as the|to keep|to save|to avoid|to make)\b/i;

// Thresholds (see docs/CONTENT-FORMAT.md, "What the check enforces").
export const ODD_ONE_OUT_MIN = 2; // warn when more than max(2, 15% of questions)…
export const ODD_ONE_OUT_SHARE = 0.15;
export const REASON_GAP_POINTS = 25; // percentage points
export const OPENER_MIN_OPTIONS = 5;
export const OPENER_GAP_POINTS = 40; // percentage points

const textOptions = (q) => (Array.isArray(q?.options) ? q.options : [])
  .filter((o) => o && typeof o.text === 'string' && o.text.trim());

export const hasReason = (text) => REASON_CLAUSE.test(text);

// An option's first word, lowercased, without punctuation ("Check…" → "check").
export function openerOf(text) {
  const first = String(text).trim().split(/\s+/)[0] || '';
  return first.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
}

// a. Odd one out: the options with a reason clause are exactly the wrong ones,
//    or exactly the right ones, so "pick the one(s) without / with a reason" works.
export function isOddOneOut(q) {
  const opts = textOptions(q);
  const withReason = opts.filter((o) => hasReason(o.text));
  if (withReason.length === 0 || withReason.length === opts.length) return false;
  const same = (group) => group.length === withReason.length && group.every((o) => withReason.includes(o));
  return same(opts.filter((o) => o.correct === true)) || same(opts.filter((o) => o.correct !== true));
}

export function oddOneOut(questions) {
  const ids = questions.filter(isOddOneOut).map((q) => q.id);
  const limit = Math.max(ODD_ONE_OUT_MIN, ODD_ONE_OUT_SHARE * questions.length);
  return { ids, limit, warn: ids.length > limit };
}

// b. Gap: the share of right options with a reason clause vs the share of wrong ones.
export function reasonGap(questions) {
  const opts = questions.flatMap(textOptions);
  const right = opts.filter((o) => o.correct === true);
  const wrong = opts.filter((o) => o.correct !== true);
  const share = (list) => (list.length ? (100 * list.filter((o) => hasReason(o.text)).length) / list.length : 0);
  const correctPct = share(right);
  const wrongPct = share(wrong);
  const gap = Math.abs(correctPct - wrongPct);
  return { correctPct, wrongPct, gap, warn: right.length > 0 && wrong.length > 0 && gap > REASON_GAP_POINTS };
}

// c. Opener: a first word used by 5+ options in the domain whose share of right
//    answers is far from the domain's overall share of right answers.
export function openerCues(questions) {
  const opts = questions.flatMap(textOptions);
  if (opts.length === 0) return { overallPct: 0, words: [] };
  const overallPct = (100 * opts.filter((o) => o.correct === true).length) / opts.length;
  const byWord = new Map();
  for (const o of opts) {
    const w = openerOf(o.text);
    if (!w) continue;
    const e = byWord.get(w) || { word: w, count: 0, correct: 0 };
    e.count++;
    if (o.correct === true) e.correct++;
    byWord.set(w, e);
  }
  const words = [...byWord.values()]
    .filter((e) => e.count >= OPENER_MIN_OPTIONS)
    .map((e) => {
      const correctPct = (100 * e.correct) / e.count;
      return { ...e, correctPct, gap: Math.abs(correctPct - overallPct), warn: Math.abs(correctPct - overallPct) > OPENER_GAP_POINTS };
    })
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
  return { overallPct, words };
}
