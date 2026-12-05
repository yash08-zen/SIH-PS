import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp } from './helpers.js';
import { CONDITIONS } from '../config/conditions.v1.js';
import { extractFeatures, symptomsIn } from '../src/differential/features.js';
import { rankConditions } from '../src/differential/engine.js';
import { checkDifferential, createGeminiDifferential, differentialFromEnv, SYSTEM } from '../src/differential/ai.js';
import { matchCondition, mergeItems } from '../src/differential/service.js';

const v = (value) => ({ value });
const rank = (answers, patient = {}, labs = []) => rankConditions(extractFeatures({ answers, patient, labs }));
const top = (items) => items[0]?.id;
const ids = (items) => items.map((i) => i.id);

test('the knowledge base is well formed: every entry has three names, an anchor that is also scored, and something to ask', () => {
  const seen = new Set();
  for (const c of CONDITIONS) {
    assert.ok(!seen.has(c.id), `duplicate ${c.id}`); seen.add(c.id);
    assert.equal(c.name.length, 3, c.id);
    assert.ok(c.name.every((n) => n.length > 2), c.id);
    assert.ok(c.anchors.length > 0, c.id);
    assert.ok(c.anchors.every((a) => a in c.for), `${c.id}: an anchor must also be a scored feature (${c.anchors})`);
    assert.ok(Object.keys(c.for).length >= 4, c.id);
    assert.ok(c.ask.length >= 1, c.id);
    assert.ok(c.ask.every((q) => !/\b(\d+\s?mg|prescribe|tablet|injection)\b/i.test(q)), `${c.id}: no treatment or doses in what to ask`);
  }
  assert.ok(CONDITIONS.length >= 40, `${CONDITIONS.length} conditions`);
});

test('chest pain on effort with sweating, spreading, in a man of 56: a heart cause leads, and dangerous alternatives stay visible', () => {
  const items = rank({ 'cc.main': v('chest_pain'), 'cc.duration': v('lt1d'), 'pain.onset': v('sudden'), 'pain.associated': v(['sweating', 'breathlessness']), 'pain.severity': v(8), 'pain.character': v('pressure'), 'pain.radiation': v('yes'), 'pain.exacerbating': v(['exertion']) }, { age: 56, sex: 'male' });
  assert.equal(top(items), 'acs');
  assert.equal(items[0].cantMiss, true);
  assert.ok(items[0].supporting.some((s) => /sweating/i.test(s)));
  assert.ok(items[0].ask.length >= 2);
  assert.ok(ids(items).includes('pe'), 'a lung clot is still shown');
});

test('chest pain that is sharp and worse on movement in a young person points to the chest wall, with the heart cause weakened', () => {
  const items = rank({ 'cc.main': v('chest_pain'), 'cc.duration': v('d4_7'), 'pain.onset': v('gradual'), 'pain.character': v('sharp'), 'pain.exacerbating': v(['movement', 'deep_breath']), 'pain.relieving': v(['position']), 'pain.associated': v(['none']) }, { age: 24, sex: 'female' });
  assert.equal(top(items), 'msk_chest');
  const acs = items.find((i) => i.id === 'acs');
  assert.ok(!acs || (acs.against.length >= 2 && acs.confidence === 'low'));
});

test('fever with chills in cycles and sweating suggests malaria; with a rash, body aches and low platelets in a report it suggests dengue', () => {
  const malaria = rank({ 'cc.main': v('fever'), 'cc.duration': v('d4_7'), 'fever.chills': v('yes'), 'fever.pattern': v('intermittent'), 'pain.associated': v(['sweating']) });
  assert.ok(ids(malaria).slice(0, 3).includes('malaria'));
  assert.equal(malaria.find((i) => i.id === 'malaria').cantMiss, true);
  const dengue = rank({ 'cc.main': v('fever'), 'cc.duration': v('d1_3'), 'fever.rash': v('yes'), 'fever.associated': v(['body_ache']), 'ros.neuro': v(['headache']), 'abd.vomiting': v('yes') }, {}, [{ test: 'Platelet Count', latest: { flag: 'low' }, needsReview: false }]);
  assert.equal(top(dengue), 'dengue');
  assert.ok(dengue[0].supporting.some((s) => /platelet/i.test(s)), 'the lab flag is named as evidence');
});

