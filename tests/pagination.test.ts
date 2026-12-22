/*
 * Where pdfmake really puts the lines: what fits the page width and what
 * stays together across pages cannot be read off the document definition.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultPreset } from '../src/generator.ts';
import { buildDocDefinition, type PdfNode } from './loose.ts';

const require_ = createRequire(import.meta.url);
const PdfPrinter = require_('pdfmake/src/printer.js');
const { prototype } = require_('pdfmake/src/layoutBuilder.js');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const family = (file: string) => {
  const path = join(root, 'fonts', file);
  return { normal: path, bold: path, italics: path, bolditalics: path };
};
const FONTS = {
  Liberation: family('LiberationSans-Regular.ttf'),
  Archivo: family('ArchivoBlack-Regular.ttf'),
  LiberationMono: family('LiberationMono-Regular.ttf')
};

interface PlacedLine { page: number; right: number; bottom: number; text: string }

/** Every line of the body as laid out, in order. */
function placedLines(md: string): PlacedLine[] {
  const layout = prototype.layoutDocument;
  let pages: PdfNode[] = [];
  prototype.layoutDocument = function (...args: unknown[]) { return (pages = layout.apply(this, args)); };
  try {
    const preset = Object.assign(defaultPreset({}, 'en'), { sections: ['body'] });
    new PdfPrinter(FONTS).createPdfKitDocument(buildDocDefinition(md, { docTitle: 'T', tlp: null }, preset));
  } finally {
    prototype.layoutDocument = layout;
  }
  return pages.flatMap((p, page) => p.items.filter((i: PdfNode) => i.type === 'line').map(({ item }: PdfNode) => ({
    page,
    right: item.x + item.getWidth(),
    bottom: item.y + item.getHeight(),
    text: item.inlines.map((i: PdfNode) => i.text).join('')
  })));
}

const margins = defaultPreset({}, 'en').layout.pageMargins;
const RIGHT = 595.28 - margins[2];

test('a long word in a code block wraps inside the margin, wherever the block sits (#63)', () => {
  const word = 'sql_mode=' + Array.from({ length: 12 }, (_, i) => `NO_ZERO_IN_DATE_${i}`).join(',');
  const fence = (prefix: string) => ['```ini', '[mysqld]', '    indented = 1', word, '```'].map((l) => prefix + l).join('\n');
  const places = {
    top: fence(''),
    list: '- item\n\n' + fence('  '),
    nested: '- a\n  - b\n    - c\n\n' + fence('      '),
    callout: '> [!note] Title\n' + fence('> '),
    columns: '````col\n```col-md\nleft\n```\n```col-md\n' + fence('').replace(/```/g, '~~~') + '\n```\n````'
  };
  for (const [place, md] of Object.entries(places)) {
    const lines = placedLines(md);
    const from = lines.findIndex((l) => l.text.includes('[mysqld]'));
    assert.ok(from >= 0, place);
    const code = lines.slice(from).filter((l) => l.text.trim() && !/^(T|page .*)$/.test(l.text));
    for (const l of code) assert.ok(l.right <= RIGHT - 8 + 0.5, `${place}: ${l.right} > ${RIGHT - 8}`);
    assert.ok(code.map((l) => l.text).join('').includes(word), `${place}: characters lost`);
    assert.ok(code.some((l) => l.text.startsWith('    indented')), `${place}: indentation lost`);
  }
});

test('a table header is never alone at the bottom of a page (#64)', () => {
  const table = '\n\n| HEAD | b |\n|---|---|\n| ROW1<br>second line<br>third line | x |\n| ROW2 | x |';
  let moved = 0;
  for (let n = 20; n < 70; n++) {
    const lines = placedLines('```\n' + Array(n).fill('filler').join('\n') + '\n```' + table);
    const page = (text: string) => lines.find((l) => l.text.trim() === text)!.page;
    assert.equal(page('HEAD'), page('ROW1'), `${n} lines above`);
    if (page('HEAD') > page('filler')) moved++;
  }
  assert.ok(moved > 0, 'the range must cross a page break');
});

test('a first row taller than a page is still printed whole (#64)', () => {
  const tall = [
    Array.from({ length: 120 }, (_, i) => `L${i}`).join('<br>'),
    'word '.repeat(3000)
  ];
  for (const cell of tall) {
    const lines = placedLines(`Intro\n\n| HEAD | b |\n|---|---|\n| ${cell} | x |`);
    const printed = lines.map((l) => l.text).join(' ');
    const want = cell.split(/<br>|\s+/).filter(Boolean).length;
    assert.ok((printed.match(/\bL\d+\b|\bword\b/g) || []).length === want);
    for (const l of lines.filter((x) => /^(L\d|word)/.test(x.text))) assert.ok(l.bottom <= 841.89 - margins[3] + 1);
  }
});
