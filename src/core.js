// Scope, scoring, the deadlines and exports. No DOM and no files, so the page, the command line and the MCP server share it.

export const SCHEMA = 'sa-pdpl-assessment/1';
export const STATUSES = ['done', 'partial', 'missing', 'na'];
// What an entity has or does. Some obligations bind only then.
export const CASES = ['sensitive', 'health', 'credit', 'minors', 'watch', 'indirect', 'processor', 'abroad', 'market', 'legit', 'research', 'public'];
export const BREACH = ['known', 'nature', 'data', 'people', 'effects', 'measures', 'next', 'advice', 'contact'];
export const DATES = ['request', 'indirect', 'ended'];
const VALUE = { done: 1, partial: 0.5, missing: 0 };

const cache = new WeakMap();
export function units(data) {
  if (!cache.has(data)) cache.set(data, data.articles.flatMap((art) => art.units.map((u) => ({ ...u, art }))));
  return cache.get(data);
}
export const applies = (u, e) => !u.when || u.when.some((k) => e[k] === true);
export const binding = (data, e) => units(data).filter((u) => applies(u, e));
export const name = (u, lang) => u[`ref_${lang}`] || u.id;

export function emptyAssessment() {
  return { schema: SCHEMA, entity: { name: '', ...Object.fromEntries(CASES.map((k) => [k, false])) }, units: {}, breach: { safe: false, sent: {} }, dates: { longer: false } };
}

