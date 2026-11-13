# Possible conditions (decision support) v1: clinician review and sign-off

Generated from `server/config/conditions.v1.js` by `node server/scripts/export-conditions.js`. Do not edit by hand; send comments and edit the file.

**Status:** draft: awaiting clinician review. The 48 entries were written by the developers from general medical teaching. **No clinician has reviewed them.** The Hindi and Marathi names have not been checked by a native speaker.

## What the feature does

- After the patient submits, the doctor's Summary tab shows a short ranked list of conditions to consider, each with what fits, what argues against it or is missing, and what to ask or check at the bedside. For a patient still answering it shows a live list from the answers so far.
- It is **decision support for the doctor only**. It is never shown to the patient, to staff, in the patient's recap, in the saved summary or in what is sent to the hospital system. It makes no diagnosis, and suggests no treatment, doses or tests.
- A condition is listed only if the patient has at least one of its "anchor" features, its score is at least 3, and the score is at least 25% of the most the entry could score. At most 6 are shown, plus up to two "important not to miss" conditions even if they rank lower.
- The wording "stronger, moderate or weaker fit" shows how much of the picture the patient reported, not how likely the condition is. A short interview gives weaker fits.
- Features come from the patient's answers to the structured questions, from symptoms found in their own words (including answers to questions written by the AI interviewer), and from out-of-range lab flags in their files. Optionally Gemini suggests more conditions; its reply is checked and a reply that recommends treatment or tests, or states a diagnosis as certain, is discarded.

## Questions for the reviewer

1. Which common outpatient conditions are missing? Which listed ones should be removed?
2. Are the features and weights sensible for each entry? Which single feature should count most? Which feature should rule a condition out?
3. Is each "important not to miss" flag right? Should others be flagged (or these unflagged)?
4. Are the "ask or check" points correct, safe and useful? Is anything unsafe or misleading?
5. Is the threshold for showing a condition too low (too many) or too high (too few)? Is "stronger, moderate, weaker fit" the right wording?
6. Are the Hindi and Marathi condition names right and natural?
7. For which patients (for example children or pregnant women) should the list be hidden or changed?

## Conditions

### Heart attack or angina (acute coronary syndrome) (important not to miss)

- **Id:** `acs` · **Group:** chest
- **Hindi:** दिल का दौरा या एंजाइना · **Marathi:** हृदयविकाराचा झटका किंवा अँजायना
- **Needs at least one of:** s.chest_pain
- **Fits (feature, weight):** s.chest_pain (2), pc.pressure (2), a.sweating (2), s.sweating (1), a.breathlessness (1.5), pain.radiates (1.5), ex.exertion (2), pain.on_activity (1.5), rl.rest (1), a.nausea (1), age.ge50 (1.5), pmh.heart (1), pmh.diabetes (1), pmh.hypertension (1), tob.current (1), fam.heart (1), pain.sudden (1), e.chest (2)
- **Against (feature, weight):** ex.movement (1.5), ex.deep_breath (1.5), pc.sharp (1), age.child (3)
- **Ask or check:** Does the pain spread to the arm, jaw or back, and how long does an episode last? / Is it brought on by effort and eased by rest? / Check pulse, blood pressure and heart sounds; look for sweating or pallor.
- **Other names the AI may use:** acs, heart attack, angina, myocardial infarction, coronary, unstable angina, mi

### Chest wall (muscle or rib) pain

- **Id:** `msk_chest` · **Group:** chest
- **Hindi:** छाती की दीवार (मांसपेशी या पसली) का दर्द · **Marathi:** छातीच्या भिंतीचे (स्नायू किंवा बरगडी) दुखणे
- **Needs at least one of:** s.chest_pain
- **Fits (feature, weight):** s.chest_pain (2), ex.movement (2), ex.deep_breath (1), pc.sharp (1.5), rl.position (1), pain.constant (0.5), age.young (1), pain.gradual (0.5)
- **Against (feature, weight):** a.sweating (2), a.breathlessness (1), ex.exertion (1.5), pc.pressure (1)
- **Ask or check:** Is the pain worse on pressing the chest wall or on turning? / Any recent strain, cough or heavy lifting? / Examine for chest wall tenderness.
- **Other names the AI may use:** costochondritis, musculoskeletal chest pain, chest wall pain

### Acid reflux (GERD) or acidity

- **Id:** `gerd` · **Group:** chest
- **Hindi:** एसिड रिफ्लक्स या एसिडिटी · **Marathi:** ॲसिड रिफ्लक्स किंवा ॲसिडिटी
- **Needs at least one of:** s.chest_pain, s.acidity, s.abd_pain
- **Fits (feature, weight):** s.acidity (3), pc.burning (2), ex.eating (1.5), ex.lying (1.5), s.chest_pain (1), s.abd_pain (0.5), a.nausea (0.5), rl.medicine (0.5), tob.current (0.5)
- **Against (feature, weight):** ex.exertion (1.5), a.sweating (1.5)
- **Ask or check:** Is it worse after meals or when lying down? / Any sour taste or regurgitation? / Does an antacid help?
- **Other names the AI may use:** gerd, acid reflux, acidity, heartburn, reflux

### Blood clot in the lung (pulmonary embolism) (important not to miss)