test('one-sided headache with nausea suggests migraine; a sudden, very severe one brings up a bleed around the brain; neck stiffness with fever brings up meningitis', () => {
  assert.equal(top(rank({ 'cc.main': v('headache'), 'cc.duration': v('d1_3'), 'headache.side': v('one_side'), 'pain.associated': v(['nausea']), 'pain.onset': v('gradual'), 'pain.severity': v(6) }, { age: 29, sex: 'female' })), 'migraine');
  const sah = rank({ 'cc.main': v('headache'), 'cc.duration': v('lt1d'), 'pain.onset': v('sudden'), 'pain.severity': v(9), 'headache.vision': v('yes') });
  assert.ok(ids(sah).includes('sah'));
  assert.equal(sah.find((i) => i.id === 'sah').cantMiss, true);
  const mening = rank({ 'cc.main': v('fever'), 'cc.duration': v('d1_3'), 'cc.reason': { value: 'fever and a stiff neck, light hurts my eyes', extracted: {} } });
  assert.ok(ids(mening).includes('meningitis'));
});

test('back pain with trouble passing urine puts serious nerve pressure first; a cough that lasts with weight loss and night sweats suggests TB; a burning urine suggests a urinary infection', () => {
  assert.equal(top(rank({ 'cc.main': v('back_pain'), 'cc.duration': v('d1_3'), 'back.bladder': v('yes'), 'back.leg_numb': v('yes') })), 'cauda_equina');
  assert.equal(top(rank({ 'cc.main': v('cough'), 'cc.duration': v('m1'), 'ros.general': v(['weight_loss', 'night_sweats']), 'cough.blood': v('no'), 'cough.type': v('wet') }, { age: 40 })), 'tb');
  assert.equal(top(rank({ 'cc.main': v('other'), 'cc.reason': { value: 'burning while passing urine and I pass urine often', extracted: {} } }, { age: 31, sex: 'female' })), 'uti');
});

test('free words are read too, including words typed in Hindi, and a negated symptom is not counted', () => {
  assert.equal(top(rank({ 'cc.main': v('other'), 'cc.duration': v('m1'), 'cc.reason': { value: 'my knee hurts when I climb stairs', extracted: {} } }, { age: 58 })), 'osteoarthritis');
  assert.deepEqual(symptomsIn('no fever, only cough').map((s) => s.id), ['s.cough']);
  assert.deepEqual(symptomsIn('bukhar nahi hai').map((s) => s.id), []);
  assert.deepEqual(symptomsIn('मुझे बुखार और खांसी है').map((s) => s.id).sort(), ['s.cough', 's.fever']);
  assert.ok(symptomsIn('पेट में दर्द और उल्टी').map((s) => s.id).includes('s.abd_pain'));
  assert.deepEqual(symptomsIn(''), []);
});

test('the answers to the questions the AI interviewer wrote are read: yes to a rash question, a chosen option, and typed words', () => {
  const answers = {
    'cc.main': v('fever'), 'cc.duration': v('d1_3'),
    'ai.1': { value: 'yes', question: { type: 'yes_no', text: ['Is there a rash on your skin?', 'x', 'y'] } },
    'ai.2': { value: 'sore', question: { type: 'single', text: ['What else do you have?', 'x', 'y'], options: [{ value: 'sore', label: ['Sore throat', 'x', 'y'] }, { value: 'none', label: ['Nothing', 'x', 'y'] }] } },
    'ai.3': { value: 'no', question: { type: 'yes_no', text: ['Do you have a stiff neck?', 'x', 'y'] } },
  };
  const f = extractFeatures({ answers, patient: {} });
  assert.ok(f.has('s.rash') && f.has('s.sore_throat'));
  assert.ok(!f.has('s.neck_stiffness'), 'an answer of no does not count the symptom');
  assert.equal(f.get('s.rash').from, 'AI interviewer answer');
});

