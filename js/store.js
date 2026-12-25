// Progress storage in localStorage, with a schema version for migrations.
//
// Shape (SCHEMA_VERSION 2):
// {
//   schemaVersion: 2,
//   createdAt: ISO string,
//   updatedAt: ISO string,
//   courses: {
//     "<courseId>": {
//       lessonsSeen: { "<lessonId>": ISO },
//       answers:     { "<questionId>": { attempts, correct, last: bool, lastAt: ISO } },
//       review:      { "<questionId>": { step, streak, dueAt: ISO, addedAt: ISO } },
//       missions:    { "<missionId>": { done: bool, doneAt: ISO|null, checked: [index…] } },
//       lastSkillId: "1.1" | null,
//       mocks: {                                   (added in SCHEMA_VERSION 2)
//         active:  attempt | null,                 see js/mock.js buildMock()
//         last:    { result, qids, optionOrder, answers } | null   (latest finished attempt, for review)
//         history: [ { id, startedAt, finishedAt, minutes, usedMinutes, timedOut, correct, total, pct, byDomain } ]
//       }
//     }
//   }
// }

export const STORAGE_KEY = 'certpath.progress';
export const SCHEMA_VERSION = 2;
const EXPORT_PREFIX = 'CERTPATH1:';

// Add a function here for each schema bump: migrations[n] turns a version-n
// object into a version-(n+1) object. Never edit an old migration.
const migrations = {
  // v2 adds mock exams to each course's progress.
  1: (data) => ({
    ...data,
    schemaVersion: 2,
    courses: Object.fromEntries(Object.entries(isObj(data.courses) ? data.courses : {})
      .map(([id, c]) => [id, isObj(c) ? { ...c, mocks: emptyMocks() } : c])),
  }),
};

export class StoreError extends Error {
  constructor(code, message) {
    super(message ?? code);
    this.code = code; // 'invalid' | 'newer'
  }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const now = () => new Date().toISOString();

function fresh() {
  const t = now();
  return { schemaVersion: SCHEMA_VERSION, createdAt: t, updatedAt: t, courses: {} };
}

function emptyMocks() {
  return { active: null, last: null, history: [] };
}

function emptyCourse() {
  return { lessonsSeen: {}, answers: {}, review: {}, missions: {}, lastSkillId: null, mocks: emptyMocks() };
}

function normalizeMocks(m) {
  const out = emptyMocks();
  if (!isObj(m)) return out;
  if (isObj(m.active) && Array.isArray(m.active.qids) && typeof m.active.deadline === 'string') out.active = m.active;
  if (isObj(m.last) && Array.isArray(m.last.qids) && isObj(m.last.result)) out.last = m.last;
  if (Array.isArray(m.history)) out.history = m.history.filter(isObj);
  return out;
}

/** Bring any saved/imported object up to the current schema, or throw StoreError. */
export function migrate(input) {
  if (!isObj(input) || !Number.isInteger(input.schemaVersion) || input.schemaVersion < 1) {
    throw new StoreError('invalid');
  }
  if (input.schemaVersion > SCHEMA_VERSION) throw new StoreError('newer');
  let data = structuredClone(input);
  while (data.schemaVersion < SCHEMA_VERSION) {
    const step = migrations[data.schemaVersion];
    if (!step) throw new StoreError('invalid', `No migration from v${data.schemaVersion}`);
    data = step(data);
  }
  return normalize(data);
}

// Fill in missing pieces so the rest of the app can trust the shape.
function normalize(data) {
  const out = { ...fresh(), ...data };
  if (!isObj(out.courses)) out.courses = {};
  for (const [id, c] of Object.entries(out.courses)) {
    if (!isObj(c)) {
      out.courses[id] = emptyCourse();
      continue;
    }
    const base = emptyCourse();
    for (const key of ['lessonsSeen', 'answers', 'review', 'missions']) {
      base[key] = isObj(c[key]) ? c[key] : {};
    }
    base.lastSkillId = typeof c.lastSkillId === 'string' ? c.lastSkillId : null;
    base.mocks = normalizeMocks(c.mocks);
    out.courses[id] = base;
  }
  return out;
}

// ---------- In-memory state + persistence ----------
let state = fresh();
let onSaveError = () => {};
let loadNotice = null; // 'corrupt' | 'newer' | null

export function setSaveErrorHandler(fn) {
  onSaveError = fn;
}

/** Load from localStorage. Never throws. Returns a notice code or null. */
export function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage blocked (e.g. some private modes): run in memory only.
    state = fresh();
    return null;
  }
  if (raw === null) {
    state = fresh();
    return null;
  }
  try {
    state = migrate(JSON.parse(raw));
    loadNotice = null;
  } catch (e) {
    loadNotice = e instanceof StoreError && e.code === 'newer' ? 'newer' : 'corrupt';
    // Keep the unreadable data so it isn't lost, then start fresh.
    try {
      localStorage.setItem(`${STORAGE_KEY}.unreadable-${Date.now()}`, raw);
      localStorage.removeItem(STORAGE_KEY); // so the next launch doesn't warn again
    } catch { /* best effort */ }
    state = fresh();
  }
  return loadNotice;
}

