import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as core from '../src/core.js';
import { FORMS, form, texts } from '../src/forms.js';
import { sheet, PAGE, TALL } from '../src/sheet.js';
import { answer } from '../src/mcp.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const data = json('data/obligations.json'); const ui = json('data/ui.json');
const all = core.units(data);
const words = (l) => Object.fromEntries(Object.keys(ui).map((k) => [k, ui[k][l]]));
const cli = (...a) => spawnSync(process.execPath, [join(root, 'bin/cli.mjs'), ...a], { encoding: 'utf8' });
const AR = /[\u0600-\u06FF]/;
const numbers = (s) => (s.replace(/\{\w+\}/g, '').replace(/,(?=\d{3})/g, '').match(/\d+/g) || []).sort();
const every = Object.fromEntries(core.CASES.map((k) => [k, true]));
const make = (e = {}) => { const a = core.emptyAssessment(); Object.assign(a.entity, e); return a; };

test('the obligations are numbered in order and name their articles', () => {
  assert.deepEqual(data.articles.map((r) => [r.id, r.units.length]), [['1', 7], ['2', 9], ['3', 7], ['4', 11], ['5', 6], ['6', 10], ['7', 3], ['8', 6]]);
  for (const r of data.articles) r.units.forEach((u, i) => assert.equal(u.id, `${r.id}-${i + 1}`));
  // The Law has 43 articles and the Regulation 38.
  for (const u of all) for (const [, n, list] of u.ref_en.matchAll(/(Law|Regulation|Rules) \(([\d, ]+)\)/g)) for (const x of list.split(', ')) assert.ok(Number(x) >= 1 && Number(x) <= (n === 'Law' ? 43 : 38), `${u.id} ${x}`);
});

test('some obligations bind only an entity that does what they speak of', () => {
  assert.equal(core.binding(data, {}).length, 37); assert.equal(core.binding(data, every).length, 59);
  for (const u of all) for (const k of u.when || []) assert.ok(core.CASES.includes(k), `${u.id} ${k}`);
  for (const k of core.CASES) assert.ok(core.binding(data, { [k]: true }).length > 37, `${k} changes nothing`);
});

test('every text has both languages, the same numbers, and clean Arabic', () => {
  const pairs = [];
  const add = (w, ar, en, sentence) => pairs.push([w, ar, en, sentence]);
  for (const r of data.articles) { add(r.id, r.ar, r.en); add(`${r.id} short`, r.short_ar, r.short_en); add(`${r.id} goal`, r.goal_ar, r.goal_en, true); }
  for (const u of all) { add(u.id, u.ar, u.en, true); add(`${u.id} proof`, u.proof_ar, u.proof_en, true); add(`${u.id} ref`, u.ref_ar, u.ref_en); for (const i of u.items || []) add(`${u.id}.${i.n}`, i.ar, i.en, true); }
  for (const [k, v] of Object.entries(ui)) add(k, v.ar, v.en);
  const flat = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);
  for (const k of FORMS) { const ar = flat(texts[k].ar); const en = flat(texts[k].en); assert.equal(ar.length, en.length, k); ar.forEach((x, i) => { if (x || en[i]) add(`form ${k} ${i}`, x, en[i]); }); }
  for (const [w, x, en, sentence] of pairs) {
    assert.ok(x && en, w);
    assert.ok(!AR.test(en), `${w}: Arabic inside the English`);
    assert.ok(!/[\u064B-\u0652]/.test(x), `${w}: diacritics`);
    assert.ok(!/[;؛]|\s،|،(?!\s)/.test(x), `${w}: punctuation`);
    const dots = (x.replace(/\.{8}/g, '').replace(/(\d)\.(?=\d)/g, '$1').match(/\./g) || []).length;
    assert.ok(dots <= 1 && (!dots || x.trim().endsWith('.')), `${w}: a period closes the sentence only`);
    if (sentence) assert.ok(x.endsWith('.') && en.endsWith('.'), `${w}: closing period`);
    assert.deepEqual(numbers(x), numbers(en), `${w}: numbers differ`);
  }
});

test('scoring counts unanswered as not met', () => {
  const a = make();
  assert.equal(core.evaluate(data, a).percent, 0);
  a.units = { '1-1': { status: 'done' }, '1-2': { status: 'partial' }, '1-4': { status: 'na' }, '6-7': { status: 'done' } };
  const m = core.evaluate(data, a);
  assert.deepEqual([m.total, m.base, m.percent], [37, 36, 4.1], 'an obligation that does not bind adds nothing');
  for (const u of all) a.units[u.id] = { status: 'na' };
  assert.equal(core.evaluate(data, a).percent, null);
});

