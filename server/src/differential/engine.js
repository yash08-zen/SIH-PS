import { CONDITIONS } from '../../config/conditions.v1.js';

// Scores every condition in the knowledge base against a patient's features (features.js) and returns the ones worth the doctor's attention,
// best first. Decision support only: the score says how much of what the entry looks for was reported, not how likely the condition is.
// Missing answers lower the score, so a short interview gives lower confidence, and the confidence wording says so.

export const MIN_SCORE = 3;       // a condition needs at least this much support
export const MIN_RATIO = 0.25;    // ...and this share of everything its entry looks for
export const MAX_ITEMS = 6;       // the list the doctor sees (conditions that are dangerous if missed may add to it)
const CANT_MISS_MIN_SCORE = 2.5;
const CANT_MISS_MIN_RATIO = 0.2;
const MAX_EXTRA_CANT_MISS = 2;

const RANK = { high: 3, medium: 2, low: 1 };
export const confidenceOf = (score, ratio) => (ratio >= 0.6 && score >= 7 ? 'high' : ratio >= 0.4 ? 'medium' : 'low');

// features: Map(id -> { label, from }). Returns items: { id, name: { en, hi, mr }, group, cantMiss, source: 'rules', confidence, score, ratio,
// supporting: [text], against: [text], ask: [text] }.
export function rankConditions(features, kb = CONDITIONS) {
  const scored = [];
  for (const cond of kb) {
    if (!cond.anchors.some((a) => features.has(a))) continue;
    let score = 0, max = 0;
    const supporting = [], against = [];
    for (const [id, w] of Object.entries(cond.for)) {
      max += w;
      if (features.has(id)) { score += w; supporting.push(features.get(id).label); }
    }
    for (const [id, w] of Object.entries(cond.against)) {
      if (features.has(id)) { score -= w; against.push(features.get(id).label); }
    }
    const ratio = max ? score / max : 0;
    const keep = (score >= MIN_SCORE && ratio >= MIN_RATIO) || (cond.cantMiss && score >= CANT_MISS_MIN_SCORE && ratio >= CANT_MISS_MIN_RATIO);
    if (!keep) continue;
    scored.push({
      id: cond.id, name: { en: cond.name[0], hi: cond.name[1], mr: cond.name[2] }, group: cond.group, cantMiss: cond.cantMiss, source: 'rules',
      confidence: confidenceOf(score, ratio), score: +score.toFixed(1), ratio: +ratio.toFixed(2),
      supporting: [...new Set(supporting)], against: [...new Set(against)], ask: cond.ask,
    });
  }
  scored.sort((a, b) => RANK[b.confidence] - RANK[a.confidence] || b.score - a.score);
  const top = scored.slice(0, MAX_ITEMS);
  // a condition that is dangerous if missed is shown even when it ranks below the cut
  const extra = scored.slice(MAX_ITEMS).filter((x) => x.cantMiss).slice(0, MAX_EXTRA_CANT_MISS);
  return [...top, ...extra];
}
