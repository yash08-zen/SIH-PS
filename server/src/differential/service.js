import { createHash } from 'node:crypto';
import { CONDITIONS, CONDITIONS_STATUS, CONDITIONS_VERSION } from '../../config/conditions.v1.js';
import { doctorFacts } from '../ai/facts.js';
import { ageAt } from '../analysis/normalize.js';
import { audit } from '../patients.js';
import { checkDifferential } from './ai.js';
import { rankConditions } from './engine.js';
import { extractFeatures } from './features.js';

const RANK = { high: 3, medium: 2, low: 1 };
const MAX_TOTAL = 8;
const sha = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// The knowledge-base entry a model's condition name refers to, by name or by the other names people use for it.
const LOOKUP = CONDITIONS.map((c) => ({ id: c.id, names: [c.name[0], ...c.aka].map(norm).filter((n) => n.length >= 3) }));
export function matchCondition(name) {
  const n = ` ${norm(name)} `;
  for (const e of LOOKUP) if (e.names.some((a) => n.includes(` ${a} `) || n.trim() === a)) return e.id;
  return null;
}
const byId = new Map(CONDITIONS.map((c) => [c.id, c]));

// Puts the rule-based list and the model's checked suggestions into one list for the doctor. A condition both agree on is marked "both".
export function mergeItems(rules, ai) {
  const items = rules.map((r) => ({ ...r }));
  const at = new Map(items.map((i) => [i.id, i]));
  for (const a of ai ?? []) {
    const id = matchCondition(a.name);
    const hit = id ? at.get(id) : null;
    if (hit) {
      hit.source = 'both';
      if (RANK[a.confidence] > RANK[hit.confidence]) hit.confidence = a.confidence;
      hit.cantMiss = hit.cantMiss || a.cantMiss;
      hit.supporting = [...new Set([...hit.supporting, ...a.supporting])];
      hit.against = [...new Set([...hit.against, ...a.against])];
      hit.ask = [...new Set([...hit.ask, ...a.ask])].slice(0, 5);
      continue;
    }
    const kb = id ? byId.get(id) : null;
    const item = {
      id, name: kb ? { en: kb.name[0], hi: kb.name[1], mr: kb.name[2] } : { en: a.name }, group: kb?.group ?? null, cantMiss: a.cantMiss || Boolean(kb?.cantMiss),
      source: 'ai', confidence: a.confidence, score: null, ratio: null, supporting: a.supporting, against: a.against, ask: a.ask,
    };
    items.push(item);
    if (id) at.set(id, item);
  }
  const sourceRank = { both: 2, rules: 1, ai: 0 };
  items.sort((x, y) => RANK[y.confidence] - RANK[x.confidence] || sourceRank[y.source] - sourceRank[x.source] || (y.score ?? 0) - (x.score ?? 0));
  const top = items.slice(0, MAX_TOTAL);
  const dropped = items.slice(MAX_TOTAL).filter((i) => i.cantMiss).slice(0, 2); // dangerous-if-missed conditions are never cut
  return [...top, ...dropped];
}