- **Id:** `pe` · **Group:** chest
- **Hindi:** फेफड़े में खून का थक्का · **Marathi:** फुफ्फुसात रक्ताची गाठ
- **Needs at least one of:** s.breathless, s.chest_pain
- **Fits (feature, weight):** s.breathless (2), s.chest_pain (1), ex.deep_breath (1.5), pain.sudden (1.5), s.leg_swelling (2.5), s.blood_cough (1), s.palpitations (1), surgery.recent (1.5)
- **Against (feature, weight):** s.fever (1), s.runny_nose (1)
- **Ask or check:** Any swelling or pain in one leg, recent long travel, surgery or bed rest? / Was the breathlessness sudden? / Check oxygen saturation, pulse and respiratory rate; look at the legs.
- **Other names the AI may use:** pulmonary embolism, pe, lung clot

### Chest infection (pneumonia) (important not to miss)

- **Id:** `pneumonia` · **Group:** chest
- **Hindi:** फेफड़ों का संक्रमण (निमोनिया) · **Marathi:** फुफ्फुसाचा संसर्ग (न्यूमोनिया)
- **Needs at least one of:** s.cough
- **Fits (feature, weight):** s.cough (2), s.fever (2), s.breathless (1.5), ex.deep_breath (1), f.chills (1), cough.wet (1.5), s.blood_cough (0.5), age.old (0.5), s.chest_pain (0.5)
- **Against (feature, weight):** dur.m1 (1), s.runny_nose (0.5)
- **Ask or check:** Is the phlegm coloured, and is there pain on deep breathing? / Check temperature, respiratory rate, oxygen saturation and listen to the chest.
- **Other names the AI may use:** pneumonia, chest infection, lower respiratory tract infection, lrti

### Tuberculosis (TB) (important not to miss)

- **Id:** `tb` · **Group:** chest
- **Hindi:** क्षय रोग (टीबी) · **Marathi:** क्षयरोग (टीबी)
- **Needs at least one of:** s.cough
- **Fits (feature, weight):** s.cough (2), dur.chronic (2), s.weight_loss (1.5), s.night_sweats (1.5), s.fever (1), s.blood_cough (1.5), pmh.tb (1.5), s.fatigue (0.5), s.appetite_loss (1), tob.current (0.5)
- **Against (feature, weight):** dur.acute (2)
- **Ask or check:** Has the cough lasted more than two weeks? / Any contact with someone who has TB, or past TB treatment? / Any weight loss, night sweats or blood in the sputum?
- **Other names the AI may use:** tuberculosis, tb, pulmonary tuberculosis

### Asthma

- **Id:** `asthma` · **Group:** chest
- **Hindi:** दमा (अस्थमा) · **Marathi:** दमा (अस्थमा)
- **Needs at least one of:** s.wheeze, s.breathless
- **Fits (feature, weight):** s.wheeze (3), s.breathless (2), pmh.asthma (2), cough.dry (1), s.cough (1), ex.exertion (0.5), s.sneezing (0.5)
- **Against (feature, weight):** s.fever (1), s.leg_swelling (1)
- **Ask or check:** Is the breathlessness worse at night or with dust, cold or smoke? / Any past asthma, allergy or family history of it? / Listen for wheeze; check respiratory rate and oxygen saturation.
- **Other names the AI may use:** asthma, bronchial asthma, wheeze, reactive airway

### Long-term lung disease (COPD or chronic bronchitis)

- **Id:** `copd` · **Group:** chest
- **Hindi:** लंबे समय की फेफड़ों की बीमारी (सीओपीडी) · **Marathi:** दीर्घकालीन फुफ्फुसाचा आजार (सीओपीडी)
- **Needs at least one of:** s.cough, s.breathless
- **Fits (feature, weight):** s.cough (1.5), cough.wet (1), dur.chronic (1.5), tob.current (2), tob.past (1), age.ge50 (1), s.breathless (1.5), s.wheeze (1)
- **Against (feature, weight):** age.child (2), age.young (1)
- **Ask or check:** How many years has the person smoked or been exposed to smoke or dust? / Is the cough mostly in the morning with phlegm?
- **Other names the AI may use:** copd, chronic bronchitis, emphysema

### Heart failure (important not to miss)

- **Id:** `heart_failure` · **Group:** chest
- **Hindi:** हृदय की विफलता · **Marathi:** हृदय निकामी होणे
- **Needs at least one of:** s.breathless, s.leg_swelling
- **Fits (feature, weight):** s.breathless (2), s.leg_swelling (2.5), pmh.heart (1.5), ex.exertion (1), ex.lying (1), s.fatigue (1), age.old (1), pmh.hypertension (1), s.palpitations (0.5)
- **Against (feature, weight):** s.fever (1), age.child (2)
- **Ask or check:** Does the breathlessness get worse lying flat, or wake the person at night? / Any ankle swelling by evening? / Check pulse, blood pressure, neck veins, leg swelling and lung bases.
- **Other names the AI may use:** heart failure, congestive heart failure, chf, cardiac failure

### Viral fever or flu-like illness

- **Id:** `viral_fever` · **Group:** fever
- **Hindi:** वायरल बुखार या फ्लू जैसी बीमारी · **Marathi:** विषाणूजन्य ताप किंवा फ्लूसारखा आजार
- **Needs at least one of:** s.fever
- **Fits (feature, weight):** s.fever (2), s.body_ache (1.5), s.sore_throat (1), s.cough (1), s.runny_nose (1), dur.acute (1), s.headache (0.5), s.fatigue (0.5)
- **Against (feature, weight):** f.rash (1), dur.m1 (2), s.neck_stiffness (3)
- **Ask or check:** Is anyone at home or work similarly unwell? / Any rash, bleeding or severe headache? / Check temperature, throat and hydration.
- **Other names the AI may use:** viral fever, viral, flu, influenza, influenza-like illness

