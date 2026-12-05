// Possible-conditions knowledge base, version 1: the common outpatient conditions the system suggests to the DOCTOR as things to consider.
// It is decision support, not a diagnosis. Nothing here is shown to the patient, to staff, in the patient recap or in what is sent to the hospital system.
//
// STATUS: DRAFT. Written by the developers from general medical teaching. It has NOT been reviewed by a clinician. The weights are rough, the
// condition list is not complete, and the Hindi and Marathi names have not been checked by a native speaker. A clinician must review every entry
// (docs/differential-review.md lists them) before any real use.
//
// How an entry is scored (server/src/differential/engine.js): a condition is considered only if the patient has at least one of its `anchors`.
// Every feature in `for` that the patient has adds its weight; every feature in `against` that the patient has takes its weight away. The score is
// compared with the most the entry could score. Features come from the patient's answers, their free text, and the lab flags in their files
// (server/src/differential/features.js lists them). `cantMiss` marks a condition that is dangerous if missed, so it is shown even when it ranks low.
// `ask` is what the doctor might still ask or check at the bedside: history questions and examination checks, never tests, treatment or doses.

export const CONDITIONS_VERSION = 1;
export const CONDITIONS_STATUS = 'draft: awaiting clinician review';

const c = (id, name, def) => ({ id, name, cantMiss: false, aka: [], against: {}, ...def });