test('the breach clock runs in Saudi time, day and night', () => {
  const at = (b) => Object.fromEntries(core.clock(b).map((x) => [x.k, x.at && core.riyadh(x.at)]));
  assert.deepEqual(at({ known: '2026-12-31T14:30' }), { authority: '2027-01-03T14:30', users: null });
  assert.ok(core.clock({ known: '2026-12-31T14:30', safe: true }).every((x) => x.waived && x.at === null));
  assert.equal(core.clock({ known: 'soon' })[0].at, null); assert.equal(core.isTime('2027-13-40T99:99'), false);
  assert.equal(core.riyadh(new Date('2026-12-31T22:00:00Z')), '2027-01-01T01:00');
});

test('the other time limits', () => {
  const at = (d) => core.periods(d).map((x) => x.at);
  assert.deepEqual(at({ request: '2027-01-03', indirect: '2027-02-01', ended: '2024-02-29' }), ['2027-02-02', '2027-03-03', '2029-02-28']);
  assert.equal(at({ request: '2027-01-03', longer: true })[0], '2027-03-04'); assert.deepEqual(at({ request: '2027-02-30' }), [null, null, null]);
  assert.deepEqual([1, 2, 9, 11, 102, 103, 790].map((n) => core.days(n, 'ar')), ['يوم واحد', 'يومين', '9 أيام', '11 يوما', '102 يوم', '103 أيام', '790 يوما']); assert.equal(core.days(1, 'en'), '1 day');
});

test('the calendar file holds what is not sent yet', () => {
  for (const l of ['ar', 'en']) {
    const a = make(); a.breach.known = '2027-01-03T10:00'; a.dates.request = '2027-01-03';
    const f = core.ics(a, words(l));
    assert.equal(f.match(/BEGIN:VEVENT/g).length, 2); assert.ok(f.includes('DTEND:20270106T070000Z')); assert.ok(f.includes('DTSTART;VALUE=DATE:20270202'));
    assert.ok(f.split('\r\n').every((x) => Buffer.byteLength(x) <= 75)); assert.ok(!f.includes('undefined'));
    a.breach.sent.authority = true; assert.equal(core.ics(a, words(l)).match(/BEGIN:VEVENT/g).length, 1);
  }
});

test('a loaded file is cleaned', () => {
  const a = core.clean(data, { entity: { name: 'x', minors: 'yes', abroad: true }, units: { '9-9': { status: 'done' }, '2-1': { status: 'great', owner: 'IT' } }, breach: { known: '<b>', nature: 'n', other: 'x', safe: 1, sent: { users: true, boss: true } }, dates: { request: '2027-01-03', ended: 'x', longer: 'y' } });
  assert.deepEqual(core.CASES.filter((k) => a.entity[k]), ['abroad']); assert.equal(a.entity.name, 'x');
  assert.deepEqual(a.units, { '2-1': { owner: 'IT' } }); assert.deepEqual(a.breach, { safe: false, sent: { users: true }, nature: 'n' }); assert.deepEqual(a.dates, { longer: false, request: '2027-01-03' });
  assert.deepEqual(core.clean(data, null), core.emptyAssessment());
});

test('the spreadsheet does not run what a user typed', () => {
  const a = make(); a.units['2-1'] = { owner: '=HYPERLINK("x")' };
  for (const l of ['ar', 'en']) { const out = core.csv(data, a, l, words(l)); assert.ok(out.includes('"\'=HYPERLINK(""x"")"')); assert.equal(out.trim().split('\r\n').length, 60); assert.ok(!out.includes('undefined')); }
});

test('search finds Arabic without its spelling variants, and numbers', () => {
  assert.ok(core.search(data, 'مسوول البيانات').length || core.search(data, 'الافصاح').length); assert.ok(core.search(data, '72 hours').includes('5-2')); assert.ok(core.search(data, 'transfer regulation').includes('6-9')); assert.deepEqual(core.search(data, ' '), []);
});

test('the sheet has one word for each obligation, and none overlap', () => {
  for (const rtl of [true, false]) {
    const { words: w, marks } = sheet(data.articles.map((r) => ({ id: r.id, units: r.units.map((u) => u.id) })), rtl);
    assert.deepEqual(w.map((x) => x.id), all.map((u) => u.id)); assert.equal(marks.length, 8);
    w.forEach((x, i) => {
      assert.ok(x.x >= PAGE.x && x.x + x.w <= PAGE.x + PAGE.w && x.y + TALL <= PAGE.y + PAGE.h, x.id);
      for (const y of w.slice(i + 1)) assert.ok(y.y !== x.y || y.x >= x.x + x.w || x.x >= y.x + y.w, `${x.id} ${y.id}`);
    });
  }
});