### Malaria (important not to miss)

- **Id:** `malaria` · **Group:** fever
- **Hindi:** मलेरिया · **Marathi:** मलेरिया (हिवताप)
- **Needs at least one of:** s.fever
- **Fits (feature, weight):** s.fever (2), f.chills (2), f.intermittent (2), s.sweating (1), s.vomiting (0.5), s.headache (0.5), s.body_ache (0.5), lab.platelets_low (1)
- **Against (feature, weight):** s.runny_nose (1), f.continuous (1)
- **Ask or check:** Does the fever come in cycles with shivering and then sweating? / Recent travel or stay in a malaria area, or mosquito exposure? / Look for pallor and jaundice; feel for an enlarged spleen.
- **Other names the AI may use:** malaria

### Dengue (important not to miss)

- **Id:** `dengue` · **Group:** fever
- **Hindi:** डेंगू · **Marathi:** डेंग्यू
- **Needs at least one of:** s.fever
- **Fits (feature, weight):** s.fever (2), s.body_ache (1.5), s.headache (1), f.rash (1.5), s.vomiting (1), dur.d1_3 (1), dur.d4_7 (1), s.abd_pain (0.5), lab.platelets_low (3), s.bleeding (1.5)
- **Against (feature, weight):** s.runny_nose (1)
- **Ask or check:** Any bleeding from the gums or nose, black stools, or severe stomach pain? / Pain behind the eyes or joint pains? / Check pulse, blood pressure, rash and signs of bleeding; ask about fluid intake and urine output.
- **Other names the AI may use:** dengue, dengue fever

### Typhoid (enteric fever)

- **Id:** `typhoid` · **Group:** fever
- **Hindi:** टाइफाइड · **Marathi:** टायफॉईड
- **Needs at least one of:** s.fever
- **Fits (feature, weight):** s.fever (2), f.continuous (1.5), dur.d4_7 (1.5), dur.w1_4 (1.5), s.abd_pain (1), s.constipation (1), s.diarrhoea (1), s.headache (0.5), s.fatigue (0.5), s.appetite_loss (0.5)
- **Against (feature, weight):** s.runny_nose (1), dur.lt1d (1.5)
- **Ask or check:** Has the fever been climbing day by day? / Any recent outside food or water, or someone at home with typhoid? / Check for abdominal tenderness and a coated tongue.
- **Other names the AI may use:** typhoid, enteric fever

### Urinary tract infection

- **Id:** `uti` · **Group:** urinary
- **Hindi:** मूत्र मार्ग का संक्रमण · **Marathi:** मूत्रमार्गाचा संसर्ग
- **Needs at least one of:** s.burning_urine, s.frequent_urine
- **Fits (feature, weight):** s.burning_urine (3), s.frequent_urine (1.5), s.fever (1), s.abd_pain (0.5), sex.female (1), s.blood_urine (1), s.back_pain (0.5)
- **Against (feature, weight):** s.cough (0.5)
- **Ask or check:** Is there burning, urgency, or passing small amounts often? / Any fever, flank pain or blood in the urine? / Check for suprapubic and flank tenderness.
- **Other names the AI may use:** uti, urinary tract infection, cystitis, urine infection

### Kidney infection (pyelonephritis) (important not to miss)

- **Id:** `pyelonephritis` · **Group:** urinary
- **Hindi:** गुर्दे का संक्रमण · **Marathi:** मूत्रपिंडाचा संसर्ग
- **Needs at least one of:** s.burning_urine, s.back_pain
- **Fits (feature, weight):** s.back_pain (1.5), s.fever (2), f.chills (1), s.burning_urine (2), s.vomiting (0.5), s.frequent_urine (1), sex.female (0.5)
- **Against (feature, weight):** ex.movement (1)
- **Ask or check:** Is the back or flank pain on one side, with fever and shivering? / Check for loin tenderness, pulse and blood pressure.
- **Other names the AI may use:** pyelonephritis, kidney infection

### Sore throat or tonsillitis

- **Id:** `pharyngitis` · **Group:** fever
- **Hindi:** गले का संक्रमण या टॉन्सिल · **Marathi:** घशाचा संसर्ग किंवा टॉन्सिल
- **Needs at least one of:** s.sore_throat
- **Fits (feature, weight):** s.sore_throat (3), s.fever (1.5), dur.acute (1), s.body_ache (0.5), s.headache (0.5)
- **Against (feature, weight):** s.breathless (1.5)
- **Ask or check:** Is it painful to swallow? / Any white patches, drooling or difficulty opening the mouth? / Examine the throat and neck glands.
- **Other names the AI may use:** tonsillitis, pharyngitis, sore throat, throat infection

### Common cold or upper respiratory infection