export const CONDITIONS = [
  // ---- chest, heart and lungs ----
  c('acs', ['Heart attack or angina (acute coronary syndrome)', 'दिल का दौरा या एंजाइना', 'हृदयविकाराचा झटका किंवा अँजायना'], {
    group: 'chest', cantMiss: true, aka: ['acs', 'heart attack', 'angina', 'myocardial infarction', 'coronary', 'unstable angina', 'mi'],
    anchors: ['s.chest_pain'],
    for: { 's.chest_pain': 2, 'pc.pressure': 2, 'a.sweating': 2, 's.sweating': 1, 'a.breathlessness': 1.5, 'pain.radiates': 1.5, 'ex.exertion': 2, 'pain.on_activity': 1.5, 'rl.rest': 1, 'a.nausea': 1, 'age.ge50': 1.5, 'pmh.heart': 1, 'pmh.diabetes': 1, 'pmh.hypertension': 1, 'tob.current': 1, 'fam.heart': 1, 'pain.sudden': 1, 'e.chest': 2 },
    against: { 'ex.movement': 1.5, 'ex.deep_breath': 1.5, 'pc.sharp': 1, 'age.child': 3 },
    ask: ['Does the pain spread to the arm, jaw or back, and how long does an episode last?', 'Is it brought on by effort and eased by rest?', 'Check pulse, blood pressure and heart sounds; look for sweating or pallor.'],
  }),
  c('msk_chest', ['Chest wall (muscle or rib) pain', 'छाती की दीवार (मांसपेशी या पसली) का दर्द', 'छातीच्या भिंतीचे (स्नायू किंवा बरगडी) दुखणे'], {
    group: 'chest', aka: ['costochondritis', 'musculoskeletal chest pain', 'chest wall pain'],
    anchors: ['s.chest_pain'],
    for: { 's.chest_pain': 2, 'ex.movement': 2, 'ex.deep_breath': 1, 'pc.sharp': 1.5, 'rl.position': 1, 'pain.constant': 0.5, 'age.young': 1, 'pain.gradual': 0.5 },
    against: { 'a.sweating': 2, 'a.breathlessness': 1, 'ex.exertion': 1.5, 'pc.pressure': 1 },
    ask: ['Is the pain worse on pressing the chest wall or on turning?', 'Any recent strain, cough or heavy lifting?', 'Examine for chest wall tenderness.'],
  }),
  c('gerd', ['Acid reflux (GERD) or acidity', 'एसिड रिफ्लक्स या एसिडिटी', 'ॲसिड रिफ्लक्स किंवा ॲसिडिटी'], {
    group: 'chest', aka: ['gerd', 'acid reflux', 'acidity', 'heartburn', 'reflux'],
    anchors: ['s.chest_pain', 's.acidity', 's.abd_pain'],
    for: { 's.acidity': 3, 'pc.burning': 2, 'ex.eating': 1.5, 'ex.lying': 1.5, 's.chest_pain': 1, 's.abd_pain': 0.5, 'a.nausea': 0.5, 'rl.medicine': 0.5, 'tob.current': 0.5 },
    against: { 'ex.exertion': 1.5, 'a.sweating': 1.5 },
    ask: ['Is it worse after meals or when lying down?', 'Any sour taste or regurgitation?', 'Does an antacid help?'],
  }),
  c('pe', ['Blood clot in the lung (pulmonary embolism)', 'फेफड़े में खून का थक्का', 'फुफ्फुसात रक्ताची गाठ'], {
    group: 'chest', cantMiss: true, aka: ['pulmonary embolism', 'pe', 'lung clot'],
    anchors: ['s.breathless', 's.chest_pain'],
    for: { 's.breathless': 2, 's.chest_pain': 1, 'ex.deep_breath': 1.5, 'pain.sudden': 1.5, 's.leg_swelling': 2.5, 's.blood_cough': 1, 's.palpitations': 1, 'surgery.recent': 1.5 },
    against: { 's.fever': 1, 's.runny_nose': 1 },
    ask: ['Any swelling or pain in one leg, recent long travel, surgery or bed rest?', 'Was the breathlessness sudden?', 'Check oxygen saturation, pulse and respiratory rate; look at the legs.'],
  }),
  c('pneumonia', ['Chest infection (pneumonia)', 'फेफड़ों का संक्रमण (निमोनिया)', 'फुफ्फुसाचा संसर्ग (न्यूमोनिया)'], {
    group: 'chest', cantMiss: true, aka: ['pneumonia', 'chest infection', 'lower respiratory tract infection', 'lrti'],
    anchors: ['s.cough'],
    for: { 's.cough': 2, 's.fever': 2, 's.breathless': 1.5, 'ex.deep_breath': 1, 'f.chills': 1, 'cough.wet': 1.5, 's.blood_cough': 0.5, 'age.old': 0.5, 's.chest_pain': 0.5 },
    against: { 'dur.m1': 1, 's.runny_nose': 0.5 },
    ask: ['Is the phlegm coloured, and is there pain on deep breathing?', 'Check temperature, respiratory rate, oxygen saturation and listen to the chest.'],
  }),
  c('tb', ['Tuberculosis (TB)', 'क्षय रोग (टीबी)', 'क्षयरोग (टीबी)'], {
    group: 'chest', cantMiss: true, aka: ['tuberculosis', 'tb', 'pulmonary tuberculosis'],
    anchors: ['s.cough'],
    for: { 's.cough': 2, 'dur.chronic': 2, 's.weight_loss': 1.5, 's.night_sweats': 1.5, 's.fever': 1, 's.blood_cough': 1.5, 'pmh.tb': 1.5, 's.fatigue': 0.5, 's.appetite_loss': 1, 'tob.current': 0.5 },
    against: { 'dur.acute': 2 },
    ask: ['Has the cough lasted more than two weeks?', 'Any contact with someone who has TB, or past TB treatment?', 'Any weight loss, night sweats or blood in the sputum?'],
  }),
  c('asthma', ['Asthma', 'दमा (अस्थमा)', 'दमा (अस्थमा)'], {
    group: 'chest', aka: ['asthma', 'bronchial asthma', 'wheeze', 'reactive airway'],
    anchors: ['s.wheeze', 's.breathless'],
    for: { 's.wheeze': 3, 's.breathless': 2, 'pmh.asthma': 2, 'cough.dry': 1, 's.cough': 1, 'ex.exertion': 0.5, 's.sneezing': 0.5 },
    against: { 's.fever': 1, 's.leg_swelling': 1 },
    ask: ['Is the breathlessness worse at night or with dust, cold or smoke?', 'Any past asthma, allergy or family history of it?', 'Listen for wheeze; check respiratory rate and oxygen saturation.'],
  }),
  c('copd', ['Long-term lung disease (COPD or chronic bronchitis)', 'लंबे समय की फेफड़ों की बीमारी (सीओपीडी)', 'दीर्घकालीन फुफ्फुसाचा आजार (सीओपीडी)'], {
    group: 'chest', aka: ['copd', 'chronic bronchitis', 'emphysema'],
    anchors: ['s.cough', 's.breathless'],
    for: { 's.cough': 1.5, 'cough.wet': 1, 'dur.chronic': 1.5, 'tob.current': 2, 'tob.past': 1, 'age.ge50': 1, 's.breathless': 1.5, 's.wheeze': 1 },
    against: { 'age.child': 2, 'age.young': 1, 's.leg_swelling': 1.5 },
    ask: ['How many years has the person smoked or been exposed to smoke or dust?', 'Is the cough mostly in the morning with phlegm?'],
  }),
  c('heart_failure', ['Heart failure', 'हृदय की विफलता', 'हृदय निकामी होणे'], {
    group: 'chest', cantMiss: true, aka: ['heart failure', 'congestive heart failure', 'chf', 'cardiac failure'],
    anchors: ['s.breathless', 's.leg_swelling'],
    for: { 's.breathless': 2, 's.leg_swelling': 2.5, 'pmh.heart': 1.5, 'ex.exertion': 1, 'ex.lying': 1, 's.fatigue': 1, 'age.old': 1, 'pmh.hypertension': 1, 's.palpitations': 0.5 },
    against: { 's.fever': 1, 'age.child': 2 },
    ask: ['Does the breathlessness get worse lying flat, or wake the person at night?', 'Any ankle swelling by evening?', 'Check pulse, blood pressure, neck veins, leg swelling and lung bases.'],
  }),
  // ---- fever and infections ----
  c('viral_fever', ['Viral fever or flu-like illness', 'वायरल बुखार या फ्लू जैसी बीमारी', 'विषाणूजन्य ताप किंवा फ्लूसारखा आजार'], {
    group: 'fever', aka: ['viral fever', 'flu', 'influenza', 'influenza-like illness'],
    anchors: ['s.fever'],
    for: { 's.fever': 2, 's.body_ache': 1.5, 's.sore_throat': 1, 's.cough': 1, 's.runny_nose': 1, 'dur.acute': 1, 's.headache': 0.5, 's.fatigue': 0.5 },
    against: { 'f.rash': 1, 'dur.m1': 2, 's.neck_stiffness': 3 },
    ask: ['Is anyone at home or work similarly unwell?', 'Any rash, bleeding or severe headache?', 'Check temperature, throat and hydration.'],
  }),
  c('malaria', ['Malaria', 'मलेरिया', 'मलेरिया (हिवताप)'], {
    group: 'fever', cantMiss: true, aka: ['malaria'],
    anchors: ['s.fever'],
    for: { 's.fever': 2, 'f.chills': 2, 'f.intermittent': 2, 's.sweating': 1, 's.vomiting': 0.5, 's.headache': 0.5, 's.body_ache': 0.5, 'lab.platelets_low': 1 },
    against: { 's.runny_nose': 1, 'f.continuous': 1 },
    ask: ['Does the fever come in cycles with shivering and then sweating?', 'Recent travel or stay in a malaria area, or mosquito exposure?', 'Look for pallor and jaundice; feel for an enlarged spleen.'],
  }),
  c('dengue', ['Dengue', 'डेंगू', 'डेंग्यू'], {
    group: 'fever', cantMiss: true, aka: ['dengue', 'dengue fever'],
    anchors: ['s.fever'],
    for: { 's.fever': 2, 's.body_ache': 1.5, 's.headache': 1, 'f.rash': 1.5, 's.vomiting': 1, 'dur.d1_3': 1, 'dur.d4_7': 1, 's.abd_pain': 0.5, 'lab.platelets_low': 3, 's.bleeding': 1.5 },
    against: { 's.runny_nose': 1 },
    ask: ['Any bleeding from the gums or nose, black stools, or severe stomach pain?', 'Pain behind the eyes or joint pains?', 'Check pulse, blood pressure, rash and signs of bleeding; ask about fluid intake and urine output.'],
  }),
  c('typhoid', ['Typhoid (enteric fever)', 'टाइफाइड', 'टायफॉईड'], {
    group: 'fever', aka: ['typhoid', 'enteric fever'],
    anchors: ['s.fever'],
    for: { 's.fever': 2, 'f.continuous': 1.5, 'dur.d4_7': 1.5, 'dur.w1_4': 1.5, 's.abd_pain': 1, 's.constipation': 1, 's.diarrhoea': 1, 's.headache': 0.5, 's.fatigue': 0.5, 's.appetite_loss': 0.5 },
    against: { 's.runny_nose': 1, 'dur.lt1d': 1.5 },
    ask: ['Has the fever been climbing day by day?', 'Any recent outside food or water, or someone at home with typhoid?', 'Check for abdominal tenderness and a coated tongue.'],
  }),
  c('uti', ['Urinary tract infection', 'मूत्र मार्ग का संक्रमण', 'मूत्रमार्गाचा संसर्ग'], {
    group: 'urinary', aka: ['uti', 'urinary tract infection', 'cystitis', 'urine infection'],
    anchors: ['s.burning_urine', 's.frequent_urine'],
    for: { 's.burning_urine': 3, 's.frequent_urine': 1.5, 's.fever': 1, 's.abd_pain': 0.5, 'sex.female': 1, 's.blood_urine': 1, 's.back_pain': 0.5 },
    against: { 's.cough': 0.5 },
    ask: ['Is there burning, urgency, or passing small amounts often?', 'Any fever, flank pain or blood in the urine?', 'Check for suprapubic and flank tenderness.'],
  }),
  c('pyelonephritis', ['Kidney infection (pyelonephritis)', 'गुर्दे का संक्रमण', 'मूत्रपिंडाचा संसर्ग'], {
    group: 'urinary', cantMiss: true, aka: ['pyelonephritis', 'kidney infection'],
    anchors: ['s.burning_urine', 's.back_pain'],
    for: { 's.back_pain': 1.5, 's.fever': 2, 'f.chills': 1, 's.burning_urine': 2, 's.vomiting': 0.5, 's.frequent_urine': 1, 'sex.female': 0.5 },
    against: { 'ex.movement': 1 },
    ask: ['Is the back or flank pain on one side, with fever and shivering?', 'Check for loin tenderness, pulse and blood pressure.'],
  }),
  c('pharyngitis', ['Sore throat or tonsillitis', 'गले का संक्रमण या टॉन्सिल', 'घशाचा संसर्ग किंवा टॉन्सिल'], {
    group: 'fever', aka: ['tonsillitis', 'pharyngitis', 'sore throat', 'throat infection'],
    anchors: ['s.sore_throat'],
    for: { 's.sore_throat': 3, 's.fever': 1.5, 'dur.acute': 1, 's.body_ache': 0.5, 's.headache': 0.5 },
    against: { 's.breathless': 1.5 },
    ask: ['Is it painful to swallow?', 'Any white patches, drooling or difficulty opening the mouth?', 'Examine the throat and neck glands.'],
  }),
  c('common_cold', ['Common cold or upper respiratory infection', 'सामान्य सर्दी-जुकाम', 'सर्दी-पडसे'], {
    group: 'fever', aka: ['common cold', 'cold', 'urti', 'upper respiratory tract infection', 'uri'],
    anchors: ['s.runny_nose', 's.sore_throat'],
    for: { 's.runny_nose': 2, 's.sore_throat': 1.5, 's.cough': 1, 's.fever': 0.5, 'dur.acute': 1.5, 's.sneezing': 1 },
    against: { 's.breathless': 2, 'dur.m1': 1 },
    ask: ['Is there a blocked or runny nose, sneezing and a mild sore throat?', 'Any breathlessness or high fever?'],
  }),
  c('allergic_rhinitis', ['Allergic rhinitis (hay fever)', 'एलर्जिक राइनाइटिस', 'ॲलर्जिक नासिकाशोथ'], {
    group: 'fever', aka: ['allergic rhinitis', 'hay fever'],
    anchors: ['s.sneezing', 's.runny_nose'],
    for: { 's.sneezing': 2, 's.runny_nose': 2, 's.itching': 1, 'dur.chronic': 1, 's.cough': 0.5, 'pmh.asthma': 0.5 },
    against: { 's.fever': 2 },
    ask: ['Are the symptoms seasonal or triggered by dust, smoke or pollen?', 'Any itchy or watery eyes?'],
  }),
  // ---- stomach and digestion ----
  c('gastroenteritis', ['Stomach infection (gastroenteritis)', 'पेट का संक्रमण (गैस्ट्रोएंटेराइटिस)', 'पोटाचा संसर्ग (जठरांत्रदाह)'], {
    group: 'abdomen', aka: ['gastroenteritis', 'stomach infection', 'food poisoning', 'diarrhoea', 'gastro'],
    anchors: ['s.diarrhoea'],
    for: { 's.diarrhoea': 2.5, 's.vomiting': 1.5, 's.abd_pain': 1.5, 'pc.cramping': 1, 's.fever': 1, 'dur.acute': 1, 's.nausea': 0.5 },
    against: { 's.blood_stool': 1, 'dur.chronic': 1.5 },
    ask: ['How many loose stools a day, and is there any blood?', 'Signs of dehydration: dry mouth, little urine, dizziness?', 'Anyone else who ate the same food is ill?'],
  }),
  c('dysentery', ['Dysentery or bloody diarrhoea', 'पेचिश या खूनी दस्त', 'आव किंवा रक्ताचे जुलाब'], {
    group: 'abdomen', cantMiss: true, aka: ['dysentery', 'bloody diarrhoea', 'colitis'],
    anchors: ['s.blood_stool'],
    for: { 's.blood_stool': 2.5, 's.diarrhoea': 2, 's.abd_pain': 1, 's.fever': 1, 'pc.cramping': 0.5, 's.weight_loss': 0.5 },
    against: {},
    ask: ['How long has there been blood, and how much?', 'Any weight loss or a long history of loose stools?', 'Check hydration and abdominal tenderness.'],
  }),
  c('gastritis_pud', ['Gastritis or stomach ulcer', 'गैस्ट्राइटिस या पेट का अल्सर', 'जठरदाह किंवा पोटातील व्रण'], {
    group: 'abdomen', aka: ['gastritis', 'peptic ulcer', 'ulcer', 'pud', 'dyspepsia'],
    anchors: ['s.abd_pain', 's.acidity'],
    for: { 's.abd_pain': 2, 'pc.burning': 1.5, 'ex.eating': 1.5, 's.nausea': 1, 's.acidity': 1.5, 's.vomiting': 0.5, 'tob.current': 0.5, 'alc.regular': 1, 'rl.medicine': 0.5, 'ex.empty_stomach': 1.5, 'ex.spicy': 1, 'drug.nsaid': 1 },
    against: { 's.fever': 1, 's.weight_loss': 0.5 },
    ask: ['Is the pain in the upper middle stomach, worse on an empty stomach or after meals?', 'Any black stools or vomiting blood?', 'Painkiller, alcohol or tobacco use?'],
  }),
  c('appendicitis', ['Appendicitis', 'अपेंडिसाइटिस', 'अपेंडिक्सचा दाह'], {
    group: 'abdomen', cantMiss: true, aka: ['appendicitis', 'appendix'],
    anchors: ['s.abd_pain'],
    for: { 's.abd_pain': 2, 'pain.constant': 1, 's.vomiting': 1.5, 's.nausea': 1, 's.fever': 1, 'ex.movement': 1.5, 'pain.sev7': 1, 'dur.lt1d': 1.5, 'dur.d1_3': 1, 'pain.gradual': 0.5 },
    against: { 's.diarrhoea': 1, 'dur.chronic': 2 },
    ask: ['Did the pain start around the navel and move to the lower right?', 'Is it worse on moving, coughing or walking?', 'Examine for right lower abdominal tenderness and guarding.'],
  }),
  c('biliary', ['Gallstones or gallbladder pain', 'पित्त की पथरी या पित्ताशय का दर्द', 'पित्ताशयातील खडे किंवा पित्ताशयाचे दुखणे'], {
    group: 'abdomen', aka: ['gallstones', 'gallbladder', 'biliary colic', 'cholecystitis'],
    anchors: ['s.abd_pain'],
    for: { 's.abd_pain': 2, 'ex.eating': 2, 's.nausea': 1, 's.vomiting': 1, 'pain.radiates': 1, 'sex.female': 1, 'age.mid': 1, 'pc.cramping': 0.5, 's.fever': 0.5, 's.jaundice': 1, 's.ruq': 2.5, 'ex.fatty': 1.5 },
    against: { 's.diarrhoea': 1 },
    ask: ['Does the pain come after fatty meals, in the upper right abdomen or under the ribs?', 'Does it spread to the right shoulder?', 'Examine for right upper abdominal tenderness and jaundice.'],
  }),
  c('pancreatitis', ['Inflamed pancreas (pancreatitis)', 'अग्न्याशय की सूजन', 'स्वादुपिंडाचा दाह'], {
    group: 'abdomen', cantMiss: true, aka: ['pancreatitis', 'pancreas'],
    anchors: ['s.abd_pain'],
    for: { 's.abd_pain': 2, 's.vomiting': 1.5, 'pain.radiates': 1.5, 'alc.regular': 2, 'pain.sev7': 1.5, 'ex.eating': 1, 'rl.position': 0.5, 's.nausea': 0.5 },
    against: { 's.diarrhoea': 0.5 },
    ask: ['Is the pain severe in the upper abdomen going through to the back?', 'Heavy alcohol use or known gallstones?', 'Check pulse, blood pressure and abdominal tenderness.'],
  }),
  c('ibs', ['Irritable bowel syndrome', 'चिड़चिड़ा आंत्र सिंड्रोम (आईबीएस)', 'इरिटेबल बाऊल सिंड्रोम (आयबीएस)'], {
    group: 'abdomen', aka: ['ibs', 'irritable bowel syndrome'],
    anchors: ['s.abd_pain'],
    for: { 's.abd_pain': 2, 'pc.cramping': 1.5, 's.constipation': 1, 's.diarrhoea': 1, 'dur.chronic': 2, 'pain.comes_goes': 1.5, 'age.young': 0.5 },
    against: { 's.weight_loss': 2, 's.blood_stool': 2, 's.fever': 1, 'age.old': 1 },
    ask: ['Is the pain relieved after passing stool, and has it come and gone for months?', 'Any weight loss, blood in stool or night-time symptoms? (these point away from IBS)'],
  }),
  c('constipation', ['Constipation', 'कब्ज', 'बद्धकोष्ठता'], {
    group: 'abdomen', aka: ['constipation'],
    anchors: ['s.constipation'],
    for: { 's.constipation': 3, 's.abd_pain': 1, 'pc.cramping': 0.5, 'dur.chronic': 1 },
    against: { 's.vomiting': 1.5, 's.weight_loss': 1, 's.blood_stool': 1 },
    ask: ['How often are stools passed, and how hard?', 'Diet, water intake and any new medicines?'],
  }),
  c('renal_colic', ['Kidney or ureter stone', 'गुर्दे या मूत्रवाहिनी की पथरी', 'मूत्रपिंड किंवा मूत्रवाहिनीतील खडा'], {
    group: 'urinary', aka: ['kidney stone', 'renal colic', 'ureteric stone', 'urolithiasis', 'stone'],
    anchors: ['s.abd_pain', 's.back_pain', 's.blood_urine'],
    for: { 's.abd_pain': 1, 's.back_pain': 1.5, 'pc.cramping': 1.5, 'pain.radiates': 2, 's.vomiting': 1, 's.blood_urine': 2, 'pain.sev7': 2, 'pain.comes_goes': 1, 's.burning_urine': 0.5 },
    against: { 'ex.movement': 1.5, 'rl.position': 1 },
    ask: ['Is the pain severe, in waves, from the side of the back towards the groin?', 'Does the person keep moving because they cannot get comfortable?', 'Any blood in the urine, fever or past stones?'],
  }),
  c('hepatitis', ['Jaundice or liver inflammation (hepatitis)', 'पीलिया या लिवर की सूजन (हेपेटाइटिस)', 'कावीळ किंवा यकृताचा दाह (हिपॅटायटिस)'], {
    group: 'abdomen', cantMiss: true, aka: ['hepatitis', 'jaundice', 'liver inflammation'],
    anchors: ['s.jaundice'],
    for: { 's.jaundice': 3, 's.fatigue': 1, 's.abd_pain': 1, 's.nausea': 1, 's.vomiting': 1, 's.fever': 1, 's.appetite_loss': 1, 'alc.regular': 1, 'lab.liver_high': 3 },
    against: {},
    ask: ['Any yellow eyes, dark urine or pale stools?', 'Alcohol, new medicines, or contaminated food or water?', 'Check for jaundice, liver size and abdominal tenderness.'],
  }),
  // ---- head and nerves ----
  c('tension_headache', ['Tension-type headache', 'तनाव वाला सिर दर्द', 'ताणामुळे होणारी डोकेदुखी'], {
    group: 'head', aka: ['tension headache', 'tension-type headache', 'stress headache'],
    anchors: ['s.headache'],
    for: { 's.headache': 2, 'h.both_sides': 1.5, 'h.all_over': 1, 'pc.dull': 1.5, 'pc.pressure': 1, 'pain.sev_mild': 1, 'rl.rest': 1, 'rl.medicine': 0.5, 'pain.gradual': 0.5 },
    against: { 'h.vision_vomit': 2, 'pain.sudden': 2, 's.fever': 1.5, 's.neck_stiffness': 3 },
    ask: ['Is it a band-like or pressing pain, worse with stress, poor sleep or long screen time?', 'Any vomiting, vision change or fever?'],
  }),
  c('migraine', ['Migraine', 'माइग्रेन', 'मायग्रेन'], {
    group: 'head', aka: ['migraine'],
    anchors: ['s.headache'],
    for: { 's.headache': 2, 'h.one_side': 2.5, 'a.nausea': 1.5, 's.nausea': 1, 's.vomiting': 1, 'h.vision_vomit': 1.5, 'pain.comes_goes': 1.5, 'pc.dull': 0.5, 'sex.female': 0.5, 'age.young': 1, 's.photophobia': 1.5 },
    against: { 'pain.sudden': 1, 's.fever': 1.5, 's.neck_stiffness': 3 },
    ask: ['Is the headache throbbing on one side, with nausea and discomfort from light or noise?', 'Any warning signs before it starts, and any family history?'],
  }),
  c('sinusitis', ['Sinusitis', 'साइनस का संक्रमण', 'सायनसचा संसर्ग'], {
    group: 'head', aka: ['sinusitis', 'sinus'],
    anchors: ['s.facial_pain', 's.headache'],
    for: { 's.facial_pain': 2.5, 's.headache': 1.5, 's.runny_nose': 1.5, 's.fever': 1, 'ex.movement': 0.5, 'dur.d4_7': 0.5 },
    against: { 'pain.sudden': 1 },
    ask: ['Is there pressure over the cheeks or forehead, worse on bending forward, with nasal blockage or discharge?', 'Examine for sinus tenderness.'],
  }),
  c('meningitis', ['Meningitis (infection around the brain)', 'मस्तिष्क की झिल्ली का संक्रमण (मेनिन्जाइटिस)', 'मेंदूच्या आवरणाचा संसर्ग (मेनिंजायटीस)'], {
    group: 'head', cantMiss: true, aka: ['meningitis', 'encephalitis'],
    anchors: ['s.neck_stiffness', 's.headache'],
    for: { 's.headache': 1.5, 's.fever': 2.5, 's.neck_stiffness': 3, 's.vomiting': 1, 'h.vision_vomit': 1, 'f.rash': 1.5, 's.photophobia': 1.5, 'prog.worse': 1 },
    against: {},
    ask: ['Any stiff neck, sensitivity to light, confusion or drowsiness?', 'Any rash that does not fade on pressing?', 'Check temperature, neck stiffness, level of alertness and rash.'],
  }),
  c('sah', ['Sudden severe headache (possible bleed around the brain)', 'अचानक तेज़ सिर दर्द (मस्तिष्क में रक्तस्राव की आशंका)', 'अचानक तीव्र डोकेदुखी (मेंदूभोवती रक्तस्रावाची शक्यता)'], {
    group: 'head', cantMiss: true, aka: ['subarachnoid haemorrhage', 'subarachnoid hemorrhage', 'sah', 'thunderclap headache', 'brain bleed'],
    anchors: ['s.headache'],
    for: { 's.headache': 1.5, 'pain.sudden': 3, 'pain.sev8': 3, 's.vomiting': 1, 'h.vision_vomit': 1, 'a.nausea': 0.5, 's.neck_stiffness': 1.5, 's.faint': 1.5 },
    against: { 'pain.gradual': 2, 'pain.sev_mild': 2 },
    ask: ['Did it reach its worst within a minute, like a thunderclap, and is it the worst headache of their life?', 'Any fainting, neck stiffness or weakness?', 'Check alertness, pupils, neck stiffness and limb strength.'],
  }),
  c('hypertension_symptoms', ['High blood pressure related symptoms', 'उच्च रक्तचाप से जुड़े लक्षण', 'उच्च रक्तदाबाशी संबंधित लक्षणे'], {
    group: 'head', aka: ['hypertension', 'high blood pressure', 'hypertensive'],
    anchors: ['pmh.hypertension'],
    for: { 'pmh.hypertension': 2, 's.headache': 1, 'h.all_over': 0.5, 's.dizziness': 1, 'age.ge50': 1, 'fam.hypertension': 0.5, 's.palpitations': 0.5, 'h.vision_vomit': 1 },
    against: {},
    ask: ['Is the blood pressure treated and are tablets being taken regularly?', 'Check blood pressure in both arms.'],
  }),
  c('stroke', ['Stroke or mini-stroke (TIA)', 'स्ट्रोक या मिनी-स्ट्रोक', 'स्ट्रोक किंवा मिनी-स्ट्रोक'], {
    group: 'head', cantMiss: true, aka: ['stroke', 'tia', 'transient ischaemic attack', 'cva', 'cerebrovascular accident', 'paralysis'],
    anchors: ['e.stroke', 'n.weakness', 's.facial_droop', 's.slurred'],
    for: { 'e.stroke': 4, 'n.weakness': 2.5, 'n.numbness': 2, 's.slurred': 3, 's.facial_droop': 3, 's.dizziness': 1, 'pmh.hypertension': 1, 'pmh.diabetes': 1, 'age.ge50': 1.5, 'pain.sudden': 1, 'pmh.heart': 1 },
    against: {},
    ask: ['When exactly did the weakness, speech change or face droop start?', 'Check face, arm and leg strength, speech and blood pressure; this needs urgent assessment.'],
  }),
  c('epilepsy', ['Seizure or epilepsy', 'दौरे या मिर्गी', 'झटके किंवा आकडी'], {
    group: 'head', cantMiss: true, aka: ['epilepsy', 'seizure', 'fits', 'convulsion'],
    anchors: ['s.seizure', 'pmh.epilepsy'],
    for: { 's.seizure': 3, 'pmh.epilepsy': 2.5, 's.faint': 1, 's.dizziness': 0.5 },
    against: {},
    ask: ['What happened before, during and after the episode, and how long did it last?', 'Is the person on anti-seizure medicine and were doses missed?'],
  }),
  // ---- back, bones and joints ----
  c('mechanical_back_pain', ['Muscle or ligament back pain (mechanical back pain)', 'मांसपेशी या लिगामेंट का पीठ दर्द', 'स्नायू किंवा अस्थिबंधनाचे पाठदुखी'], {
    group: 'back', aka: ['mechanical back pain', 'muscle strain', 'back strain', 'lumbago', 'back pain'],
    anchors: ['s.back_pain'],
    for: { 's.back_pain': 2.5, 'ex.movement': 2, 'rl.rest': 1.5, 'pc.dull': 1, 'back.injury': 1.5, 'pain.gradual': 0.5, 'age.mid': 0.5 },
    against: { 'back.bladder': 3, 'back.leg_numb': 1.5, 's.fever': 1, 's.weight_loss': 1.5, 'pain.radiates': 1.5, 'n.numbness': 1 },
    ask: ['Is the pain worse with bending or lifting, and eased by rest?', 'Any heavy lifting, long sitting or a recent strain?', 'Examine the spine, muscle spasm and straight leg raising.'],
  }),
  c('disc_sciatica', ['Slipped disc or sciatica', 'डिस्क खिसकना या साइटिका', 'डिस्क सरकणे किंवा सायटिका'], {
    group: 'back', aka: ['disc prolapse', 'slipped disc', 'sciatica', 'radiculopathy', 'pid'],
    anchors: ['s.back_pain'],
    for: { 's.back_pain': 2, 'back.leg_numb': 3, 'pain.radiates': 2, 'ex.movement': 1, 'pc.sharp': 1, 'pc.burning': 1, 'age.young': 0.5, 'age.mid': 0.5, 'n.numbness': 1.5 },
    against: { 'back.bladder': 1 },
    ask: ['Does the pain shoot down the leg below the knee, with tingling or numbness?', 'Any weakness in the foot or leg?', 'Examine straight leg raising and leg power and sensation.'],
  }),
  c('cauda_equina', ['Serious pressure on the spinal nerves (cauda equina)', 'रीढ़ की नसों पर गंभीर दबाव', 'पाठीच्या मज्जातंतूंवर गंभीर दाब'], {
    group: 'back', cantMiss: true, aka: ['cauda equina', 'cauda equina syndrome', 'nerve compression', 'spinal cord compression'],
    anchors: ['back.bladder'],
    for: { 's.back_pain': 1.5, 'back.bladder': 4, 'back.leg_numb': 3, 'n.numbness': 1.5, 'n.weakness': 1.5 },
    against: {},
    ask: ['Any new difficulty passing urine or stool, or numbness around the groin or buttocks?', 'Check leg power, sensation and anal tone as appropriate; this needs urgent assessment.'],
  }),
  c('vertebral_fracture', ['Spinal bone injury or fracture', 'रीढ़ की हड्डी में चोट या फ्रैक्चर', 'मणक्याला इजा किंवा फ्रॅक्चर'], {
    group: 'back', cantMiss: true, aka: ['vertebral fracture', 'spine fracture', 'compression fracture'],
    anchors: ['back.injury'],
    for: { 'back.injury': 3, 's.injury': 1.5, 'pain.sev7': 1.5, 'age.old': 1.5, 'ex.movement': 1, 's.back_pain': 1 },
    against: {},
    ask: ['What was the injury or fall, and from what height?', 'Is there tenderness over the spine, or any weakness or numbness?'],
  }),
  c('spine_infection', ['Spine infection or spinal TB', 'रीढ़ की हड्डी का संक्रमण या स्पाइनल टीबी', 'पाठीच्या मणक्याचा संसर्ग किंवा स्पाइनल टीबी'], {
    group: 'back', cantMiss: true, aka: ['spinal tb', 'spine infection', 'discitis', 'osteomyelitis', 'pott'],
    anchors: ['s.back_pain'],
    for: { 's.back_pain': 1.5, 's.fever': 1.5, 's.weight_loss': 1.5, 's.night_sweats': 1.5, 'dur.chronic': 1, 'pmh.tb': 1.5, 'n.weakness': 1.5 },
    against: { 'back.injury': 1.5, 'ex.movement': 0.5 },
    ask: ['Is the pain present at night and at rest, with weight loss or fever?', 'Any past TB or contact with TB?'],
  }),
  c('osteoarthritis', ['Osteoarthritis (wear-and-tear joint pain)', 'ऑस्टियोआर्थराइटिस (जोड़ों की घिसावट)', 'ऑस्टिओआर्थरायटिस (सांध्यांची झीज)'], {
    group: 'joints', aka: ['osteoarthritis', 'oa', 'knee arthritis', 'wear and tear'],
    anchors: ['s.joint_pain'],
    for: { 's.joint_pain': 2.5, 'ex.movement': 1.5, 'dur.chronic': 1.5, 'age.ge50': 1.5, 'rl.rest': 1, 's.stiffness': 1, 'pain.on_activity': 1 },
    against: { 's.fever': 1, 's.rash': 1, 'age.child': 2 },
    ask: ['Is the pain worse on climbing stairs or standing, and is morning stiffness brief?', 'Any previous knee injury, or being overweight?', 'Examine for swelling, warmth, crepitus and range of movement.'],
  }),
  c('inflammatory_arthritis', ['Inflammatory arthritis (rheumatoid arthritis or gout)', 'सूजन वाला गठिया (रूमेटाइड या गाउट)', 'दाहक संधिवात (रूमॅटॉइड किंवा गाउट)'], {
    group: 'joints', aka: ['rheumatoid arthritis', 'gout', 'inflammatory arthritis', 'ra', 'arthritis'],
    anchors: ['s.joint_pain'],
    for: { 's.joint_pain': 2, 's.swelling': 2, 's.stiffness': 1.5, 'dur.w1_4': 1, 'dur.m1': 1, 's.fatigue': 0.5, 's.fever': 0.5, 'pain.sudden': 1, 'sex.female': 0.5, 'alc.regular': 0.5 },
    against: {},
    ask: ['Is the stiffness long in the morning, and are several small joints involved on both sides?', 'Is one joint suddenly hot, red and very painful?', 'Examine for joint swelling, warmth and redness.'],
  }),
  // ---- general, blood and hormones ----
  c('anaemia', ['Anaemia (low blood count)', 'खून की कमी (एनीमिया)', 'रक्ताल्पता (ॲनिमिया)'], {
    group: 'general', aka: ['anaemia', 'anemia', 'low hemoglobin', 'iron deficiency'],
    anchors: ['s.fatigue', 's.pallor', 'lab.hb_low'],
    for: { 's.fatigue': 2, 's.dizziness': 1.5, 's.breathless': 0.5, 's.palpitations': 1, 'lab.hb_low': 3, 'sex.female': 1, 's.pallor': 1.5, 's.appetite_loss': 0.5 },
    against: {},
    ask: ['Any heavy periods, black stools or poor diet?', 'Look for pallor of the eyes, tongue and nails.'],
  }),
  c('diabetes', ['Diabetes or high blood sugar', 'मधुमेह या ज़्यादा शुगर', 'मधुमेह किंवा जास्त साखर'], {
    group: 'general', aka: ['diabetes', 'diabetes mellitus', 'high sugar', 'hyperglycaemia'],
    anchors: ['s.thirst', 's.frequent_urine', 'pmh.diabetes', 'lab.glucose_high'],
    for: { 's.frequent_urine': 1.5, 's.thirst': 1.5, 's.fatigue': 0.5, 's.weight_loss': 1, 'pmh.diabetes': 2, 'fam.diabetes': 1.5, 'lab.glucose_high': 3 },
    against: {},
    ask: ['Is the person known to have diabetes, and are tablets or insulin being taken regularly?', 'Any increased thirst, passing urine often or weight loss?', 'Check for foot problems and signs of dehydration.'],
  }),
  c('hypothyroidism', ['Underactive thyroid (hypothyroidism)', 'थायरॉइड की कमी (हाइपोथायरायडिज़्म)', 'थायरॉईडची कमतरता (हायपोथायरॉईडिझम)'], {
    group: 'general', aka: ['hypothyroidism', 'thyroid', 'underactive thyroid'],
    anchors: ['pmh.thyroid', 'lab.tsh_high'],
    for: { 's.fatigue': 1.5, 's.weight_gain': 1.5, 'pmh.thyroid': 2, 's.constipation': 1, 'lab.tsh_high': 3, 'sex.female': 0.5 },
    against: {},
    ask: ['Any feeling cold, dry skin, hair loss or slow thinking?', 'Is the person on thyroid medicine and taking it regularly?'],
  }),
  c('allergic_skin', ['Allergic skin reaction (hives or rash)', 'एलर्जी से त्वचा पर चकत्ते', 'ॲलर्जीमुळे त्वचेवर पुरळ'], {
    group: 'general', aka: ['urticaria', 'hives', 'allergic reaction', 'rash', 'dermatitis', 'allergic dermatitis'],
    anchors: ['s.rash', 's.itching'],
    for: { 's.rash': 2.5, 's.itching': 2, 's.swelling': 1, 'dur.acute': 1, 'allergy.reported': 1 },
    against: { 's.fever': 1.5 },
    ask: ['Did it start after a new food, medicine or contact?', 'Any swelling of lips, face or throat, or difficulty breathing? (this is an emergency)', 'Examine the skin and check breathing.'],
  }),
  c('anxiety', ['Anxiety-related symptoms', 'चिंता से जुड़े लक्षण', 'चिंतेशी संबंधित लक्षणे'], {
    group: 'general', aka: ['anxiety', 'panic attack'],
    anchors: ['s.palpitations', 's.dizziness'],
    for: { 's.palpitations': 2, 's.dizziness': 1, 's.chest_pain': 0.5, 'a.sweating': 0.5, 's.breathless': 0.5, 'dur.chronic': 1, 'age.young': 1, 'pain.comes_goes': 1 },
    against: { 'ex.exertion': 1.5, 'age.old': 1, 'pmh.heart': 1.5 },
    ask: ['Do the episodes come with worry, fear or stress, and settle by themselves?', 'Any heart disease, thyroid problem or heavy caffeine use?', 'Check pulse and blood pressure.'],
  }),
];
