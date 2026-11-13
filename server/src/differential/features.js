import { NEGATORS } from '../../config/emergency-words.v1.js';
import { compile, tokens } from '../alerts/textscan.js';

// Turns what is known about a patient into the features the knowledge base scores (config/conditions.v1.js): the answers to the structured
// questions, the symptoms found in their own words, and the lab flags in their files. Each feature remembers where it came from, so the doctor can
// see why a condition was suggested. Pure and synchronous: the same inputs always give the same features.

// Symptoms recognised in free text (the reason for the visit, typed answers, and the answers to questions the AI interviewer wrote).
// Same word rules as the emergency words: a term ending in * matches any ending; words in Hindi and Marathi are included.
const SYMPTOMS = {
  's.fever': ['Fever', ['fever', 'febrile', 'temperature', 'बुखार', 'ताप', 'bukhar']],
  's.chills': ['Chills or shivering', ['chills', 'shivering', 'rigors', 'कंपकंपी', 'थंडी वाजून']],
  's.cough': ['Cough', ['cough*', 'खांसी', 'खाँसी', 'खोकला', 'khansi']],
  's.sore_throat': ['Sore throat', ['sore throat', 'throat pain', 'throat ache', 'गले में दर्द', 'गले में खराश', 'घसा दुख*']],
  's.runny_nose': ['Runny or blocked nose', ['runny nose', 'running nose', 'blocked nose', 'stuffy nose', 'cold', 'सर्दी', 'जुकाम', 'नाक बह*', 'नाक वाहत*', 'पडसे']],
  's.sneezing': ['Sneezing', ['sneez*', 'छींक*', 'शिंका']],
  's.breathless': ['Breathlessness', ['breathless*', 'short of breath', 'shortness of breath', 'difficulty breathing', 'trouble breathing', 'सांस फूल*', 'साँस फूल*', 'सांस लेने में तकलीफ', 'दम लाग*', 'श्वास घेण्यास त्रास']],
  's.wheeze': ['Wheeze', ['wheez*', 'घरघराहट']],
  's.chest_pain': ['Chest pain', ['chest pain', 'chest tightness', 'pain in chest', 'pain in my chest', 'chest pressure', 'pressure in chest', 'pressure on chest', 'chest heaviness', 'heaviness in chest', 'chest discomfort', 'tightness in chest', 'tight chest', 'सीने में दबाव', 'सीने पर भारीपन', 'छातीत दाब', 'छातीत जडपणा', 'सीने में दर्द', 'छाती में दर्द', 'छातीत दुख*', 'छातीत वेदना']],
  's.palpitations': ['Palpitations', ['palpitation*', 'racing heart', 'heart racing', 'धड़कन', 'धडधड*']],
  's.headache': ['Headache', ['headache', 'head ache', 'सिर दर्द', 'सरदर्द', 'डोकेदुखी', 'डोके दुख*']],
  's.dizziness': ['Dizziness', ['dizz*', 'giddiness', 'giddy', 'vertigo', 'चक्कर', 'चक्कर']],
  's.vomiting': ['Vomiting', ['vomit*', 'throwing up', 'उल्टी', 'उलटी', 'उलट्या']],
  's.nausea': ['Nausea', ['nausea', 'nauseous', 'मिचली', 'मतली', 'मळमळ']],
  's.diarrhoea': ['Loose stools', ['diarrh*', 'loose motion*', 'loose stool*', 'watery stool*', 'दस्त', 'पतले दस्त', 'जुलाब']],
  's.constipation': ['Constipation', ['constipat*', 'कब्ज', 'बद्धकोष्ठता']],
  's.abd_pain': ['Stomach pain', ['stomach pain', 'abdominal pain', 'belly pain', 'pain in stomach', 'stomach ache', 'stomachache', 'tummy pain', 'पेट दर्द', 'पेट में दर्द', 'पोटदुखी', 'पोटात दुख*']],
  's.blood_stool': ['Blood in stool', ['blood in stool', 'blood in motion', 'bloody stool', 'bloody diarrhoea', 'मल में खून', 'शौचातून रक्त']],
  's.burning_urine': ['Burning while passing urine', ['burning urine', 'burning micturition', 'pain while urinating', 'burning while urinating', 'burning on urination', 'burning while passing urine', 'burning during urination', 'burning passing urine', 'burning in urine', 'पेशाब में जलन', 'लघवीत जळजळ']],
  's.frequent_urine': ['Passing urine often', ['frequent urination', 'frequent urine', 'passing urine often', 'pass urine often', 'passing urine frequently', 'urinating often', 'बार बार पेशाब', 'वारंवार लघवी']],
  's.blood_urine': ['Blood in urine', ['blood in urine', 'पेशाब में खून', 'लघवीत रक्त']],
  's.back_pain': ['Back pain', ['back pain', 'backache', 'low back pain', 'पीठ दर्द', 'कमर दर्द', 'पाठदुखी', 'कंबर दुख*']],
  's.joint_pain': ['Joint pain', ['joint pain', 'joint pains', 'knee pain', 'pain in knee', 'knee hurts', 'knees hurt', 'knee is paining', 'arthritis', 'जोड़ों में दर्द', 'घुटने में दर्द', 'सांधेदुखी', 'गुडघेदुखी', 'गुडघ्यात दुख*']],
  's.swelling': ['Swelling', ['swelling', 'swollen', 'सूजन', 'सूज']],
  's.rash': ['Skin rash', ['rash', 'hives', 'skin eruption', 'चकत्ते', 'पुरळ']],
  's.itching': ['Itching', ['itch*', 'खुजली', 'खाज']],
  's.fatigue': ['Tiredness or weakness', ['fatigue', 'tired*', 'weakness', 'feeling weak', 'थकान', 'थकवा', 'कमजोरी', 'अशक्तपणा']],
  's.weight_loss': ['Weight loss', ['weight loss', 'losing weight', 'lost weight', 'वजन कम', 'वजन घट*']],
  's.weight_gain': ['Weight gain', ['weight gain', 'gaining weight', 'वजन बढ़', 'वजन वाढ*']],
  's.night_sweats': ['Night sweats', ['night sweats', 'sweating at night', 'रात को पसीना']],
  's.jaundice': ['Yellow eyes or skin (jaundice)', ['jaundice', 'yellow eyes', 'yellow skin', 'yellowish', 'पीलिया', 'पिवळे*', 'कावीळ']],
  's.sweating': ['Sweating', ['sweating', 'sweat*', 'पसीना', 'घाम']],
  's.neck_stiffness': ['Stiff neck', ['neck stiffness', 'stiff neck', 'गर्दन अकड़*', 'मान अकडली']],
  's.photophobia': ['Discomfort from light', ['photophobia', 'light hurts', 'sensitive to light', 'light sensitivity']],
  's.facial_droop': ['Face drooping', ['face drooping', 'drooping face', 'face droop', 'mouth deviated', 'मुंह टेढ़ा', 'मुँह टेढ़ा', 'तोंड वाकडे']],
  's.slurred': ['Slurred or lost speech', ['slurred speech', 'cant speak', 'unable to speak', 'बोल नहीं पा*', 'बोलता येत नाही']],
  's.seizure': ['Seizure or fits', ['seizure*', 'convulsion*', 'fits', 'दौरा पड़*', 'आकडी*']],
  's.thirst': ['Increased thirst', ['excessive thirst', 'very thirsty', 'increased thirst', 'ज्यादा प्यास', 'खूप तहान']],
  's.stiffness': ['Stiffness', ['stiffness', 'morning stiffness', 'अकड़न', 'जडपणा']],
  's.leg_swelling': ['Swelling of the legs', ['swelling in legs', 'leg swelling', 'swollen legs', 'swollen feet', 'feet swelling', 'पैरों में सूजन', 'पायांवर सूज']],
  's.pallor': ['Looks pale', ['pale', 'pallor', 'looks pale', 'पीला पड़']],
  's.facial_pain': ['Facial pain or pressure', ['facial pain', 'pain in face', 'pain around eyes', 'sinus pain']],
  's.acidity': ['Acidity or heartburn', ['acidity', 'acid reflux', 'heartburn', 'burning in chest', 'सीने में जलन', 'एसिडिटी']],
  's.injury': ['Injury or fall', ['injury', 'injured', 'fell', 'fall', 'accident', 'trauma', 'चोट', 'गिर', 'अपघात']],
  's.blood_cough': ['Coughing blood', ['coughing blood', 'coughed blood', 'coughed up blood', 'खांसी में खून', 'खोकल्यातून रक्त']],
  's.body_ache': ['Body aches', ['body ache*', 'body pain', 'bodyache', 'बदन दर्द', 'अंगदुखी']],
  's.appetite_loss': ['Loss of appetite', ['loss of appetite', 'no appetite', 'not eating', 'भूख नहीं', 'भूक नाही']],
  's.faint': ['Fainting', ['faint*', 'passed out', 'blacked out', 'बेहोश*', 'बेशुद्ध*']],
  's.bleeding': ['Bleeding', ['bleeding', 'bleeds', 'खून आ*', 'रक्तस्राव*']],
  // how a pain behaves, in the words people and the AI interviewer's options use (the structured questions set these directly)
  'pc.pressure': ['Pressure or tightness', ['chest pressure', 'pressure in chest', 'heaviness', 'squeezing', 'tightness', 'crushing', 'pressing', 'भारीपन', 'जकड़न', 'दाब', 'जडपणा']],
  'pc.sharp': ['Sharp pain', ['sharp', 'stabbing', 'shooting']],
  'pc.burning': ['Burning pain', ['burning pain', 'burning sensation', 'जलन वाला दर्द']],
  'pc.cramping': ['Cramping pain', ['cramp*', 'colicky']],
  'pc.dull': ['Dull ache', ['dull ache', 'dull pain', 'dull']],
  'pain.radiates': ['Pain spreads elsewhere', ['spreads to', 'spreading to', 'radiates', 'radiating', 'left arm', 'right arm', 'to the arm', 'to my arm', 'arm or shoulder', 'to shoulder', 'to the shoulder', 'to the jaw', 'to jaw', 'to the back', 'to the groin', 'जबड़े', 'बाएं हाथ', 'हाथ में फैल', 'डाव्या हातात']],
  'pain.sudden': ['Started suddenly', ['sudden', 'suddenly', 'अचानक']],
  'pain.comes_goes': ['Comes and goes', ['comes and goes', 'on and off', 'intermittent', 'episodic']],
  'ex.exertion': ['Worse on effort', ['on exertion', 'with exertion', 'on effort', 'on walking', 'while walking', 'when walking', 'climbing stairs', 'walking fast', 'exercise', 'physical activity', 'running', 'चलने पर', 'सीढ़ी', 'चलताना', 'जिना']],
  'ex.movement': ['Worse on movement', ['on movement', 'with movement', 'when i move', 'bending', 'lifting', 'twisting', 'turning', 'climb stairs', 'climb', 'हिलने', 'झुकने', 'वाकल्यावर']],
  'ex.deep_breath': ['Worse on a deep breath', ['deep breath', 'breathing in', 'breathing deeply']],
  'ex.eating': ['Worse after eating', ['after eating', 'after meals', 'after food', 'after a meal', 'खाने के बाद', 'जेवणानंतर']],
  'ex.lying': ['Worse lying down', ['lying down', 'when lying']],
  'rl.rest': ['Eased by rest', ['relieved by rest', 'better with rest', 'goes away with rest', 'goes away when i rest', 'eases with rest', 'settles with rest', 'rest helps', 'on rest', 'आराम से', 'विश्रांतीने']],
  'h.one_side': ['Headache on one side', ['one side of the head', 'one-sided', 'one sided', 'half of the head', 'आधे सिर']],
  'surgery.recent': ['Recent surgery or long bed rest', ['recent surgery', 'after surgery', 'recently operated', 'bed rest', 'long travel', 'operated recently']],
};