- **Id:** `common_cold` · **Group:** fever
- **Hindi:** सामान्य सर्दी-जुकाम · **Marathi:** सर्दी-पडसे
- **Needs at least one of:** s.runny_nose, s.sore_throat
- **Fits (feature, weight):** s.runny_nose (2), s.sore_throat (1.5), s.cough (1), s.fever (0.5), dur.acute (1.5), s.sneezing (1)
- **Against (feature, weight):** s.breathless (2), dur.m1 (1)
- **Ask or check:** Is there a blocked or runny nose, sneezing and a mild sore throat? / Any breathlessness or high fever?
- **Other names the AI may use:** common cold, cold, urti, upper respiratory tract infection, uri

### Allergic rhinitis (hay fever)

- **Id:** `allergic_rhinitis` · **Group:** fever
- **Hindi:** एलर्जिक राइनाइटिस · **Marathi:** ॲलर्जिक नासिकाशोथ
- **Needs at least one of:** s.sneezing, s.runny_nose
- **Fits (feature, weight):** s.sneezing (2), s.runny_nose (2), s.itching (1), dur.chronic (1), s.cough (0.5), pmh.asthma (0.5)
- **Against (feature, weight):** s.fever (2)
- **Ask or check:** Are the symptoms seasonal or triggered by dust, smoke or pollen? / Any itchy or watery eyes?
- **Other names the AI may use:** allergic rhinitis, hay fever, allergy

### Stomach infection (gastroenteritis)

- **Id:** `gastroenteritis` · **Group:** abdomen
- **Hindi:** पेट का संक्रमण (गैस्ट्रोएंटेराइटिस) · **Marathi:** पोटाचा संसर्ग (जठरांत्रदाह)
- **Needs at least one of:** s.diarrhoea
- **Fits (feature, weight):** s.diarrhoea (2.5), s.vomiting (1.5), s.abd_pain (1.5), pc.cramping (1), s.fever (1), dur.acute (1), s.nausea (0.5)
- **Against (feature, weight):** s.blood_stool (1), dur.chronic (1.5)
- **Ask or check:** How many loose stools a day, and is there any blood? / Signs of dehydration: dry mouth, little urine, dizziness? / Anyone else who ate the same food is ill?
- **Other names the AI may use:** gastroenteritis, stomach infection, food poisoning, diarrhoea, gastro

### Dysentery or bloody diarrhoea (important not to miss)

- **Id:** `dysentery` · **Group:** abdomen
- **Hindi:** पेचिश या खूनी दस्त · **Marathi:** आव किंवा रक्ताचे जुलाब
- **Needs at least one of:** s.blood_stool
- **Fits (feature, weight):** s.blood_stool (2.5), s.diarrhoea (2), s.abd_pain (1), s.fever (1), pc.cramping (0.5), s.weight_loss (0.5)
- **Against (feature, weight):** none
- **Ask or check:** How long has there been blood, and how much? / Any weight loss or a long history of loose stools? / Check hydration and abdominal tenderness.
- **Other names the AI may use:** dysentery, bloody diarrhoea, colitis

### Gastritis or stomach ulcer

- **Id:** `gastritis_pud` · **Group:** abdomen
- **Hindi:** गैस्ट्राइटिस या पेट का अल्सर · **Marathi:** जठरदाह किंवा पोटातील व्रण
- **Needs at least one of:** s.abd_pain, s.acidity
- **Fits (feature, weight):** s.abd_pain (2), pc.burning (1.5), ex.eating (1.5), s.nausea (1), s.acidity (1.5), s.vomiting (0.5), tob.current (0.5), alc.regular (1), rl.medicine (0.5)
- **Against (feature, weight):** s.fever (1), s.weight_loss (0.5)
- **Ask or check:** Is the pain in the upper middle stomach, worse on an empty stomach or after meals? / Any black stools or vomiting blood? / Painkiller, alcohol or tobacco use?
- **Other names the AI may use:** gastritis, peptic ulcer, ulcer, pud, dyspepsia

### Appendicitis (important not to miss)

- **Id:** `appendicitis` · **Group:** abdomen
- **Hindi:** अपेंडिसाइटिस · **Marathi:** अपेंडिक्सचा दाह
- **Needs at least one of:** s.abd_pain
- **Fits (feature, weight):** s.abd_pain (2), pain.constant (1), s.vomiting (1.5), s.nausea (1), s.fever (1), ex.movement (1.5), pain.sev7 (1), dur.lt1d (1.5), dur.d1_3 (1), pain.gradual (0.5)
- **Against (feature, weight):** s.diarrhoea (1), dur.chronic (2)
- **Ask or check:** Did the pain start around the navel and move to the lower right? / Is it worse on moving, coughing or walking? / Examine for right lower abdominal tenderness and guarding.
- **Other names the AI may use:** appendicitis, appendix

### Gallstones or gallbladder pain

- **Id:** `biliary` · **Group:** abdomen
- **Hindi:** पित्त की पथरी या पित्ताशय का दर्द · **Marathi:** पित्ताशयातील खडे किंवा पित्ताशयाचे दुखणे
- **Needs at least one of:** s.abd_pain
- **Fits (feature, weight):** s.abd_pain (2), ex.eating (2), s.nausea (1), s.vomiting (1), pain.radiates (1), sex.female (1), age.mid (1), pc.cramping (0.5), s.fever (0.5), s.jaundice (1)
- **Against (feature, weight):** s.diarrhoea (1)
- **Ask or check:** Does the pain come after fatty meals, in the upper right abdomen or under the ribs? / Does it spread to the right shoulder? / Examine for right upper abdominal tenderness and jaundice.
- **Other names the AI may use:** gallstones, gallbladder, biliary colic, cholecystitis