test('too little information gives no list, a skipped answer is not counted, and a lab report that needs checking is not used', () => {
  assert.deepEqual(rank({ 'cc.main': v('other') }), []);
  assert.deepEqual(rank({ 'cc.main': { skipped: true }, 'cc.duration': v('lt1d') }), []);
  const needsReview = rank({ 'cc.main': v('other') }, { sex: 'female' }, [{ test: 'Hemoglobin', latest: { flag: 'low' }, needsReview: true }]);
  assert.ok(!ids(needsReview).includes('anaemia'));
  const used = rank({ 'cc.main': v('other'), 'ros.general': v(['fatigue']), 'ros.neuro': v(['dizziness']) }, { sex: 'female' }, [{ test: 'Hemoglobin', latest: { flag: 'low' }, needsReview: false }]);
  assert.equal(top(used), 'anaemia');
});

test('confidence reflects how much of the picture was reported, and the list is capped', () => {
  const all = {};
  for (const k of ['s.chest_pain', 'pc.pressure', 'a.sweating', 'a.breathlessness', 'pain.radiates', 'ex.exertion', 'e.chest', 'age.ge50', 'pain.sudden']) all[k] = { label: k, from: 't' };
  const strong = rankConditions(new Map(Object.entries(all)));
  assert.equal(strong[0].confidence, 'high');
  const weak = rankConditions(new Map([['s.chest_pain', { label: 'Chest pain' }], ['pc.pressure', { label: 'p' }], ['ex.exertion', { label: 'e' }]]));
  assert.notEqual(weak[0]?.confidence, 'high');
  const everything = new Map(CONDITIONS.flatMap((c) => Object.keys(c.for)).map((k) => [k, { label: k, from: 't' }]));
  assert.ok(rankConditions(everything).length <= 8, 'six, plus at most two that are dangerous if missed');
});

// ---------- the model's part ----------
const good = () => ({ conditions: [{ name: 'Acute coronary syndrome', confidence: 'high', cantMiss: true, supporting: ['Chest pain on exertion'], against: ['No ECG available'], toAsk: ['Does it spread to the arm?'] }], note: 'ok' });

test('a model reply is accepted only if it is well formed, makes no treatment or test recommendation and does not state a diagnosis as certain', () => {
  const ok = checkDifferential(good());
  assert.equal(ok.ok, true);
  assert.equal(ok.items[0].cantMiss, true);
  for (const [name, mutate, why] of [
    ['treatment', (r) => { r.conditions[0].toAsk = ['Start aspirin 300 mg now']; }, /treatment/],
    ['a dose', (r) => { r.conditions[0].supporting = ['Needs 500 mg twice a day']; }, /treatment/],
    ['prescribing', (r) => { r.conditions[0].toAsk = ['Prescribe an antibiotic']; }, /treatment/],
    ['certainty', (r) => { r.conditions[0].supporting = ['The patient has a heart attack']; }, /certain/],
    ['confirmed', (r) => { r.conditions[0].name = 'Confirmed pneumonia'; }, /certain/],
    ['no name', (r) => { r.conditions[0].name = ''; }, /name/],
    ['not a list', (r) => { r.conditions = 'x'; }, /list/],
    ['too many', (r) => { r.conditions = Array.from({ length: 9 }, (_, i) => ({ name: `Condition ${i}`, supporting: [], against: [], toAsk: [] })); }, /many/],
  ]) {
    const r = good(); mutate(r);
    const c = checkDifferential(r);
    assert.equal(c.ok, false, name);
    assert.match(c.reason, why, name);
  }
  assert.equal(checkDifferential(null).ok, false);
  const twice = good(); twice.conditions.push({ ...twice.conditions[0] });
  assert.equal(checkDifferential(twice).items.length, 1, 'a repeated condition is listed once');
  const fixed = checkDifferential({ conditions: [{ name: 'Migraine', confidence: 'certain-ish', supporting: [], against: [], toAsk: [] }] });
  assert.equal(fixed.items[0].confidence, 'low', 'an unknown confidence word becomes low');
});

