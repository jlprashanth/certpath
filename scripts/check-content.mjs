#!/usr/bin/env node
// CertPath content check.
// Usage: node scripts/check-content.mjs
//
// Validates every content file reachable from content/courses.json and
// checks that the service worker's app-shell list matches the files on disk.
// Exits with code 1 if any ERROR is found. WARNINGs never fail the check.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { oddOneOut, reasonGap, openerCues, OPENER_MIN_OPTIONS, OPENER_GAP_POINTS, REASON_GAP_POINTS } from './answer-cues.mjs';
import { itemCodeProblems, questionTagProblems, taskCoverage, MIN_QUESTIONS_PER_TASK } from './content-rules.mjs';
import { translationProblems } from './translation-rules.mjs';
import { LANGUAGES } from '../js/translate.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);
const rel = (p) => relative(ROOT, p) || '.';

const COURSE_STATUSES = ['active', 'coming-soon'];
const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
const SELECT_N = /\bselect\s+(one|two|three|four|five|six|\d+)\b/gi;
// Answer-length bias: if the right answer is usually the longest option,
// candidates learn to pick the longest. Warn above this share, per domain.
const LONGEST_CORRECT_WARN = 0.4;

// "Stock traps": wrong answers that exam-prep content reuses so often that
// learners learn to spot them without reading. A question may have at most one
// option matching any of these patterns (more than one gives a warning). A stock
// trap can still be the right answer when the guide supports it. Keep the list
// small; each entry is a name plus a function over the option text.
const anyOf = (...res) => (text) => res.some((re) => re.test(text));
const STOCK_TRAPS = [
  // Give Claude an expert / world-class / veteran / "world's best" role
  // ("Tell Claude it is the world's best copywriter", "write as a veteran principal",
  // "a role, such as an experienced HR data analyst").
  { name: 'expert role', test: (x) => /\b(expert|world-class|world['’]s best|award-winning|veteran|seasoned|experienced)\b/i.test(x) && /\b(role|persona|act(?:s|ing)? as|you are|it is|write as|writ(?:es|ing) as|pose|play(?:s|ing)?|assign\w*|tell(?:s|ing)? claude)\b/i.test(x) },
  // Switch to a more capable / advanced / different model.
  { name: 'bigger model', test: (x) => /\b(more capable|more powerful|more advanced|advanced|larger|bigger|different|newer|top[- ]tier)\s+(claude\s+)?model\b/i.test(x) || /\bswitch\w*\s+(?:to\s+)?(?:a\s+|another\s+)?(?:\w+\s+){0,3}model\b/i.test(x) },
  // Tell Claude to be accurate / careful / thorough / creative / perfect
  // ("be clear, accurate and professional", "as creative as it can", "as thorough and
  // detailed as", "double-check … carefully", "think carefully", "be fully accurate").
  { name: '"be accurate"', test: anyOf(
    /\b(be|being|more|extra)\s+(?:(?:very|fully|clear,?|much|more|as)\s+){0,3}(accurate|careful|thorough|creative|perfect)\b/i,
    /\bas\s+(accurate|careful|thorough|creative)\b/i,
    /\b(think|check|read|review)\w*\b[^.;]{0,40}\bcarefully\b/i,
  ) },
  // Regenerate, or send the same prompt again ("send the same request again",
  // "run exactly the same … prompt", "ask again", "send the original prompt again").
  { name: 'regenerate / resend', test: anyOf(
    /\b(regenerat\w*|re-?send\w*|re-?submit\w*|re-?run\w*|re-?ask\w*|try again|same prompt)\b/i,
    /\b(send|run|paste|submit)\w*\b[^.;]{0,40}\bagain\b/i,
    /\bask\w*\s+(?:\w+\s+)?again\b/i,
    /\bsame\s+(?:\w+\s+){0,2}(prompt|request)\b[^.;]{0,30}\b(again|over)\b/i,
  ) },
];

// Lesson format (M4, required since M5): inShort + 2–3 examples with title, body and why.
const EXAMPLES_MIN = 2;
const EXAMPLES_MAX = 3;

function readJson(path) {
  const file = rel(path);
  if (!existsSync(path)) {
    err(file, 'file not found');
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    err(file, `invalid JSON — ${e.message}`);
    return null;
  }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isInt = (v) => Number.isInteger(v);

function requireFields(file, where, obj, spec) {
  if (!isObj(obj)) {
    err(file, `${where} must be an object`);
    return false;
  }
  let ok = true;
  for (const [key, type] of Object.entries(spec)) {
    const v = obj[key];
    const good =
      type === 'string' ? isStr(v)
      : type === 'int' ? isInt(v)
      : type === 'number' ? typeof v === 'number' && Number.isFinite(v)
      : type === 'bool' ? typeof v === 'boolean'
      : type === 'array' ? Array.isArray(v)
      : type === 'object' ? isObj(v)
      : true;
    if (!good) {
      err(file, `${where}: "${key}" is missing or not a ${type}`);
      ok = false;
    }
  }
  return ok;
}

// ---------- courses.json ----------
const coursesPath = join(ROOT, 'content', 'courses.json');
const coursesDoc = readJson(coursesPath);
const coverageTables = [];
const translationRows = []; // coverage per translated file

if (coursesDoc) {
  const file = rel(coursesPath);
  if (!Array.isArray(coursesDoc.courses)) {
    err(file, '"courses" must be an array');
  } else {
    const seen = new Set();
    coursesDoc.courses.forEach((c, i) => {
      const where = `courses[${i}]${c?.id ? ` (${c.id})` : ''}`;
      if (!requireFields(file, where, c, { id: 'string', title: 'string', code: 'string', status: 'string', path: 'string' })) return;
      if (seen.has(c.id)) err(file, `${where}: duplicate course id "${c.id}"`);
      seen.add(c.id);
      if (!COURSE_STATUSES.includes(c.status)) err(file, `${where}: status must be one of ${COURSE_STATUSES.join(', ')} (got "${c.status}")`);
      if (!c.path.endsWith('/')) err(file, `${where}: path should end with "/" (got "${c.path}")`);
      if (c.path.startsWith('/')) err(file, `${where}: path must be relative (no leading "/") so the app works under /<repo-name>/`);
      const courseJson = join(ROOT, c.path, 'course.json');
      if (c.status === 'active' || existsSync(courseJson)) {
        checkCourse(c, courseJson);
      }
    });
  }
}

// ---------- course.json + domain files ----------
function checkCourse(entry, coursePath) {
  const file = rel(coursePath);
  const course = readJson(coursePath);
  if (!course) return;

  requireFields(file, 'course', course, {
    id: 'string', title: 'string', code: 'string', exam: 'object',
    domains: 'array', skills: 'array', domainFiles: 'array',
  });
  if (course.id && course.id !== entry.id) err(file, `course id "${course.id}" does not match courses.json id "${entry.id}"`);

  // Exam facts
  const exam = course.exam;
  if (isObj(exam)) {
    requireFields(file, 'exam', exam, {
      items: 'object', timeMinutes: 'int', format: 'string', passMark: 'object', fee: 'object',
      validityMonths: 'int', guideVersion: 'string', guideEffectiveDate: 'string', officialGuideUrl: 'string',
    });
    if (isObj(exam.items)) {
      requireFields(file, 'exam.items', exam.items, { total: 'int' });
      if (isInt(exam.items.scored) && isInt(exam.items.unscored) && exam.items.scored + exam.items.unscored !== exam.items.total) {
        err(file, `exam.items: scored (${exam.items.scored}) + unscored (${exam.items.unscored}) ≠ total (${exam.items.total})`);
      }
    }
    if (isObj(exam.passMark)) requireFields(file, 'exam.passMark', exam.passMark, { score: 'number', scaleMin: 'number', scaleMax: 'number' });
    if (isObj(exam.fee)) requireFields(file, 'exam.fee', exam.fee, { amount: 'number', currency: 'string' });
    // A guide that names only a month ("Effective November 2026") is stored as YYYY-MM.
    if (isStr(exam.guideEffectiveDate) && !/^\d{4}-\d{2}(-\d{2})?$/.test(exam.guideEffectiveDate)) err(file, 'exam.guideEffectiveDate must be YYYY-MM-DD (or YYYY-MM when the guide gives only a month)');
    if (isStr(exam.officialGuideUrl) && !/^https:\/\//.test(exam.officialGuideUrl)) err(file, 'exam.officialGuideUrl must be an https:// URL');
  }

  if (course.framework !== undefined) {
    if (requireFields(file, 'framework', course.framework, { title: 'string', items: 'array' })) {
      course.framework.items.forEach((it, i) => requireFields(file, `framework.items[${i}]`, it, { name: 'string', text: 'string' }));
    }
  }

  // Domains
  const domainIds = new Set();
  let weightTotal = 0;
  (Array.isArray(course.domains) ? course.domains : []).forEach((d, i) => {
    const where = `domains[${i}]${d?.id ? ` (${d.id})` : ''}`;
    if (!requireFields(file, where, d, { id: 'string', title: 'string', weight: 'number' })) return;
    if (domainIds.has(d.id)) err(file, `${where}: duplicate domain id "${d.id}"`);
    domainIds.add(d.id);
    weightTotal += d.weight;
  });
  if (Array.isArray(course.domains) && Math.abs(weightTotal - 100) > 1e-9) {
    err(file, `domain weights total ${weightTotal}%, expected 100%`);
  }

  // Exam scenarios (optional): ids 1–N, each with a title and summary.
  const scenarioIds = new Set();
  if (course.scenarios !== undefined) {
    if (!Array.isArray(course.scenarios)) err(file, '"scenarios" must be an array');
    else course.scenarios.forEach((sc, i) => {
      const where = `scenarios[${i}]`;
      if (!requireFields(file, where, sc, { id: 'int', title: 'string', summary: 'string' })) return;
      if (scenarioIds.has(sc.id)) err(file, `${where}: duplicate scenario id ${sc.id}`);
      scenarioIds.add(sc.id);
      for (const d of sc.primaryDomains ?? []) if (!domainIds.has(d)) err(file, `${where}: primaryDomains has unknown domain "${d}"`);
    });
  }

  // Task statements (optional): the guide's numbered objectives, each in one domain.
  const taskStatements = new Map();
  if (course.taskStatements !== undefined) {
    if (!Array.isArray(course.taskStatements)) err(file, '"taskStatements" must be an array');
    else course.taskStatements.forEach((ts, i) => {
      const where = `taskStatements[${i}]${ts?.id ? ` (${ts.id})` : ''}`;
      if (!requireFields(file, where, ts, { id: 'string', domainId: 'string', title: 'string' })) return;
      if (taskStatements.has(ts.id)) err(file, `${where}: duplicate task statement id "${ts.id}"`);
      if (!domainIds.has(ts.domainId)) err(file, `${where}: domainId "${ts.domainId}" does not exist`);
      taskStatements.set(ts.id, ts);
    });
  }

  // Skills
  const skills = new Map();
  (Array.isArray(course.skills) ? course.skills : []).forEach((s, i) => {
    const where = `skills[${i}]${s?.id ? ` (${s.id})` : ''}`;
    if (!requireFields(file, where, s, { id: 'string', domainId: 'string', title: 'string', summary: 'string' })) return;
    if (skills.has(s.id)) err(file, `${where}: duplicate skill id "${s.id}"`);
    if (!domainIds.has(s.domainId)) err(file, `${where}: domainId "${s.domainId}" does not exist`);
    if (s.covers !== undefined) {
      if (!Array.isArray(s.covers) || s.covers.length === 0) err(file, `${where}: "covers" must be a non-empty array of task statement ids`);
      else for (const c of s.covers) {
        const ts = taskStatements.get(c);
        if (!ts) err(file, `${where}: covers unknown task statement "${c}"`);
        else if (ts.domainId !== s.domainId) err(file, `${where}: covers task statement ${c}, which belongs to ${ts.domainId}`);
      }
    }
    skills.set(s.id, { ...s, lessons: 0, questions: 0, missions: 0 });
  });
  for (const d of domainIds) {
    if (![...skills.values()].some((s) => s.domainId === d)) warn(file, `domain "${d}" has no skills`);
  }
  if (taskStatements.size) {
    const covered = new Set([...skills.values()].flatMap((s) => s.covers ?? []));
    for (const id of taskStatements.keys()) if (!covered.has(id)) err(file, `task statement ${id} is not covered by any skill`);
  }

  // Domain files
  const itemIds = new Map(); // id -> file where first seen
  const lengthStats = []; // one entry per domain file
  const allQuestions = [];
  const domainsWithContent = new Set();
  const courseDir = dirname(coursePath);
  const listed = new Set();
  (Array.isArray(course.domainFiles) ? course.domainFiles : []).forEach((name) => {
    if (!isStr(name)) return err(file, `domainFiles contains a non-string entry`);
    if (listed.has(name)) err(file, `domainFiles lists "${name}" twice`);
    listed.add(name);
    checkDomainFile(join(courseDir, name), { domainIds, skills, itemIds, lengthStats, scenarioIds, taskStatements, allQuestions, domainsWithContent });
  });
  // Files on disk that are not listed would never load in the app.
  for (const f of readdirSync(courseDir)) {
    if (f.endsWith('.json') && f !== 'course.json' && !listed.has(f)) {
      warn(rel(join(courseDir, f)), 'not listed in course.json domainFiles, so the app will never load it');
    }
  }

  checkTranslations(file, course, courseDir, listed);

  for (const s of skills.values()) {
    if (s.lessons === 0) warn(file, `skill ${s.id} "${s.title}" has no lesson`);
  }
  // Task statements: within a domain that has content, each should be tested by
  // at least MIN_QUESTIONS_PER_TASK questions.
  let taskRows = [];
  if (taskStatements.size) {
    const cov = taskCoverage([...taskStatements.values()], allQuestions, domainsWithContent);
    taskRows = cov.rows;
    for (const r of cov.under) {
      warn(file, `task statement ${r.id} "${taskStatements.get(r.id).title}" is covered by ${r.count} question(s); aim for at least ${MIN_QUESTIONS_PER_TASK}`);
    }
  }
  coverageTables.push({ course, skills, lengthStats, taskRows, taskStatements });
}

// ---------- Translations (content/<course>/<lang>/dN.json) ----------
function checkTranslations(file, course, courseDir, domainFiles) {
  const translations = course.translations ?? {};
  if (!isObj(translations)) return err(file, '"translations" must be an object: { "<lang>": ["d1.json", …] }');
  const langs = LANGUAGES.map((l) => l.code).filter((c) => c !== 'en');
  for (const lang of Object.keys(translations)) {
    if (!langs.includes(lang)) err(file, `translations: unknown language "${lang}" (known: ${langs.join(', ')})`);
  }
  for (const lang of langs) {
    const names = translations[lang] ?? [];
    if (!Array.isArray(names)) {
      err(file, `translations.${lang} must be an array of file names`);
      continue;
    }
    const dir = join(courseDir, lang);
    for (const f of existsSync(dir) ? readdirSync(dir) : []) {
      if (f.endsWith('.json') && !names.includes(f)) warn(rel(join(dir, f)), `not listed in course.json translations.${lang}, so the app will never load it`);
    }
    for (const name of names) {
      if (!domainFiles.has(name)) {
        err(file, `translations.${lang} lists "${name}", which is not in domainFiles`);
        continue;
      }
      const path = join(dir, name);
      const doc = readJson(path);
      const english = existsSync(join(courseDir, name)) ? readJson(join(courseDir, name)) : null;
      if (!doc || !english) continue;
      const tf = rel(path);
      if (!requireFields(tf, 'file', doc, { lang: 'string', domainId: 'string', lessons: 'object', questions: 'object' })) continue;
      if (doc.lang !== lang) err(tf, `lang is "${doc.lang}" but the file is in the "${lang}" folder`);
      if (doc.domainId !== english.domainId) err(tf, `domainId is "${doc.domainId}" but the English file has "${english.domainId}"`);
      const row = { code: course.code, lang, name, drafts: 0 };
      for (const [kind, key] of [['lesson', 'lessons'], ['question', 'questions']]) {
        const items = new Map((Array.isArray(english[key]) ? english[key] : []).map((it) => [it?.id, it]));
        for (const [id, x] of Object.entries(doc[key])) {
          if (!items.has(id)) {
            err(tf, `${key}: "${id}" does not exist in the English file`);
            continue;
          }
          const p = translationProblems(kind, items.get(id), x);
          for (const e of p.errors) err(tf, `${id}: ${e}`);
          for (const w of p.warnings) warn(tf, `${id}: ${w}`);
          if (x?.reviewed === false) row.drafts++;
        }
        const missing = [...items.keys()].filter((id) => !(id in doc[key]));
        if (missing.length) warn(tf, `not translated yet: ${missing.join(', ')}`);
        row[key] = `${items.size - missing.length} of ${items.size}`;
      }
      translationRows.push(row);
    }
  }
}

// Lesson format: inShort + 2–3 examples with title, body and why (errors since M5).
function checkLessonFormat(file, where, sections) {
  if (!isStr(sections.inShort)) err(file, `${where}: "inShort" (the big idea) is missing or empty`);
  const ex = sections.examples;
  if (!Array.isArray(ex)) {
    err(file, `${where}: "examples" is missing or not an array (expected ${EXAMPLES_MIN}–${EXAMPLES_MAX}, each with title, body and why)`);
    return;
  }
  if (ex.length < EXAMPLES_MIN || ex.length > EXAMPLES_MAX) {
    err(file, `${where}: ${ex.length} example(s); expected ${EXAMPLES_MIN}–${EXAMPLES_MAX}`);
  }
  ex.forEach((e, i) => {
    for (const key of ['title', 'body', 'why']) {
      if (!isObj(e) || !isStr(e[key])) err(file, `${where}: examples[${i}] is missing "${key}"`);
    }
  });
}

function checkDomainFile(path, ctx) {
  const file = rel(path);
  const doc = readJson(path);
  if (!doc) return;
  if (!requireFields(file, 'file', doc, { domainId: 'string', lessons: 'array', questions: 'array', missions: 'array' })) return;
  if (!ctx.domainIds.has(doc.domainId)) err(file, `domainId "${doc.domainId}" does not exist in course.json`);

  const claimId = (id, where) => {
    if (ctx.itemIds.has(id)) err(file, `${where}: duplicate id "${id}" (also used in ${ctx.itemIds.get(id)})`);
    else ctx.itemIds.set(id, file);
  };
  const checkSkill = (skillId, where) => {
    const s = ctx.skills.get(skillId);
    if (!s) {
      err(file, `${where}: skillId "${skillId}" does not exist`);
      return null;
    }
    if (s.domainId !== doc.domainId) err(file, `${where}: skill ${skillId} belongs to ${s.domainId}, but this file is for ${doc.domainId}`);
    return s;
  };

  doc.lessons.forEach((l, i) => {
    const where = `lessons[${i}]${l?.id ? ` (${l.id})` : ''}`;
    if (!requireFields(file, where, l, { id: 'string', skillId: 'string', title: 'string', sections: 'object', estimatedMinutes: 'number' })) return;
    claimId(l.id, where);
    const s = checkSkill(l.skillId, where);
    if (s) s.lessons++;
    // inShort + examples[] are required (checkLessonFormat). The app still shows an old
    // single "example" string, but new content must not use it.
    requireFields(file, `${where}.sections`, l.sections, { plainWords: 'string', ruleOfThumb: 'string', commonTrap: 'string' });
    if (isObj(l.sections)) checkLessonFormat(file, where, l.sections);
    if (l.estimatedMinutes > 4) warn(file, `${where}: estimatedMinutes is ${l.estimatedMinutes}; lessons should take about 3 minutes`);
    if (l.reviewed !== undefined && typeof l.reviewed !== 'boolean') err(file, `${where}: "reviewed" must be true or false`);
    for (const p of itemCodeProblems('lesson', l)) err(file, `${where}: ${p}`);
    ctx.domainsWithContent.add(doc.domainId);
  });

  const lengths = { file, domainId: doc.domainId, total: 0, longest: 0, questions: doc.questions };
  ctx.lengthStats.push(lengths);

  doc.questions.forEach((q, i) => {
    const where = `questions[${i}]${q?.id ? ` (${q.id})` : ''}`;
    if (!requireFields(file, where, q, {
      id: 'string', skillId: 'string', stem: 'string', selectCount: 'int', options: 'array',
      takeaway: 'string', difficulty: 'int', source: 'string', reviewed: 'bool',
    })) return;
    claimId(q.id, where);
    const s = checkSkill(q.skillId, where);
    if (s) s.questions++;
    ctx.allQuestions.push(q);
    ctx.domainsWithContent.add(doc.domainId);
    for (const p of itemCodeProblems('question', q)) err(file, `${where}: ${p}`);
    const tags = questionTagProblems(q, { scenarioIds: ctx.scenarioIds, taskStatements: ctx.taskStatements, domainId: doc.domainId, skillCovers: s?.covers ?? null });
    for (const e of tags.errors) err(file, `${where}: ${e}`);
    for (const w of tags.warnings) warn(file, `${where}: ${w}`);
    if (q.difficulty < 1 || q.difficulty > 3) err(file, `${where}: difficulty must be 1, 2 or 3 (got ${q.difficulty})`);
    if (q.selectCount < 1) err(file, `${where}: selectCount must be at least 1`);

    const optIds = new Set();
    let correct = 0;
    q.options.forEach((o, j) => {
      const ow = `${where} option[${j}]${o?.id ? ` (${o.id})` : ''}`;
      if (!isObj(o)) return err(file, `${ow} must be an object`);
      if (!isStr(o.id)) err(file, `${ow}: "id" is missing`);
      else if (optIds.has(o.id)) err(file, `${ow}: duplicate option id "${o.id}"`);
      optIds.add(o.id);
      if (!isStr(o.text)) err(file, `${ow}: "text" is missing`);
      if (typeof o.correct !== 'boolean') err(file, `${ow}: "correct" must be true or false`);
      if (!isStr(o.why)) err(file, `${ow}: every option needs a "why" explaining why it is right or wrong`);
      if (o.correct === true) correct++;
      if (isStr(o.text) && /\b(all|none|both) of the above\b/i.test(o.text)) err(file, `${ow}: "…of the above" options break when options are shuffled`);
    });
    if (q.options.length < q.selectCount + 1) err(file, `${where}: needs more options than selectCount (${q.options.length} options, select ${q.selectCount})`);
    if (correct !== q.selectCount) err(file, `${where}: ${correct} option(s) marked correct but selectCount is ${q.selectCount}`);

    // More than one stock-trap option makes the wrong answers easy to spot.
    const stock = q.options.filter((o) => isObj(o) && isStr(o.text))
      .map((o) => ({ id: o.id, names: STOCK_TRAPS.filter((s) => s.test(o.text)).map((s) => s.name) }))
      .filter((o) => o.names.length > 0);
    if (stock.length > 1) {
      warn(file, `${where}: ${stock.length} stock-trap options (${stock.map((o) => `${o.id}: ${o.names.join(', ')}`).join('; ')}); use at most one per question`);
    }

    // Is a correct option the longest one (ties count)?
    const sized = q.options.filter((o) => isObj(o) && isStr(o.text));
    if (sized.length > 0) {
      const max = Math.max(...sized.map((o) => o.text.length));
      lengths.total++;
      if (sized.some((o) => o.correct === true && o.text.length === max)) lengths.longest++;
    }

    const mentions = [...q.stem.matchAll(SELECT_N)].map((m) => {
      const w = m[1].toLowerCase();
      return NUMBER_WORDS[w] ?? Number(w);
    });
    for (const n of mentions) {
      if (n !== q.selectCount) err(file, `${where}: stem says "Select ${n}" but selectCount is ${q.selectCount}`);
    }
    if (q.selectCount > 1 && mentions.length === 0) err(file, `${where}: selectCount is ${q.selectCount} but the stem doesn't say "Select ${q.selectCount}" (e.g. "(Select TWO.)")`);
  });

  doc.missions.forEach((m, i) => {
    const where = `missions[${i}]${m?.id ? ` (${m.id})` : ''}`;
    if (!requireFields(file, where, m, { id: 'string', skillId: 'string', title: 'string', goal: 'string', steps: 'array', checklist: 'array', safetyNote: 'string' })) return;
    claimId(m.id, where);
    const s = checkSkill(m.skillId, where);
    if (s) s.missions++;
    if (m.steps.length === 0) err(file, `${where}: needs at least one step`);
    m.steps.forEach((st, j) => { if (!isStr(st)) err(file, `${where}: steps[${j}] must be a non-empty string`); });
    m.checklist.forEach((c, j) => { if (!isStr(c)) err(file, `${where}: checklist[${j}] must be a non-empty string`); });
    for (const p of itemCodeProblems('mission', m)) err(file, `${where}: ${p}`);
  });
}

// ---------- App shell vs service worker ----------
function checkShell() {
  const swPath = join(ROOT, 'sw.js');
  if (!existsSync(swPath)) return err('sw.js', 'file not found');
  const src = readFileSync(swPath, 'utf8');
  if (!/const APP_VERSION = '[^']+';/.test(src)) err('sw.js', "could not find `const APP_VERSION = '...';`");
  const m = src.match(/const SHELL = \[([\s\S]*?)\];/);
  if (!m) return err('sw.js', 'could not find `const SHELL = [ ... ];`');
  const listed = new Set([...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1].replace(/^\.\//, '')));
  for (const p of listed) {
    if (p === '') continue; // './' = the start URL
    if (!existsSync(join(ROOT, p))) err('sw.js', `SHELL lists "${p}" but that file doesn't exist`);
  }
  const walk = (dir) => readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = `${dir}/${f}`;
    return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
  });
  const onDisk = ['index.html', 'manifest.webmanifest', ...walk('js'), ...walk('css'), ...walk('icons').filter((p) => !p.endsWith('.svg') || p === 'icons/icon.svg')];
  for (const p of onDisk) {
    if (!listed.has(p)) err('sw.js', `"${p}" is part of the app but missing from SHELL, so it won't work offline`);
  }
}
checkShell();

// ---------- Report ----------
const pad = (s, n) => String(s).padEnd(n);
for (const { course, skills } of coverageTables) {
  console.log(`\nCoverage — ${course.code} (${course.id})`);
  const rows = [...skills.values()];
  const w = Math.max(5, ...rows.map((s) => `${s.id} ${s.title}`.length)) + 2;
  console.log(`${pad('Skill', w)}${pad('Lessons', 9)}${pad('Questions', 11)}Missions`);
  console.log('-'.repeat(w + 28));
  let lastDomain = null;
  const totals = { lessons: 0, questions: 0, missions: 0 };
  for (const s of rows) {
    if (lastDomain && s.domainId !== lastDomain) console.log('');
    lastDomain = s.domainId;
    console.log(`${pad(`${s.id} ${s.title}`, w)}${pad(s.lessons, 9)}${pad(s.questions, 11)}${s.missions}`);
    totals.lessons += s.lessons; totals.questions += s.questions; totals.missions += s.missions;
  }
  console.log('-'.repeat(w + 28));
  console.log(`${pad('Total', w)}${pad(totals.lessons, 9)}${pad(totals.questions, 11)}${totals.missions}`);
}

for (const { course, taskRows, taskStatements } of coverageTables) {
  if (!taskRows?.length) continue;
  console.log(`\nTask statements — ${course.code} (questions covering each, domains with content only; aim for ${MIN_QUESTIONS_PER_TASK}+)`);
  for (const r of taskRows) {
    console.log(`  ${pad(r.id, 6)}${pad(r.count, 4)}${taskStatements.get(r.id).title}${r.count < MIN_QUESTIONS_PER_TASK ? '  ← fewer than ' + MIN_QUESTIONS_PER_TASK : ''}`);
  }
}

for (const { course, lengthStats } of coverageTables) {
  const withQuestions = lengthStats.filter((s) => s.total > 0);
  if (withQuestions.length === 0) continue;
  console.log(`\nCorrect answer is the longest option — ${course.code} (warn above ${Math.round(LONGEST_CORRECT_WARN * 100)}%)`);
  for (const s of withQuestions) {
    const share = s.longest / s.total;
    const pct = Math.round(share * 100);
    console.log(`  ${pad(s.domainId, 6)}${pad(`${s.longest} of ${s.total}`, 10)}${pct}%`);
    if (share > LONGEST_CORRECT_WARN) {
      warn(s.file, `the correct answer is the longest option in ${s.longest} of ${s.total} questions (${pct}%); vary option lengths so length doesn't give the answer away`);
    }
  }
}

// Surface cues (scripts/answer-cues.mjs): can a learner find the answer without
// reading it, from which options carry a reason clause or how they start?
for (const { course, lengthStats } of coverageTables) {
  const withQuestions = lengthStats.filter((s) => s.total > 0);
  if (withQuestions.length === 0) continue;
  console.log(`\nAnswer cues — ${course.code} (odd one out: warn above max(2, 15%); reason gap: warn above ${REASON_GAP_POINTS} points; openers: ${OPENER_MIN_OPTIONS}+ options, warn above ${OPENER_GAP_POINTS} points)`);
  for (const s of withQuestions) {
    const qs = s.questions.filter((q) => isObj(q) && Array.isArray(q.options));
    const odd = oddOneOut(qs);
    const gap = reasonGap(qs);
    const op = openerCues(qs);
    const pct = (n) => `${Math.round(n)}%`;
    console.log(`  ${pad(s.domainId, 6)}odd one out ${odd.ids.length} of ${qs.length} · reason clause on ${pct(gap.correctPct)} of right / ${pct(gap.wrongPct)} of wrong options (gap ${Math.round(gap.gap)}) · right options overall ${pct(op.overallPct)}`);
    if (op.words.length) console.log(`        openers: ${op.words.map((w) => `${w.word} ${w.correct}/${w.count} right`).join(', ')}`);
    if (odd.warn) {
      warn(s.file, `${odd.ids.length} questions can be answered by picking the option(s) with, or without, a reason clause ("so…", "since…", "because…"): ${odd.ids.join(', ')}. Give some right options a reason and take it off some wrong ones`);
    }
    if (gap.warn) {
      warn(s.file, `${pct(gap.correctPct)} of right options but ${pct(gap.wrongPct)} of wrong options carry a reason clause (gap ${Math.round(gap.gap)} points, limit ${REASON_GAP_POINTS}); write right and wrong options the same way`);
    }
    for (const w of op.words.filter((x) => x.warn)) {
      warn(s.file, `options starting with "${w.word}" are right ${w.correct} of ${w.count} times (${pct(w.correctPct)}) against ${pct(op.overallPct)} overall; vary how right and wrong options start`);
    }
  }
}

if (translationRows.length) {
  console.log('\nTranslations');
  for (const r of translationRows) console.log(`  ${r.code} ${r.lang}/${r.name}: ${r.lessons} lessons, ${r.questions} questions, ${r.drafts} still draft`);
}

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error(`  ERROR ${e}`);
  console.error('\nContent check FAILED.');
  process.exit(1);
}
console.log('\nContent check passed.');