// Hours are counted in Saudi time, which is UTC+3 all year.
export const isTime = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}:00+03:00`));
export const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
export const riyadh = (date) => new Date(date.getTime() + 3 * 36e5).toISOString().slice(0, 16);

// Reads a saved file and keeps only what belongs to it.
export function clean(data, input) {
  const out = emptyAssessment();
  if (!input || typeof input !== 'object') return out;
  const e = input.entity || {};
  out.entity.name = String(e.name || '').slice(0, 200);
  for (const k of CASES) out.entity[k] = e[k] === true;
  for (const u of units(data)) {
    const v = (input.units || {})[u.id];
    if (!v || typeof v !== 'object') continue;
    const keep = {};
    if (STATUSES.includes(v.status)) keep.status = v.status;
    for (const k of ['owner', 'evidence']) if (typeof v[k] === 'string' && v[k].trim()) keep[k] = v[k].slice(0, 2000);
    if (Object.keys(keep).length) out.units[u.id] = keep;
  }
  const b = input.breach || {};
  for (const k of BREACH) if (typeof b[k] === 'string' && b[k].trim() && (k !== 'known' || isTime(b[k]))) out.breach[k] = b[k].slice(0, 2000);
  out.breach.safe = b.safe === true;
  for (const k of ['authority', 'users']) if ((b.sent || {})[k] === true) out.breach.sent[k] = true;
  const d = input.dates || {};
  for (const k of DATES) if (isDate(d[k])) out.dates[k] = d[k];
  out.dates.longer = d.longer === true;
  return out;
}

export function evaluate(data, a) {
  const list = binding(data, a.entity);
  const n = { done: 0, partial: 0, missing: 0, na: 0, open: 0 };
  let sum = 0;
  for (const u of list) {
    const st = (a.units[u.id] || {}).status;
    n[st || 'open'] += 1;
    if (st && st !== 'na') sum += VALUE[st];
  }
  // An unanswered obligation counts as not met. Leaving it out would show a high figure on the first answer.
  const base = list.length - n.na;
  return { total: list.length, base, counts: n, percent: base ? Math.floor((sum / base) * 1000) / 10 : null };
}

// Who has to be told of a breach. hours null means that the Regulation sets no number of hours.
export function clock(b) {
  const waived = b.safe === true;
  return [{ k: 'authority', hours: 72, ref: '24 (1)', waived }, { k: 'users', hours: null, ref: '24 (5)', waived }]
    .map((x) => ({ ...x, at: x.hours && !waived && isTime(b.known) ? new Date(Date.parse(`${b.known}:00+03:00`) + x.hours * 36e5) : null }));
}
// A number of days as it is said in each language.
export const days = (n, lang) => {
  if (lang !== 'ar') return `${n} ${n === 1 ? 'day' : 'days'}`;
  if (n < 3) return ['', 'يوم واحد', 'يومين'][n];
  const r = n % 100; return `${n} ${r > 10 ? 'يوما' : r > 2 ? 'أيام' : 'يوم'}`;
};
const plus = (s, days) => new Date(Date.parse(s) + days * 864e5).toISOString().slice(0, 10);
// The last day to answer a request, to tell someone whose data came from another source, and to keep the record.
export function periods(d) {
  const has = (k) => isDate(d[k]);
  const five = has('ended') ? new Date(d.ended) : null;
  if (five) { const day = five.getUTCDate(); five.setUTCFullYear(five.getUTCFullYear() + 5); if (five.getUTCDate() !== day) five.setUTCDate(0); }
  return [
    { k: 'request', ref: '3 (1)', at: has('request') ? plus(d.request, d.longer ? 60 : 30) : null },
    { k: 'indirect', ref: '4 (3)', at: has('indirect') ? plus(d.indirect, 30) : null },
    { k: 'ended', ref: '33 (1)', at: five ? five.toISOString().slice(0, 10) : null },
  ];
}

const ics1 = (s) => String(s).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
function foldLine(line) {
  // Lines of a calendar file hold 75 bytes, and Arabic letters take two.
  const out = []; let cur = ''; let n = 0;
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length;
    if (n + b > 73) { out.push(cur); cur = ' '; n = 1; }
    cur += ch; n += b;
  }
  return [...out, cur].join('\r\n');
}
const stamp = (d) => `${d.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;
// The breach deadline carries a reminder twelve hours before, and the others are whole days with a reminder a week before.
export function ics(a, w, now = new Date()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SiteQ8//Saudi-Personal-Data-Protection-Law//EN', 'CALSCALE:GREGORIAN'];
  const add = (id, when, title, trigger) => lines.push('BEGIN:VEVENT', `UID:${id}@sa-pdpl`, `DTSTAMP:${stamp(now)}`, ...when, `SUMMARY:${ics1(title)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ics1(title)}`, `TRIGGER:${trigger}`, 'END:VALARM', 'END:VEVENT');
  for (const x of clock(a.breach)) if (x.at && !a.breach.sent?.[x.k]) add(`${x.k}-${stamp(x.at)}`, [`DTSTART:${stamp(new Date(x.at - 18e5))}`, `DTEND:${stamp(x.at)}`], w[`who_${x.k}`], '-PT12H');
  for (const x of periods(a.dates)) if (x.at) add(`${x.k}-${x.at}`, [`DTSTART;VALUE=DATE:${x.at.replace(/-/g, '')}`], w[`ev_${x.k}`], '-P7D');
  return `${[...lines, 'END:VCALENDAR'].map(foldLine).join('\r\n')}\r\n`;
}

const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
export const full = (u, lang) => [u[lang], ...(u.items || []).map((i) => `${i.n}. ${i[lang]}`)].join(' ');
export function csv(data, a, lang, w) {
  const rows = [[w.c_clause, w.c_article, w.c_text, w.c_must, w.c_status, w.c_owner, w.c_evidence]];
  for (const u of units(data)) {
    const v = a.units[u.id] || {}; const must = applies(u, a.entity);
    rows.push([`\u200e${name(u, lang)}`, u.art[lang], full(u, lang), w[must ? 'must' : 'not'], must ? w[`st_${v.status || 'open'}`] : '', v.owner, v.evidence]);
  }
  return '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

export const fold = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
export function search(data, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return units(data).filter((u) => {
    const hay = fold([name(u, 'ar'), name(u, 'en'), full(u, 'ar'), full(u, 'en'), u.art.ar, u.art.en].join(' '));
    return words.every((x) => hay.includes(x));
  }).map((u) => u.id);
}