test('the model\'s names are matched to the knowledge base, and the two lists merge: both agree, only one suggests, dangerous ones are never cut', () => {
  assert.equal(matchCondition('Acute coronary syndrome (heart attack)'), 'acs');
  assert.equal(matchCondition('Kidney stone'), 'renal_colic');
  assert.equal(matchCondition('Something very rare'), null);
  assert.equal(matchCondition('Viral hepatitis'), 'hepatitis', 'a word shared with another entry (viral) does not pull it in');
  assert.equal(matchCondition('Drug allergy'), null);
  assert.equal(matchCondition('Influenza (flu)'), 'viral_fever');
  const rules = rankConditions(extractFeatures({ answers: { 'cc.main': v('chest_pain'), 'pain.associated': v(['sweating']), 'pain.character': v('pressure'), 'pain.exacerbating': v(['exertion']) }, patient: { age: 60, sex: 'male' } }));
  const merged = mergeItems(rules, [
    { name: 'Acute coronary syndrome', confidence: 'high', cantMiss: true, supporting: ['Pain on effort'], against: [], ask: ['Any arm pain?'] },
    { name: 'Aortic dissection', confidence: 'low', cantMiss: true, supporting: ['Sudden onset'], against: ['No blood pressure given'], ask: ['Compare blood pressure in both arms'] },
  ]);
  const acs = merged.find((i) => i.id === 'acs');
  assert.equal(acs.source, 'both');
  assert.equal(acs.confidence, 'high', 'the higher of the two');
  assert.ok(acs.supporting.includes('Pain on effort'));
  const rare = merged.find((i) => i.name.en === 'Aortic dissection');
  assert.equal(rare.source, 'ai');
  assert.equal(rare.cantMiss, true);
  assert.deepEqual(mergeItems(rules, null).map((i) => i.source), rules.map(() => 'rules'));
});

test('the Gemini client sends the key in a header, the prompt and the facts, retries once when busy, and reads the reply; it is off unless switched on', async () => {
  const seen = [];
  const fetchImpl = async (url, init) => {
    seen.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    if (seen.length === 1) return { ok: false, status: 429, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(good()) }] } }] }) };
  };
  const g = createGeminiDifferential({ apiKey: 'dx-key', model: 'gemini-test', fetchImpl, retryMs: 1 });
  const reply = await g.suggest({ answered: [{ question: 'Q', answer: 'A' }] });
  assert.equal(reply.conditions[0].name, 'Acute coronary syndrome');
  assert.equal(seen.length, 2);
  assert.equal(seen[1].headers['x-goog-api-key'], 'dx-key');
  assert.match(seen[1].url, /models\/gemini-test:generateContent$/);
  assert.equal(JSON.stringify(seen[1].body).includes('dx-key'), false);
  assert.match(SYSTEM, /Do not recommend treatment/);
  assert.match(SYSTEM, /Never invent/);
  const quiet = { warn() {} };
  assert.equal(differentialFromEnv({}, quiet), null);
  assert.equal(differentialFromEnv({ DIFFERENTIAL_PROVIDER: 'gemini' }, quiet), null, 'no key: rule-based only');
  assert.equal(differentialFromEnv({ DIFFERENTIAL_PROVIDER: 'gemini', GEMINI_API_KEY: 'k' }, quiet).name, 'gemini');
});

// ---------- through the app ----------
const ALL = { history: true, documents: true, his_sharing: false, abha_linking: false };
let t, doctor, n = 0;
const sent = [];
let reply = () => good();
const stub = { name: 'gemini', model: 'fake-dx', async suggest(facts) { sent.push(facts); return reply(facts); } };
before(async () => { t = await startTestApp({ differentialProvider: stub }); doctor = await t.login('doctor'); });
after(async () => { await t.close(); });

