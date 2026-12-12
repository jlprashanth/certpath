// Pure content rules used by scripts/check-content.mjs and tested in
// tests/content-rules.test.mjs: code in text fields, exam scenarios, and
// task-statement coverage.
import { codeProblems } from '../js/richtext.js';

// Scenario ids a question may name (the CCAR-F guide has 6).
export const SCENARIO_MIN = 1;
export const SCENARIO_MAX = 6;
// Within a domain that has content, each task statement should be covered by
// at least this many questions.
export const MIN_QUESTIONS_PER_TASK = 2;

/** Every text field of a lesson, question or mission, as [label, text] pairs. */
export function textFields(kind, item) {
  const out = [];
  const add = (label, v) => { if (typeof v === 'string') out.push([label, v]); };
  if (kind === 'lesson') {
    const s = item.sections ?? {};
    for (const k of ['inShort', 'plainWords', 'ruleOfThumb', 'commonTrap', 'example']) add(k, s[k]);
    (Array.isArray(s.examples) ? s.examples : []).forEach((e, i) => {
      for (const k of ['title', 'body', 'why']) add(`examples[${i}].${k}`, e?.[k]);
    });
  } else if (kind === 'question') {
    add('stem', item.stem);
    add('takeaway', item.takeaway);
    (Array.isArray(item.options) ? item.options : []).forEach((o) => {
      add(`option ${o?.id} text`, o?.text);
      add(`option ${o?.id} why`, o?.why);
    });
  } else if (kind === 'mission') {
    add('goal', item.goal);
    add('safetyNote', item.safetyNote);
    (Array.isArray(item.steps) ? item.steps : []).forEach((s, i) => add(`steps[${i}]`, s));
    (Array.isArray(item.checklist) ? item.checklist : []).forEach((c, i) => add(`checklist[${i}]`, c));
  }
  return out;
}

/** Code problems (unclosed fences, ```json that doesn't parse) in an item, as messages. */
export function itemCodeProblems(kind, item) {
  return textFields(kind, item).flatMap(([label, text]) => codeProblems(text).map((p) => `${label}: ${p}`));
}

/**
 * Problems with a question's `scenario` and `covers` fields. Both are optional.
 * @param {object} q question
 * @param {{ scenarioIds: Set<number>, taskStatements: Map<string, {domainId:string}>, domainId: string, skillCovers: string[]|null }} ctx
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function questionTagProblems(q, { scenarioIds, taskStatements, domainId, skillCovers }) {
  const errors = [];
  const warnings = [];
  if (q.scenario !== undefined) {
    if (!Number.isInteger(q.scenario) || q.scenario < SCENARIO_MIN || q.scenario > SCENARIO_MAX) {
      errors.push(`"scenario" must be a whole number from ${SCENARIO_MIN} to ${SCENARIO_MAX} (got ${JSON.stringify(q.scenario)})`);
    } else if (scenarioIds.size && !scenarioIds.has(q.scenario)) {
      errors.push(`scenario ${q.scenario} is not in course.json "scenarios"`);
    }
  }
  if (q.covers !== undefined) {
    if (!Array.isArray(q.covers) || q.covers.length === 0) {
      errors.push('"covers" must be a non-empty array of task statement ids');
    } else {
      for (const c of q.covers) {
        const ts = taskStatements.get(c);
        if (!ts) errors.push(`covers unknown task statement "${c}"`);
        else if (ts.domainId !== domainId) errors.push(`covers task statement ${c}, which belongs to ${ts.domainId}, not ${domainId}`);
        else if (skillCovers && !skillCovers.includes(c)) warnings.push(`covers task statement ${c}, which its skill doesn't list in "covers"`);
      }
    }
  } else if (taskStatements.size) {
    warnings.push('has no "covers" (the course lists task statements)');
  }
  return { errors, warnings };
}

/**
 * How many questions cover each task statement, for domains that have content.
 * @param {Array<{id:string, domainId:string}>} taskStatements
 * @param {Array<{covers?:string[]}>} questions all questions in the course
 * @param {Set<string>} domainsWithContent domain ids with at least one lesson or question
 * @returns {{ rows: Array<{id:string, domainId:string, count:number}>, under: Array<{id:string, domainId:string, count:number}> }}
 *   `rows` lists task statements in domains with content; `under` those below MIN_QUESTIONS_PER_TASK.
 */
export function taskCoverage(taskStatements, questions, domainsWithContent) {
  const counts = new Map(taskStatements.map((ts) => [ts.id, 0]));
  for (const q of questions) {
    for (const c of new Set(Array.isArray(q.covers) ? q.covers : [])) {
      if (counts.has(c)) counts.set(c, counts.get(c) + 1);
    }
  }
  const rows = taskStatements
    .filter((ts) => domainsWithContent.has(ts.domainId))
    .map((ts) => ({ id: ts.id, domainId: ts.domainId, count: counts.get(ts.id) }));
  return { rows, under: rows.filter((r) => r.count < MIN_QUESTIONS_PER_TASK) };
}
