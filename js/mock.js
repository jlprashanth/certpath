// Mock exam rules: building a timed, exam-length paper from the question bank,
// scoring it like the real score report (% correct by domain), and the clock.
// Pure functions over a loaded course (js/data.js) and a course-progress
// object (js/store.js), so they are easy to test.
import { shuffle } from './learning.js';

// Rough guide only: the real exam reports a scaled score (720 to pass) and
// does not publish how raw answers map to it. Shown as advice, not a forecast.
export const MOCK_TARGET_PCT = 80;
// Keep this many finished attempts in the history list.
export const MOCK_HISTORY_MAX = 20;

/** Split `n` items across domains by weight (largest remainder), capped by what each domain has. */
export function allocateByWeight(domains, available, n) {
  const weightSum = domains.reduce((s, d) => s + d.weight, 0) || 1;
  const raw = domains.map((d) => ({ id: d.id, exact: (n * d.weight) / weightSum }));
  const out = Object.fromEntries(raw.map((r) => [r.id, Math.floor(r.exact)]));
  let left = n - Object.values(out).reduce((a, b) => a + b, 0);
  for (const r of [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1))) {
    if (left <= 0) break;
    out[r.id] += 1;
    left -= 1;
  }
  // A domain with too few questions gives its shortfall to domains with spare ones.
  let spill = 0;
  for (const d of domains) {
    const cap = available[d.id] ?? 0;
    if (out[d.id] > cap) {
      spill += out[d.id] - cap;
      out[d.id] = cap;
    }
  }
  while (spill > 0) {
    const room = domains
      .filter((d) => (available[d.id] ?? 0) > out[d.id])
      .sort((a, b) => b.weight - a.weight);
    if (!room.length) break;
    for (const d of room) {
      if (spill <= 0) break;
      out[d.id] += 1;
      spill -= 1;
    }
  }
  return out;
}

/** How a question ranks for a new mock: lower comes first. */
function freshness(q, cp, lastMockIds) {
  const inLast = lastMockIds.has(q.id) ? 2 : 0;
  const a = cp.answers[q.id];
  const known = a?.last ? 1 : 0; // unseen or last answered wrong come before last answered right
  return inLast + known;
}

/**
 * Build a new attempt. Questions are drawn per domain by the exam's weights,
 * preferring questions that weren't in the last mock and that are unseen or
 * were last answered wrong. Courses with scenarios (`exam.scenariosPerExam`)
 * draw from that many randomly picked scenarios, grouped by scenario like the
 * real exam; time is scaled if the bank can't fill a full-length paper.
 */
