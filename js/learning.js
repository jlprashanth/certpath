// Learning rules: answer recording, the mistakes review queue, and stats.
// Pure functions over a course-progress object (see js/store.js) and a
// loaded course (see js/data.js), so they are easy to test and to extend.

// A missed question comes back after REVIEW_INTERVALS_DAYS[step] days.
// Each right answer on a due review moves it one step along; a wrong answer
// sends it back to step 0. CLEAR_AFTER right answers in a row clears it, so a
// missed question comes back after 1 day, then 3 days, then 7 days.
export const REVIEW_INTERVALS_DAYS = [1, 3, 7];
export const CLEAR_AFTER = 3;

// An answer given within this many hours of the last counted answer to the
// same question is practice: it still counts as an attempt and still feeds the
// review list, but it doesn't change the score (answers[id].last / lastAt).
export const PRACTICE_WINDOW_HOURS = 12;
const PRACTICE_WINDOW_MS = PRACTICE_WINDOW_HOURS * 60 * 60 * 1000;

// A skill sitting shows max(SITTING_MIN, unseen questions), at most SITTING_MAX.
export const SITTING_MIN = 5;
export const SITTING_MAX = 8;


/** Local midnight `days` days after `date`, so "next day" means tomorrow, whatever the hour. */
export function dueDate(date, days) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

export function isDue(item, now = new Date()) {
  return new Date(item.dueAt).getTime() <= now.getTime();
}

/**
 * Record an answer. Mutates `cp` (course progress).
 * Returns what happened to the review queue:
 *   'added' | 'reset' | 'advanced' | 'cleared' | 'early' | 'none'
 */
export function recordAnswer(cp, questionId, isCorrect, now = new Date()) {
  const iso = now.toISOString();
  const a = cp.answers[questionId] ?? { attempts: 0, correct: 0, last: false, lastAt: null };
  a.attempts += 1;
  if (isCorrect) a.correct += 1;
  // Practice (a quick retry) doesn't change the score. If the clock moved
  // backwards (negative gap) the answer counts, so the score can't get stuck.
  const gap = a.lastAt ? now.getTime() - new Date(a.lastAt).getTime() : Infinity;
  const isPractice = gap >= 0 && gap < PRACTICE_WINDOW_MS;
  if (!isPractice) {
    a.last = isCorrect;
    a.lastAt = iso;
  }
  cp.answers[questionId] = a;

  const item = cp.review[questionId];
  if (!isCorrect) {
    cp.review[questionId] = {
      step: 0,
      streak: 0,
      dueAt: dueDate(now, REVIEW_INTERVALS_DAYS[0]).toISOString(),
      addedAt: item?.addedAt ?? iso,
    };
    return item ? 'reset' : 'added';
  }
  if (!item) return 'none';
  // Right answers before the due date are practice only.
  if (!isDue(item, now)) return 'early';
  item.streak += 1;
  if (item.streak >= CLEAR_AFTER) {
    delete cp.review[questionId];
    return 'cleared';
  }
  item.step = Math.min(item.step + 1, REVIEW_INTERVALS_DAYS.length - 1);
  item.dueAt = dueDate(now, REVIEW_INTERVALS_DAYS[item.step]).toISOString();
  return 'advanced';
}

/** How many more right answers (on later days) clear this question from the review list. */
export function answersLeftToClear(cp, questionId) {
  const item = cp.review[questionId];
  return item ? Math.max(0, CLEAR_AFTER - item.streak) : 0;
}

/** Review queue for a course: due items first (oldest due first), then the rest. */
export function reviewQueue(course, cp, now = new Date()) {
  const items = Object.entries(cp.review)
    .filter(([qid]) => course.questionsById.has(qid)) // skip questions removed from content
    .map(([qid, item]) => ({ qid, ...item, due: isDue(item, now) }))
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  return { due: items.filter((i) => i.due), later: items.filter((i) => !i.due) };
}