export function save() {
  state.updatedAt = now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    const quota = e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014);
    onSaveError(quota ? 'quota' : 'other', e);
    return false;
  }
}

export function getState() {
  return state;
}

/** Progress object for one course (created on first use, not saved until changed). */
export function courseProgress(courseId) {
  if (!state.courses[courseId]) state.courses[courseId] = emptyCourse();
  return state.courses[courseId];
}

/** Change progress for a course and save it. */
export function updateCourse(courseId, fn) {
  fn(courseProgress(courseId));
  return save();
}

export function replaceState(data) {
  state = migrate(data);
  return save();
}

export function reset() {
  state = fresh();
  return save();
}

// ---------- Device flags ----------
// Tiny "already seen / dismissed" markers for this device. They are kept apart
// from progress on purpose: they are not exported, imported or reset.
const FLAG_PREFIX = 'certpath.flag.';

export function getDeviceFlag(name) {
  try {
    return localStorage.getItem(FLAG_PREFIX + name) === '1';
  } catch {
    return false;
  }
}

export function setDeviceFlag(name) {
  try {
    localStorage.setItem(FLAG_PREFIX + name, '1');
  } catch { /* best effort: the tip may show again next time */ }
}

// Small settings for this device (e.g. the lesson language), kept apart from
// progress like the flags above.
const PREF_PREFIX = 'certpath.pref.';
const prefs = new Map(); // so a choice still works when storage is blocked

export function getDevicePref(name) {
  if (prefs.has(name)) return prefs.get(name);
  try {
    return localStorage.getItem(PREF_PREFIX + name);
  } catch {
    return null;
  }
}

export function setDevicePref(name, value) {
  prefs.set(name, value);
  try {
    localStorage.setItem(PREF_PREFIX + name, value);
  } catch { /* best effort: lasts until the app is closed */ }
}

export function approxSizeKb() {
  return Math.max(1, Math.round(JSON.stringify(state).length / 1024));
}

// ---------- Export / import ----------
function toBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function fromBase64(b64) {
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}

/** A single-line, copy-paste friendly code. */
export function exportCode() {
  return EXPORT_PREFIX + toBase64(JSON.stringify(state));
}

/** Accepts a backup code or the raw JSON from a downloaded file. Throws StoreError. */
export function parseImport(text) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) throw new StoreError('empty');
  let json;
  try {
    if (trimmed.startsWith('{')) json = JSON.parse(trimmed);
    else if (trimmed.startsWith(EXPORT_PREFIX)) json = JSON.parse(fromBase64(trimmed.slice(EXPORT_PREFIX.length).replace(/\s+/g, '')));
    else throw new Error('unknown format');
  } catch {
    throw new StoreError('invalid');
  }
  return migrate(json);
}
