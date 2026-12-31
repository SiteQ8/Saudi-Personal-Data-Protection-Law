import bundle from '../data/bundle.js';
import * as core from './core.js';
import { form, formName } from './forms.js';
import { BOX, PAGE, TALL, sheet } from './sheet.js';

const { data, ui } = bundle;
const KEY = 'sap:v1';
const root = document.documentElement;
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window: the page works, it just forgets */ } } };

const TABS = ['list', 'clock', 'dates', 'forms', 'report', 'sources'];
const SDAIA = 'https://sdaia.gov.sa/';
const LINKS = { src_law: `${SDAIA}en/SDAIA/about/Documents/Personal%20Data%20English%20V2-23April2023-%20Reviewed-.pdf`, src_reg: 'https://uqn.gov.sa/details?p=23595', src_tr: `${SDAIA}Documents/RegulationonPersonalDataEN.pdf`, src_dpo: 'https://qanoniah.com/en/File/X02Olv9Ben0bm6bL4VkEwqNpA-Rules-for-Appointing-a-Personal-Data-Protection-Officer', src_nr: 'https://cms.law/en/omn/legal-updates/new-sdaia-rules-and-guidelines-published-as-ksa-s-personal-data-protection-framework-is-now-enforceable' };
const DRAFT = 'https://www.wadiraksa.com/instrument/pdpl-ir-amendments-2026-draft';

let a = core.emptyAssessment();
try { a = core.clean(data, JSON.parse(store.get(KEY))); } catch { /* a damaged save starts empty */ }
const want = new URLSearchParams(location.search).get('lang');
let lang = want === 'en' || want === 'ar' ? want : store.get('sap:lang') === 'en' ? 'en' : 'ar';
let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'list';
let show = 'must';
let query = '';
let at = '';          // the stage whose words are lit
const opened = new Set();

