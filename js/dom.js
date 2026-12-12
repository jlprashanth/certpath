// Minimal DOM helpers. Text is always set with text nodes, never innerHTML,
// so content files can't inject markup.
import { parseBlocks, parseInline } from './richtext.js';
import { t } from './i18n.js';

/**
 * h('button', { class: 'btn', onclick: fn, 'aria-label': 'x' }, 'Text', child)
 * - attrs starting with "on" become event listeners
 * - boolean true sets an empty attribute, false/null/undefined skips it
 * - children: strings, numbers, nodes, arrays, or null/false (skipped)
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === false || value === null || value === undefined) continue;
    if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'class') {
      el.className = value;
    } else if (key === 'text') {
      el.textContent = value;
    } else if (key in el && typeof value !== 'string' && key !== 'list') {
      el[key] = value;
    } else {
      el.setAttribute(key, value === true ? '' : String(value));
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) append(el, child);
    else el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/** Text runs with `inline code` as <code> elements. */
function inlineNodes(text) {
  return parseInline(text).map((r) => (r.type === 'code' ? h('code', { class: 'code-inline' }, r.value) : r.value));
}

/**
 * A fenced code block: monospace, escaped (a text node), scrolls sideways on
 * a phone. `phrasing` builds it from spans so it can sit inside a <label>.
 */
function codeBlock({ lang, code }, phrasing = false) {
  const label = t('codeBlockLabel', { lang: lang || t('codeBlockPlain') });
  const tag = phrasing ? 'span' : 'pre';
  return h(phrasing ? 'span' : 'div', { class: 'code-block' },
    lang ? h('span', { class: 'code-lang', 'aria-hidden': 'true' }, lang) : null,
    h(tag, { class: 'code-scroll', tabindex: '0', role: 'region', 'aria-label': label },
      h('code', {}, code)));
}

/**
 * Content text as block nodes: blank lines start a new paragraph, a single
 * line break is kept, `inline code` and ```lang fenced blocks are rendered as
 * code (see js/richtext.js).
 */
export function paragraphs(text, cls = '') {
  return parseBlocks(text).blocks.map((b) => (b.type === 'code'
    ? codeBlock(b)
    : h('p', { class: `pre-line ${cls}`.trim() }, inlineNodes(b.text))));
}

/**
 * Content text for places that only allow inline content (option labels,
 * checklist labels, list items): paragraphs become line-separated spans and
 * code blocks are built from spans.
 */
export function inlineRich(text) {
  const blocks = parseBlocks(text).blocks;
  if (blocks.length === 1 && blocks[0].type === 'para') return inlineNodes(blocks[0].text);
  return blocks.map((b) => (b.type === 'code'
    ? codeBlock(b, true)
    : h('span', { class: 'rich-p pre-line' }, inlineNodes(b.text))));
}

let toastTimer;
export function clearToasts() {
  for (const id of ['toast', 'toast-assertive']) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = '';
      el.classList.remove('show');
    }
  }
}

/** Short message in the polite live region. */
export function toast(message, { assertive = false, ms = 4000 } = {}) {
  const el = document.getElementById(assertive ? 'toast-assertive' : 'toast');
  if (!el) return;
  el.textContent = '';
  // Re-setting text after a tick makes screen readers announce repeats.
  requestAnimationFrame(() => {
    el.textContent = message;
    el.classList.add('show');
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/** Move focus to a heading (or other element) without scrolling oddly. */
export function focusEl(el) {
  if (!el) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

export function progressBar(pct, label) {
  const value = Math.max(0, Math.min(100, Math.round(pct)));
  return h('div', {
    class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100',
    'aria-valuenow': String(value), 'aria-label': label,
  }, h('span', { style: `width:${value}%` }));
}

export function externalLink(href, text, newTabLabel) {
  return h('a', { href, target: '_blank', rel: 'noopener noreferrer' },
    text, h('span', { class: 'visually-hidden' }, ` ${newTabLabel}`), h('span', { 'aria-hidden': 'true' }, ' ↗'));
}