### Inflamed pancreas (pancreatitis) (important not to miss)

- **Id:** `pancreatitis` · **Group:** abdomen
- **Hindi:** अग्न्याशय की सूजन · **Marathi:** स्वादुपिंडाचा दाह
- **Needs at least one of:** s.abd_pain
- **Fits (feature, weight):** s.abd_pain (2), s.vomiting (1.5), pain.radiates (1.5), alc.regular (2), pain.sev7 (1.5), ex.eating (1), rl.position (0.5), s.nausea (0.5)
- **Against (feature, weight):** s.diarrhoea (0.5)
- **Ask or check:** Is the pain severe in the upper abdomen going through to the back? / Heavy alcohol use or known gallstones? / Check pulse, blood pressure and abdominal tenderness.
- **Other names the AI may use:** pancreatitis, pancreas

### Irritable bowel syndrome

- **Id:** `ibs` · **Group:** abdomen
- **Hindi:** चिड़चिड़ा आंत्र सिंड्रोम (आईबीएस) · **Marathi:** इरिटेबल बाऊल सिंड्रोम (आयबीएस)
- **Needs at least one of:** s.abd_pain
- **Fits (feature, weight):** s.abd_pain (2), pc.cramping (1.5), s.constipation (1), s.diarrhoea (1), dur.chronic (2), pain.comes_goes (1.5), age.young (0.5)
- **Against (feature, weight):** s.weight_loss (2), s.blood_stool (2), s.fever (1), age.old (1)
- **Ask or check:** Is the pain relieved after passing stool, and has it come and gone for months? / Any weight loss, blood in stool or night-time symptoms? (these point away from IBS)
- **Other names the AI may use:** ibs, irritable bowel syndrome

### Constipation

- **Id:** `constipation` · **Group:** abdomen
- **Hindi:** कब्ज · **Marathi:** बद्धकोष्ठता
- **Needs at least one of:** s.constipation
- **Fits (feature, weight):** s.constipation (3), s.abd_pain (1), pc.cramping (0.5), dur.chronic (1)
- **Against (feature, weight):** s.vomiting (1.5), s.weight_loss (1), s.blood_stool (1)
- **Ask or check:** How often are stools passed, and how hard? / Diet, water intake and any new medicines?
- **Other names the AI may use:** constipation

### Kidney or ureter stone

- **Id:** `renal_colic` · **Group:** urinary
- **Hindi:** गुर्दे या मूत्रवाहिनी की पथरी · **Marathi:** मूत्रपिंड किंवा मूत्रवाहिनीतील खडा
- **Needs at least one of:** s.abd_pain, s.back_pain, s.blood_urine
- **Fits (feature, weight):** s.abd_pain (1), s.back_pain (1.5), pc.cramping (1.5), pain.radiates (2), s.vomiting (1), s.blood_urine (2), pain.sev7 (2), pain.comes_goes (1), s.burning_urine (0.5)
- **Against (feature, weight):** ex.movement (1.5), rl.position (1)
- **Ask or check:** Is the pain severe, in waves, from the side of the back towards the groin? / Does the person keep moving because they cannot get comfortable? / Any blood in the urine, fever or past stones?
- **Other names the AI may use:** kidney stone, renal colic, ureteric stone, urolithiasis, stone

### Jaundice or liver inflammation (hepatitis) (important not to miss)

- **Id:** `hepatitis` · **Group:** abdomen
- **Hindi:** पीलिया या लिवर की सूजन (हेपेटाइटिस) · **Marathi:** कावीळ किंवा यकृताचा दाह (हिपॅटायटिस)
- **Needs at least one of:** s.jaundice
- **Fits (feature, weight):** s.jaundice (3), s.fatigue (1), s.abd_pain (1), s.nausea (1), s.vomiting (1), s.fever (1), s.appetite_loss (1), alc.regular (1), lab.liver_high (3)
- **Against (feature, weight):** none
- **Ask or check:** Any yellow eyes, dark urine or pale stools? / Alcohol, new medicines, or contaminated food or water? / Check for jaundice, liver size and abdominal tenderness.
- **Other names the AI may use:** hepatitis, jaundice, liver, liver disease

### Tension-type headache

- **Id:** `tension_headache` · **Group:** head
- **Hindi:** तनाव वाला सिर दर्द · **Marathi:** ताणामुळे होणारी डोकेदुखी
- **Needs at least one of:** s.headache
- **Fits (feature, weight):** s.headache (2), h.both_sides (1.5), h.all_over (1), pc.dull (1.5), pc.pressure (1), pain.sev_mild (1), rl.rest (1), rl.medicine (0.5), pain.gradual (0.5)
- **Against (feature, weight):** h.vision_vomit (2), pain.sudden (2), s.fever (1.5), s.neck_stiffness (3)
- **Ask or check:** Is it a band-like or pressing pain, worse with stress, poor sleep or long screen time? / Any vomiting, vision change or fever?
- **Other names the AI may use:** tension headache, tension-type headache, stress headache

### Migraine

