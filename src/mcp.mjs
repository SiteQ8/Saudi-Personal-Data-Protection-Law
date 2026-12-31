// A read-only MCP server over standard input and output. It answers from the bundled data and opens no connection.
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
import * as core from './core.js';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const NOTE = 'Independent summary of the Saudi Personal Data Protection Law (Royal Decree M/19 as amended by M/148) and its regulations. The Arabic texts are the ones that count. The numbers of the obligations belong to this toolkit, and each one names its articles. The evidence is a suggestion of this toolkit.';
const str = (description) => ({ type: 'string', description });
const bool = (description) => ({ type: 'boolean', description });
const CASES = {
  sensitive: bool('It processes sensitive data, such as biometrics'),
  health: bool('It processes health data'),
  credit: bool('It processes credit data'),
  minors: bool('It holds data of minors or others without full legal capacity'),
  watch: bool('It monitors individuals continuously or decides by automated means'),
  indirect: bool('It gets data from someone other than the data subject'),
  processor: bool('Another entity processes data on its behalf'),
  abroad: bool('It transfers data outside the Kingdom'),
  market: bool('It sends promotional messages or does direct marketing'),
  legit: bool('It relies on legitimate interest'),
  research: bool('It does research or statistics without consent'),
  public: bool('It is a public entity'),
};

export function tools(data) {
  const all = core.units(data);
  const flat = (u) => ({ id: u.id, articles: core.name(u, 'en'), articles_ar: core.name(u, 'ar'), stage: u.art.en, stage_ar: u.art.ar, text: u.en, text_ar: u.ar, ...(u.items ? { items: u.items } : {}), ...(u.when ? { binds_only_if: u.when } : {}), evidence: u.proof_en, evidence_ar: u.proof_ar });
  return {
    sapd_scope: { description: 'The obligations that bind an entity, by what it does', props: CASES, run: (e) => { const list = core.binding(data, e); return { obligations: list.length, list: list.map(flat), applies_to: 'Any entity that processes personal data in the Kingdom, and entities outside it that process the data of individuals who live there' }; } },
    sapd_stage: { description: 'One of the eight stages in full with suggested evidence: 1 basis and consent, 2 collection and notice, 3 rights, 4 processing, 5 security and breaches, 6 disclosure and transfer, 7 retention and destruction, 8 officer and records', props: { id: str('Stage number, 1 to 8') }, need: ['id'], run: ({ id }) => { const r = data.articles.find((x) => x.id === String(id)); if (!r) throw new Error(`No stage ${id}. The stages run from 1 to 8.`); return { id: r.id, en: r.en, ar: r.ar, goal: r.goal_en, goal_ar: r.goal_ar, obligations: all.filter((u) => u.art.id === r.id).map(flat) }; } },
    sapd_search: { description: 'Obligations that match words in Arabic or English', props: { query: str('Words to look for') }, need: ['query'], run: ({ query }) => { const ids = new Set(core.search(data, query)); return all.filter((u) => ids.has(u.id)).map(flat); } },
    sapd_deadline: { description: 'A time limit of the Implementing Regulation. breach: notify SDAIA and the data subjects. request: answer a data subject. indirect: tell someone whose data came from another source. ended: keep the processing record', props: { kind: { type: 'string', enum: ['breach', ...core.DATES], description: 'Which time limit' }, start: str('For breach, when the entity learned of it in Saudi time, YYYY-MM-DDTHH:MM. For the others, the date YYYY-MM-DD'), extended: bool('For request: it was extended and the person was told why'), no_harm: bool('For breach: it is not expected to harm the data or the data subjects, or conflict with their rights or interests') }, need: ['kind', 'start'],
      run: (x) => {
        if (x.kind === 'breach') { if (!core.isTime(x.start)) throw new Error('start must be YYYY-MM-DDTHH:MM for a breach'); return { notify: core.clock({ known: x.start, safe: x.no_harm === true }).map((c) => ({ who: { authority: 'SDAIA', users: 'data subjects' }[c.k], deadline_saudi: c.at && core.riyadh(c.at), hours: c.hours, article: c.ref, not_required: c.waived })), notes: ['Data subjects are notified without undue delay. The Regulation sets no number of hours for that.', 'Other reports, such as one to the National Cybersecurity Authority, are separate duties.'] }; }
        if (!core.DATES.includes(x.kind)) throw new Error(`kind must be breach, ${core.DATES.join(', ')}`);
        if (!core.isDate(x.start)) throw new Error('start must be YYYY-MM-DD');
        const p = core.periods({ [x.kind]: x.start, longer: x.extended === true }).find((q) => q.k === x.kind); return { kind: x.kind, date: p.at, article: p.ref };
      } },
    sapd_report: { description: 'Score and open work of an assessment saved by the page or the command line', props: { assessment: { type: 'object', description: 'The content of the saved file' } }, need: ['assessment'],
      run: ({ assessment }) => { if (assessment.schema !== core.SCHEMA) throw new Error(`Expected a file with schema ${core.SCHEMA}`); const a = core.clean(data, assessment); return { entity: a.entity, ...core.evaluate(data, a), open: core.binding(data, a.entity).filter((u) => !['done', 'na'].includes((a.units[u.id] || {}).status)).map((u) => u.id) }; } },
  };
}
export function answer(data, m) {
  const T = tools(data);
  const ok = (result) => ({ jsonrpc: '2.0', id: m.id, result });
  const bad = (code, message) => ({ jsonrpc: '2.0', id: m.id ?? null, error: { code, message } });
  if (!m || typeof m !== 'object' || typeof m.method !== 'string') return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } };
  if (m.id === undefined) return null;
  if (m.method === 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'saudi-personal-data-protection-law', version }, instructions: NOTE });
  if (m.method === 'ping') return ok({});
  if (m.method === 'tools/list') return ok({ tools: Object.entries(T).map(([name, x]) => ({ name, description: x.description, inputSchema: { type: 'object', properties: x.props, required: x.need || [] }, annotations: { readOnlyHint: true, openWorldHint: false } })) });
  if (m.method === 'tools/call') {
    const name = m.params?.name;
    if (!Object.hasOwn(T, name)) return bad(-32602, `Unknown tool ${name}`);
    const args = m.params.arguments || {};
    try {
      for (const k of T[name].need || []) if (args[k] === undefined || args[k] === null) throw new Error(`${k} is required`);
      return ok({ content: [{ type: 'text', text: JSON.stringify(T[name].run(args), null, 1) }] });
    } catch (e) { return ok({ isError: true, content: [{ type: 'text', text: e.message }] }); }
  }
  return bad(-32601, `Unknown method ${m.method}`);
}

export function serveMcp(data) {
  createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return;
    let m; try { m = JSON.parse(line); } catch { process.stdout.write('{"jsonrpc":"2.0","id":null,"error":{"code":-32700,"message":"Parse error"}}\n'); return; }
    const r = answer(data, m);
    if (r) process.stdout.write(`${JSON.stringify(r)}\n`);
  });
}
