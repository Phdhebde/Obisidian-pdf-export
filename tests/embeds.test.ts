/*
 * Embedded sections, `![[note#heading]]`, through prepareBody: the exporter
 * with a stand-in for the Obsidian API, so that the filter is tested on the
 * text it really receives.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as nodeModule from 'node:module';
import type { AudienceFilter } from '../src/redact.ts';

const STUB = 'data:text/javascript,' + encodeURIComponent(
  'export class TFile {} export class Notice {} export class Component {}' +
  'export const normalizePath = (p) => p; export const loadMermaid = () => null; export const getLanguage = () => "en";'
);
type Resolve = (specifier: string, context: unknown, next: (s: string, c: unknown) => unknown) => unknown;
(nodeModule as unknown as { registerHooks(h: { resolve: Resolve }): void }).registerHooks({
  resolve: (specifier, context, next) => {
    if (specifier === "obsidian") return { url: STUB, shortCircuit: true };
    // esbuild inlines the fonts; nothing here draws with them.
    if (specifier.endsWith(".ttf")) return { url: "data:text/javascript,export default \"\"", shortCircuit: true };
    return next(specifier, context);
  }
});

const { TFile } = (await import('obsidian')) as unknown as { TFile: new () => object };
const { prepareBody } = await import('../src/exporter.ts');
const { defaultPreset } = await import('../src/generator.ts');
const { setLocale } = await import('../src/i18n.ts');
setLocale('en');

const client: AudienceFilter = { levels: ['internal'], keep: [], tlp: 'CLEAR', placeholder: '', mark: false };
const full: AudienceFilter = { ...client, keep: null };

async function exported(host: string, notes: Record<string, string>, filter: AudienceFilter = full) {
  const files = new Map(Object.entries({ Host: host, ...notes }).map(([name, text]) =>
    [name, Object.assign(new TFile(), { path: name + '.md', basename: name, extension: 'md', text })]));
  const app = {
    metadataCache: { getFileCache: () => null, getFirstLinkpathDest: (p: string) => files.get(p) ?? null },
    vault: { cachedRead: (f: { text: string }) => Promise.resolve(f.text) }
  };
  const request = { file: files.get('Host'), preset: defaultPreset({}, 'en'), profile: null };
  return prepareBody(app as never, request as never, filter);
}

const SERVER = [
  '---', 'x: 1', '---', '# Server', '', '## Network', '', 'Network text.', '', '## SSH access', '', 'SSH text.', '',
  '```bash', '## not a heading', '```', '', '### Verification', '', 'Check text.', '', '## Backup', '', 'Backup text.'
].join('\n');

test('a heading embed includes its section and subheadings only (#62)', async () => {
  for (const eol of ['\n', '\r\n']) {
    const { markdown } = await exported('# Manual\n\n![[Server#SSH access]]\n\nAfter.', { Server: SERVER.replace(/\n/g, eol) });
    for (const s of ['# Manual', '## SSH access', 'SSH text.', '## not a heading', '### Verification', 'Check text.', 'After.']) {
      assert.ok(markdown.includes(s), s);
    }
    for (const s of ['Network', 'Backup', '# Server']) assert.ok(!markdown.includes(s), s);
  }
});

test('a heading embed is matched as Obsidian links it', async () => {
  const note = '# A\n\n## Setup\n\nfirst\n\n# B\n\n## Setup\n\nsecond\n\n## What: *now*? %%internal%%\n\nthird';
  const of = async (link: string) => (await exported(`![[N#${link}]]`, { N: note })).markdown;
  assert.match(await of('setup'), /first/);
  assert.match(await of('B#Setup'), /second/);
  assert.doesNotMatch(await of('B#Setup'), /first|third/);
  assert.match(await of('What now|alias'), /third/);
  assert.match(await of('What now internal'), /third/);
  assert.match(await of('Nope'), /Heading not found: N#Nope/);
});

test('a note embed and a block reference still include the whole note', async () => {
  for (const link of ['Server', 'Server#^id']) {
    assert.match((await exported(`![[${link}]]`, { Server: SERVER })).markdown, /Network text[\s\S]*Backup text/);
  }
});

test('a section embedded from under a restricted heading or span does not leak', async () => {
  const cases = [
    '# N\n\n## Pricing %%internal%%\n\n### Rates\n\nLEAK',
    '# N\n\n## Sources %%tlp:red%%\n\n#### Rates\n\nLEAK',
    '# N\n\n<span data-audience="internal">open\n\n## Rates\n\nLEAK</span>',
    '# N\n\n## Rates %%internal%%\n\nLEAK',
    '# N\n\n## Rates\n\nPublic <span data-audience="internal">LEAK</span>\n\n### Sub %%internal%%\n\nLEAK',
    '# N\n\n%%\n## Rates\n\nLEAK\n%%'
  ];
  for (const N of cases) {
    const { markdown } = await exported('Before.\n\n![[N#Rates]]\n\nAfter.', { N }, client);
    assert.ok(!markdown.includes('LEAK'), N);
  }
  const { counts, markdown } = await exported('![[N#Rates]]\n\nAfter.', { N: cases[0] }, { ...client, placeholder: 'Removed' });
  assert.equal(counts.sections, 1);
  assert.match(markdown, /\*\[Removed\]\*[\s\S]*After\./);
  // The full version keeps it, labelled with the mark it inherits.
  assert.match((await exported('![[N#Rates]]', { N: cases[0] }, { ...full, mark: true })).markdown, /report-mark-start INTERNAL[\s\S]*LEAK/);
});

test('a marked span that runs past the embedded section stops the export', async () => {
  const N = '## Rates\n\n<span data-audience="internal">LEAK\n\n## Next\n\nend</span>';
  await assert.rejects(exported('![[N#Rates]]', { N }, client), /never closed/);
});