const all = core.units(data);
const t = (k, v = {}) => ui[k][lang].replace(/\{(\w+)\}/g, (_, x) => v[x]);
// A decree number reads left to right, also inside an Arabic sentence.
const ids = (s) => esc(s);
const num = (s) => `<span class="num">${esc(s)}</span>`;
const tag = (u) => `<span class="ref">${core.name(u, lang)}</span>`;
const st = (id) => (a.units[id] || {}).status;
const on = (u) => core.applies(u, a.entity);
const closed = (u) => ['done', 'na'].includes(st(u.id));
const words = () => Object.fromEntries(Object.keys(ui).map((k) => [k, ui[k][lang]]));
const save = () => store.set(KEY, JSON.stringify(a));
const local = () => (lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB');
const day = (d) => d.toLocaleDateString(local(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' });
const moment = (d) => d.toLocaleString(local(), { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Riyadh' });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function flash(text) {
  const f = $('#flash'); f.textContent = text; f.classList.add('on');
  clearTimeout(flash.t); flash.t = setTimeout(() => f.classList.remove('on'), 2400);
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const l = Object.assign(document.createElement('a'), { href: url, download: name });
  l.click(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function chrome() {
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const [id, k] of [['t-title', 'title'], ['t-edition', 'edition'], ['t-short', 'brand_s'], ['ask', 'ask_h'], ['lead', 'lead'], ['l-cases', 'cases'], ['skip', 'skip'], ['f-1', 'indep'], ['f-2', 'private'], ['f-code', 'code']]) $(`#${id}`).textContent = t(k);
  $('#lang').textContent = lang === 'ar' ? 'English' : 'العربية';
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar';
  $('#theme').setAttribute('aria-label', t('theme'));
  $('#cases').innerHTML = core.CASES.map((k) => `<label class="tick"><input type="checkbox" data-case="${k}" ${a.entity[k] ? 'checked' : ''}><span>${t(`q_${k}`)}</span></label>`).join('');
  $('#tabs').setAttribute('aria-label', t('tabs'));
  $('#tabs').innerHTML = TABS.map((k) => `<button type="button" role="tab" id="tab-${k}" data-tab="${k}" aria-controls="main" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}">${t(`t_${k}`)}</button>`).join('');
}

function answer() {
  $('#answer').innerHTML = `<p class="count"><b>${core.binding(data, a.entity).length}</b><span>${t('count_l')}</span></p><details class="fits"><summary>${t('fits')}</summary><p>${t('fits_1')}</p><p>${t('fits_2')}</p></details>`;
}

/* the sheet: every word is an obligation */
const state = (u) => (on(u) ? st(u.id) || 'must' : 'off');
function drawSheet() {
  const p = $('#sheet'); const { words: list, marks } = sheet(data.articles.map((r) => ({ id: r.id, units: r.units.map((u) => u.id) })), lang === 'ar');
  p.setAttribute('viewBox', BOX);
  p.innerHTML = `<rect class="page" x="${PAGE.x}" y="${PAGE.y}" width="${PAGE.w}" height="${PAGE.h}"/>${marks.map((m) => `<text x="${m.x}" y="${m.y}">${m.id}</text>`).join('')}`
    + list.map(({ id, x, y, w }) => `<g data-go="${id}"><rect class="hit" x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${TALL + 8}"/><rect class="pen" x="${x - 2}" y="${y - 1}" width="${w + 4}" height="${TALL + 2}"/><rect class="word" x="${x}" y="${y + 5}" width="${w}" height="4"/><rect class="under" x="${x}" y="${y + 13}" width="${w}" height="2.5"/><rect class="bar" x="${x}" y="${y}" width="${w}" height="${TALL}"/></g>`).join('');
  paint();
}
function paint() {
  $$('#sheet g').forEach((g, i) => { g.setAttribute('class', `${state(all[i])}${at === all[i].art.id ? ' lit' : ''}`); });
  $('#sheet').classList.toggle('dim', Boolean(at));
}
function zones() {
  $('#zones').innerHTML = data.articles.map((r) => {
    const us = all.filter((u) => u.art.id === r.id && on(u)); const left = us.filter((u) => !closed(u)).length;
    return `<li><button type="button" data-art="${r.id}"><i>${r.id}</i><b>${r[`short_${lang}`]}</b><span>${left ? t('left', { n: left, m: us.length }) : t('all_done')}</span></button></li>`;
  }).join('');
}
const hint = (id) => {
  const u = all.find((x) => x.id === id);
  $('#hint').innerHTML = u ? `${tag(u)}${u.items ? esc(u[lang]) : ids(u[lang].length > 130 ? `${u[lang].slice(0, 126).replace(/\s\S*$/, '')}...` : u[lang])}` : t('sheet_l');
};

/* the list */
function visible(r) {
  const hit = query ? new Set(core.search(data, query)) : null;
  return all.filter((u) => u.art.id === r.id && (!hit || hit.has(u.id)) && (show === 'all' || (on(u) && (show === 'must' || !closed(u)))));
}
function clause(u) {
  const v = a.units[u.id] || {}; const must = on(u);
  const field = (f, label, max) => `<label>${label}<input data-f="${f}" data-u="${u.id}" value="${esc(v[f])}" maxlength="${max}"></label>`;
  return `<div class="cl" id="c-${u.id}" tabindex="-1">${tag(u)}<div><p>${ids(u[lang])}</p>${u.items ? `<ol>${u.items.map((i) => `<li>${num(i.n)}<span>${esc(i[lang])}</span></li>`).join('')}</ol>` : ''}</div>`
    + (must ? `<div class="set" role="group" aria-label="${core.name(u, lang)}">${core.STATUSES.map((x) => `<button type="button" data-set="${u.id}" data-v="${x}" aria-pressed="${v.status === x}">${t(`st_${x}`)}</button>`).join('')}</div>` : '')
    + `<details class="more" data-m="${u.id}" ${opened.has(u.id) ? 'open' : ''}><summary>${t('more')}${v.owner ? `${lang === 'ar' ? '،' : ','} ${esc(v.owner)}` : ''}</summary><p>${t('proof', { x: u[`proof_${lang}`] })}</p>${must ? `<div class="note">${field('owner', t('owner'), 200)}${field('evidence', t('ev_field'), 2000)}</div>` : ''}</details>`
    + `${must ? '' : `<small>${t('not')}</small>`}</div>`;
}
function rows() {
  $('#rows').innerHTML = data.articles.map((r) => {
    const list = visible(r);
    return list.length ? `<section class="art" id="a-${r.id}"><h3><span>${r.id}</span> ${r[lang]}</h3><p class="say">${r[`goal_${lang}`]}</p>${list.map(clause).join('')}</section>` : '';
  }).join('') || `<p class="say">${t('nothing')}</p>`;
}
const bar = (m) => `<div class="bar" aria-hidden="true">${[['', m.counts.done], ['p', m.counts.partial], ['m', m.counts.missing], ['n', m.counts.na]].map(([k, n]) => `<i class="${k}" data-w="${(n / m.total) * 100}"></i>`).join('')}</div>`;
function side() {
  const box = $('#side'); if (!box) return;
  const m = core.evaluate(data, a);
  box.innerHTML = `<div><p class="big">${m.percent ?? 0}%</p><p>${t('met')}</p>${bar(m)}<dl>${['done', 'partial', 'missing', 'na', 'open'].map((x) => `<dt class="d-${x}">${t(`st_${x}`)}</dt><dd>${m.counts[x]}</dd>`).join('')}</dl></div><p>${t('counted')}</p>`;
  widths(box);
}
const widths = (box) => $$('[data-w]', box).forEach((i) => i.style.setProperty('width', `${i.dataset.w}%`));

/* the breach */
function ruler() {
  const b = a.breach; const known = core.isTime(b.known) ? Date.parse(`${b.known}:00+03:00`) : NaN;
  const gone = Number.isNaN(known) ? 0 : Math.max(0, Math.min(1, (Date.now() - known) / 36e5 / 72));
  // Three rows of 24 hours, struck out as they pass.
  return `<div class="hours" aria-hidden="true">${[0, 1, 2].map((r) => `<div><span>${t('hour', { n: (r + 1) * 24 })}</span><svg viewBox="0 0 480 20" preserveAspectRatio="none">${Array.from({ length: 24 }, (_, h) => { const n = r * 24 + h; const x = lang === 'ar' ? 460 - h * 20 : h * 20; const f = Math.max(0, Math.min(1, gone * 72 - n)); return `<rect class="cell" x="${x + 1}" y="2" width="17" height="16"/>${f ? `<rect class="gone${gone === 1 ? ' late' : ''}" x="${lang === 'ar' ? x + 1 + 17 * (1 - f) : x + 1}" y="2" width="${17 * f}" height="16"/>` : ''}`; }).join('')}</svg></div>`).join('')}</div>`;
}
function due() {
  const b = a.breach;
  const say = (x) => {
    if (x.waived) return `<p>${ids(t('waived'))}</p>`;
    if (!x.hours) return `<p>${t('no_hours')}</p>`;
    if (!x.at) return `<p>${t('in_hours', { n: x.hours })}</p>`;
    const left = Math.floor((x.at - Date.now()) / 6e4);
    return `<div><time datetime="${x.at.toISOString()}">${moment(x.at)}</time>${b.sent[x.k] ? '' : left > 0 ? `<p>${t('left_t', { h: Math.floor(left / 60), m: left % 60 })}</p>` : `<p class="late">${t('late')}</p>`}</div>`;
  };
  $('#due').innerHTML = `${b.safe ? '' : ruler()}<ul class="due">${core.clock(b).map((x) => `<li class="${b.sent[x.k] ? 'ok' : ''}"><p><b>${t(`who_${x.k}`)}</b><span class="num">${art(x.ref)}</span></p>${say(x)}${x.waived ? '<span></span>' : `<label class="tick"><input type="checkbox" data-sent="${x.k}" ${b.sent[x.k] ? 'checked' : ''}><span>${t('sent')}</span></label>`}</li>`).join('')}</ul><p class="say">${t('others')}</p>`
    + (core.clock(b).some((x) => x.at && !b.sent[x.k]) ? `<div class="row"><button type="button" class="btn alt" data-do="ics">${t('ics')}</button></div>` : '');
}
const art = (r) => `${lang === 'ar' ? 'المادة' : 'Article'} \u2066${r}\u2069`;
/* the other time limits */
function limits() {
  const d = a.dates; const now = core.riyadh(new Date()).slice(0, 10);
  $('#limits').innerHTML = core.periods(d).map((x) => {
    const n = x.at ? Math.round((Date.parse(x.at) - Date.parse(now)) / 864e5) : 0;
    return `<li data-k="${x.k}"><div><h3>${t(`d_${x.k}`)}</h3><p>${t(`d_${x.k}_p`)}</p><p class="src">${art(x.ref)}</p></div><div><label class="field">${t(`d_${x.k}_i`)}<input type="date" data-d="${x.k}" value="${d[x.k] || ''}"></label>${x.k === 'request' ? `<label class="tick"><input type="checkbox" data-longer ${d.longer ? 'checked' : ''}><span>${t('longer')}</span></label>` : ''}</div>`
      + `<div class="ans">${x.at ? `<span>${t(x.k === 'ended' ? 'until' : 'last')}</span><time datetime="${x.at}">${day(new Date(`${x.at}T09:00:00Z`))}</time><p class="${n < 0 && x.k !== 'ended' ? 'late' : ''}">${n > 0 ? t('in_days', { n: core.days(n, lang) }) : n ? t('late_d', { n: core.days(-n, lang) }) : t('today')}</p>` : `<span>${t('pick')}</span>`}</div></li>`;
  }).join('');
  $('#dates-go').hidden = !core.periods(d).some((x) => x.at);
}

const VIEWS = {
  list() {
    $('#main').innerHTML = `<div class="work"><div><div class="find"><input type="search" id="q" value="${esc(query)}" placeholder="${t('search')}" aria-label="${t('search')}"><div class="pick" role="group" aria-label="${t('filter')}">${['must', 'open', 'all'].map((k) => `<button type="button" data-show="${k}" aria-pressed="${show === k}">${t(`f_${k}`)}</button>`).join('')}</div></div><div id="rows"></div></div><aside class="side" id="side"></aside></div>`;
    rows(); side();
  },
  clock() {
    const b = a.breach;
    $('#main').innerHTML = `<h2>${t('clock_t')}</h2><p class="say">${t('clock_p')}</p><div class="case"><label class="field" for="known">${t('known')}<span class="when"><input type="datetime-local" id="known" value="${b.known || ''}"><button type="button" class="btn" data-do="now">${t('now')}</button></span></label><div><label class="tick"><input type="checkbox" data-b="safe" ${b.safe ? 'checked' : ''}><span>${t('safe')}</span></label></div></div><div id="due" aria-live="off"></div>`
      + `<h2 class="next">${t('notice_t')}</h2><p class="say">${t('notice_p')}</p><div class="facts2"><label>${t('entity')}<textarea data-e="name" maxlength="200" rows="1">${esc(a.entity.name)}</textarea></label>${['contact', 'nature', 'data', 'people', 'effects', 'measures', 'next', 'advice'].map((k) => `<label>${t(`b_${k}`)}<textarea data-bf="${k}" maxlength="2000">${esc(b[k])}</textarea></label>`).join('')}</div><div class="row"><button type="button" class="btn" data-form="notice" data-l="${lang}">${t('notice_b')}</button><button type="button" class="btn alt" data-form="people" data-l="${lang}">${t('people_b')}</button><button type="button" class="btn bad" data-do="fresh">${t('new_breach')}</button></div>`;
    due();
  },
  dates() {
    $('#main').innerHTML = `<h2>${t('dates_t')}</h2><p class="say">${t('dates_p')}</p><ul class="limits" id="limits"></ul><div class="row" id="dates-go"><button type="button" class="btn alt" data-do="ics">${t('ics')}</button></div>`;
    limits();
  },
  forms() {
    $('#main').innerHTML = `<h2>${t('forms_t')}</h2><p class="say">${t('forms_p')}</p><label class="field">${t('entity')}<input data-e="name" value="${esc(a.entity.name)}" maxlength="200" autocomplete="off"></label><ul class="forms">${['policy', 'consent', 'record', 'requests', 'dpia', 'processor', 'transfer', 'interest', 'notice', 'people'].map((k) => `<li><div><b>${t(`fm_${k}`)}</b><p>${ids(t(`fm_${k}_p`))}</p></div><div class="get">${[['ar', 'عربي'], ['en', 'English']].map(([l, n]) => `<button type="button" class="btn alt" lang="${l}" data-form="${k}" data-l="${l}" aria-label="${ui[`fm_${k}`][l]}, Word">${n}</button>`).join('')}</div></li>`).join('')}</ul>`;
  },
  report() {
    const m = core.evaluate(data, a);
    const fact = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
    $('#main').innerHTML = `<div class="row"><button type="button" class="btn" data-do="print">${t('print')}</button><button type="button" class="btn alt" data-do="save">${t('save')}</button><button type="button" class="btn alt" data-do="open">${t('open')}</button><button type="button" class="btn alt" data-do="csv">${t('csv')}</button><button type="button" class="btn bad" data-do="clear">${t('clear')}</button><input type="file" id="file" accept=".json,application/json" hidden></div>`
      + `<div class="paper"><h2>${t('rep_t')}</h2><p class="say">${t('edition')}</p><div class="facts">${fact(t('rep_for'), esc(a.entity.name) || t('rep_unset'))}${fact(t('rep_n'), m.total)}${fact(t('rep_date'), day(new Date()))}</div>`
      + `<div class="scores"><div><p class="big">${m.percent ?? 0}%</p><p>${t('met')}</p>${bar(m)}</div></div>`
      + `<table class="rep"><thead><tr>${['c_clause', 'c_text', 'c_status', 'c_owner', 'c_evidence'].map((k) => `<th scope="col">${t(k)}</th>`).join('')}</tr></thead><tbody>${core.binding(data, a.entity).map((u) => { const v = a.units[u.id] || {}; return `<tr><th scope="row">${core.name(u, lang)}</th><td>${ids(u[lang])}${u.items ? `<ol>${u.items.map((i) => `<li>${num(i.n)} ${esc(i[lang])}</li>`).join('')}</ol>` : ''}</td><td class="s-${v.status || 'open'}">${t(`st_${v.status || 'open'}`)}</td><td>${esc(v.owner)}</td><td>${esc(v.evidence)}</td></tr>`; }).join('')}</tbody></table>`
      + `<p class="say last">${t('counted')} ${t('indep')}</p></div>`;
    widths($('#main'));
  },
  sources() {
    $('#main').innerHTML = `<div class="src"><section><h2>${t('src_t')}</h2><p class="say">${t('src_p')}</p><ul>${Object.entries(LINKS).map(([k, u]) => `<li><a href="${u}">${t(k)}</a></li>`).join('')}</ul></section><section><h3>${t('new_t')}</h3><p class="say">${t('new_p')}</p><p><a href="${DRAFT}">${t('src_draft')}</a></p></section>${['fine', 'year', 'unit'].map((k) => `<section><h3>${t(`${k}_t`)}</h3><p class="say">${ids(t(`${k}_p`))}</p></section>`).join('')}</div>`;
  },
};

function refresh() { answer(); zones(); paint(); hint(); }
function view(k, move) {
  tab = k;
  $$('#tabs button').forEach((b) => { const yes = b.dataset.tab === k; b.setAttribute('aria-selected', yes); b.tabIndex = yes ? 0 : -1; });
  VIEWS[k]();
  if (move) { history.replaceState(null, '', `#${k}`); if (move === 'jump' || $('#tabs').getBoundingClientRect().top <= 0) scrollTo({ top: $('#main').getBoundingClientRect().top + scrollY - $('#tabs').offsetHeight, behavior: move === 'jump' && !calm() ? 'smooth' : 'auto' }); }
}
function mark(id, sel) {
  zones(); paint(); side();
  const u = all.find((x) => x.id === id); const box = $(`#c-${id}`);
  if (show === 'open' && closed(u)) { rows(); ($('.set button') || $('#q')).focus({ preventScroll: true }); return; }
  box.outerHTML = clause(u); $(sel).focus({ preventScroll: true });
}
function go(target) {
  query = ''; const u = all.find((x) => x.id === target);
  if (u ? !on(u) || (show === 'open' && closed(u)) : show === 'open') show = u && !on(u) ? 'all' : 'must';
  view('list'); history.replaceState(null, '', '#list');
  const box = $(u ? `#c-${target}` : `#a-${target}`);
  box.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  if (u) { box.focus({ preventScroll: true }); box.classList.add('hit'); setTimeout(() => box.classList.remove('hit'), 1600); }
}

const DO = {
  print: () => print(),
  save() { download('sa-pdpl-assessment.json', JSON.stringify(a, null, 1), 'application/json'); flash(t('saved')); },
  open: () => $('#file').click(),
  csv() { download('sa-pdpl-register.csv', core.csv(data, a, lang, words()), 'text/csv'); flash(t('saved')); },
  ics() { download('sa-pdpl-dates.ics', core.ics(a, words()), 'text/calendar'); flash(t('saved')); },
  now() { a.breach.known = core.riyadh(new Date()); save(); $('#known').value = a.breach.known; due(); },
  fresh() { if (confirm(t('sure_b'))) { a.breach = core.emptyAssessment().breach; save(); view('clock'); } },
  clear() { if (confirm(t('sure'))) { a = core.emptyAssessment(); opened.clear(); save(); chrome(); refresh(); view(tab); flash(t('cleared')); } },
};
function wordFile(kind, l) {
  const w = (d) => d.toLocaleString(l === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Riyadh' });
  download(formName(kind, l), form(kind, a, l, { known: core.isTime(a.breach.known) ? w(new Date(`${a.breach.known}:00+03:00`)) : '' }), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); flash(t('saved'));
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button, #sheet g');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) view(d.tab, b.closest('.tools') ? 'jump' : true);
  else if (d.go || d.art) go(d.go || d.art);
  else if (d.set) {
    const c = a.units[d.set] || (a.units[d.set] = {});
    if (c.status === d.v) delete c.status; else c.status = d.v;
    if (!Object.keys(c).length) delete a.units[d.set];
    save(); mark(d.set, `[data-set="${d.set}"][data-v="${d.v}"]`);
  } else if (d.show) { show = d.show; view('list'); $(`[data-show="${show}"]`).focus({ preventScroll: true }); }
  else if (d.form) wordFile(d.form, d.l);
  else if (d.do) DO[d.do]();
  else if (b.id === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; store.set('sap:lang', lang); chrome(); drawSheet(); refresh(); view(tab); }
  else if (b.id === 'theme') { const now = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = now; store.set('sap:theme', now); }
});
document.addEventListener('toggle', (e) => { const m = e.target.dataset?.m; if (m) { if (e.target.open) opened.add(m); else opened.delete(m); } }, true);
// Pointing at a stage lights its words, and pointing at a word reads its obligation.
const light = (id) => { if (at !== id) { at = id; paint(); } };
for (const [on1, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) {
  $('#zones').addEventListener(on1, (e) => { const b = e.target.closest('button'); if (b) light(b.dataset.art); });
  $('#zones').addEventListener(off, () => light(''));
}
$('#sheet').addEventListener('pointerover', (e) => { const g = e.target.closest('g'); if (g) hint(g.dataset.go); });
$('#sheet').addEventListener('pointerleave', () => hint());

document.addEventListener('input', (e) => {
  const x = e.target; const d = x.dataset;
  if (x.id === 'q') { query = x.value; rows(); }
  else if (d.e) { a.entity.name = x.value.replace(/\s+/g, ' '); save(); }
  else if (d.bf) { if (x.value.trim()) a.breach[d.bf] = x.value; else delete a.breach[d.bf]; save(); }
  else if (x.id === 'known') { if (core.isTime(x.value)) a.breach.known = x.value; else delete a.breach.known; save(); due(); }
  else if (d.f) {
    const c = a.units[d.u] || (a.units[d.u] = {});
    if (x.value.trim()) c[d.f] = x.value; else delete c[d.f];
    if (!Object.keys(c).length) delete a.units[d.u];
    save();
  }
});
document.addEventListener('change', async (e) => {
  const x = e.target; const d = x.dataset;
  if (d.case) { a.entity[d.case] = x.checked; save(); refresh(); if (tab === 'list' || tab === 'report') view(tab); }
  else if (d.d) { if (core.isDate(x.value)) a.dates[d.d] = x.value; else delete a.dates[d.d]; save(); const k = d.d; limits(); $(`[data-d="${k}"]`).focus(); }
  else if (d.longer !== undefined) { a.dates.longer = x.checked; save(); limits(); $('[data-longer]').focus(); }
  else if (d.b) { a.breach[d.b] = x.checked; save(); due(); }
  else if (d.sent) { if (x.checked) a.breach.sent[d.sent] = true; else delete a.breach.sent[d.sent]; save(); due(); $(`[data-sent="${d.sent}"]`).focus(); }
  else if (x.id === 'file' && x.files[0]) {
    try {
      const j = JSON.parse(await x.files[0].text());
      if (j.schema !== core.SCHEMA) throw new Error('schema');
      a = core.clean(data, j); save(); chrome(); refresh(); view(tab); flash(t('opened'));
    } catch { flash(t('badfile')); }
  }
});
document.addEventListener('keydown', (e) => {
  if (!e.target.matches?.('[role=tab]') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const step = (e.key === 'ArrowLeft') === (lang === 'ar') ? 1 : -1;
  const i = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (TABS.indexOf(tab) + step + TABS.length) % TABS.length;
  view(TABS[i], true); $(`#tab-${TABS[i]}`).focus();
});
// The hours left move on while the page is open.
setInterval(() => { if (tab === 'clock' && core.isTime(a.breach.known) && !$('#due').contains(document.activeElement)) due(); }, 3e4);

const theme = store.get('sap:theme');
root.dataset.theme = theme === 'dark' || theme === 'light' ? theme : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
chrome(); drawSheet(); refresh(); view(tab);
