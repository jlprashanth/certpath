// Unit tests for the content rich-text parser (js/richtext.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBlocks, parseInline, plainText, codeProblems } from '../js/richtext.js';

test('plain text: blank lines split paragraphs, single line breaks stay', () => {
  const { blocks, unclosed } = parseBlocks('One\nstill one\n\nTwo\n\n\n  Three  ');
  assert.equal(unclosed, null);
  assert.deepEqual(blocks, [
    { type: 'para', text: 'One\nstill one' },
    { type: 'para', text: 'Two' },
    { type: 'para', text: 'Three' },
  ]);
});

test('fenced blocks keep their language, blank lines and indentation', () => {
  const text = 'Before\n```json\n{\n  "a": 1,\n\n  "b": [2]\n}\n```\nAfter';
  const { blocks } = parseBlocks(text);
  assert.equal(blocks.length, 3);
  assert.deepEqual(blocks[0], { type: 'para', text: 'Before' });
  assert.equal(blocks[1].type, 'code');
  assert.equal(blocks[1].lang, 'json');
  assert.equal(blocks[1].code, '{\n  "a": 1,\n\n  "b": [2]\n}');
  assert.equal(blocks[1].line, 2);
  assert.deepEqual(blocks[2], { type: 'para', text: 'After' });
});

test('a fence with no language, and languages in any case', () => {
  const { blocks } = parseBlocks('```\nplain\n```\n```Python\nx = 1\n```');
  assert.deepEqual(blocks.map((b) => [b.type, b.lang, b.code]), [['code', '', 'plain'], ['code', 'python', 'x = 1']]);
});

test('markup-looking text stays text (rendered with text nodes, never as HTML)', () => {
  const { blocks } = parseBlocks('```bash\necho "<b>hi</b>" && rm -rf ./tmp\n```');
  assert.equal(blocks[0].code, 'echo "<b>hi</b>" && rm -rf ./tmp');
  assert.deepEqual(parseInline('Use `<script>` here'), [
    { type: 'text', value: 'Use ' }, { type: 'code', value: '<script>' }, { type: 'text', value: ' here' },
  ]);
});

test('inline code: paired backticks only; a lone backtick stays text', () => {
  assert.deepEqual(parseInline('Check `stop_reason` and `tool_use`.'), [
    { type: 'text', value: 'Check ' }, { type: 'code', value: 'stop_reason' },
    { type: 'text', value: ' and ' }, { type: 'code', value: 'tool_use' }, { type: 'text', value: '.' },
  ]);
  assert.deepEqual(parseInline('a ` b'), [{ type: 'text', value: 'a ` b' }]);
  assert.deepEqual(parseInline(''), []);
});

test('plainText drops the markup the reader never sees', () => {
  assert.equal(plainText('Run `claude -p`.\n\n```bash\nclaude -p "hi"\n```'), 'Run claude -p.\n\nclaude -p "hi"');
});

test('an unclosed fence is reported and the rest is treated as code', () => {
  const { blocks, unclosed } = parseBlocks('Intro\n```python\nprint(1)\n\nprint(2)');
  assert.deepEqual(unclosed, { lang: 'python', line: 2 });
  assert.equal(blocks.at(-1).code, 'print(1)\n\nprint(2)');
  assert.match(codeProblems('Intro\n```python\nprint(1)')[0], /line 2.*never closed/);
});

test('a fence with a language inside a block does not close it', () => {
  const { unclosed } = parseBlocks('```json\n{}\n```python\n');
  assert.notEqual(unclosed, null);
});

test('codeProblems: valid JSON passes, invalid JSON is named with its line', () => {
  assert.deepEqual(codeProblems('```json\n{"stop_reason": "tool_use"}\n```'), []);
  const p = codeProblems('ok\n```json\n{"a": 1,}\n```');
  assert.equal(p.length, 1);
  assert.match(p[0], /```json block on line 2 is not valid JSON/);
  // Other languages are not parsed.
  assert.deepEqual(codeProblems('```python\nif x:\n```'), []);
  assert.deepEqual(codeProblems('No code at all'), []);
});