const NEGATING = new Set(NEGATORS.map((n) => n.normalize('NFC').toLowerCase()));
const WINDOW = 3;
const COMPILED = Object.entries(SYMPTOMS).map(([id, [label, terms]]) => ({ id, label, terms: terms.map((t) => compile(t)) }));
const same = (w, tok) => ('exact' in w ? tok === w.exact : tok.startsWith(w.prefix));

// A negating word only counts inside its own clause: "no fever, only cough" says no fever, and a cough. Clauses end at punctuation and at words like "but".
const CLAUSE = /[,;.:!?\n]+|(?<![\p{L}])(?:but|only|however|though|lekin|magar|par)(?![\p{L}])|(?:लेकिन|परंतु|मगर|पण)/giu;

// Symptoms named in a piece of text. A symptom is ignored when a negating word is close by in its clause ("no fever", "bukhar nahi").
export function symptomsIn(text) {
  const found = new Map();
  for (const clause of String(text ?? '').split(CLAUSE)) {
    const toks = tokens(clause);
    for (const sym of COMPILED) {
      if (found.has(sym.id)) continue;
      let hit = null;
      for (const words of sym.terms) {
        for (let i = 0; i + words.length <= toks.length && !hit; i++) {
          if (!words.every((w, k) => same(w, toks[i + k]))) continue;
          const around = [...toks.slice(Math.max(0, i - WINDOW), i), ...toks.slice(i + words.length, i + words.length + WINDOW)];
          if (around.some((t) => NEGATING.has(t))) continue;
          hit = words.map((w) => w.exact ?? w.prefix).join(' ');
        }
        if (hit) break;
      }
      if (hit) found.set(sym.id, { id: sym.id, label: sym.label, term: hit });
    }
  }
  return [...found.values()];
}

