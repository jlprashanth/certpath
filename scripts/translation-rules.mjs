// Pure rules for the translation files (content/<course>/<lang>/dN.json), used
// by scripts/check-content.mjs and scripts/stamp-translations.mjs, and tested
// in tests/translation.test.mjs.
import { createHash } from 'node:crypto';
import { parseBlocks, parseInline, codeProblems } from '../js/richtext.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
// Devanagari through Malayalam: covers Telugu and Tamil. We write romanized text only.
const INDIC_SCRIPT = /[\u0900-\u0D7F]/;
const SECTIONS = ['inShort', 'plainWords', 'ruleOfThumb', 'commonTrap'];

/**
 * A short fingerprint of the English a translation was made from. It is stored
 * as `sourceHash`; when the English changes, the two stop matching.
 */
export function sourceHash(kind, item) {
  const source = kind === 'lesson'
    ? [item.title, ...SECTIONS.map((k) => item.sections[k]), (item.sections.examples ?? []).map((e) => [e.title, e.body, e.why])]
    : [item.stem, item.takeaway, item.options.map((o) => [o.id, o.text, o.correct, o.why])];
  return createHash('sha256').update(JSON.stringify(source)).digest('hex').slice(0, 12);
}

/** [label, English, translation] for every text a translated item must have. */
function pairs(kind, item, x) {
  if (kind === 'question') {
    return [...item.options.map((o) => [`whys.${o.id}`, o.why, x.whys?.[o.id]]), ['takeaway', item.takeaway, x.takeaway]];
  }
  return [
    ['title', item.title, x.title],
    ...SECTIONS.map((k) => [`sections.${k}`, item.sections[k], x.sections?.[k]]),
    ...(item.sections.examples ?? []).flatMap((e, i) => ['title', 'body', 'why']
      .map((k) => [`sections.examples[${i}].${k}`, e[k], x.sections?.examples?.[i]?.[k]])),
  ];
}

const fences = (text) => parseBlocks(text).blocks.filter((b) => b.type === 'code').map((b) => `${b.lang}\n${b.code}`);
const inlineCode = (text) => [...new Set(parseBlocks(text).blocks.filter((b) => b.type === 'para')
  .flatMap((b) => parseInline(b.text)).filter((r) => r.type === 'code').map((r) => r.value))].sort();
const listItems = (text) => (text.match(/^(•|\d+\.) /gm) ?? []).length;
const numbers = (text) => [...new Set(text.match(/\d+(?:[.,:]\d+)*/g) ?? [])];

/** Problems with one translated lesson or question. */
export function translationProblems(kind, item, x) {
  const errors = [];
  const warnings = [];
  if (!isObj(x)) return { errors: ['must be an object'], warnings };
  if (typeof x.reviewed !== 'boolean') errors.push('"reviewed" must be true or false');
  if (!isStr(x.sourceHash)) errors.push('"sourceHash" is missing (run node scripts/stamp-translations.mjs)');
  else if (x.sourceHash !== sourceHash(kind, item)) warnings.push('the English changed after this was translated; update the translation, then re-stamp it');

  for (const [label, en, tr] of pairs(kind, item, x)) {
    if (!isStr(tr)) {
      errors.push(`"${label}" is missing or empty`);
      continue;
    }
    if (INDIC_SCRIPT.test(tr)) errors.push(`"${label}" has Indian-script letters; write it in English letters`);
    for (const p of codeProblems(tr)) errors.push(`"${label}": ${p}`);
    if (JSON.stringify(fences(en)) !== JSON.stringify(fences(tr))) errors.push(`"${label}": code blocks must be the same as in the English`);
    if (JSON.stringify(inlineCode(en)) !== JSON.stringify(inlineCode(tr))) errors.push(`"${label}": \`inline code\` must be the same as in the English`);
    if (listItems(en) !== listItems(tr)) errors.push(`"${label}": ${listItems(tr)} list item(s), but the English has ${listItems(en)}`);
    const lost = numbers(en).filter((n) => !numbers(tr).includes(n));
    if (lost.length) warnings.push(`"${label}": number(s) in the English but not here: ${lost.join(', ')}`);
  }
  // Leftovers would never be shown, so they are probably mistakes.
  if (kind === 'question') {
    const ids = new Set(item.options.map((o) => o.id));
    for (const id of Object.keys(x.whys ?? {})) if (!ids.has(id)) errors.push(`"whys.${id}": the question has no option "${id}"`);
  } else if ((x.sections?.examples ?? []).length > (item.sections.examples ?? []).length) {
    errors.push('has more examples than the English lesson');
  }
  return { errors, warnings };
}