test('the Word files are readable zips and follow what applies', () => {
  const dir = mkdtempSync(join(tmpdir(), 'forms-')); const read = (k, e) => Buffer.from(form(k, make(e), 'en')).toString('utf8');
  for (const k of FORMS) assert.ok(read(k, {}).length > 1000, k);
  assert.notEqual(read('policy', {}), read('policy', every), 'the policy follows what applies');
  const a = make({ name: 'A & B <Co>\u0001', ...every }); a.breach.nature = '<x>&'; a.breach.known = '2027-01-03T10:00';
  for (const l of ['ar', 'en']) for (const k of FORMS) writeFileSync(join(dir, `${k}-${l}.docx`), form(k, a, l, { known: 'x' }));
  const r = spawnSync('python3', ['-I', '-c', 'import sys,zipfile,glob\nfrom xml.dom.minidom import parseString\nn=0\nfor f in glob.glob(sys.argv[1]+"/*.docx"):\n z=zipfile.ZipFile(f); assert z.testzip() is None\n for i in z.namelist(): parseString(z.read(i))\n assert b"undefined" not in z.read("word/document.xml")\n n+=1\nprint(n)', dir], { encoding: 'utf8' });
  if (r.error) return;
  assert.equal(r.stdout.trim(), String(FORMS.length * 2), r.stderr);
});

test('the command line', () => {
  assert.match(cli('scope').stdout, /^37 obligations/); assert.match(cli('scope', '--market').stdout, /^39/); assert.match(cli('--ar', 'scope').stdout, /^37 التزاما/);
  for (const bad of [['constructor'], ['form', 'poem'], ['show', '9'], ['breach', 'today'], ['due', 'request'], ['due', 'x', '2027-01-03'], ['report']]) assert.equal(cli(...bad).status, 1, bad.join(' '));
  assert.match(cli('show', '5').stdout, /within 72 hours/); assert.match(cli('breach', '2027-01-03T14:30').stdout, /^Notify SDAIA: Wednesday,? 6 January 2027 at 14:30/);
  assert.match(cli('due', 'request', '2027-01-03', '--extended').stdout, /4 March 2027/);
  const dir = mkdtempSync(join(tmpdir(), 'cli-')); const f = join(dir, 'a.json');
  assert.equal(cli('init', f, '--name', 'Demo', '--abroad').status, 0); assert.equal(cli('init', f).status, 1, 'never writes over an assessment');
  assert.match(cli('report', f).stdout, /^Demo\n0% of the obligations met/);
  assert.equal(cli('form', 'policy', f, '--out', join(dir, 'q.docx')).status, 0); assert.ok(readFileSync(join(dir, 'q.docx')).length > 1000);
});

test('the MCP server', () => {
  const call = (name, args) => answer(data, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
  const read = (r) => JSON.parse(r.result.content[0].text);
  assert.equal(answer(data, { jsonrpc: '2.0', id: 1, method: 'tools/list' }).result.tools.length, 5);
  assert.equal(read(call('sapd_scope', {})).obligations, 37); assert.equal(read(call('sapd_scope', every)).list.length, 59);
  assert.equal(read(call('sapd_stage', { id: '4' })).obligations.length, 11); assert.ok(read(call('sapd_search', { query: 'marketing' })).length);
  assert.equal(read(call('sapd_deadline', { kind: 'breach', start: '2027-01-03T10:00' })).notify[0].deadline_saudi, '2027-01-06T10:00'); assert.equal(read(call('sapd_deadline', { kind: 'request', start: '2027-01-03' })).date, '2027-02-02');
  assert.ok(call('sapd_deadline', { kind: 'breach', start: 'x' }).result.isError); assert.ok(call('sapd_deadline', { kind: 'other', start: '2027-01-03' }).result.isError);
  assert.ok(call('sapd_stage', {}).result.isError); assert.ok(call('toString', {}).error);
  assert.equal(read(call('sapd_report', { assessment: make() })).open.length, 37);
  assert.equal(answer(data, { jsonrpc: '2.0', method: 'notifications/initialized' }), null);
});

test('the site is built from the current data and keeps its policy', () => {
  assert.equal(spawnSync(process.execPath, [join(root, 'scripts/build.mjs'), '--check']).status, 0);
  for (const p of ['docs/index.html', 'docs/about/index.html', 'docs/about/en/index.html']) {
    const h = readFileSync(join(root, p), 'utf8');
    assert.match(h, /default-src 'none'/); assert.ok(!/\sstyle=|\son\w+=|<script>/.test(h), p);
    for (const [, u] of h.matchAll(/(?:src|href|poster)="([^"#]+)"/g)) if (!/^https?:/.test(u)) { const f = join(root, p, '..', u); assert.ok(existsSync(u.endsWith('/') ? join(f, 'index.html') : f), `${p}: ${u}`); }
  }
});

test('plain text: no long dashes', () => {
  const walk = (d) => readdirSync(d).flatMap((n) => (['.git', 'node_modules'].includes(n) ? [] : statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
  for (const f of walk(root)) if (['.js', '.mjs', '.json', '.md', '.html', '.css', '.svg'].includes(extname(f))) assert.ok(!/[\u2012-\u2015\u2212]/.test(readFileSync(f, 'utf8')), relative(root, f));
});
