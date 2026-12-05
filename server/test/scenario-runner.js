// Runs one patient story (test/fixtures/condition-scenarios.js) through the real app: register, consent, the interview, submit. Then reads what the
// doctor's dashboard shows. Shared by scripts/run-condition-scenarios.mjs and test/differential-scenarios.test.js.
const CONFIRM = { visual: true, audio: true };

export async function runScenario(t, doctor, sc, n) {
  const reg = await t.registerPatient({ fullName: `Scenario ${sc.id}`, mobile: `97${String(400000 + n).padStart(8, '0')}`, language: sc.language ?? 'en', age: sc.age, sex: sc.sex });
  const cookie = reg.cookie;
  const consent = await t.call('POST', '/api/patient/consent', { cookie, body: { purposes: { history: true, documents: true, his_sharing: false, abha_linking: false }, language: sc.language ?? 'en' } });
  const enc = consent.body.encounterId;
  const asked = [];
  for (let i = 0; i < 30; i++) {
    const next = (await t.call('GET', '/api/patient/interview/next', { cookie })).body;
    if (next.done) break;
    const q = next.question;
    let value; let skipped = false;
    if (q.key === 'cc.reason' || q.key === 'cc.other_text') value = sc.reason;
    else if (q.key === 'cc.main') value = q.options.some((o) => o.value === sc.main) ? sc.main : 'other';
    else if (q.key === 'cc.duration') value = sc.duration;
    else if (q.key === 'emergency.screen') value = sc.answers['emergency.screen'] ?? ['none'];
    else if (q.key === 'drug.current_any' || q.key === 'allergy.any') value = 'no';
    else if (q.key in sc.answers) value = sc.answers[q.key];
    else skipped = true;
    const body = skipped ? { questionKey: q.key, skipped: true, modality: 'tap', confirmation: CONFIRM } : { questionKey: q.key, value, modality: 'tap', confirmation: CONFIRM };
    const r = await t.call('POST', '/api/patient/interview/answer', { cookie, body });
    asked.push({ key: q.key, question: q.text, answer: skipped ? null : value, skipped, ok: r.status === 200 });
    if (r.status !== 200) break;
  }
  await t.call('POST', '/api/patient/submit', { cookie });
  await t.settle();
  if (sc.lab) {
    // a lab report that was read and has one out-of-range value (simulated: no file is uploaded)
    await t.db.pool.query(
      `INSERT INTO analysis_results (encounter_id, kind, payload) VALUES ($1, 'lab_table', $2) ON CONFLICT (encounter_id, kind) DO UPDATE SET payload = $2`,
      [enc, JSON.stringify({ tests: [{
        key: sc.lab.test, test: sc.lab.test, known: true, unit: sc.lab.unit, direction: null, needsReview: false,
        points: [{ documentId: 'simulated-report', documentName: 'Simulated report', date: '2026-11-20', value: sc.lab.value, unit: sc.lab.unit, refLow: sc.lab.refLow, refHigh: sc.lab.refHigh, flag: sc.lab.flag, needsReview: false }],
        latest: { documentId: 'simulated-report', date: '2026-11-20', value: sc.lab.value, flag: sc.lab.flag, needsReview: false },
      }] })]);
    await t.differential.analyse(enc);
    await t.settle();
  }
  const summary = (await t.call('GET', `/api/doctor/encounters/${enc}/summary`, { cookie: doctor })).body;
  const answered = summary.summary.content.sections.flatMap((s) => s.items.filter((i) => i.status === 'answered' && i.source?.type === 'patient')
    .map((i) => ({ question: i.label?.en ?? i.id, answer: i.text?.[sc.language ?? 'en'] ?? i.text?.en })));
  const { rows: alerts } = await t.db.pool.query('SELECT rule_id, level FROM alerts WHERE encounter_id = $1 ORDER BY level DESC, rule_id', [enc]);
  return { ...sc, asked, answered, differential: summary.differential, alerts };
}

// Where the intended condition sits in the doctor's list: 1 is first, null is absent.
export const rankOf = (result, id = result.id) => {
  const i = result.differential.items.findIndex((x) => x.id === id);
  return i < 0 ? null : i + 1;
};
