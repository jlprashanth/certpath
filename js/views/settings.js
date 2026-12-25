// Settings: export (code + file), import (paste code), reset.
import { h, toast } from '../dom.js';
import { t } from '../i18n.js';
import { languagePicker } from './language.js';
import { exportCode, exportJson, parseImport, replaceState, reset, approxSizeKb, StoreError } from '../store.js';

/** Inline "are you sure?" row instead of window.confirm (more reliable in iOS home-screen apps). */
function confirmRow(message, yesLabel, onYes, danger = false) {
  const row = h('div', { class: 'confirm', role: 'group', 'aria-label': message },
    h('p', {}, message),
    h('div', { class: 'link-row' },
      h('button', { class: `btn ${danger ? 'danger' : 'primary'}`, type: 'button', onclick: () => { row.remove(); onYes(); } }, yesLabel),
      h('button', { class: 'btn', type: 'button', onclick: () => row.remove() }, t('cancel'))));
  return row;
}

export default async function settingsView({ rerender }) {
  const heading = h('h1', {}, t('settingsTitle'));

  // ----- Export -----
  const code = exportCode();
  const codeBox = h('textarea', { id: 'export-code', class: 'code-box', readonly: true, rows: 4, spellcheck: 'false' });
  codeBox.value = code;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast(t('exportCopied'));
    } catch {
      codeBox.focus();
      codeBox.select();
      toast(t('exportCopyFailed'));
    }
  };
  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: `certpath-progress-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  // ----- Import -----
  const importBox = h('textarea', { id: 'import-code', class: 'code-box', rows: 4, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
  const importMsg = h('p', { class: 'form-error', role: 'alert' });
  const importArea = h('div');
  const doImport = () => {
    importMsg.textContent = '';
    importArea.replaceChildren();
    let data;
    try {
      data = parseImport(importBox.value);
    } catch (e) {
      const code = e instanceof StoreError ? e.code : 'invalid';
      importMsg.textContent = code === 'empty' ? t('importEmpty') : code === 'newer' ? t('importNewer') : t('importInvalid');
      return;
    }
    importArea.append(confirmRow(t('importConfirm'), t('importYes'), () => {
      replaceState(data);
      toast(t('importDone'));
      rerender();
    }));
  };

  // ----- Reset -----
  const resetArea = h('div');
  const askReset = () => {
    resetArea.replaceChildren(confirmRow(t('resetConfirm'), t('resetYes'), () => {
      reset();
      toast(t('resetDone'));
      rerender();
    }, true));
  };

  return {
    title: t('settingsTitle'),
    back: null,
    heading,
    node: h('section', { class: 'stack' },
      heading,
      h('section', { class: 'card stack-sm', 'aria-labelledby': 'backup-h' },
        h('h2', { id: 'backup-h' }, t('backupTitle')),
        h('p', { class: 'muted' }, t('backupIntro')),
        h('h3', {}, t('exportTitle')),
        h('label', { for: 'export-code' }, t('exportCodeLabel')),
        codeBox,
        h('div', { class: 'link-row' },
          h('button', { class: 'btn primary', type: 'button', onclick: copy }, t('exportCopy')),
          h('button', { class: 'btn', type: 'button', onclick: download }, t('exportDownload'))),
        h('p', { class: 'muted small' }, t('storageUsed', { kb: approxSizeKb() }))),
      h('section', { class: 'card stack-sm', 'aria-labelledby': 'import-h' },
        h('h2', { id: 'import-h' }, t('importTitle')),
        h('label', { for: 'import-code' }, t('importLabel')),
        importBox,
        importMsg,
        h('button', { class: 'btn', type: 'button', onclick: doImport }, t('importButton')),
        importArea),
      languagePicker(),
      h('section', { class: 'card stack-sm', 'aria-labelledby': 'reset-h' },
        h('h2', { id: 'reset-h' }, t('resetTitle')),
        h('p', { class: 'muted' }, t('resetIntro')),
        h('button', { class: 'btn danger', type: 'button', onclick: askReset }, t('resetButton')),
        resetArea)),
  };
}
