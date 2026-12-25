// Lesson languages. Translations are overlays on the English content, matched
// by item id and option id (content/<course>/<lang>/dN.json). They hold text
// only: stems, options and which answers are right always come from the English
// file. Pure functions, no DOM or storage, so node can test them.

// Romanized Telugu ("Tenglish") and Tamil ("Tanglish"). `tag` is the BCP 47
// tag for the lang attribute; `nameKey` is the UI string with the name.
export const LANGUAGES = [
  { code: 'en', tag: 'en', nameKey: 'langEn' },
  { code: 'te', tag: 'te-Latn', nameKey: 'langTe' },
  { code: 'ta', tag: 'ta-Latn', nameKey: 'langTa' },
];

/**
 * Trial switch. false: the picker is only in Settings, marked as a trial.
 * true: it is also on Home and on every lesson, without the trial line.
 */
export const PICKER_EVERYWHERE = false;

export const languageOf = (code) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

/** A translation with nothing in it: every lookup falls back to English. */
export const emptyTranslation = (code) => ({ lang: languageOf(code).code, lessons: {}, questions: {} });

/** Merge the overlay files of one course and language into one lookup. */
export function mergeTranslation(code, files) {
  const out = emptyTranslation(code);
  for (const f of files) {
    Object.assign(out.lessons, f.lessons);
    Object.assign(out.questions, f.questions);
  }
  return out;
}

/**
 * Tanglish joins endings to a word with a hyphen ("prompt-la"). A non-breaking
 * hyphen before short endings stops a line from ending in "prompt-".
 */
export const keepEndings = (s) => s.replace(/([A-Za-z0-9])-(?=[a-z]{1,4}\b)/g, '$1\u2011');

const text = (v) => typeof v === 'string' && v.trim() !== '';

// status: 'english' (no translation wanted), 'missing' (wanted, not there yet),
// 'draft' (translated, not checked by a speaker) or 'ready'.
const result = (tr, item, ok, reviewed) => ({
  item,
  tag: ok ? languageOf(tr.lang).tag : null,
  status: tr.lang === 'en' ? 'english' : !ok ? 'missing' : reviewed ? 'ready' : 'draft',
});

/** The lesson in the translation's language, or the English one if any part is missing. */
export function localizeLesson(lesson, tr) {
  const x = tr.lessons[lesson.id];
  const s = x?.sections;
  const ok = Boolean(s) && text(x.title)
    && ['inShort', 'plainWords', 'ruleOfThumb', 'commonTrap'].every((k) => text(s[k]))
    && Array.isArray(s.examples) && s.examples.length === (lesson.sections.examples ?? []).length
    && s.examples.every((e) => text(e?.title) && text(e.body) && text(e.why));
  return result(tr, ok ? { ...lesson, title: x.title, sections: s } : lesson, ok, x?.reviewed);
}

/**
 * The question with each option's "why" and the takeaway translated. The stem
 * and options stay in English, like the exam-style practice they are.
 */
export function localizeQuestion(question, tr) {
  const x = tr.questions[question.id];
  const ok = Boolean(x) && text(x.takeaway) && question.options.every((o) => text(x.whys?.[o.id]));
  const item = ok
    ? { ...question, takeaway: x.takeaway, options: question.options.map((o) => ({ ...o, why: x.whys[o.id] })) }
    : question;
  return result(tr, item, ok, x?.reviewed);
}
