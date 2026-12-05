// Harder patient stories: atypical presentations, Hindi and Marathi, negations, vague input, a child, mixed symptoms, and a condition that is not in the list.
// `expect` is the condition that should lead (or one of several); `expect: []` means the rule-based list should stay empty; `forbid` must not appear.
// `mustPass` marks the ones the regression test enforces; the others document a known limit. Written by the developers, not taken from real patients.

const h = (id, name, age, sex, reason, main, duration, answers, extra) => ({ id, group: 'Harder cases', name, age, sex, reason, main, duration, answers: answers ?? {}, lab: null, ...extra });

export const HARD_SCENARIOS = [
  h('atypical_acs', 'Atypical heart attack (no chest pain)', 63, 'female', 'Very tired, sweating a lot and a heaviness in my jaw and left arm since morning. I have no chest pain.', 'other', 'lt1d',
    { 'hpi.progress': 'worse', 'pmh.conditions': ['diabetes', 'hypertension'] }, { expect: ['acs'], note: 'The list only considers a heart attack when chest pain is reported.' }),
  h('hindi_viral', 'Viral fever, told in Hindi', 30, 'male', 'मुझे दो दिन से बुखार है, बदन दर्द और गले में खराश भी है', 'fever', 'd1_3',
    { 'fever.chills': 'no', 'fever.pattern': 'continuous', 'fever.rash': 'no', 'fever.associated': ['sore_throat', 'body_ache'] }, { expect: ['viral_fever'], language: 'hi', mustPass: true }),
  h('marathi_malaria', 'Malaria, told in Marathi', 34, 'male', 'मला एक दिवसाआड थंडी वाजून ताप येतो आणि खूप घाम येतो', 'fever', 'd4_7',
    { 'fever.chills': 'yes', 'fever.pattern': 'intermittent', 'fever.rash': 'no', 'fever.associated': ['none'] }, { expect: ['malaria'], language: 'mr', mustPass: true }),
  h('vague', 'Vague input', 45, 'male', 'I am not feeling well.', 'other', 'w1_4', { 'hpi.progress': 'same' }, { expect: [], mustPass: true, note: 'Nothing is guessed from too little information.' }),
  h('negated_fever', 'Cough without fever (negation)', 35, 'female', 'No fever and no breathlessness, only a dry cough for a week.', 'cough', 'd4_7',
    { 'cough.blood': 'no', 'cough.breathless': 'no', 'cough.type': 'dry' }, { forbid: ['pneumonia'], mustPass: true }),
  h('cough_and_chest_pain', 'Fever, cough and chest pain together', 55, 'male', 'Fever for two days, a cough with phlegm and chest pain when I breathe deeply.', 'cough', 'd1_3',
    { 'cough.blood': 'no', 'cough.breathless': 'no', 'cough.type': 'wet' }, { expect: ['pneumonia'], mustPass: true }),
  h('roman_hindi', 'Stomach infection, typed in Hindi with English letters', 28, 'male', 'pet dard aur ulti ho rahi hai, loose motion bhi hain, kal se', 'other', 'lt1d',
    { 'hpi.progress': 'worse' }, { expect: ['gastroenteritis'], note: 'Roman-Hindi words for pain and vomiting are not all in the word list.' }),
  h('child_fever_rash', 'Child with fever and rash', 6, 'male', 'Fever for three days and red spots on his body. He is not eating.', 'fever', 'd1_3',
    { 'fever.chills': 'no', 'fever.pattern': 'continuous', 'fever.rash': 'yes', 'fever.associated': ['none'] }, { expect: ['dengue', 'viral_fever'], mustPass: true }),
  h('foot_corn', 'Foot corn (not in the list)', 47, 'male', 'I have a hard painful corn on the sole of my foot near the toe. It hurts when I walk or wear shoes.', 'other', 'm1',
    { 'hpi.progress': 'same' }, { expect: [], mustPass: true, note: 'Not one of the 48 conditions, so only the Gemini layer can suggest anything.' }),
  h('back_fever_urine', 'Back pain with fever and burning urine', 48, 'female', 'Pain in the right side of my back with high fever and burning while passing urine.', 'back_pain', 'd1_3',
    { 'back.bladder': 'no', 'back.injury': 'no', 'back.leg_numb': 'no', 'pain.severity': 6 }, { expect: ['pyelonephritis'], mustPass: true }),
];