// Everything a patient said in words, as pieces of text to read symptoms from: free-text answers, voice transcripts, and for the questions the AI
// interviewer wrote, the answer the patient chose (or the question itself when they said yes).
function wordsFrom(answers) {
  const out = [];
  for (const [key, a] of Object.entries(answers)) {
    if (!a || a.skipped) continue;
    if (a.extracted !== undefined && typeof a.value === 'string') out.push({ key, text: a.value });
    if (typeof a.transcript === 'string') out.push({ key, text: a.transcript });
    if (key.startsWith('ai.') && a.question) {
      const q = a.question;
      const label = (v) => q.options?.find((o) => o.value === v)?.label?.[0] ?? String(v);
      if (q.type === 'yes_no') { if (a.value === 'yes') out.push({ key, text: q.text?.[0] ?? '' }); }
      else if (q.type === 'single') { const l = label(a.value); out.push({ key, text: /^yes\b/i.test(l) ? `${q.text?.[0] ?? ''} ${l}` : l }); }
      else if (q.type === 'multi' && Array.isArray(a.value)) out.push({ key, text: a.value.map(label).join(', ') });
      else if (q.type === 'text' && typeof a.value === 'string') out.push({ key, text: a.value });
    }
  }
  return out;
}

const LAB_FEATURES = [
  [/^hemoglobin$/i, 'low', 'lab.hb_low', 'Low hemoglobin in a report'],
  [/glucose|hba1c/i, 'high', 'lab.glucose_high', 'High blood sugar in a report'],
  [/creatinine|urea/i, 'high', 'lab.kidney_high', 'High kidney markers in a report'],
  [/platelet/i, 'low', 'lab.platelets_low', 'Low platelet count in a report'],
  [/leukocyte/i, 'high', 'lab.wbc_high', 'High white cell count in a report'],
  [/^tsh/i, 'high', 'lab.tsh_high', 'High TSH in a report'],
  [/bilirubin|sgpt|sgot/i, 'high', 'lab.liver_high', 'High liver markers in a report'],
  [/^esr/i, 'high', 'lab.esr_high', 'High ESR in a report'],
];

