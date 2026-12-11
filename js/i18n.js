// Tiny translation helper. All UI text comes from js/strings/<lang>.js.
import en from './strings/en.js';

const LOCALES = { en };
let strings = en;

export function setLocale(code) {
  strings = LOCALES[code] ?? en;
  document.documentElement.lang = LOCALES[code] ? code : 'en';
}

/** Look up a UI string. Params fill {placeholders} or are passed to function strings. */
export function t(key, params = {}) {
  const value = strings[key] ?? en[key];
  if (value === undefined) {
    console.warn(`Missing UI string: ${key}`);
    return key;
  }
  if (typeof value === 'function') return value(params);
  return value.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? String(params[k]) : m));
}
