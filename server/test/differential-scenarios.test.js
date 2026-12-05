import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp } from './helpers.js';
import { SCENARIOS } from './fixtures/condition-scenarios.js';
import { HARD_SCENARIOS } from './fixtures/condition-scenarios-hard.js';
import { CONDITIONS } from '../config/conditions.v1.js';
import { runScenario, rankOf } from './scenario-runner.js';
import { createRuleNarrationMapper } from '../src/interview/narration.js';

test('there is one patient story for every condition in the knowledge base', () => {
  assert.deepEqual(SCENARIOS.map((s) => s.id).sort(), CONDITIONS.map((c) => c.id).sort());
  assert.ok(SCENARIOS.every((s) => s.reason.length > 30 && s.age > 0));
});

test('a complaint that is negated in the patient\'s words is not filled in as the complaint', () => {
  const map = (t) => createRuleNarrationMapper().map(t).complaints;
  assert.deepEqual(map('I have no chest pain, only tiredness'), []);
  assert.deepEqual(map('chest pain since 2 days'), ['chest_pain']);
  assert.deepEqual(map('no fever, only a cough'), ['cough']);
  assert.deepEqual(map('fever and headache'), ['fever', 'headache']);
  assert.deepEqual(map('मुझे बुखार नहीं है'), []);
  assert.deepEqual(map('मुझे सीने में दर्द है'), ['chest_pain']);
});

let t, doctor;
before(async () => { t = await startTestApp(); doctor = await t.login('doctor'); });
after(async () => { await t.close(); });

test('each of the 48 patient stories, run through the real interview, puts its condition first on the doctor\'s list', { timeout: 300_000 }, async () => {
  const wrong = [];
  for (const [n, sc] of SCENARIOS.entries()) {
    const r = await runScenario(t, doctor, sc, n);
    const rank = rankOf(r);
    if (rank !== 1) wrong.push(`${sc.id}: rank ${rank ?? 'absent'} (${r.differential.items.map((i) => i.id).join(', ') || 'empty list'})`);
    assert.ok(r.differential.items.every((i) => i.source === 'rules'), `${sc.id}: no model is configured, so every item is rule-based`);
  }
  assert.deepEqual(wrong, [], `stories whose condition is not first:\n${wrong.join('\n')}`);
});

test('the harder stories that are enforced: other languages, negation, vague input, a child, mixed symptoms, and a condition that is not in the list', { timeout: 120_000 }, async () => {
  const problems = [];
  for (const [n, sc] of HARD_SCENARIOS.filter((s) => s.mustPass).entries()) {
    const r = await runScenario(t, doctor, sc, 100 + n);
    const ids = r.differential.items.map((i) => i.id);
    if (sc.expect?.length === 0 && ids.length) problems.push(`${sc.id}: expected an empty list, got ${ids.join(', ')}`);
    if (sc.expect?.length && !sc.expect.some((e) => rankOf(r, e) && rankOf(r, e) <= 3)) problems.push(`${sc.id}: ${sc.expect.join(' or ')} not in the top three (${ids.join(', ') || 'empty list'})`);
    for (const f of sc.forbid ?? []) if (ids.includes(f)) problems.push(`${sc.id}: ${f} must not appear`);
  }
  assert.deepEqual(problems, []);
});