async function patient(given, { submit = true, name = 'Dx Patient', language = 'en' } = {}) {
  const mobile = `89${String(300000 + n++).padStart(8, '0')}`;
  const reg = await t.registerPatient({ fullName: name, mobile, language, age: 56, sex: 'male' });
  const consent = await t.call('POST', '/api/patient/consent', { cookie: reg.cookie, body: { purposes: ALL, language } });
  await t.walkTo(reg.cookie, null, given);
  if (submit) await t.call('POST', '/api/patient/submit', { cookie: reg.cookie });
  await t.settle();
  return { enc: consent.body.encounterId, cookie: reg.cookie, mobile, name };
}
const summary = (enc) => t.call('GET', `/api/doctor/encounters/${enc}/summary`, { cookie: doctor }).then((r) => r.body);
const CHEST = { 'cc.main': 'chest_pain', 'cc.duration': 'lt1d', 'pain.onset': 'sudden', 'pain.associated': ['sweating', 'breathlessness'], 'pain.severity': 8, 'pain.character': 'pressure', 'pain.radiation': 'yes', 'pain.exacerbating': ['exertion'] };

test('after the patient submits, the doctor sees a ranked list with the reasons, marked as coming from both the rules and the model', async () => {
  reply = () => good();
  sent.length = 0;
  const p = await patient(CHEST);
  const d = (await summary(p.enc)).differential;
  assert.equal(d.status, 'ready');
  assert.ok(d.items.length >= 2);
  assert.equal(d.items[0].id, 'acs');
  assert.equal(d.items[0].source, 'both');
  assert.equal(d.items[0].cantMiss, true);
  assert.ok(d.items[0].supporting.length >= 2 && d.items[0].ask.length >= 2);
  assert.deepEqual(d.ai, { configured: true, provider: 'gemini', model: 'fake-dx', used: true, error: null, pending: false });
  assert.match(d.kbStatus, /draft/);
  // what the model was sent: facts and the rule-based suggestions, with no name or number
  assert.equal(sent.length, 1);
  assert.ok(sent[0].knowledgeBaseSuggestions.some((s) => /coronary/i.test(s.name)));
  const all = JSON.stringify(sent);
  for (const secret of [p.mobile, p.name, p.enc]) assert.equal(all.includes(secret), false, `${secret} is not sent`);
  const { rows } = await t.db.pool.query("SELECT detail FROM audit_logs WHERE action = 'differential_written' AND object_id = $1", [p.enc]);
  assert.equal(rows[0].detail.aiUsed, true);
  assert.equal(JSON.stringify(rows).includes('coronary'), false, 'the audit log holds counts, not conditions');
});

test('a model reply that recommends treatment or fails is replaced by the rule-based list, with the reason noted', async () => {
  for (const [label, r, why] of [
    ['treatment', () => ({ conditions: [{ name: 'Acute coronary syndrome', confidence: 'high', supporting: [], against: [], toAsk: ['Give aspirin 300 mg'] }] }), /treatment/],
    ['failure', () => { throw new Error('the model service answered 503'); }, /503/],
    ['garbage', () => ({ nothing: true }), /list/],
  ]) {
    reply = r;
    const p = await patient(CHEST, { name: `Fallback ${label}` });
    const d = (await summary(p.enc)).differential;
    assert.equal(d.status, 'ready', label);
    assert.equal(d.ai.used, false, label);
    assert.match(d.ai.error, why, label);
    assert.equal(d.items[0].id, 'acs', label);
    assert.ok(d.items.every((i) => i.source === 'rules'), label);
  }
});

test('with the model off the doctor still gets the rule-based list; a patient still answering gets a live list from the answers so far', async () => {
  const plain = await startTestApp();
  try {
    const reg = await plain.registerPatient({ fullName: 'Rules Only', mobile: '8900999991', language: 'en', age: 31, sex: 'female' });
    const consent = await plain.call('POST', '/api/patient/consent', { cookie: reg.cookie, body: { purposes: ALL, language: 'en' } });
    await plain.walkTo(reg.cookie, null, { 'cc.main': 'other', 'cc.reason': 'burning while passing urine' });
    const dcookie = await plain.login('doctor');
    const live = (await plain.call('GET', `/api/doctor/encounters/${consent.body.encounterId}/summary`, { cookie: dcookie })).body;
    assert.equal(live.live, true);
    assert.equal(live.differential.live, true);
    assert.equal(live.differential.items[0].id, 'uti');
    await plain.call('POST', '/api/patient/submit', { cookie: reg.cookie });
    await plain.settle();
    const done = (await plain.call('GET', `/api/doctor/encounters/${consent.body.encounterId}/summary`, { cookie: dcookie })).body.differential;
    assert.equal(done.status, 'ready');
    assert.equal(done.ai.configured, false);
    assert.equal(done.items[0].id, 'uti');
    assert.equal(done.items[0].source, 'rules');
  } finally { await plain.close(); }
});

