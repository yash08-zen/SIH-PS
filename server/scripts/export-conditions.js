// Generates docs/differential-review.md: the possible-conditions knowledge base for clinician review and sign-off.
// Run: node server/scripts/export-conditions.js
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONDITIONS, CONDITIONS_STATUS, CONDITIONS_VERSION } from '../config/conditions.v1.js';
import { MAX_ITEMS, MIN_RATIO, MIN_SCORE } from '../src/differential/engine.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const weights = (o) => (Object.keys(o).length ? Object.entries(o).map(([k, w]) => `${k} (${w})`).join(', ') : 'none');

const out = [
  `# Possible conditions (decision support) v${CONDITIONS_VERSION}: clinician review and sign-off`, '',
  'Generated from `server/config/conditions.v1.js` by `node server/scripts/export-conditions.js`. Do not edit by hand; send comments and edit the file.', '',
  `**Status:** ${CONDITIONS_STATUS}. The ${CONDITIONS.length} entries were written by the developers from general medical teaching. **No clinician has reviewed them.** The Hindi and Marathi names have not been checked by a native speaker.`, '',
  '## What the feature does', '',
  '- After the patient submits, the doctor\'s Summary tab shows a short ranked list of conditions to consider, each with what fits, what argues against it or is missing, and what to ask or check at the bedside. For a patient still answering it shows a live list from the answers so far.',
  '- It is **decision support for the doctor only**. It is never shown to the patient, to staff, in the patient\'s recap, in the saved summary or in what is sent to the hospital system. It makes no diagnosis, and suggests no treatment, doses or tests.',
  `- A condition is listed only if the patient has at least one of its "anchor" features, its score is at least ${MIN_SCORE}, and the score is at least ${Math.round(MIN_RATIO * 100)}% of the most the entry could score. At most ${MAX_ITEMS} are shown, plus up to two "important not to miss" conditions even if they rank lower.`,
  '- The wording "stronger, moderate or weaker fit" shows how much of the picture the patient reported, not how likely the condition is. A short interview gives weaker fits.',
  '- Features come from the patient\'s answers to the structured questions, from symptoms found in their own words (including answers to questions written by the AI interviewer), and from out-of-range lab flags in their files. Optionally Gemini suggests more conditions; its reply is checked and a reply that recommends treatment or tests, or states a diagnosis as certain, is discarded.', '',
  '## Questions for the reviewer', '',
  '1. Which common outpatient conditions are missing? Which listed ones should be removed?',
  '2. Are the features and weights sensible for each entry? Which single feature should count most? Which feature should rule a condition out?',
  '3. Is each "important not to miss" flag right? Should others be flagged (or these unflagged)?',
  '4. Are the "ask or check" points correct, safe and useful? Is anything unsafe or misleading?',
  '5. Is the threshold for showing a condition too low (too many) or too high (too few)? Is "stronger, moderate, weaker fit" the right wording?',
  '6. Are the Hindi and Marathi condition names right and natural?',
  '7. For which patients (for example children or pregnant women) should the list be hidden or changed?', '',
  '## Conditions', '',
];

for (const c of CONDITIONS) {
  out.push(`### ${c.name[0]}${c.cantMiss ? ' (important not to miss)' : ''}`, '',
    `- **Id:** \`${c.id}\` · **Group:** ${c.group ?? '–'}`,
    `- **Hindi:** ${c.name[1]} · **Marathi:** ${c.name[2]}`,
    `- **Needs at least one of:** ${c.anchors.join(', ')}`,
    `- **Fits (feature, weight):** ${weights(c.for)}`,
    `- **Against (feature, weight):** ${weights(c.against)}`,
    `- **Ask or check:** ${c.ask.join(' / ')}`,
    `- **Other names the AI may use:** ${c.aka.join(', ') || '–'}`, '');
}

out.push('## Feature names', '',
  'Feature ids start with: `s.` a symptom, `pc.` how the pain feels, `ex.` what makes it worse, `rl.` what eases it, `a.` what comes with the pain, `dur.` how long, `pmh.` long-term illness, `fam.` family history, `age.` and `sex.` from registration, `lab.` an out-of-range value in a report. The full list and how each is found is in `server/src/differential/features.js`.', '');
writeFileSync(path.join(root, 'docs', 'differential-review.md'), `${out.join('\n')}\n`);
console.log(`Wrote docs/differential-review.md (${CONDITIONS.length} conditions)`);
