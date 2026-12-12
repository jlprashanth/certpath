// Export every question of a course for a blind answer audit (M18).
//
//   node scripts/export-blind.mjs [courseId] [outDir] [keyDir]
//
// Writes <outDir>/questions.json with id, scenario name, stem, how many
// answers to select and the option texts in a fresh shuffled order with new
// letters. Correct flags, whys, takeaways and lessons are left out.
// The letter → option-id map goes to <keyDir>/key.json, kept apart so the
// solver never sees it. Both folders should be outside the repository.
// The shuffle is seeded, so the same content gives the same export.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const courseId = process.argv[2] || 'ccar-f';
const outDir = process.argv[3] || '/tmp/blind';
const keyDir = process.argv[4] || '/tmp/blind-key';

const courses = JSON.parse(readFileSync(join(root, 'content/courses.json'), 'utf8'));
const entry = courses.courses.find((c) => c.id === courseId);
if (!entry) throw new Error(`Unknown course ${courseId}`);
const dir = join(root, entry.path);
const course = JSON.parse(readFileSync(join(dir, 'course.json'), 'utf8'));
const scenarioName = new Map((course.scenarios || []).map((s) => [s.id, s.title]));

// Small seeded PRNG (mulberry32) so exports are reproducible.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(18);
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const LETTERS = 'ABCDEFGH';
const questions = [];
const key = {};
for (const file of course.domainFiles) {
  const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  for (const q of data.questions) {
    const opts = shuffle(q.options);
    questions.push({
      id: q.id,
      domain: data.domainId,
      scenario: scenarioName.get(q.scenario) || null,
      stem: q.stem,
      select: q.selectCount,
      options: opts.map((o, i) => ({ letter: LETTERS[i], text: o.text })),
    });
    key[q.id] = Object.fromEntries(opts.map((o, i) => [LETTERS[i], o.id]));
  }
}

mkdirSync(outDir, { recursive: true });
mkdirSync(keyDir, { recursive: true });
writeFileSync(join(outDir, 'questions.json'), JSON.stringify({ course: course.code, questions }, null, 2) + '\n');
writeFileSync(join(keyDir, 'key.json'), JSON.stringify(key, null, 2) + '\n');
console.log(`Exported ${questions.length} questions to ${join(outDir, 'questions.json')}; letter map in ${join(keyDir, 'key.json')}.`);