/** How many questions a skill sitting shows: max(5, unseen), capped at 8. */
export function sittingSize(questions, cp) {
  const unseen = questions.filter((q) => !cp.answers[q.id]).length;
  return Math.min(SITTING_MAX, Math.max(SITTING_MIN, unseen));
}

/**
 * Pick questions for a skill session: questions due for review first, then
 * unseen ones, then the rest (last answered wrong before last answered right).
 * `max` defaults to the sitting size (see sittingSize). The picked questions
 * keep their course order.
 */
export function pickSkillQuestions(course, cp, skillId, max = null, now = new Date()) {
  const qs = course.questionsBySkill.get(skillId) ?? [];
  const size = max ?? sittingSize(qs, cp);
  const rank = (q) => {
    const item = cp.review[q.id];
    if (item && isDue(item, now)) return 0;
    const a = cp.answers[q.id];
    if (!a) return 1;
    return a.last ? 3 : 2;
  };
  return qs
    .map((q, i) => ({ q, i, r: rank(q) }))
    .sort((x, y) => x.r - y.r || x.i - y.i)
    .slice(0, size)
    .sort((x, y) => x.i - y.i)
    .map((x) => x.q);
}

/** Stats for a list of questions: answered and % correct (latest answer per question). */
function questionStats(questions, cp) {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const a = cp.answers[q.id];
    if (!a) continue;
    answered += 1;
    if (a.last) correct += 1;
  }
  return { total: questions.length, answered, correct, pct: answered ? Math.round((100 * correct) / answered) : null };
}

export function skillStats(course, cp, skillId) {
  const questions = course.questionsBySkill.get(skillId) ?? [];
  const lessons = course.lessonsBySkill.get(skillId) ?? [];
  const missions = course.missionsBySkill.get(skillId) ?? [];
  const qs = questionStats(questions, cp);
  const lessonsSeen = lessons.filter((l) => cp.lessonsSeen[l.id]).length;
  const hasContent = lessons.length > 0 || questions.length > 0;
  const started = lessonsSeen > 0 || qs.answered > 0;
  const done = hasContent && lessonsSeen === lessons.length && qs.answered === qs.total;
  return {
    ...qs,
    lessons: lessons.length,
    lessonsSeen,
    missions: missions.length,
    missionsDone: missions.filter((m) => cp.missions[m.id]?.done).length,
    hasContent,
    started,
    done,
    status: !hasContent ? 'empty' : done ? 'done' : started ? 'in-progress' : 'not-started',
  };
}

export function domainStats(course, cp, domainId) {
  const skills = course.skillsByDomain.get(domainId) ?? [];
  const questions = skills.flatMap((s) => course.questionsBySkill.get(s.id) ?? []);
  const per = skills.map((s) => skillStats(course, cp, s.id));
  return {
    ...questionStats(questions, cp),
    skills: skills.length,
    skillsStarted: per.filter((s) => s.started).length,
    skillsDone: per.filter((s) => s.done).length,
  };
}

export function courseStats(course, cp, now = new Date()) {
  const lessons = [...course.lessonsBySkill.values()].flat();
  const missions = [...course.missionsBySkill.values()].flat();
  const { due, later } = reviewQueue(course, cp, now);
  return {
    ...questionStats(course.questions, cp),
    lessons: lessons.length,
    lessonsSeen: lessons.filter((l) => cp.lessonsSeen[l.id]).length,
    missions: missions.length,
    missionsDone: missions.filter((m) => cp.missions[m.id]?.done).length,
    reviewDue: due.length,
    reviewTotal: due.length + later.length,
  };
}

/** Next skill to study: first skill (in course order) with content that isn't done. */
export function nextSkill(course, cp, afterSkillId = null) {
  const order = course.skills;
  const start = afterSkillId ? order.findIndex((s) => s.id === afterSkillId) + 1 : 0;
  const rotated = [...order.slice(start), ...order.slice(0, start)];
  return rotated.find((s) => {
    const st = skillStats(course, cp, s.id);
    return st.hasContent && !st.done;
  }) ?? null;
}

/** Fisher–Yates shuffle (returns a new array). */
export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