// answers: the interview answers by question key. patient: { age, sex }. labs: the analysis lab table's tests (or nothing).
// Returns a Map of feature id -> { label, from } where `from` says where it was found.
export function extractFeatures({ answers = {}, patient = {}, labs = [] }) {
  const f = new Map();
  const add = (id, label, from = 'patient answer') => { if (!f.has(id)) f.set(id, { label, from }); };
  const val = (k) => (answers[k] && !answers[k].skipped ? answers[k].value : undefined);
  const has = (k, v) => { const x = val(k); return Array.isArray(x) ? x.includes(v) : x === v; };
  const yes = (k) => val(k) === 'yes';

  // the complaint and how long
  const MAIN = { chest_pain: ['s.chest_pain', 'Chest pain'], fever: ['s.fever', 'Fever'], back_pain: ['s.back_pain', 'Back pain'], cough: ['s.cough', 'Cough'], abdominal_pain: ['s.abd_pain', 'Stomach pain'], headache: ['s.headache', 'Headache'] };
  const main = val('cc.main');
  if (MAIN[main]) add(...MAIN[main]);
  const dur = val('cc.duration');
  const DUR = { lt1d: 'Less than a day', d1_3: '1 to 3 days', d4_7: '4 to 7 days', w1_4: '1 to 4 weeks', m1: 'More than a month' };
  if (dur) {
    add(`dur.${dur}`, `Duration: ${DUR[dur]}`);
    if (['lt1d', 'd1_3'].includes(dur)) add('dur.acute', `Short illness (${DUR[dur]})`);
    if (['w1_4', 'm1'].includes(dur)) add('dur.chronic', `Long-lasting (${DUR[dur]})`);
  }
  if (has('emergency.screen', 'e_chest')) { add('e.chest', 'Reported chest pain with difficulty breathing', 'emergency screen'); add('s.chest_pain', 'Chest pain'); add('s.breathless', 'Breathlessness'); }
  if (has('emergency.screen', 'e_stroke')) { add('e.stroke', 'Reported one-sided weakness or trouble speaking', 'emergency screen'); add('n.weakness', 'Weakness'); }
  if (has('emergency.screen', 'e_faint')) add('s.faint', 'Reported fainting', 'emergency screen');
  if (has('emergency.screen', 'e_bleed')) add('s.bleeding', 'Reported heavy bleeding', 'emergency screen');

  // pain
  if (val('pain.onset') === 'sudden') add('pain.sudden', 'Pain started suddenly');
  if (val('pain.onset') === 'gradual') add('pain.gradual', 'Pain started gradually');
  const timing = val('pain.timing');
  if (timing === 'constant') add('pain.constant', 'Pain is constant');
  if (timing === 'comes_goes') add('pain.comes_goes', 'Pain comes and goes');
  if (timing === 'on_activity') add('pain.on_activity', 'Pain comes on with activity');
  for (const a of ['nausea', 'sweating', 'breathlessness', 'vomiting', 'fever']) if (has('pain.associated', a)) add(`a.${a}`, `With the pain: ${a}`);
  if (has('pain.associated', 'sweating')) add('s.sweating', 'Sweating');
  if (has('pain.associated', 'breathlessness')) add('s.breathless', 'Breathlessness');
  if (has('pain.associated', 'vomiting')) add('s.vomiting', 'Vomiting');
  if (has('pain.associated', 'nausea')) add('s.nausea', 'Nausea');
  if (has('pain.associated', 'fever')) add('s.fever', 'Fever');
  const sev = val('pain.severity');
  if (typeof sev === 'number') {
    if (sev >= 8) add('pain.sev8', `Severe pain (${sev} out of 10)`);
    if (sev >= 7) add('pain.sev7', `Pain ${sev} out of 10`);
    if (sev <= 4) add('pain.sev_mild', `Mild pain (${sev} out of 10)`);
  }
  const ch = val('pain.character');
  if (ch) add(`pc.${ch}`, `Pain feels ${ch}`);
  if (yes('pain.radiation')) add('pain.radiates', 'Pain spreads elsewhere');
  for (const x of ['movement', 'deep_breath', 'eating', 'exertion', 'lying']) if (has('pain.exacerbating', x)) add(`ex.${x}`, `Pain worse with: ${x.replace('_', ' ')}`);
  for (const x of ['rest', 'medicine', 'position']) if (has('pain.relieving', x)) add(`rl.${x}`, `Pain eased by: ${x}`);

  // by complaint
  const side = val('headache.side');
  if (side === 'one_side') add('h.one_side', 'Headache on one side');
  if (side === 'both_sides') add('h.both_sides', 'Headache on both sides');
  if (side === 'all_over') add('h.all_over', 'Headache all over');
  if (yes('headache.vision')) { add('h.vision_vomit', 'Blurred vision or vomiting with the headache'); add('s.vomiting', 'Vomiting'); }
  if (yes('abd.vomiting')) add('s.vomiting', 'Vomiting');
  if (val('abd.bowel') === 'constipation') add('s.constipation', 'Constipation');
  if (val('abd.bowel') === 'loose_motions') add('s.diarrhoea', 'Loose stools');
  if (yes('back.bladder')) add('back.bladder', 'Trouble passing urine or stool with back pain');
  if (yes('back.injury')) { add('back.injury', 'Back pain after an injury or fall'); add('s.injury', 'Injury or fall'); }
  if (yes('back.leg_numb')) { add('back.leg_numb', 'Numbness or weakness in a leg'); add('n.numbness', 'Numbness'); }
  if (yes('fever.chills')) { add('f.chills', 'Chills or shivering'); add('s.chills', 'Chills or shivering'); }
  const pat = val('fever.pattern');
  if (pat) add(`f.${pat}`, `Fever pattern: ${pat}`);
  if (yes('fever.rash')) { add('f.rash', 'Rash with the fever'); add('s.rash', 'Skin rash'); }
  const fa = { cough: ['s.cough', 'Cough'], sore_throat: ['s.sore_throat', 'Sore throat'], loose_motions: ['s.diarrhoea', 'Loose stools'], burning_urine: ['s.burning_urine', 'Burning while passing urine'], body_ache: ['s.body_ache', 'Body aches'] };
  for (const [k, [id, label]] of Object.entries(fa)) if (has('fever.associated', k)) add(id, label);
  if (yes('cough.blood')) add('s.blood_cough', 'Coughing blood');
  if (yes('cough.breathless')) add('s.breathless', 'Breathlessness');
  if (val('cough.type') === 'dry') add('cough.dry', 'Dry cough');
  if (val('cough.type') === 'wet') add('cough.wet', 'Cough with phlegm');

  // review of systems and history
  if (has('ros.cardio', 'chest_pain')) add('s.chest_pain', 'Chest pain');
  if (has('ros.cardio', 'palpitations')) add('s.palpitations', 'Palpitations');
  if (has('ros.cardio', 'leg_swelling')) add('s.leg_swelling', 'Swelling of the legs');
  if (has('ros.general', 'weight_loss')) add('s.weight_loss', 'Weight loss in the last month');
  if (has('ros.general', 'appetite')) add('s.appetite_loss', 'Loss of appetite');
  if (has('ros.general', 'night_sweats')) add('s.night_sweats', 'Night sweats');
  if (has('ros.general', 'fatigue')) add('s.fatigue', 'Tiredness');
  if (has('ros.respiratory', 'cough')) add('s.cough', 'Cough');
  if (has('ros.respiratory', 'breathlessness')) add('s.breathless', 'Breathlessness');
  if (has('ros.respiratory', 'wheeze')) add('s.wheeze', 'Wheeze');
  if (has('ros.gi', 'nausea')) add('s.nausea', 'Nausea');
  if (has('ros.gi', 'vomiting')) add('s.vomiting', 'Vomiting');
  if (has('ros.gi', 'loose_motions')) add('s.diarrhoea', 'Loose stools');
  if (has('ros.gi', 'constipation')) add('s.constipation', 'Constipation');
  if (has('ros.gi', 'blood_stool')) add('s.blood_stool', 'Blood in stool');
  if (has('ros.urinary', 'burning_urine')) add('s.burning_urine', 'Burning while passing urine');
  if (has('ros.urinary', 'frequent_urine')) add('s.frequent_urine', 'Passing urine often');
  if (has('ros.urinary', 'blood_urine')) add('s.blood_urine', 'Blood in urine');
  if (has('ros.neuro', 'headache')) add('s.headache', 'Headache');
  if (has('ros.neuro', 'dizziness')) add('s.dizziness', 'Dizziness');
  if (has('ros.neuro', 'weakness')) add('n.weakness', 'Weakness');
  if (has('ros.neuro', 'numbness')) add('n.numbness', 'Numbness');
  if (val('hpi.progress') === 'worse') add('prog.worse', 'Getting worse');
  for (const x of ['diabetes', 'hypertension', 'heart', 'asthma', 'thyroid', 'kidney', 'tb', 'epilepsy', 'cancer']) if (has('pmh.conditions', x)) add(`pmh.${x}`, `Long-term illness: ${x}`);
  for (const x of ['diabetes', 'hypertension', 'heart']) if (has('family.conditions', x)) add(`fam.${x}`, `Family history: ${x}`);
  if (val('personal.tobacco') === 'current') add('tob.current', 'Uses tobacco or smokes');
  if (val('personal.tobacco') === 'past') add('tob.past', 'Used tobacco in the past');
  if (val('personal.alcohol') === 'regularly') add('alc.regular', 'Drinks alcohol regularly');
  if (yes('allergy.any')) add('allergy.reported', 'Reported an allergy');

  // the patient's own words
  for (const { key, text } of wordsFrom(answers)) {
    for (const s of symptomsIn(text)) add(s.id, `${s.label} (patient's words: "${s.term}")`, key.startsWith('ai.') ? 'AI interviewer answer' : 'patient words');
  }

  // age and sex
  const age = patient.age;
  if (typeof age === 'number') {
    if (age < 13) add('age.child', `Age ${age}`, 'registration');
    else if (age < 40) add('age.young', `Age ${age}`, 'registration');
    else if (age < 60) add('age.mid', `Age ${age}`, 'registration');
    else add('age.old', `Age ${age}`, 'registration');
    if (age >= 50) add('age.ge50', `Age ${age}`, 'registration');
  }
  if (patient.sex === 'female' || patient.sex === 'male') add(`sex.${patient.sex}`, patient.sex === 'female' ? 'Female' : 'Male', 'registration');

  // flags in the patient's lab reports
  for (const t of labs) {
    const flag = t.latest?.flag;
    if (!flag || t.needsReview) continue;
    for (const [re, want, id, label] of LAB_FEATURES) if (re.test(t.test) && flag === want) add(id, label, 'file');
  }
  return f;
}