// Builds and keeps the possible-conditions list for the doctor: from the rule-based knowledge base at once, and with the model's checked suggestions
// added in the background when a model is configured. A model that fails or is refused leaves the rule-based list in place, with the reason noted.
export function createDifferentialService({ pool, provider = null, log = console }) {
  async function inputs(encounterId) {
    const { rows: [e] } = await pool.query(
      'SELECT p.sex, p.date_of_birth, e.submitted_at FROM encounters e JOIN patients p ON p.id = e.patient_id WHERE e.id = $1', [encounterId]);
    if (!e) return null;
    const { rows } = await pool.query('SELECT question_key, answer FROM interview_responses WHERE encounter_id = $1', [encounterId]);
    const answers = Object.fromEntries(rows.map((r) => [r.question_key, r.answer]));
    const { rows: results } = await pool.query('SELECT kind, payload FROM analysis_results WHERE encounter_id = $1', [encounterId]);
    const analysis = Object.fromEntries(results.map((r) => [r.kind, r.payload]));
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const patient = { age: e.date_of_birth ? ageAt(e.date_of_birth, today) : null, sex: e.sex ?? null };
    return { answers, analysis, patient, submitted: Boolean(e.submitted_at) };
  }

  const rulesOf = (input) => rankConditions(extractFeatures({ answers: input.answers, patient: input.patient, labs: input.analysis.lab_table?.tests ?? [] }));

  const view = (r) => ({
    status: r.status, items: r.items ?? r.rules ?? [], note: r.note ?? null,
    ai: { configured: Boolean(r.provider), provider: r.provider, model: r.model, used: Boolean(r.ai), error: r.ai_error, pending: r.status === 'pending' && Boolean(r.provider) },
    kbVersion: r.kb_version, kbStatus: CONDITIONS_STATUS, at: r.updated_at,
  });

  async function summaryContent(encounterId) {
    const { rows: [v] } = await pool.query(
      `SELECT v.content FROM summaries s JOIN summary_versions v ON v.summary_id = s.id WHERE s.encounter_id = $1 ORDER BY v.version DESC LIMIT 1`, [encounterId]);
    return v?.content ?? null;
  }

  async function analyse(encounterId) {
    const input = await inputs(encounterId);
    if (!input) return false;
    const rules = rulesOf(input);
    const content = provider ? await summaryContent(encounterId) : null;
    const facts = content ? doctorFacts({ content, analysis: input.analysis, patient: input.patient }) : null;
    const hash = sha([rules.map((r) => [r.id, r.score]), facts, provider?.name, provider?.model, CONDITIONS_VERSION]);
    const { rows: [have] } = await pool.query('SELECT input_hash, status FROM differentials WHERE encounter_id = $1', [encounterId]);
    if (have?.input_hash === hash && have.status === 'ready') return false;
    await pool.query(
      `INSERT INTO differentials (encounter_id, status, provider, model, kb_version, rules, items, input_hash) VALUES ($1, 'pending', $2, $3, $4, $5, $5, $6)
       ON CONFLICT (encounter_id) DO UPDATE SET status = 'pending', provider = $2, model = $3, kb_version = $4, rules = $5, items = $5, ai = NULL, ai_error = NULL, input_hash = $6, updated_at = now()`,
      [encounterId, provider?.name ?? null, provider?.model ?? null, CONDITIONS_VERSION, JSON.stringify(rules), hash]);

    let ai = null, aiError = null, note = null;
    if (provider && facts) {
      try {
        const checked = checkDifferential(await provider.suggest({
          ...facts, knowledgeBaseSuggestions: rules.map((r) => ({ name: r.name.en, confidence: r.confidence, supporting: r.supporting.slice(0, 4) })),
        }));
        if (checked.ok) { ai = checked.items; note = checked.note || null; } else aiError = checked.reason;
      } catch (err) { aiError = `the model could not be used: ${String(err.message).slice(0, 160)}`; }
    }
    const items = mergeItems(rules, ai);
    await pool.query(
      `UPDATE differentials SET status = 'ready', ai = $2, ai_error = $3, items = $4, note = $5, updated_at = now() WHERE encounter_id = $1`,
      [encounterId, ai ? JSON.stringify(ai) : null, aiError, JSON.stringify(items), note]);
    await audit(pool, {
      actorType: 'system', action: 'differential_written', objectType: 'encounter', objectId: encounterId,
      detail: { kbVersion: CONDITIONS_VERSION, conditions: items.length, provider: provider?.name ?? null, model: provider?.model ?? null, aiUsed: Boolean(ai), aiError },
    });
    return true;
  }

  // Runs in the background so a slow model never holds up submission; one run per encounter at a time.
  const running = new Map();
  function schedule(encounterId) {
    const next = (running.get(encounterId) ?? Promise.resolve()).then(() => analyse(encounterId)).catch((err) => log.error('possible-conditions list failed', err.message))
      .finally(() => { if (running.get(encounterId) === next) running.delete(encounterId); });
    running.set(encounterId, next);
    return next;
  }
  const idle = async () => { while (running.size) await Promise.all([...running.values()]); };

  // What the doctor sees for a patient who is still answering: the rule-based list from the answers so far, never stored.
  async function live(encounterId) {
    const input = await inputs(encounterId);
    if (!input) return null;
    return { status: 'ready', items: rulesOf(input), note: null, ai: { configured: false, provider: null, model: null, used: false, error: null, pending: false }, kbVersion: CONDITIONS_VERSION, kbStatus: CONDITIONS_STATUS, at: null, live: true };
  }

  // What the doctor sees for a submitted patient: the stored list; if there is none yet (an older case), the rule-based list now and a run in the background.
  async function get(encounterId) {
    const { rows: [r] } = await pool.query('SELECT * FROM differentials WHERE encounter_id = $1', [encounterId]);
    if (r) return view(r);
    schedule(encounterId);
    const input = await inputs(encounterId);
    if (!input) return null;
    return { status: 'pending', items: rulesOf(input), note: null, ai: { configured: Boolean(provider), provider: provider?.name ?? null, model: provider?.model ?? null, used: false, error: null, pending: Boolean(provider) }, kbVersion: CONDITIONS_VERSION, kbStatus: CONDITIONS_STATUS, at: null };
  }

  return { schedule, analyse, idle, get, live, provider };
}
