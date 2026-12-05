// Runs each patient story in test/fixtures/condition-scenarios.js through the real app (registration, consent, the interview, submit) in a throwaway
// database, then reads what the doctor's dashboard shows: the possible-conditions list, the answers the patient gave, and any staff alerts.
//   node --env-file=.env scripts/run-condition-scenarios.mjs --out=results.json            the 48 typical stories, rule-based list
//   node --env-file=.env scripts/run-condition-scenarios.mjs --set=hard --out=hard.json    the harder stories
//   node --env-file=.env scripts/run-condition-scenarios.mjs --ai --only=acs,malaria ...   with Gemini adding suggestions (uses the Gemini quota)
import { writeFileSync } from 'node:fs';
import { startTestApp } from '../test/helpers.js';
import { SCENARIOS } from '../test/fixtures/condition-scenarios.js';
import { HARD_SCENARIOS } from '../test/fixtures/condition-scenarios-hard.js';
import { runScenario } from '../test/scenario-runner.js';
import { createGeminiDifferential } from '../src/differential/ai.js';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const useAi = process.argv.includes('--ai');
const only = arg('only')?.split(',');
const out = arg('out') ?? 'condition-results.json';
const all = arg('set') === 'hard' ? HARD_SCENARIOS : arg('set') === 'both' ? [...SCENARIOS, ...HARD_SCENARIOS] : SCENARIOS;
const list = all.filter((s) => !only || only.includes(s.id));

const provider = useAi ? createGeminiDifferential({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || undefined, timeoutMs: 90_000 }) : null;
const t = await startTestApp({ differentialProvider: provider });
const doctor = await t.login('doctor');
const results = [];
for (const [n, sc] of list.entries()) {
  const r = await runScenario(t, doctor, sc, n);
  results.push(r);
  const d = r.differential;
  console.log(`${sc.id.padEnd(22)} -> ${d.items.slice(0, 3).map((i) => `${i.id ?? i.name.en} (${i.confidence}${i.source === 'ai' ? ', AI' : ''})`).join(', ') || '(empty)'}${r.alerts.length ? `  [alerts: ${r.alerts.map((a) => a.rule_id).join(', ')}]` : ''}`);
}
writeFileSync(out, JSON.stringify({ ai: useAi, model: provider?.model ?? null, at: new Date().toISOString(), results }, null, 2));
console.log(`wrote ${out} (${results.length} scenarios)`);
await t.close();
