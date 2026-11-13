// The AI part of the possible-conditions list: Gemini reads the same de-identified facts the doctor's overview uses, plus what the rule-based knowledge
// base suggested, and proposes conditions the doctor may want to consider. Whatever it says is decision support for the doctor only and is checked
// before it is kept: a reply that is malformed, recommends treatment or tests, or states a diagnosis as certain is thrown away, and the list falls
// back to the rule-based suggestions. Off unless DIFFERENTIAL_PROVIDER=gemini and GEMINI_API_KEY are set.

export const MAX_AI_ITEMS = 5;
const CONFIDENCE = ['high', 'medium', 'low'];
// Treatment, doses and orders are not this feature's job; certainty is not what a pre-consultation history can give.
const TREATMENT = /\b(prescribe[sd]?|treat(ed|ment)?\s+with|start\s+(him|her|them|the patient|on)|administer|give\s+\d|take\s+\d|\d+(\.\d+)?\s?(mg|mcg|ml|iu|units?)\b|dosage|\bdose\b|antibiotics?\s+(course|therapy)|surgery\s+is\s+(needed|required)|should\s+be\s+(admitted|operated))/i;
const CERTAIN = /\b(definitely|certainly|confirmed|is\s+diagnosed|diagnosed\s+with|the\s+patient\s+has\b|undoubtedly|clearly\s+has)/i;

export const SYSTEM = `You are a clinical decision-support assistant for a doctor in an Indian hospital outpatient department. You are given structured facts from a patient's pre-consultation history: what the patient answered, what their uploaded files contain, and lab flags. You are also given "knowledgeBaseSuggestions", conditions that a rule-based list suggested from the same facts.
Write the conditions the doctor may want to consider, as a short ranked differential, most likely first, to be verified by the doctor's own history and examination.
Rules you must follow:
- Use only the facts given. Never invent symptoms, results or history. If a fact is missing, say it is missing; do not assume it.
- These are possibilities for the doctor to consider, not diagnoses. Never write that the patient "has" a condition. Do not use words such as definitely, certainly or confirmed.
- Do not recommend treatment, medicines, doses, admission or surgery. Do not recommend laboratory tests or imaging.
- You may agree or disagree with knowledgeBaseSuggestions and may add up to ${MAX_AI_ITEMS} conditions in total. Prefer common conditions first. If a dangerous condition is plausible from the facts, include it and set "cantMiss": true.
- For each condition give "confidence": "high", "medium" or "low" (low when key facts are missing), "supporting" (facts from the input that fit), "against" (facts that argue against it, or important facts that are missing), and "toAsk" (up to 3 history questions to ask or bedside examination checks, no tests).
- Keep every string short, in plain English, and under 160 characters. The doctor reads this quickly.
- If the facts are too few to suggest anything sensibly, return an empty list and say why in "note".
Reply with only this JSON object:
{"conditions": [{"name": "...", "confidence": "medium", "cantMiss": false, "supporting": ["..."], "against": ["..."], "toAsk": ["..."]}], "note": "..."}`;

export function parseReply(text) {
  const t = String(text ?? '');
  const start = t.indexOf('{'), end = t.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('the model did not return JSON');
  return JSON.parse(t.slice(start, end + 1));
}

const clean = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
const list = (v, max) => (Array.isArray(v) ? v.map(clean).filter(Boolean).slice(0, max) : []);

// Decides whether a model's reply may be shown. Returns { ok: true, items, note } or { ok: false, reason }.
export function checkDifferential(reply) {
  if (!reply || typeof reply !== 'object' || !Array.isArray(reply.conditions)) return { ok: false, reason: 'no list of conditions' };
  if (reply.conditions.length > MAX_AI_ITEMS + 2) return { ok: false, reason: 'too many conditions' };
  const items = [];
  const seen = new Set();
  for (const c of reply.conditions) {
    const name = clean(c?.name);
    if (!name || name.length > 90) return { ok: false, reason: 'a condition has no usable name' };
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const confidence = CONFIDENCE.includes(c.confidence) ? c.confidence : 'low';
    const supporting = list(c.supporting, 6), against = list(c.against, 5), ask = list(c.toAsk, 3);
    const text = [name, ...supporting, ...against, ...ask].join('\n');
    if ([...supporting, ...against, ...ask].some((s) => s.length > 200)) return { ok: false, reason: 'text too long' };
    if (TREATMENT.test(text)) return { ok: false, reason: `recommends treatment or tests (${text.match(TREATMENT)[0].trim()})` };
    if (CERTAIN.test(text)) return { ok: false, reason: `states a diagnosis as certain (${text.match(CERTAIN)[0].trim()})` };
    items.push({ name, confidence, cantMiss: c.cantMiss === true, supporting, against, ask });
  }
  return { ok: true, items: items.slice(0, MAX_AI_ITEMS), note: clean(reply.note).slice(0, 300) };
}

export function createGeminiDifferential({ apiKey, model = 'gemini-3.6-flash', fetchImpl = fetch, timeoutMs = 45_000, retryMs = 3000, baseUrl = 'https://generativelanguage.googleapis.com' }) {
  if (!apiKey) throw new Error('GEMINI_API_KEY is required when DIFFERENTIAL_PROVIDER=gemini');
  return {
    name: 'gemini', model,
    async suggest(facts) {
      const call = () => fetchImpl(`${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', signal: AbortSignal.timeout(timeoutMs),
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: 'user', parts: [{ text: JSON.stringify(facts) }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 6000, thinkingConfig: { thinkingLevel: 'low' } },
        }),
      });
      let res = await call();
      if ([429, 503].includes(res.status)) { await new Promise((r) => setTimeout(r, retryMs)); res = await call(); }
      if (!res.ok) throw new Error(`the model service answered ${res.status}`);
      const body = await res.json();
      return parseReply((body.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join(''));
    },
  };
}

// null when the AI part is off (rule-based suggestions only).
export function differentialFromEnv(env = process.env, log = console) {
  if ((env.DIFFERENTIAL_PROVIDER ?? 'rules') !== 'gemini') return null;
  if (!env.GEMINI_API_KEY) { log.warn('DIFFERENTIAL_PROVIDER=gemini but GEMINI_API_KEY is empty: only the rule-based suggestions are shown'); return null; }
  return createGeminiDifferential({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL || undefined });
}
