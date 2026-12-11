// Minimal DOM helpers. Text is always set with text nodes, never innerHTML,
// so content files can't inject markup.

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

/** Plain text with blank-line paragraphs and single line breaks preserved. */
export function paragraphs(text, cls = '') {
  return String(text)
    .split(/\n\s*\n/)
    .map((p) => h('p', { class: `pre-line ${cls}`.trim() }, p.trim()));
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
