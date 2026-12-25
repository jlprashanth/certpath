// Lesson language: the picker, the saved choice, and the notes shown when a
// text is a draft translation or not translated yet.
import { h } from '../dom.js';
import { t } from '../i18n.js';
import { loadTranslation } from '../data.js';
import { getDevicePref, setDevicePref } from '../store.js';
import { LANGUAGES, PICKER_EVERYWHERE, languageOf, keepEndings } from '../translate.js';

const PREF = 'language';
let uid = 0;

export const currentLanguage = () => languageOf(getDevicePref(PREF)).code;

/** The course's texts in the chosen language (empty for English, or when they can't be loaded). */
export const currentTranslation = (course) => loadTranslation(course, currentLanguage());

/**
 * Radio buttons for the lesson language. Saves the choice, then calls onChange.
 * `compact` hides the title and hint (used on lessons).
 */
export function languagePicker({ compact = false, onChange = () => {} } = {}) {
  const name = `lang-${++uid}`;
  const chosen = currentLanguage();
  return h('fieldset', { class: `lang-picker${compact ? '' : ' card'}`, 'aria-describedby': compact ? null : `${name}-hint` },
    h('legend', { class: compact ? 'visually-hidden' : 'lang-title' }, t('languageTitle')),
    h('div', { class: 'segmented' }, LANGUAGES.map((l) => h('label', {},
      h('input', {
        type: 'radio',
        name,
        value: l.code,
        checked: l.code === chosen,
        onchange: () => {
          setDevicePref(PREF, l.code);
          onChange();
        },
      }),
      h('span', {}, t(l.nameKey))))),
    compact ? null : h('div', { id: `${name}-hint` },
      h('p', { class: 'muted small' }, t('languageHint')),
      PICKER_EVERYWHERE ? null : h('p', { class: 'muted small' }, t('languageTrial'))));
}

/** A short note for a draft or missing translation, or null. `kind` is 'lesson' or 'why'. */
export function translationNote({ status }, kind) {
  const language = t(languageOf(currentLanguage()).nameKey);
  if (status === 'missing') return h('p', { class: 'muted small' }, t(kind === 'lesson' ? 'translationMissingLesson' : 'translationMissingWhy', { language }));
  if (status === 'draft') return h('p', { class: 'draft-note' }, t('translationDraft', { language }));
  return null;
}

/**
 * Mark translated nodes with their language, so screen readers know it, and
 * keep Tanglish endings on the same line as their word (never inside code).
 */
export function tagLang(nodes, tag) {
  if (!tag) return nodes;
  for (const n of [nodes].flat()) {
    n.lang = tag;
    if (tag !== 'ta-Latn') continue;
    const walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode;
      if (!node.parentElement.closest('code')) node.data = keepEndings(node.data);
    }
  }
  return nodes;
}