- **Id:** `migraine` · **Group:** head
- **Hindi:** माइग्रेन · **Marathi:** मायग्रेन
- **Needs at least one of:** s.headache
- **Fits (feature, weight):** s.headache (2), h.one_side (2.5), a.nausea (1.5), s.nausea (1), s.vomiting (1), h.vision_vomit (1.5), pain.comes_goes (1.5), pc.dull (0.5), sex.female (0.5), age.young (1), s.photophobia (1.5)
- **Against (feature, weight):** pain.sudden (1), s.fever (1.5), s.neck_stiffness (3)
- **Ask or check:** Is the headache throbbing on one side, with nausea and discomfort from light or noise? / Any warning signs before it starts, and any family history?
- **Other names the AI may use:** migraine

### Sinusitis

- **Id:** `sinusitis` · **Group:** head
- **Hindi:** साइनस का संक्रमण · **Marathi:** सायनसचा संसर्ग
- **Needs at least one of:** s.facial_pain, s.headache
- **Fits (feature, weight):** s.facial_pain (2.5), s.headache (1.5), s.runny_nose (1.5), s.fever (1), ex.movement (0.5), dur.d4_7 (0.5)
- **Against (feature, weight):** pain.sudden (1)
- **Ask or check:** Is there pressure over the cheeks or forehead, worse on bending forward, with nasal blockage or discharge? / Examine for sinus tenderness.
- **Other names the AI may use:** sinusitis, sinus

### Meningitis (infection around the brain) (important not to miss)

- **Id:** `meningitis` · **Group:** head
- **Hindi:** मस्तिष्क की झिल्ली का संक्रमण (मेनिन्जाइटिस) · **Marathi:** मेंदूच्या आवरणाचा संसर्ग (मेनिंजायटीस)
- **Needs at least one of:** s.neck_stiffness, s.headache
- **Fits (feature, weight):** s.headache (1.5), s.fever (2.5), s.neck_stiffness (3), s.vomiting (1), h.vision_vomit (1), f.rash (1.5), s.photophobia (1.5), prog.worse (1)
- **Against (feature, weight):** none
- **Ask or check:** Any stiff neck, sensitivity to light, confusion or drowsiness? / Any rash that does not fade on pressing? / Check temperature, neck stiffness, level of alertness and rash.
- **Other names the AI may use:** meningitis, encephalitis

### Sudden severe headache (possible bleed around the brain) (important not to miss)

- **Id:** `sah` · **Group:** head
- **Hindi:** अचानक तेज़ सिर दर्द (मस्तिष्क में रक्तस्राव की आशंका) · **Marathi:** अचानक तीव्र डोकेदुखी (मेंदूभोवती रक्तस्रावाची शक्यता)
- **Needs at least one of:** s.headache
- **Fits (feature, weight):** s.headache (1.5), pain.sudden (3), pain.sev8 (3), s.vomiting (1), h.vision_vomit (1), a.nausea (0.5), s.neck_stiffness (1.5), s.faint (1.5)
- **Against (feature, weight):** pain.gradual (2), pain.sev_mild (2)
- **Ask or check:** Did it reach its worst within a minute, like a thunderclap, and is it the worst headache of their life? / Any fainting, neck stiffness or weakness? / Check alertness, pupils, neck stiffness and limb strength.
- **Other names the AI may use:** subarachnoid haemorrhage, subarachnoid hemorrhage, sah, thunderclap headache, brain bleed

### High blood pressure related symptoms

- **Id:** `hypertension_symptoms` · **Group:** head
- **Hindi:** उच्च रक्तचाप से जुड़े लक्षण · **Marathi:** उच्च रक्तदाबाशी संबंधित लक्षणे
- **Needs at least one of:** pmh.hypertension
- **Fits (feature, weight):** pmh.hypertension (2), s.headache (1), h.all_over (0.5), s.dizziness (1), age.ge50 (1), fam.hypertension (0.5), s.palpitations (0.5), h.vision_vomit (1)
- **Against (feature, weight):** none
- **Ask or check:** Is the blood pressure treated and are tablets being taken regularly? / Check blood pressure in both arms.
- **Other names the AI may use:** hypertension, high blood pressure, hypertensive

### Stroke or mini-stroke (TIA) (important not to miss)

- **Id:** `stroke` · **Group:** head
- **Hindi:** स्ट्रोक या मिनी-स्ट्रोक · **Marathi:** स्ट्रोक किंवा मिनी-स्ट्रोक
- **Needs at least one of:** e.stroke, n.weakness, s.facial_droop, s.slurred
- **Fits (feature, weight):** e.stroke (4), n.weakness (2.5), n.numbness (2), s.slurred (3), s.facial_droop (3), s.dizziness (1), pmh.hypertension (1), pmh.diabetes (1), age.ge50 (1.5), pain.sudden (1), pmh.heart (1)
- **Against (feature, weight):** none
- **Ask or check:** When exactly did the weakness, speech change or face droop start? / Check face, arm and leg strength, speech and blood pressure; this needs urgent assessment.
- **Other names the AI may use:** stroke, tia, transient ischaemic attack, cva, cerebrovascular accident, paralysis

### Seizure or epilepsy (important not to miss)

- **Id:** `epilepsy` · **Group:** head
- **Hindi:** दौरे या मिर्गी · **Marathi:** झटके किंवा आकडी
- **Needs at least one of:** s.seizure, pmh.epilepsy
- **Fits (feature, weight):** s.seizure (3), pmh.epilepsy (2.5), s.faint (1), s.dizziness (0.5)
- **Against (feature, weight):** none
- **Ask or check:** What happened before, during and after the episode, and how long did it last? / Is the person on anti-seizure medicine and were doses missed?
- **Other names the AI may use:** epilepsy, seizure, fits, convulsion

