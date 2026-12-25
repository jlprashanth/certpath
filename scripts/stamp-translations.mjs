#!/usr/bin/env node
// Writes `sourceHash` into the translation files: a fingerprint of the English
// text each translation was made from (see scripts/translation-rules.mjs).
//
//   node scripts/stamp-translations.mjs                  stamp new items (no hash yet)
//   node scripts/stamp-translations.mjs q-1.1-01 …       re-stamp these ids, once their
//                                                        translation matches the new English
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceHash } from './translation-rules.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const ids = new Set(process.argv.slice(2));
const found = new Set();
let stamped = 0;

for (const entry of read('content/courses.json').courses.filter((c) => c.status === 'active')) {
  const course = read(`${entry.path}course.json`);
  for (const [lang, files] of Object.entries(course.translations ?? {})) {
    for (const f of files) {
      const path = `${entry.path}${lang}/${f}`;
      const english = read(`${entry.path}${f}`);
      const doc = read(path);
      let changed = 0;
      for (const [kind, key] of [['lesson', 'lessons'], ['question', 'questions']]) {
        for (const item of english[key]) {
          const x = doc[key][item.id];
          if (!x) continue;
          if (ids.has(item.id)) found.add(item.id);
          if (ids.size ? !ids.has(item.id) : x.sourceHash) continue;
          x.sourceHash = sourceHash(kind, item);
          changed++;
        }
      }
      if (changed) writeFileSync(join(ROOT, path), `${JSON.stringify(doc, null, 2)}\n`);
      stamped += changed;
    }
  }
}
console.log(`Stamped ${stamped} translation(s).`);
const unknown = [...ids].filter((id) => !found.has(id));
if (unknown.length) {
  console.error(`No translation found for: ${unknown.join(', ')}`);
  process.exit(1);
}
