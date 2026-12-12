// Rich text for content: blank-line paragraphs, `inline code` and fenced code
// blocks (```json … ```). Pure functions with no DOM, so the content check and
// the unit tests use the same parser as the app. js/dom.js turns the result into
// text nodes (never innerHTML), so code is always shown escaped.

// A fence line: three backticks, an optional language word, nothing else.
const FENCE = /^\s*```\s*([A-Za-z0-9_+-]*)\s*$/;
// Inline code: one backtick, at least one character that isn't a backtick or a
// line break, one backtick. An unpaired backtick stays plain text.
const INLINE_CODE = /`([^`\n]+)`/g;

/**
 * Split text into blocks.
 * @returns {{ blocks: Array<{type:'para', text:string} | {type:'code', lang:string, code:string, line:number}>, unclosed: null | {lang:string, line:number} }}
 *   `line` is the 1-based line of the opening fence. `unclosed` is set when a
 *   fence never closes; the rest of the text is then treated as code.
 */
export function parseBlocks(text) {
  const lines = String(text ?? '').split('\n');
  const blocks = [];
  let prose = [];
  let code = null; // { lang, line, lines: [] }

  const flushProse = () => {
    const joined = prose.join('\n');
    prose = [];
    for (const p of joined.split(/\n\s*\n/)) {
      const trimmed = p.trim();
      if (trimmed) blocks.push({ type: 'para', text: trimmed });
    }
  };

  lines.forEach((line, i) => {
    const m = line.match(FENCE);
    if (code) {
      if (m && m[1] === '') {
        blocks.push({ type: 'code', lang: code.lang, code: code.lines.join('\n'), line: code.line });
        code = null;
      } else {
        code.lines.push(line);
      }
    } else if (m) {
      flushProse();
      code = { lang: m[1].toLowerCase(), line: i + 1, lines: [] };
    } else {
      prose.push(line);
    }
  });
  flushProse();

  let unclosed = null;
  if (code) {
    unclosed = { lang: code.lang, line: code.line };
    blocks.push({ type: 'code', lang: code.lang, code: code.lines.join('\n'), line: code.line });
  }
  return { blocks, unclosed };
}

/** Split one paragraph into plain text and `inline code` runs. */
export function parseInline(text) {
  const s = String(text ?? '');
  const out = [];
  let last = 0;
  for (const m of s.matchAll(INLINE_CODE)) {
    if (m.index > last) out.push({ type: 'text', value: s.slice(last, m.index) });
    out.push({ type: 'code', value: m[1] });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ type: 'text', value: s.slice(last) });
  return out;
}

/** Text with the backticks removed, as a reader sees it (for search and tests). */
export function plainText(text) {
  return parseBlocks(text).blocks
    .map((b) => (b.type === 'code' ? b.code : parseInline(b.text).map((r) => r.value).join('')))
    .join('\n\n');
}

/**
 * Problems the content check reports: a fence that never closes, and a
 * ```json block that isn't valid JSON. Returns a list of plain-English messages.
 */
export function codeProblems(text) {
  const { blocks, unclosed } = parseBlocks(text);
  const problems = [];
  if (unclosed) problems.push(`code fence opened on line ${unclosed.line}${unclosed.lang ? ` (\`\`\`${unclosed.lang})` : ''} is never closed`);
  for (const b of blocks) {
    if (b.type !== 'code' || b.lang !== 'json' || (unclosed && b.line === unclosed.line)) continue;
    try {
      JSON.parse(b.code);
    } catch (e) {
      problems.push(`\`\`\`json block on line ${b.line} is not valid JSON (${e.message})`);
    }
  }
  return problems;
}