### Muscle or ligament back pain (mechanical back pain)

- **Id:** `mechanical_back_pain` · **Group:** back
- **Hindi:** मांसपेशी या लिगामेंट का पीठ दर्द · **Marathi:** स्नायू किंवा अस्थिबंधनाचे पाठदुखी
- **Needs at least one of:** s.back_pain
- **Fits (feature, weight):** s.back_pain (2.5), ex.movement (2), rl.rest (1.5), pc.dull (1), back.injury (1.5), pain.gradual (0.5), age.mid (0.5)
- **Against (feature, weight):** back.bladder (3), back.leg_numb (1.5), s.fever (1), s.weight_loss (1.5)
- **Ask or check:** Is the pain worse with bending or lifting, and eased by rest? / Any heavy lifting, long sitting or a recent strain? / Examine the spine, muscle spasm and straight leg raising.
- **Other names the AI may use:** mechanical back pain, muscle strain, back strain, lumbago, back pain

### Slipped disc or sciatica

- **Id:** `disc_sciatica` · **Group:** back
- **Hindi:** डिस्क खिसकना या साइटिका · **Marathi:** डिस्क सरकणे किंवा सायटिका
- **Needs at least one of:** s.back_pain
- **Fits (feature, weight):** s.back_pain (2), back.leg_numb (3), pain.radiates (2), ex.movement (1), pc.sharp (1), pc.burning (1), age.young (0.5), age.mid (0.5)
- **Against (feature, weight):** back.bladder (1)
- **Ask or check:** Does the pain shoot down the leg below the knee, with tingling or numbness? / Any weakness in the foot or leg? / Examine straight leg raising and leg power and sensation.
- **Other names the AI may use:** disc prolapse, slipped disc, sciatica, radiculopathy, pid

### Serious pressure on the spinal nerves (cauda equina) (important not to miss)

- **Id:** `cauda_equina` · **Group:** back
- **Hindi:** रीढ़ की नसों पर गंभीर दबाव · **Marathi:** पाठीच्या मज्जातंतूंवर गंभीर दाब
- **Needs at least one of:** back.bladder
- **Fits (feature, weight):** s.back_pain (1.5), back.bladder (4), back.leg_numb (3), n.numbness (1.5), n.weakness (1.5)
- **Against (feature, weight):** none
- **Ask or check:** Any new difficulty passing urine or stool, or numbness around the groin or buttocks? / Check leg power, sensation and anal tone as appropriate; this needs urgent assessment.
- **Other names the AI may use:** cauda equina, cauda equina syndrome, nerve compression, spinal cord compression

### Spinal bone injury or fracture (important not to miss)

- **Id:** `vertebral_fracture` · **Group:** back
- **Hindi:** रीढ़ की हड्डी में चोट या फ्रैक्चर · **Marathi:** मणक्याला इजा किंवा फ्रॅक्चर
- **Needs at least one of:** back.injury
- **Fits (feature, weight):** back.injury (3), s.injury (1.5), pain.sev7 (1.5), age.old (1.5), ex.movement (1), s.back_pain (1)
- **Against (feature, weight):** none
- **Ask or check:** What was the injury or fall, and from what height? / Is there tenderness over the spine, or any weakness or numbness?
- **Other names the AI may use:** vertebral fracture, spine fracture, compression fracture

### Spine infection or spinal TB (important not to miss)

- **Id:** `spine_infection` · **Group:** back
- **Hindi:** रीढ़ की हड्डी का संक्रमण या स्पाइनल टीबी · **Marathi:** पाठीच्या मणक्याचा संसर्ग किंवा स्पाइनल टीबी
- **Needs at least one of:** s.back_pain
- **Fits (feature, weight):** s.back_pain (1.5), s.fever (1.5), s.weight_loss (1.5), s.night_sweats (1.5), dur.chronic (1), pmh.tb (1.5), n.weakness (1.5)
- **Against (feature, weight):** back.injury (1.5), ex.movement (0.5)
- **Ask or check:** Is the pain present at night and at rest, with weight loss or fever? / Any past TB or contact with TB?
- **Other names the AI may use:** spinal tb, spine infection, discitis, osteomyelitis, pott

### Osteoarthritis (wear-and-tear joint pain)

- **Id:** `osteoarthritis` · **Group:** joints
- **Hindi:** ऑस्टियोआर्थराइटिस (जोड़ों की घिसावट) · **Marathi:** ऑस्टिओआर्थरायटिस (सांध्यांची झीज)
- **Needs at least one of:** s.joint_pain
- **Fits (feature, weight):** s.joint_pain (2.5), ex.movement (1.5), dur.chronic (1.5), age.ge50 (1.5), rl.rest (1), s.stiffness (1), pain.on_activity (1)
- **Against (feature, weight):** s.fever (1), s.rash (1), age.child (2)
- **Ask or check:** Is the pain worse on climbing stairs or standing, and is morning stiffness brief? / Any previous knee injury, or being overweight? / Examine for swelling, warmth, crepitus and range of movement.
- **Other names the AI may use:** osteoarthritis, oa, knee arthritis, wear and tear

### Inflammatory arthritis (rheumatoid arthritis or gout)