export function buildMock(course, cp, { now = new Date(), random = Math.random } = {}) {
  const exam = course.exam;
  const fullLength = exam.items.total;
  const domainOf = (q) => course.skillsById.get(q.skillId)?.domainId;

  let pool = course.questions.filter((q) => domainOf(q));
  let scenarioIds = null;
  const perExam = exam.scenariosPerExam;
  if (perExam && course.scenarios?.length) {
    scenarioIds = shuffle(course.scenarios.map((s) => s.id), random).slice(0, perExam);
    pool = pool.filter((q) => scenarioIds.includes(q.scenario));
  }

  const n = Math.min(fullLength, pool.length);
  const byDomain = new Map(course.domains.map((d) => [d.id, []]));
  for (const q of pool) byDomain.get(domainOf(q))?.push(q);
  const available = Object.fromEntries([...byDomain].map(([id, qs]) => [id, qs.length]));
  const counts = allocateByWeight(course.domains, available, n);

  const lastMockIds = new Set(cp.mocks?.last?.qids ?? []);
  let picked = [];
  for (const [domainId, qs] of byDomain) {
    const ranked = shuffle(qs, random)
      .map((q) => ({ q, r: freshness(q, cp, lastMockIds) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, counts[domainId] ?? 0)
      .map((x) => x.q);
    picked.push(...ranked);
  }

  if (scenarioIds) {
    // Grouped by scenario (in the drawn order), shuffled within each group.
    picked = scenarioIds.flatMap((sid) => shuffle(picked.filter((q) => q.scenario === sid), random));
  } else {
    picked = shuffle(picked, random);
  }

  const minutes = picked.length >= fullLength
    ? exam.timeMinutes
    : Math.max(1, Math.round((exam.timeMinutes * picked.length) / fullLength));
  const startedAt = now.toISOString();
  return {
    id: `mock-${now.getTime()}`,
    startedAt,
    deadline: new Date(now.getTime() + minutes * 60_000).toISOString(),
    minutes,
    scenarios: scenarioIds,
    qids: picked.map((q) => q.id),
    optionOrder: Object.fromEntries(picked.map((q) => [q.id, q.shuffleOptions === false
      ? q.options.map((o) => o.id)
      : shuffle(q.options, random).map((o) => o.id)])),
    answers: {},
    flagged: {},
    current: 0,
  };
}

/** Milliseconds left on the clock (never below 0). The clock never pauses. */
export function timeLeftMs(attempt, now = new Date()) {
  return Math.max(0, new Date(attempt.deadline).getTime() - now.getTime());
}

export function isTimeUp(attempt, now = new Date()) {
  return timeLeftMs(attempt, now) === 0;
}

/** "1:05:09" or "4:07" */
export function formatClock(ms) {
  const total = Math.ceil(ms / 1000);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (v) => String(v).padStart(2, '0');
  return hrs ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

/** True when the selected option ids are exactly the correct ones. */
export function isAnswerCorrect(question, selectedIds = []) {
  const chosen = new Set(selectedIds);
  return question.options.every((o) => o.correct === chosen.has(o.id));
}

/** True when exactly as many options are picked as the question asks for. */
export function isCompleteAnswer(question, selectedIds = []) {
  return Boolean(question) && selectedIds.length === question.selectCount;
}

/**
 * Counts for the question grid and the submit check. Questions removed from
 * the content since the attempt started are left out.
 */
export function attemptCounts(attempt, course) {
  let total = 0;
  let answered = 0;
  let flagged = 0;
  for (const qid of attempt.qids) {
    const q = course.questionsById.get(qid);
    if (!q) continue;
    total += 1;
    if (isCompleteAnswer(q, attempt.answers[qid])) answered += 1;
    if (attempt.flagged[qid]) flagged += 1;
  }
  return { total, answered, unanswered: total - answered, flagged };
}

/** An attempt with no complete answer is thrown away: no score, no history, no review changes. */
export function shouldDiscard(attempt, course) {
  return attemptCounts(attempt, course).answered === 0;
}

/**
 * Which answers go into the learning record (answers + review list) when a
 * mock is submitted. Only complete answers count: a blank question, or a
 * "Select TWO" with one picked, still scores as wrong in the mock but is not
 * recorded, so skipping a question never adds it to the review list.
 * Returns [{ qid, isCorrect }] in paper order.
 */
export function answersToRecord(attempt, course) {
  const out = [];
  for (const qid of attempt.qids) {
    const q = course.questionsById.get(qid);
    const sel = attempt.answers[qid] ?? [];
    if (!isCompleteAnswer(q, sel)) continue;
    out.push({ qid, isCorrect: isAnswerCorrect(q, sel) });
  }
  return out;
}

/**
 * Score a finished attempt: overall and per domain, like the real score
 * report. Unanswered questions count as wrong.
 */
export function scoreMock(attempt, course, finishedAt = new Date()) {
  const byDomain = Object.fromEntries(course.domains.map((d) => [d.id, { correct: 0, total: 0 }]));
  const perQuestion = {};
  let correct = 0;
  for (const qid of attempt.qids) {
    const q = course.questionsById.get(qid);
    if (!q) continue; // removed from content since the attempt started
    const ok = isAnswerCorrect(q, attempt.answers[qid]);
    perQuestion[qid] = ok;
    const d = course.skillsById.get(q.skillId)?.domainId;
    if (byDomain[d]) {
      byDomain[d].total += 1;
      if (ok) byDomain[d].correct += 1;
    }
    if (ok) correct += 1;
  }
  const total = Object.keys(perQuestion).length;
  const usedMs = Math.min(
    new Date(finishedAt).getTime() - new Date(attempt.startedAt).getTime(),
    attempt.minutes * 60_000,
  );
  return {
    id: attempt.id,
    startedAt: attempt.startedAt,
    finishedAt: new Date(finishedAt).toISOString(),
    minutes: attempt.minutes,
    usedMinutes: usedMs > 0 ? Math.max(1, Math.round(usedMs / 60_000)) : 0,
    timedOut: isTimeUp(attempt, new Date(finishedAt)),
    correct,
    total,
    pct: total ? Math.round((100 * correct) / total) : 0,
    byDomain,
    perQuestion,
  };
}

/** Domain % for a result row (null when the paper had none from that domain). */
export function domainPct(result, domainId) {
  const d = result.byDomain[domainId];
  return d && d.total ? Math.round((100 * d.correct) / d.total) : null;
}