test('possible conditions are for the doctor only: never in the patient\'s recap, to staff, in the saved summary, or the hospital record', async () => {
  reply = () => good();
  const p = await patient(CHEST, { name: 'Secret Dx' });
  const staff = await t.login('staff');
  assert.equal((await t.call('GET', `/api/doctor/encounters/${p.enc}/summary`, { cookie: staff })).status, 403, 'staff cannot open the doctor\'s summary');
  assert.equal((await t.call('GET', `/api/doctor/encounters/${p.enc}/summary`, { cookie: p.cookie })).status, 403, 'nor can the patient');
  assert.equal((await t.call('GET', `/api/doctor/encounters/${p.enc}/summary`)).status, 401);
  const everything = [
    await t.call('GET', '/api/patient/summary', { cookie: p.cookie }),
    await t.call('GET', '/api/patient/me', { cookie: p.cookie }),
    await t.call('GET', '/api/staff/queue', { cookie: staff }),
    await t.call('GET', '/api/staff/alerts', { cookie: staff }),
  ].map((r) => JSON.stringify(r.body)).join('\n');
  assert.equal(/coronary|heart attack|angina|differential|possible condition/i.test(everything), false);
  const d = await summary(p.enc);
  assert.equal(/coronary|heart attack/i.test(JSON.stringify(d.summary.content)), false, 'the saved summary holds what the patient said, not suggestions');
  const { rows } = await t.db.pool.query('SELECT count(*)::int AS n FROM fhir_bundles WHERE encounter_id = $1 AND payload::text ~* $2', [p.enc, 'coronary|differential']).catch(() => ({ rows: [{ n: 0 }] }));
  assert.equal(rows[0].n, 0);
});

test('a case submitted before this feature existed gets its list when the doctor opens it', async () => {
  const p = await patient(CHEST, { name: 'Older Case' });
  await t.db.pool.query('DELETE FROM differentials WHERE encounter_id = $1', [p.enc]);
  const first = (await summary(p.enc)).differential;
  assert.ok(first.items.length >= 1, 'the rule-based list is there at once');
  assert.equal(first.status, 'pending');
  await t.settle();
  assert.equal((await summary(p.enc)).differential.status, 'ready');
});

test('when the AI interviewer ran the interview, the pain descriptors in its questions and options are still read: the heart cause leads for effort chest pressure that spreads to the arm', () => {
  const opt = (value, en) => ({ value, label: [en, '', ''] });
  const ask = (en, value, label) => ({ value, question: { type: 'single', text: [en, '', ''], options: [opt(value, label)] } });
  const answers = {
    'cc.reason': { value: 'chest pressure on walking, sweating', extracted: {} }, 'emergency.screen': { value: ['none'] },
    'ai.1': ask('How long has this been going on?', 'today', 'Since today'),
    'ai.2': ask('Does it go away when you rest?', 'yes', 'Yes, it goes away'),
    'ai.3': ask('Does the pain spread anywhere?', 'arm', 'To left arm or shoulder'),
  };
  const items = rank(answers, { age: 56, sex: 'male' });
  assert.equal(top(items), 'acs');
  const f = extractFeatures({ answers, patient: { age: 56, sex: 'male' } });
  for (const id of ['s.chest_pain', 'pc.pressure', 'ex.exertion', 's.sweating', 'pain.radiates']) assert.ok(f.has(id), id);
  assert.ok(!extractFeatures({ answers: { 'cc.reason': { value: 'my blood pressure is high', extracted: {} } }, patient: {} }).has('s.chest_pain'), 'blood pressure is not chest pressure');
});