- **Id:** `inflammatory_arthritis` · **Group:** joints
- **Hindi:** सूजन वाला गठिया (रूमेटाइड या गाउट) · **Marathi:** दाहक संधिवात (रूमॅटॉइड किंवा गाउट)
- **Needs at least one of:** s.joint_pain
- **Fits (feature, weight):** s.joint_pain (2), s.swelling (2), s.stiffness (1.5), dur.w1_4 (1), dur.m1 (1), s.fatigue (0.5), s.fever (0.5), pain.sudden (1), sex.female (0.5), alc.regular (0.5)
- **Against (feature, weight):** none
- **Ask or check:** Is the stiffness long in the morning, and are several small joints involved on both sides? / Is one joint suddenly hot, red and very painful? / Examine for joint swelling, warmth and redness.
- **Other names the AI may use:** rheumatoid arthritis, gout, inflammatory arthritis, ra, arthritis

### Anaemia (low blood count)

- **Id:** `anaemia` · **Group:** general
- **Hindi:** खून की कमी (एनीमिया) · **Marathi:** रक्ताल्पता (ॲनिमिया)
- **Needs at least one of:** s.fatigue, s.pallor, lab.hb_low
- **Fits (feature, weight):** s.fatigue (2), s.dizziness (1.5), s.breathless (0.5), s.palpitations (1), lab.hb_low (3), sex.female (1), s.pallor (1.5), s.appetite_loss (0.5)
- **Against (feature, weight):** none
- **Ask or check:** Any heavy periods, black stools or poor diet? / Look for pallor of the eyes, tongue and nails.
- **Other names the AI may use:** anaemia, anemia, low hemoglobin, iron deficiency

### Diabetes or high blood sugar

- **Id:** `diabetes` · **Group:** general
- **Hindi:** मधुमेह या ज़्यादा शुगर · **Marathi:** मधुमेह किंवा जास्त साखर
- **Needs at least one of:** s.thirst, s.frequent_urine, pmh.diabetes, lab.glucose_high
- **Fits (feature, weight):** s.frequent_urine (1.5), s.thirst (1.5), s.fatigue (0.5), s.weight_loss (1), pmh.diabetes (2), fam.diabetes (1.5), lab.glucose_high (3)
- **Against (feature, weight):** none
- **Ask or check:** Is the person known to have diabetes, and are tablets or insulin being taken regularly? / Any increased thirst, passing urine often or weight loss? / Check for foot problems and signs of dehydration.
- **Other names the AI may use:** diabetes, diabetes mellitus, high sugar, hyperglycaemia

### Underactive thyroid (hypothyroidism)

- **Id:** `hypothyroidism` · **Group:** general
- **Hindi:** थायरॉइड की कमी (हाइपोथायरायडिज़्म) · **Marathi:** थायरॉईडची कमतरता (हायपोथायरॉईडिझम)
- **Needs at least one of:** pmh.thyroid, lab.tsh_high
- **Fits (feature, weight):** s.fatigue (1.5), s.weight_gain (1.5), pmh.thyroid (2), s.constipation (1), lab.tsh_high (3), sex.female (0.5)
- **Against (feature, weight):** none
- **Ask or check:** Any feeling cold, dry skin, hair loss or slow thinking? / Is the person on thyroid medicine and taking it regularly?
- **Other names the AI may use:** hypothyroidism, thyroid, underactive thyroid

### Allergic skin reaction (hives or rash)

- **Id:** `allergic_skin` · **Group:** general
- **Hindi:** एलर्जी से त्वचा पर चकत्ते · **Marathi:** ॲलर्जीमुळे त्वचेवर पुरळ
- **Needs at least one of:** s.rash, s.itching
- **Fits (feature, weight):** s.rash (2.5), s.itching (2), s.swelling (1), dur.acute (1), allergy.reported (1)
- **Against (feature, weight):** s.fever (1.5)
- **Ask or check:** Did it start after a new food, medicine or contact? / Any swelling of lips, face or throat, or difficulty breathing? (this is an emergency) / Examine the skin and check breathing.
- **Other names the AI may use:** urticaria, hives, allergic reaction, rash, dermatitis, allergic dermatitis

### Anxiety-related symptoms

- **Id:** `anxiety` · **Group:** general
- **Hindi:** चिंता से जुड़े लक्षण · **Marathi:** चिंतेशी संबंधित लक्षणे
- **Needs at least one of:** s.palpitations, s.dizziness
- **Fits (feature, weight):** s.palpitations (2), s.dizziness (1), s.chest_pain (0.5), a.sweating (0.5), s.breathless (0.5), dur.chronic (1), age.young (1), pain.comes_goes (1)
- **Against (feature, weight):** ex.exertion (1.5), age.old (1), pmh.heart (1.5)
- **Ask or check:** Do the episodes come with worry, fear or stress, and settle by themselves? / Any heart disease, thyroid problem or heavy caffeine use? / Check pulse and blood pressure.
- **Other names the AI may use:** anxiety, panic attack, stress, panic

## Feature names

Feature ids start with: `s.` a symptom, `pc.` how the pain feels, `ex.` what makes it worse, `rl.` what eases it, `a.` what comes with the pain, `dur.` how long, `pmh.` long-term illness, `fam.` family history, `age.` and `sex.` from registration, `lab.` an out-of-range value in a report. The full list and how each is found is in `server/src/differential/features.js`.

