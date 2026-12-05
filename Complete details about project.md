# PatientCase_AI: Complete Details About the Project

**Smart India Hackathon problem statement 26047: Patient Case-Taking Software**
AI-assisted patient history taking for Indian hospital outpatient departments (OPDs), in English, Hindi and Marathi, by voice or touch.

This document explains the whole project in one place: why it exists, what it does, how it is built, how to run it, how it was tested, and what is still missing. It is written for someone who has never seen the project (a new teammate, a faculty guide, an evaluator). Where a statement is about the current state of the code, it reflects the repository on the `main` branch. Where something is only a stand-in or an unreviewed draft, this document says so plainly.

**Rule for the whole project:** development and staging use synthetic (made-up) data only. No real patient data is used before an approved hospital pilot.

---

## Contents

1. The project in one minute
2. The problem it solves
3. Goals and non-goals
4. Who uses it: roles and portals
5. The patient journey, step by step
6. All features
7. How the AI is used, and where it is not
8. Safety rules that hold everywhere
9. The interview in detail
10. Alerts: red flags, emergency words, urgent-help button
11. Documents: reading prescriptions and lab reports
12. Cross-document analysis
13. The summary and the doctor's workspace
14. Possible conditions for the doctor (decision support)
15. AYUSH mode
16. Languages, voice and accessibility
17. Integration with hospital systems and ABHA (FHIR)
18. Security, privacy and compliance
19. Admin console, monitoring and operations
20. Dashboards
21. Architecture and technology
22. Repository layout
23. Database design
24. API reference
25. Configuration (environment variables)
26. How to run it
27. Demo accounts
28. Testing and quality evidence
29. Documentation map
30. Project status and progress
31. Known limitations and open items
32. Roadmap
33. Frequently asked questions
34. Glossary

---

## 1. The project in one minute

In Indian government hospitals a doctor may see thousands of patients a day and gets only a few minutes per patient. Taking the patient's history, the most important step in diagnosis, gets squeezed. Patients also carry paper prescriptions and lab reports that nobody has time to read.

**PatientCase_AI** lets the patient give their own medical history *before* meeting the doctor, by **speaking or tapping**, in **English, Hindi or Marathi**. An interviewer asks follow-up questions that fit what the patient said (written by an AI model when switched on, or taken from a fixed branching question tree). The patient can upload old prescriptions and lab reports; the system reads them. The doctor then opens a **ready summary with a source for every line** and decides: accept, amend or reject.

**The software never diagnoses and never recommends treatment.** It raises emergencies to staff immediately, and the only place condition names appear is a clearly labelled "possible conditions to consider" list that only the doctor sees.

## 2. The problem it solves

| Problem in Indian OPDs | Effect |
|---|---|
| Consultations of about 2 to 5 minutes | History is under-elicited; allergies and current medicines get missed |
| Paper prescriptions and lab reports | Doctors skim them or skip them |
| Apps that need smartphones and literacy | Elderly, rural and low-literacy patients are excluded |
| No digital capture before the visit | Nothing flows into the national digital health mission (ABDM) before the consultation |
| Emergencies wait in the same queue | A very sick patient can sit behind routine ones |
| Languages the software does not support | History is taken verbally, in a noisy room, with details lost |

## 3. Goals and non-goals

**Goals**
1. Capture a structured, source-referenced history in the patient's language before the consultation.
2. Make the interview adapt to what each patient says, rather than a fixed questionnaire.
3. Read and cross-check uploaded files against what the patient said.
4. Alert staff early when an answer suggests the patient needs attention.
5. Give the doctor a concise draft and overview they can verify in seconds and decide on.
6. Keep every action auditable and every patient decision (consent) enforceable.

**Non-goals**
- Diagnosis, treatment suggestions, prescriptions or triage decisions made by software.
- Replacing the doctor's own history taking or examination.
- Storing real patient data before an approved pilot.

## 4. Who uses it: roles and portals

One React app and one API serve four **role-separated portals**. A role gateway makes each role reach only its own portal; anything else returns `403`.

| Portal | Who | What they do | What they cannot do |
|---|---|---|---|
| **Patient** (`/patient`) | The patient (self-registered, or registered by staff) | Register, give consent, answer the interview, upload files, submit, read a short recap of their own answers, ask for help | See alerts, flags, analysis or anyone else's data |
| **Staff** (`/staff`) | Registration desk or nurse | Register patients, switch AYUSH mode, see the queue, acknowledge alerts and help requests, retry failed record deliveries | See clinical analysis or decide on summaries |
| **Doctor** (`/doctor`) | Consulting doctor | See queue and alerts for their department, read the summary, analysis, original scans and possible conditions, open a consultation, accept, amend or reject | See other departments, manage users |
| **Admin** (`/admin`) | Hospital administrator | Manage accounts and departments, reset passwords or second factors, read the audit log, see metrics and system health | Read a patient's clinical record |

**Sign-in:** patients use a mobile one-time code (a mock provider in development, the code shows on screen). Staff, doctors and admins use a username and password, with an optional TOTP second factor (required in production). Sessions are cookie JWTs with a server-side `session_epoch`, so a password or second-factor reset signs the person out everywhere. Doctors see only their own department's patients.

## 5. The patient journey, step by step

1. **Start.** Choose a language (English, Hindi, Marathi). Register as a new patient (name, mobile, age, sex) or look up an existing record. A duplicate check prevents two records for one person; a look-alike on a different mobile goes to staff review. Returning patients are found by ABHA number, Aadhaar number, mobile OTP, or PatientCase ID plus date of birth. A PatientCase ID looks like `PC-XXXX-XXXX`. ABHA create or link is available as a stand-in.
2. **Consent.** Four separate purposes, each yes or no, revocable and logged: *history*, *documents*, *sharing with the hospital information system*, and *ABHA linking*. Declining the history purpose ends the session and stores nothing clinical.
3. **Interview.**
   1. The patient picks a **listening mode**: listen and speak, listen and tap, or read and tap.
   2. The reason for the visit, in their own words, typed or spoken.
   3. The emergency-signs screen (confirmed on screen and by audio).
   4. Follow-up questions, one per screen.
   5. Medicines and allergies, always last, always asked, confirmed on screen and by audio.
   6. Review: the patient can change any answer before submitting.
4. **Files (optional).** Photos or PDFs of prescriptions and lab reports. Each is checked for quality, read, classified and its facts extracted.
5. **Submit.** The interview is locked, the files are analysed, a draft summary is saved and the case becomes *Ready*; staff and the doctor are updated.
6. **Recap.** The patient sees "What you told us", in their language, labelled as automatically written, containing only their own answers. On a shared terminal the session ends after the confirmation (Finish button, or after 90 seconds).

At any time the patient can tap the red **"I need urgent help"** button. If speech recognition fails repeatedly, or audio is unavailable, staff receive a help request. A patient who stops after 30 questions can "Save and continue later" and resume the same encounter and token the same day.

## 6. All features

1. **Voice or touch for every question**, with big icons and a text label on every control; every selection has an audio cue.
2. **Three languages**: screens, questions, voice and summaries in English, Hindi and Marathi.
3. **Reason-first interview**: the reason is read for a complaint and duration; what it names is filled in as "derived" and not asked again, and can be changed on review.
4. **Adaptive AI interviewer** (Gemini, optional) that writes each follow-up from what the patient said, with the fixed branching tree as the fallback.
5. **Always-asked safety questions**: emergency signs, medicines and allergies, last, with dual confirmation (screen and audio).
6. **Five question types**: yes/no, single choice, multiple choice (always with "none of these"), a 0 to 10 score, and free text.
7. **"Not answered" is never "no"**: skipping is recorded as not answered.
8. **Three layers of emergency detection**: fixed red-flag rules, an emergency word scan, and the urgent-help button.
9. **Document reading**: quality check, OCR (Tesseract) in English, Hindi and Marathi, classification, and extraction of medicines, doses and lab values.
10. **Cross-document analysis**: timeline, medicine reconciliation, lab table with high/low flags, interaction and allergy checks, consistency checks.
11. **Doctor-ready summary** with a source on every item, a completeness panel, and an overview card.
12. **Live view**: the doctor can open a patient who is still answering.
13. **Patient recap** ("What you told us").
14. **Possible conditions list** for the doctor only (rules, optionally extended by Gemini).
15. **AYUSH mode**: an extended Ayurvedic history (28 questions).
16. **Consent, audit and privacy**: four revocable consents, an append-only audit log, encrypted identifiers and files, data purge.
17. **Hospital system and ABHA delivery** as FHIR bundles with retry (against stand-ins).
18. **Admin console** and **system monitoring**.
19. **Role-aware dashboards** with charts drawn in plain SVG.
20. **Themes and accessibility**: light, dark, high contrast, large text, keyboard shortcuts, responsive to phone width.
21. **Speech through Bhashini / AI4Bharat** (optional) with automatic fallback to the browser's own speech.

## 7. How the AI is used, and where it is not

The key design idea: **the AI is never trusted alone. It proposes; fixed rules and checks decide.** If an AI call fails or is refused, the system falls back to fixed rules and the interview, summary and alerts still complete.

| Part | AI or rules? | Default |
|---|---|---|
| Next follow-up question | **AI (Gemini)**, checked by rules; falls back to the fixed question tree | Off (`rules`) |
| Overview text for doctor and patient | **AI (Gemini or Claude)** or fixed rules; checked for diagnosis wording | Off (`rules`) |
| Possible conditions list | Rule-based knowledge base, optionally extended by **Gemini** (checked) | Rules only |
| Speech to text and text to speech | **Bhashini / AI4Bharat**, or the browser's speech | Browser |
| Emergency red flags | **Rules** (deterministic), plus a word scan; no AI decides | Always on |
| Reading documents | OCR plus **rules** | Always on |
| Analysis and summary | **Rules** with sources | Always on |

> "We use AI where flexibility helps, and rules where safety needs a guarantee."

### 7.1 AI interviewer (Gemini), `AI_INTERVIEW_PROVIDER=gemini`
- After the reason and the emergency screen, writes each next question from everything the patient has said, **up to 6 questions**, and says when it has enough (it may not stop before 3).
- **The system decides, not the model.** A proposed question is refused if it is malformed, repeats an earlier question, lacks Hindi or Marathi in Devanagari, has bad options, names a disease, gives advice or states a cause. A failure or refusal before the first model question falls back to the fixed tree; a later failure ends the AI part and the closing questions follow.
- **Always asked by the system, never by the model:** emergency signs, medicines and allergies.
- One retry after a short wait on a busy or rate-limited reply; a low "thinking" setting so each question returns in about 2.5 seconds; a 20-second limit.
- **Privacy:** only de-identified facts are sent (the reason in the patient's words, age group, sex, questions asked and answers). No name, mobile, identifier or date of birth.
- **Record:** each AI question is stored with its answer, the model's reason, and the provider and model name. The doctor sees it marked "Asked by AI" with the reason.

### 7.2 Overview writer, `AI_PROVIDER=rules | gemini | anthropic`
- After submission, writes two short overviews in three languages in the background: one for the doctor (history, file findings, flagged checks), one for the patient (only what they said).
- `rules` (default) restates the recorded answers with fixed rules and sends nothing out. `gemini` and `anthropic` send de-identified facts to an outside model.
- Every model text is checked. Diagnostic wording, or risk or alert wording in a patient recap, causes the text to be replaced by the rule-based text and the reason to be stored (`ai_narratives.fallback_reason`). Each overview says who wrote it.
- The patient's recap never contains file findings, labs, interactions, flags or alerts.

### 7.3 Rule-based analysis (no AI model)
Red flags, OCR, classification, extraction, the timeline, medicine reconciliation, lab flags, interaction and allergy checks, consistency checks and the summary generator are deterministic and versioned, so a clinician can review them line by line.

## 8. Safety rules that hold everywhere

1. No diagnosis or treatment advice reaches the patient, the saved summary or the hospital record. The one exception is the doctor's labelled "possible conditions" list (decision support, never a diagnosis, and it never recommends treatment, doses or tests).
2. "Not answered" is never "no".
3. Every summary item names its source.
4. The doctor accepts, amends or rejects; nothing is auto-accepted.
5. The patient is never told what was flagged; they see only "Please wait. Staff will be with you shortly."
6. Consent is checked per purpose on every route and before every outbound delivery.
7. Emergency, medicine and allergy questions are always asked and need dual confirmation.
8. Any AI failure degrades to rules; the interview and the summary still complete.
9. Every significant action is written to an append-only, partitioned audit log.

## 9. The interview in detail

- **Fixed question bank** (`server/config/questions.v1.js`): **47 questions** in three languages, with branching by a `when` condition. The dialogue manager (`server/src/interview/dialogue.js`) can only ask what the bank lists. Complaint-specific follow-ups exist for pain (the SOCRATES method), fever, cough, back pain, headache and abdominal pain. Questions are phrased around the complaint ("About your cough: ...").
- **Question groups:** reason and main complaint (`cc.*`), the emergency screen, duration, pain details (`pain.*`), headache (`headache.*`), abdomen (`abd.*`), back (`back.*`), fever (`fever.*`), cough (`cough.*`), history of the present illness, review of systems (`ros.*`), past medical and surgical history (`pmh.*`, `psh.*`), medicines (`drug.*`), allergies (`allergy.*`), family history, and personal history (tobacco, alcohol, occupation).
- **Caps:** no path asks more than 10 questions with the tree, or 12 with the AI interviewer (6 written by the model). An exhaustive test checks every answer path.
- **Free narration:** typed or spoken text goes through a deterministic mapper (`narration.js`) that reports only complaint keywords and durations literally present in the words; it is negation-aware ("no fever"). Input and output are stored together.
- **Critical answers** (allergies, medicines, emergency symptoms) need on-screen and audio confirmation before being saved. If the terminal cannot play audio, staff are asked to verify.
- **Speech failures:** two failed recognitions offer tapping; a third raises a help request to staff.
- **Changing an earlier answer** removes only the answers that no longer apply; AI questions and their answers are kept.
- **No audio is stored.** Recognition runs in the browser and only the text is sent (see section 16 for Bhashini).
- **Language-neutral answers:** answers are stored as values, so changing language relabels them.
- **Clinical review aid:** `node server/scripts/export-ontology.js` regenerates `docs/clinical-review-ontology.md` for clinician and language review.

## 10. Alerts: red flags, emergency words, urgent-help button

There are three layers because the fixed rules only see specific questions, and an emergency nobody wrote a rule for must still be caught.

### 10.1 Red-flag rules
Rules are data (`server/config/redflag-rules.v1.js`): an id, a version, a level (`emergency` or `attention`), a reason in three languages, and a condition over the answers. After every saved answer the rules are checked. There are **13 rules**:

| Rule | What it watches for |
|---|---|
| `RF-EMERG-CHEST`, `RF-EMERG-STROKE`, `RF-EMERG-FAINT`, `RF-EMERG-BLEED` | Emergency-screen answers: chest pain, stroke signs, fainting, heavy bleeding |
| `RF-CHEST-BREATHLESS`, `RF-CHEST-SWEATING` | Chest pain with breathlessness or sweating |
| `RF-COUGH-BLOOD` | Coughing blood |
| `RF-BACK-BLADDER` | Back pain with bladder trouble |
| `RF-HEADACHE-THUNDERCLAP` | Sudden severe headache |
| `RF-PAIN-SEVERE` | Very severe pain |
| `RF-SKIPPED-EMERGENCY-SCREEN`, `RF-SKIPPED-ALLERGY`, `RF-SKIPPED-MEDICINES` | A skipped safety question raises an `attention` alert; silence is never read as "no" |

- Alerts store the rule id and version, the level, and the triggering answers in all three languages. One rule raises at most one alert per encounter. The encounter moves to `alert` and returns to `in_intake` once staff acknowledge every open alert.
- **Real time** uses server-sent events (`/api/staff/alerts/stream`, `/api/doctor/alerts/stream`). Every connect starts with a snapshot of everything open, so a reloaded screen catches up.
- **Staff screens:** `/staff/alerts` (priority alerts, acknowledge, help requests) and `/staff/queue` (alerts first, then token order). Doctors see a banner on every screen with an Open action.
- Tokens restart each day and are taken at consent.
- **A clinician has not reviewed the rule set.** `node server/scripts/export-redflags.js` writes the sign-off sheet `docs/redflag-rules-review.md`.

### 10.2 Emergency word scan
What the patient types or says in their own words (the reason, free-text answers, and voice transcripts) is checked against a word list in English, Hindi and Marathi (`server/config/emergency-words.v1.js`). A match raises an alert saying "automatic word match, please check" and showing the exact words. Emergency terms always alert; milder ones are ignored when negated ("no bleeding"). The list is a developer draft awaiting clinician and native-speaker review.

### 10.3 Urgent-help button
Every patient screen has a red "I need urgent help" button and the line "If you feel very unwell, tell a staff member now." One tap raises an emergency alert on the patient's case (`POST /api/patient/urgent`), or an urgent help request before registration. It needs no consent and blocks nothing. The patient is told only that staff know.

A person still sees every patient: these are nets, not diagnoses.

## 11. Documents: reading prescriptions and lab reports

- **Upload:** photo picker or camera, several files per session, each with its own status (waiting, reading, done, needs your attention); retake, remove and reorder before continuing. Limits come from `DOC_MAX_FILES`, `DOC_MAX_MB`, `DOC_MAX_PAGES` (defaults 15 files, 10 MB, 10 pages). The file type is decided from its first bytes (JPEG, PNG, WebP, PDF).
- **Encrypted file store** (`server/src/documents/store.js`): originals are stored AES-256-GCM encrypted under `FILE_STORE_DIR` (default `server/.data`, git-ignored). No database table holds file bytes. Temporary working files expire.
- **Pipeline** (`pipeline.js`): a job queue with parallel workers and retry with back-off. Per file: photo-quality check (blurry, too dark, too small, cut-off edges, blank), read, classify, extract, save. A failing file ends in `needs_attention` with a reason while the others finish; a restart re-queues waiting files.
- **Reading:** photos and scans go through Tesseract (`tesseract.js`, English, Hindi and Marathi language models together) behind a replaceable engine interface. PDFs use their own text layer. Scanned (picture-only) PDFs are not read yet; the patient is asked for a photo instead. Tesseract downloads its language data on first use.
- **Extraction** (`extract.js`, `classify.js`): document type, date, diagnoses, procedures, medications (form, dose, frequency) and lab results (value, unit, range, low/high/normal/range unavailable). Every field has a confidence, a `needs_review` flag and the page position on the scan. A field is held for review when the read was poor, a part is missing, a unit was corrected, or a range looks like a lost decimal point.
- **The patient sees status only**, never extracted values, types, confidence or flags.
- **Limits:** handwritten prescriptions cannot be read (printed text can); the accuracy figures come from a synthetic set (`docs/ocr-accuracy-report.md`).

## 12. Cross-document analysis

Once files are read, the doctor sees one analysis per patient. It is decision support, never a diagnosis, and none of it reaches the patient. Five results are stored per encounter in `analysis_results`:

| Result | Meaning |
|---|---|
| `timeline` | Events from all files and answers in date order |
| `med_reconciliation` | What the patient said they take versus what the files show |
| `lab_table` | Lab values with reference ranges and high/low flags |
| `interactions` | Drug-drug rules and conflicts with the patient's reported allergies |
| `consistency` | Checks between answers and files (including wrong-patient checks from name, age and sex in headers) |

- The engine (`server/src/analysis/engine.js`) is a pure function of the extracted data, the patient's medicine and allergy answers and the visit date, so the same input always gives the same output.
- **Normalisation:** brand and generic drug names (`drugs.v1.js`), lab names and safe unit conversions (`labs.v1.js`), dates, names, sex. **A name not in a dictionary is flagged "to check" and never matched by similarity; an unknown unit is never converted.**
- **Interactions** (`interactions.v1.js`) are a curated starter list and not a recognised source; a clinician and pharmacist must review the dictionaries before clinical use (`docs/analysis-data-review.md`).
- **Re-runs** happen when a file is added, removed, replaced, reordered or finishes reading, when a medicine or allergy answer changes, or when the doctor asks. Changes arriving together are merged into one run. Each run is logged in `analysis_runs`.
- **Document links** (`document_links`) tie each file to the history sections it relates to and hold a FHIR `DocumentReference` made of references only.

## 13. The summary and the doctor's workspace

- **Draft summary** (`server/src/summary/generate.js`): a pure function of the interview answers and the analysis, in the standard order: chief complaint, history of present illness, past medical and surgical, drugs and allergies, family, personal, review of systems, prior investigations. Every item has a source (the patient by voice or touch, or a named file), text in three languages and a status. **A skipped or unasked question is "not answered" with no text, never "no"**; the completeness panel lists them. Facts from files are written as "named in the file". A scan (`findDiagnosticWording`) refuses wording that states a diagnosis.
- **Lifecycle** (`summary/lifecycle.js`): not started, in intake, alert, ready, in consultation, completed (rejected leads to manual documentation, then completed). An invalid transition returns `409`. Every version is kept in `summary_versions`; the AI draft is version 1 and is never changed.
- **Decisions:** the doctor opens the case, then **accepts**, **amends** (item by item), or **rejects** (then writes a manual note). Print and download of the confirmed summary are available.
- **Doctor workspace** (`/doctor/workspace`): a queue on the left (alerts first, then token order; status chips; counters; search by name, token, patient id or complaint; filters) and the selected patient on the right with tabs **Summary, Documents, Labs, Medications, Timeline, Alerts and checks**. Warning chips (out-of-range labs, interactions, allergies, record checks) jump to the right tab. A value's original scan opens beside it with the position highlighted and a confidence badge (access is audited).
- **Live view:** for a patient still answering, the doctor sees what has been said so far, marked "live, not submitted"; nothing is saved by looking and it cannot be accepted.
- **Conveniences:** language switch, large text, keyboard shortcuts (`J` next, `K` previous, `1` to `6` for tabs, `O` open case, `A` accept), search with Ctrl or Cmd plus `K`.
- **Overview card** at the top of the Summary tab, with a label saying who wrote it.

## 14. Possible conditions for the doctor (decision support)

The doctor's Summary tab shows a short ranked list of conditions to consider, with what fits, what argues against it or is missing, and what to ask or check at the bedside. It is decision support, not a diagnosis; the doctor decides. It is also available live for a patient who is still answering.

- **Rule-based knowledge base** (`server/config/conditions.v1.js`): **48 common outpatient conditions**, each with anchors (at least one must be present), weighted `for` and `against` features, a `cantMiss` flag, alias names, and `ask` prompts (history questions and examination checks only, never tests, treatment or doses). Scores come from the structured answers, the symptoms in the patient's own words (including answers to AI-written questions), and out-of-range lab flags. The score compares what the patient has to the most the entry could score; it shows how much of the picture was reported, not a probability.
- **Dangerous-if-missed conditions** (19 of the 48 are flagged `cantMiss`) stay visible even when they rank low.
- **Optional Gemini layer** (`DIFFERENTIAL_PROVIDER=gemini`): may agree, disagree or add conditions from de-identified facts. Its reply is discarded if it is malformed, recommends treatment, doses or tests, or states a diagnosis as certain. Each item says whether the rules, the AI or both suggested it.
- **Doctor only:** never shown to the patient or staff, and not in the saved summary or the FHIR record. The audit log records counts only.

**The 48 conditions**

| Group | Conditions |
|---|---|
| Chest, heart, lungs | Heart attack or angina; chest wall pain; acid reflux (GERD); blood clot in the lung; pneumonia; tuberculosis; asthma; COPD or chronic bronchitis; heart failure |
| Fever and infection | Viral fever or flu-like illness; malaria; dengue; typhoid; urinary tract infection; kidney infection; sore throat or tonsillitis; common cold; allergic rhinitis |
| Stomach and abdomen | Gastroenteritis; dysentery; gastritis or stomach ulcer; appendicitis; gallstones or gallbladder pain; pancreatitis; irritable bowel syndrome; constipation; kidney or ureter stone; jaundice or hepatitis |
| Head and brain | Tension headache; migraine; sinusitis; meningitis; sudden severe headache (possible bleed); high-blood-pressure symptoms; stroke or TIA; seizure or epilepsy |
| Back and joints | Mechanical back pain; slipped disc or sciatica; cauda equina syndrome; spinal fracture; spine infection or spinal TB; osteoarthritis; inflammatory arthritis (rheumatoid or gout) |
| General | Anaemia; diabetes or high blood sugar; underactive thyroid; allergic skin reaction; anxiety-related symptoms |

- **Tested:** every one of the 48 conditions has a patient story run through the real interview (`server/test/fixtures/condition-scenarios.js`), plus 10 harder cases (`condition-scenarios-hard.js`). Results are in `docs/PatientCase_AI_Condition_Test_Results.xlsx`: the right condition ranked first on 48 of 48 typical stories, and 9 of 10 harder cases behaved as expected. The stories were written by the developers, so this is not real-world accuracy. Re-run with `node --env-file=.env server/scripts/run-condition-scenarios.mjs`.
- **The knowledge base is a developer draft** that no clinician has reviewed (`node server/scripts/export-conditions.js` writes `docs/differential-review.md`). Whether it counts as clinical decision support software under medical-device rules must be checked before real use.

## 15. AYUSH mode

An extended Ayurvedic history is added after the standard interview when AYUSH mode is on for an encounter.

- **Switch:** on when the department is an AYUSH department; staff can switch it on or off per patient (Staff portal, Queue, "AYUSH mode" column, or `PUT /api/staff/encounters/:id/mode`). `encounters.ayush_mode` and `ayush_source` record the state and who decided. Because nothing assigns a department to a patient yet, in practice staff switch it per patient.
- **Content** (`server/config/ayush.v1.js`): **28 questions** with the Sanskrit term beside each, in English, Hindi and Marathi, covering the Dashavidha Pariksha parameters a patient can report (Prakriti, Vikriti, Satmya, Sattva, Ahara Shakti, Vyayama Shakti), plus Ahara-Vihara, Agni, Koshtha, Nidana and the patient's own account of Samprapti.
- **Not asked:** Sara, Samhanana, Pramana and the Samprapti assessment need the physician's own observation, so the summary lists them as "to be observed by the physician" and never fills them in. Vaya is worked out from the registered age.
- **No assessment:** options describe tendencies in plain words and never name a dosha; nothing assesses Prakriti or Vikriti.
- **Behaviour:** listening modes, read-back, skip and red-flag checks work unchanged. AYUSH answers are never treated as stale when the mode is off, so switching modes loses nothing.
- **Summary:** four AYUSH sections sit between the standard sections and the investigations; the doctor queue and header show an AYUSH tag; the no-diagnosis scan covers them.
- **Status:** the content is a developer draft. No AYUSH clinician has reviewed it, and the split between asked and observed is the developers' proposal. Review sheet: `docs/ayush-content-review.md` (regenerate with `node server/scripts/export-ayush.js`).
- The "possible conditions" list contains standard-medicine conditions only; AYUSH answers do not feed it.

## 16. Languages, voice and accessibility

- **Languages:** English, Hindi and Marathi across the UI (`web/src/i18n/en.json`, `hi.json`, `mr.json`: flat keys with a test that fails if the files drift apart), questions, summaries and recaps. A database domain (`language_code`) rejects any other language. Hindi and Marathi wording is a developer draft pending native-speaker and clinician review.
- **Speech engine:** `SPEECH_PROVIDER=browser` (default) uses the browser's own speech. `SPEECH_PROVIDER=bhashini` sends the recorded answer (16 kHz WAV, up to 12 seconds, stops when the patient goes quiet) to `POST /api/patient/speech/transcribe` and speaks prompts from `POST /api/patient/speech/synthesize`, using Bhashini / AI4Bharat as the SIH statement names. If Bhashini is off, unreachable or fails, the browser's speech takes over. Audio and words are never stored or logged. It needs credentials from bhashini.gov.in and has been tested against a stand-in only.
- **Browser voice output:** a voice is picked per language. Marathi uses a Marathi voice if installed, otherwise a Hindi voice read slightly slower; network voices are preferred; a newer prompt cancels an older one. Without a Hindi or Marathi voice installed, Devanagari is read with an English voice and sounds wrong.
- **Browser voice input:** live words while speaking, all recognizer guesses tried, spoken numbers (words, Devanagari digits, "double nine") filling number fields, close-but-not-exact answers accepted only when one option is clearly meant, and specific messages for a blocked microphone, no network or no speech. Chrome or Edge is needed.
- **Accessibility:** icon set with text labels, audio cue on every selection, large touch targets, a kiosk-style patient terminal with "Start again", three listening modes, light, dark and high-contrast themes, large text, responsive layout down to phone width.
- **Speech to text on the demo machine is not working** (open item), so tapping is the dependable path for a demo.

## 17. Integration with hospital systems and ABHA (FHIR)

**Everything here ran against local stand-ins: there is no ABDM sandbox and no real hospital system.**

- When the doctor confirms (accept, amend, or manual documentation after a reject), the record is mapped to a **FHIR R4 document Bundle** (`server/src/integration/fhir.js`), checked by the project's own structural checks (`validate.js`, **not** the ABDM profiles) and stored in `fhir_bundles`.
- A `deliveries` row per target (hospital system, ABHA) is sent with retry and back-off; an acknowledgement is stored; a failure shows first on the staff "Record delivery" screen with a retry button.
- The hospital connector uses `HIS_MODE=http`, `HIS_URL`, `HIS_TOKEN` in production (`mock` is refused in production). The ABHA push is a stub; ABHA create and link use `ABDM_MODE=stub`, which only checks identifier formats.
- A purpose the patient did not consent to is never sent, and the reason is audited.
- Real SMS OTP is also a stand-in (`OTP_PROVIDER=mock`). Production refuses to start with any of these mocks.

## 18. Security, privacy and compliance

- **Authentication and sessions:** role-specific login, bcrypt-hashed passwords, cookie JWT, `session_epoch` revocation (disabling an account, resetting a password or second factor, changing a password and logging out all end every session of that account), failed sign-ins limited per user and address, optional **TOTP** second factor (`/api/auth/mfa/enrol`, `/confirm`; required for staff and doctors in production), security headers.
- **Input hardening:** NUL characters refused, validated question keys and answers, a patient can only answer a question on their own path, file size and type limits.
- **Sensitive data:** mobile numbers and identifiers are stored only as keyed hashes (HMAC, for lookup) and AES-256-GCM ciphertext. Aadhaar is held by reference only (hash plus last four digits). `ENCRYPTION_KEY` and `HASH_KEY` are optional in development and required in production.
- **Consent:** four purposes, revocable, enforced on every route and outbound delivery. Revoking consent before the doctor confirms deletes that data (answers, or files and their analysis) and logs it; a confirmed record is kept; waiting deliveries are cancelled.
- **Temporary data:** raw voice transcripts and expired working files are removed on submission and every 5 minutes (`server/src/compliance/purge.js`).
- **Audit log:** partitioned by month and **append-only** (update, delete and truncate refused by trigger). Events include consent, access, edit, alert, sign-in, push, AI calls (provider, model, success, fallback reason), summary decisions, deliveries and admin actions.
- **Row-level security:** policies on 12 tables for the `pc_doctor` database role show a department only its own patients. **The running application connects as the table owner, which bypasses them**; the API enforces the same rule in code.
- **Data sent to outside models** is de-identified (no name, mobile, identifier or date of birth), off by default, and needs hospital and compliance approval and a consent decision first. No separate consent purpose for it exists yet. Browser speech recognition may itself send audio to the browser vendor.
- **Aligned to:** India's Digital Personal Data Protection Act 2023, ABDM, ICMR AI guidance, WHO AI-ethics guidance. A compliance checklist exists (`docs/compliance-checklist.md`, not legal advice). Legal review, a data protection impact assessment and an independent security review are **not done**.
- **Backups:** `scripts/backup-restore-test.mjs` dumps and restores into a new database and compares every table, recording recovery time and the data-loss window. Point-in-time recovery is not configured.

## 19. Admin console, monitoring and operations

- **Admin console** (`/admin`, seeded as `admin.test`): create, disable and enable staff, doctor and admin accounts (a temporary password is shown once and stored only as a hash), reset a password or second factor, manage departments and their AYUSH setting, read the audit log with filters, see system health and a short reports page. The console has no route that returns a patient's record.
- **Monitoring** (`server/src/ops/monitor.js`): six checks every 30 seconds (database, reporting replica, document reading, reading queue, hospital system and ABHA, speech as an indirect signal), history in `ops_events`, one alert per change to `ALERT_WEBHOOK_URL` (or the log). `GET /api/ops/health` and `/api/ops/metrics` (Prometheus text) for external monitors with an `x-ops-token` (`OPS_TOKEN`) or an admin session. Routing the webhook to a person is the hospital's job and is not set up.
- **Scale:** bounded connection pool (`PG_POOL_MAX`), statement time limit (`PG_STATEMENT_TIMEOUT_MS`), indexes for today's queue, a doctor queue capped at 300 rows, and an optional read replica for reports (`REPLICA_DATABASE_URL`). Only one API process has been tested.
- **Load test:** up to 200 simultaneous patients finished with no errors; red-flag alerts reached both staff and doctor screens in about 1 second at 200 (`docs/load-test-report.md`). Real document reading is the scaling limit.
- **Health check:** `GET /api/health` returns `{ "ok": true, "database": "up" }`.
- **Rollout drafts** (not reviewed with hospital IT, nobody trained): `docs/training-guide.md`, `docs/terminal-setup-guide.md`, `docs/rollout-runbook.md`.

## 20. Dashboards

All roles share one app shell (`web/src/ui/Shell.jsx`): a dark-green sidebar (Navigation and More groups, help centre, the signed-in person) and a top bar with search, a light and dark switch, notifications and a settings menu (language, large text, high contrast, sign out). Each portal opens on a **Dashboard** fed by `GET /api/dashboard`, with nothing hard-coded:

- four tiles with the last seven days as bars and the change from yesterday;
- a ring chart of complaints (doctor and staff) or of recorded events (admin) over 7 or 30 days;
- a grid of the last six days' patients by the hour they arrived (a block opens the case);
- "smart insights": sentences worked out from the day's records by fixed rules (not a language model, not medical advice);
- a table of the latest cases (doctor and staff) or audit events (admin).

A doctor's figures cover their department; the admin dashboard shows counts and audit events only, never a patient name. Search (Ctrl or Cmd plus `K`) finds patients waiting today, or accounts for an admin; the bell lists open alerts, or system components needing attention for an admin. Charts are plain SVG, no chart library.

## 21. Architecture and technology

```
Browser (React 19 + Vite) ── /api ──> Express 5 API ──> PostgreSQL
                                        │  ├─ interview engine (fixed tree or AI interviewer)
                                        │  ├─ red-flag evaluator + emergency word scan ─> alerts hub (server-sent events)
                                        │  ├─ document pipeline (queue, quality check, OCR, classify, extract)
                                        │  ├─ analysis engine ─> summary generator ─> overview writer
                                        │  ├─ differential engine (48 conditions, optional Gemini)
                                        │  └─ integration (FHIR to hospital stand-in), monitor, purge
                                        └─ optional outbound: Gemini or Anthropic, Bhashini (de-identified or text only)
```

| Layer | Technology |
|---|---|
| Front end | React 19, Vite 6, React Router 7; charts in plain SVG; i18n in JSON files |
| Back end | Node.js (22.9 or newer) with Express 5 |
| Database | PostgreSQL 14 or newer (developed and tested on 18; CI uses 17), 13 versioned SQL migrations |
| Libraries (server) | `bcryptjs`, `jsonwebtoken`, `pg`, `pdf-lib`, `pdfjs-dist`, `sharp`, `tesseract.js` |
| Speech | Browser speech (default), or Bhashini / AI4Bharat |
| AI | Google Gemini for follow-up questions, overview and condition suggestions (optional, off by default); Claude (Anthropic) supported as an alternative for the overview |
| Documents | Tesseract OCR, rule-based classification and extraction |
| Security | Cookie sessions, role gateway, TOTP, AES-256-GCM, HMAC hashes, append-only audit log |
| Standards | FHIR R4, ABDM (ABHA), DPDP Act-aligned consent |
| Tooling | npm workspaces monorepo, ESLint (flat config), Node's built-in test runner, GitHub Actions CI |

**Design choices worth knowing**
- One front end with a role gateway and a shared design system (instead of four separate apps).
- Question content, red-flag rules, condition knowledge, drug lists and AYUSH questions are **data files** in `server/config/` with version numbers, so they can be reviewed and signed off by clinicians without reading code.
- Every AI path has a deterministic fallback.
- Dates are returned by PostgreSQL as plain `YYYY-MM-DD` strings (`server/src/pgTypes.js`) because the default conversion shifted dates by a day on servers east of Greenwich.

## 22. Repository layout

| Path | What it is |
|---|---|
| `server/` | Node.js (Express) API: auth, role gateway, migrations, seed, tests |
| `server/src/` | Application code: `app.js`, `index.js`, route files (`patientRoutes.js`, `staffRoutes.js`, `doctorRoutes.js`, `adminRoutes.js`), `crypto.js`, `security.js`, `totp.js`, `providers.js`, `dashboard.js`, `metrics.js` |
| `server/src/interview/` | Dialogue manager, routes, free-text narration mapper |
| `server/src/alerts/` | Red-flag rules, alert service, emergency word scan, help requests, server-sent-event hub |
| `server/src/documents/` | Upload routes, queue, pipeline, quality check, OCR, classify, extract, encrypted store |
| `server/src/analysis/` | Normalisation, analysis engine and service |
| `server/src/summary/` | Summary generator, lifecycle, decisions |
| `server/src/differential/` | Feature extraction, scoring engine, Gemini layer, service (possible conditions) |
| `server/src/ai/` | AI providers, interviewer, overview writer, de-identified facts builder |
| `server/src/speech/` | Bhashini client and speech routes |
| `server/src/integration/` | FHIR mapping, validation, connectors, delivery service |
| `server/src/compliance/` | Retention and purge |
| `server/src/ops/` | Health monitor |
| `server/config/` | Versioned data: `questions.v1.js`, `redflag-rules.v1.js`, `emergency-words.v1.js`, `conditions.v1.js`, `ayush.v1.js`, `drugs.v1.js`, `labs.v1.js`, `interactions.v1.js` |
| `server/migrations/` | Versioned SQL migrations `001` to `013`, applied in order |
| `server/scripts/` | Migrate, seed, export-for-review scripts, benchmarks, load test, backup drill, scenario runner |
| `server/test/` | All server tests, fixtures and scenario helpers |
| `web/` | React + Vite front end |
| `web/src/portals/` | Patient, staff, doctor and admin screens, dashboard |
| `web/src/components/`, `web/src/ui/` | Shared components, shell, charts |
| `web/src/speech/` | Browser speech wrapper, recorder, word-error-rate helper |
| `web/src/i18n/` | `en.json`, `hi.json`, `mr.json` (every user-facing string) |
| `docs/` | PRD, as-built PRD, use cases, tracker, reports, review sheets, guides |
| `docs/handout/` | The two-page academic handout (HTML, PDF, architecture diagram, screenshots) |
| `.github/workflows/ci.yml` | Lint, migration check, tests, build and dependency audit |
| `.env.example` | Template for `server/.env` |

## 23. Database design

PostgreSQL, 13 migrations applied in order and verified by a schema test. Never edit an applied migration; add the next numbered file. `schema_migrations` records what has been applied.

| Migration | Adds |
|---|---|
| 001 schema v1 | `departments`, `users`, `patients`, `patient_identifiers`, `consents`, `encounters`, `interview_responses`, `documents`, `extracted_entities`, `lab_results`, `medications`, `analysis_results`, `alerts`, `queue_entries`, `summaries`, `summary_versions`, `audit_logs` |
| 002 registration and consent | `patient_sessions`, `otp_challenges`, `help_requests`, keyed hash of identifiers |
| 003 interview | Speech-failure counter on patient sessions |
| 004 alerts and queue | Alert and queue changes, row-level-security role for doctors (not used by the running app) |
| 005 documents | Document pipeline fields |
| 006 analysis | `analysis_runs`, `document_links`, upload time on documents |
| 007 summary | Summary lifecycle fields |
| 008 AYUSH | AYUSH mode on encounters |
| 009 compliance | Partitioned append-only `audit_logs`, `fhir_bundles`, `deliveries`, MFA flag on users, retention and purge |
| 010 admin and ops | `ops_events` for the monitor |
| 011 AI overview | `ai_narratives` (per encounter and audience: provider, model, status, text, fallback reason, input hash) |
| 012 AI interview | Per-encounter interview engine, pending AI question, AI-done flag |
| 013 differential | `differentials` (possible-conditions results per encounter) |

**Principles:** identifiers encrypted at rest; mobile stored as a keyed hash for lookup; interview answers stored as JSON beside their modality, confidence and confirmation; AI questions stored inside the answer so the path can be rebuilt from answers alone; summaries versioned; the audit log never updated.

## 24. API reference

All routes are under `/api`. Roles are enforced by the gateway (`/api/portal/<portal>/*` lets a role reach only its own portal); patient routes also require an active session and the matching consent.

- **Auth** (`/auth`): `login`, `logout`, `me`, `password`, `mfa/enrol`, `mfa/confirm`.
- **Patient** (`/patient`): `register`, `otp/send`, `otp/verify`, `lookup`, `consent`, `consent/revoke`, `me`, `help`, `urgent`, `submit`, `summary` (recap), `responses/:questionKey`, `abha/create`, `abha/link`.
- **Interview** (`/patient/interview`): `state`, `next`, `answer`, `question/:key`, `review`, `history`, `listening-mode`, `recognition-failure`.
- **Speech** (`/patient/speech`): `status`, `transcribe` (WAV in, words out), `synthesize` (text in, WAV out).
- **Documents** (`/patient/documents`): list, upload (raw body), update (retake), delete, reorder.
- **Staff** (`/staff`): `patients`, `queue`, `departments`, `encounters/:id/mode`, `alerts`, `alerts/stream`, `alerts/:id/ack`, `help-requests`, `help-requests/:id/ack`, `deliveries`, `deliveries/:id/retry`.
- **Doctor** (`/doctor`): `encounters` (with `q`, `status`, `alert` filters), `encounters/:id/summary`, `…/analysis`, `…/analysis/rerun`, `…/consult`, `…/summary/accept`, `…/amend`, `…/reject`, `…/manual`, `…/documents/:docId/file`, `alerts`, `alerts/stream`.
- **Admin** (`/admin`): users (create, edit, disable, enable, reset password, reset MFA), departments, `audit`, `audit/actions`, `metrics`, `ops`.
- **Shared and operations:** `dashboard`, `dashboard/search`, `health`, `ops/health`, `ops/metrics`.

## 25. Configuration (environment variables)

Settings live in `server/.env` (git-ignored); the template is `.env.example`.

| Variable | Purpose |
|---|---|
| `NODE_ENV`, `PORT` | Environment (development, staging, production) and API port (default 4000) |
| `DATABASE_URL` | The application database |
| `TEST_ADMIN_DATABASE_URL` | Used only by tests, to create and drop throw-away databases |
| `JWT_SECRET` | Session signing key (production refuses a default) |
| `ENCRYPTION_KEY`, `HASH_KEY` | 64 hex characters each; optional in development, required in production |
| `FILE_STORE_DIR`, `DOC_MAX_FILES`, `DOC_MAX_MB`, `DOC_MAX_PAGES` | Document storage and limits |
| `HIS_MODE`, `HIS_URL`, `HIS_TOKEN` | Hospital system connector (`mock` for development) |
| `REQUIRE_MFA` | Second factor for staff and doctors (on by default in production) |
| `OTP_PROVIDER`, `ABDM_MODE` | Mock OTP and ABDM stub (development only) |
| `SEED_STAFF_PASSWORD`, `SEED_DOCTOR_PASSWORD`, `SEED_ADMIN_PASSWORD` | Demo account passwords (development and staging only) |
| `AI_PROVIDER` (`rules`, `gemini`, `anthropic`), `ANTHROPIC_API_KEY`, `AI_MODEL`, `ANTHROPIC_BASE_URL` | Overview writer |
| `AI_INTERVIEW_PROVIDER` (`rules`, `gemini`), `GEMINI_API_KEY`, `GEMINI_MODEL` | AI interviewer (the Gemini key and model are shared by all Gemini features) |
| `DIFFERENTIAL_PROVIDER` (`rules`, `gemini`) | Possible-conditions list |
| `SPEECH_PROVIDER` (`browser`, `bhashini`), `BHASHINI_USER_ID`, `BHASHINI_API_KEY`, `BHASHINI_CONFIG_URL`, `BHASHINI_INFERENCE_URL` | Speech recognition and output |
| `PG_POOL_MAX`, `PG_STATEMENT_TIMEOUT_MS`, `REPLICA_DATABASE_URL` | Database scale settings |
| `OPS_TOKEN`, `ALERT_WEBHOOK_URL` | Monitoring access and alert routing |

The free Gemini tier allows only about 20 requests per day per model, which covers only a few patients; real use needs a paid key.

## 26. How to run it

The full step-by-step guide, with checks and troubleshooting, is at the top of [README.md](README.md). In short:

1. Install **Node.js 22.9 or newer**, **PostgreSQL 14 or newer**, **Git**, and **Chrome or Edge**.
2. `git clone https://github.com/yash08-zen/SIH-PS.git` and `cd SIH-PS`.
3. Create an empty database called `patientcase_dev` (pgAdmin, or `psql -U postgres -c "CREATE DATABASE patientcase_dev;"`).
4. Copy `.env.example` to `server/.env` and put your PostgreSQL password into `DATABASE_URL` and `TEST_ADMIN_DATABASE_URL`.
5. `npm run setup` (installs libraries, applies the migrations, seeds departments and demo accounts).
6. Optional: add a Gemini key in `server/.env` and switch the providers on.
7. `npm run dev`; the API runs at http://localhost:4000 and the web app at http://localhost:5173.
8. Check http://localhost:4000/api/health, then open http://localhost:5173.

| Command | Does |
|---|---|
| `npm run setup` | Installs packages, applies migrations, seeds accounts |
| `npm run dev` | Starts the API and the web app together |
| `npm run migrate` | Applies pending migrations |
| `npm run seed` | Seeds departments and demo accounts (refuses in production) |
| `npm test` | Server tests and web tests |
| `npm run lint` | ESLint |
| `npm run build` | Production build of the web app |

## 27. Demo accounts

All synthetic, created by `npm run seed`.

| Portal | Where | Username | Password |
|---|---|---|---|
| Patient | `/patient` | none (register as new; the one-time code appears on screen in development) | none |
| Staff | `/staff` | `staff.test` | `staff-demo-pass` |
| Doctor | `/doctor` | `doctor.test` | `doctor-demo-pass` |
| Admin | `/admin` | `admin.test` | `admin-demo-pass` |

**A good first demo (about 10 minutes):** register a patient and show the four consents; answer the reason by voice or tap; answer the emergency screen; show the follow-up questions; answer medicines and allergies; change one answer on review; upload a sample report; submit and show the recap. Then start a second patient with "my father is unconscious" (or press the red button) and show the alert on the staff screen. As doctor, open the patient: summary with sources, "not answered" list, overview card, possible conditions, analysis tabs, live view. Accept or amend. As admin, show accounts and the audit log. Synthetic sample documents are in `server/test/fixtures/docs`. A fuller script is in `docs/project-explanation-and-demo-guide.md`.

## 28. Testing and quality evidence

At the last full run: **273 server tests and 43 web tests passing**, lint clean, production build clean.

| Area | What is tested |
|---|---|
| Interview | Every answer path within the question cap; AI interviewer against a stand-in (refusal rules, fallback); narration mapper including negation; language and listening modes |
| Alerts | 27 emergency scenarios (must-alert and must-not-alert) in `scenarios.js`; alert delivery latency; emergency word scan; urgent-help button |
| Documents | Upload limits and isolation; queue and retry; real OCR over a synthetic document set (skip with `SKIP_OCR=1`) |
| Analysis | 13 synthetic multi-file cases, determinism, no-interpretation wording, no guessing |
| Summary | Draft order and sources, "not answered", no-diagnosis scan, lifecycle, decisions and versions, queue, scan access |
| Possible conditions | Unit tests, plus 48 patient stories (one per condition) and 10 harder cases through the real interview |
| AYUSH | Coverage of the ten parameters, trilingual content, no dosha wording, mode switch, full walk, resume |
| Integration and compliance | FHIR mapping and delivery with retry, consent gating, purge, revocation, audit log immutability |
| Security | Route and role matrix, isolation between patients, sign-in limits, TOTP |
| Admin and ops | Accounts, sessions, audit view, reports, failure drills for each monitored component |
| Dashboard and speech | Dashboard figures, Bhashini client against a stand-in |
| Schema and i18n | Migrations, and the three language files staying in step |
| End to end | The whole journey through the API for all 3 languages and 3 listening modes (9 runs) |
| Load | Up to 200 simultaneous patients with no errors |
| Benchmarks | OCR accuracy on synthetic documents, queue and replica drills, backup-restore drill, word-error-rate script |

**Honest limits of this evidence:** the stories and documents are synthetic and written by the developers; the Gemini and Bhashini paths have been tested against stand-ins and short live calls, not at volume or with real Bhashini credentials; the browser screens are not driven by an automated test; there is no pilot, usability test with real patients, or independent review.

## 29. Documentation map

| File | What it covers |
|---|---|
| `README.md` | Run guide, status, and a section per phase of the system |
| `docs/PatientCase_AI_PRD.md` | The original requirements and phase plan (Section 22 is the plan) |
| `docs/PatientCase_AI_PRD_v2_as_built.md` | The system as it was built, and how it differs from the original |
| `docs/use-cases.md` | Use cases |
| `docs/project-explanation-and-demo-guide.md` | How to explain and demonstrate the project, with likely questions |
| `docs/PatientCase_AI_Phase_Tracker.xlsx` | Progress tracker (sheets: Progress, Post-PRD work, Phases, Requirements, Definition of Done, Acceptance) |
| `docs/PatientCase_AI_Condition_Test_Results.xlsx` | Test results for the 48 conditions |
| `docs/clinical-review-ontology.md`, `redflag-rules-review.md`, `ayush-content-review.md`, `differential-review.md`, `analysis-data-review.md`, `ai-interview-samples.md` | Review and sign-off sheets for clinicians and language reviewers |
| `docs/ocr-accuracy-report.md`, `analysis-report.md`, `summary-report.md`, `integration-report.md`, `security-report.md`, `load-test-report.md`, `restore-drill-report.md`, `asr-benchmark-report.md` | Measurement and test reports |
| `docs/data-flow.md`, `compliance-checklist.md`, `backup-and-retention.md`, `monitoring.md` | Data flow, compliance and operations |
| `docs/test-plan.md`, `acceptance-checklist.md`, `defect-register.md`, `success-metrics.md` | Testing and acceptance |
| `docs/pilot-protocol.md`, `usability-test-plan.md`, `asr-data-collection.md` | Pilot kit (drafts) |
| `docs/training-guide.md`, `terminal-setup-guide.md`, `rollout-runbook.md` | Rollout drafts |
| `docs/phase0-external-actions.md` | Actions needed from outside the team (reviews, approvals) |
| `docs/handout/` | Two-page academic handout (HTML, PDF, architecture diagram, screenshots, screenshot script) |

## 30. Project status and progress

As of 2026-11-11, from the tracker workbook (sheet **Progress**, which recalculates by formula): **overall about half complete (51%)**. The software is largely built and tested; the proof that it is safe and useful in a hospital is still ahead.

| Measure | Done | Total | % |
|---|---|---|---|
| Requirements built and tested (PRD) | 69 | 93 | 74% |
| Checks software can verify (tests, CI, load, restore, benchmarks) | 80 | 105 | 76% |
| Checks that need people (reviews, demos, clinician sign-off, usability test, pilot) | 45 | 85 | 53% |
| Hospital acceptance criteria | 0 | 10 | 0% |
| **Overall (equal weights)** | | | **51%** |

Extra features built after the PRD (sheet **Post-PRD work**): 14 of 20 done, 2 in progress, 1 blocked, 3 not started. They are not counted in the overall figure.

**Build phases (from the PRD):** Phase 0 access and gateway; Phase 1 registration, identity and consent; Phase 2 interview; Phase 3 red flags and triage; Phase 4 documents; Phase 5 cross-document analysis; Phase 6 summary and doctor workspace; Phase 7 AYUSH mode; Phase 8 integration and compliance; Phase 9 testing, evaluation and pilot readiness; Phase 10 admin console, monitoring and rollout. Phases 0 to 8 and 10 are built; Phase 9's software side exists but no pilot or sign-off has happened.

**Later additions beyond the PRD:** AI-led interview (Gemini) with fixed-tree fallback; AI overview writer; live view for the doctor; patient recap; Bhashini speech; urgent-help button and emergency word scan; possible-conditions list; soft cut-off photo check; the redesigned interface and dashboards; per-condition scenario testing.

## 31. Known limitations and open items

**Needs a human or external decision before real use**
- Clinician sign-off on the red-flag rules, emergency words, question content, the 48 possible conditions, AYUSH content, drug and interaction lists, and the summary format.
- Native-speaker review of Hindi and Marathi wording (UI, questions, voice prompts). AI-written Marathi is unchecked.
- Hospital and compliance approval, and a consent purpose, for sending data to an outside model.
- Real SMS OTP, ABDM and hospital-system connections (all stand-ins today); production secrets and hosting.
- Independent security review, legal review and a data protection impact assessment.
- A usability test and pilot with real users; staff training; the hospital-side alert webhook routing.
- A regulatory check on whether the possible-conditions list counts as clinical decision support software.

**Technical limitations**
- Speech to text is not working on the demo machine, and Bhashini has not been run with real credentials. No speech or document accuracy has been measured on real recordings.
- The fixed red-flag rules read the tree's question keys. For AI-written questions, the emergency word scan, the urgent-help button and (when on) the model's own attention flag raise alerts, so a clinician should read sample AI interviews first.
- The free Gemini key allows about 20 requests a day per model. A default model that hangs can be replaced by setting `GEMINI_MODEL` (for example `gemini-3-flash-preview`, used in testing).
- Marathi speech depends on the device's installed voices.
- The AI interviewer can vary between patients, which makes testing and sign-off harder.
- Handwritten prescriptions cannot be read; scanned (picture-only) PDFs are not read yet.
- Question and interaction lists are curated starter sets, not complete clinical content.
- Row-level security exists in the database but the running application does not use that role; the API enforces the rule in code.
- Point-in-time recovery is not configured; only one API process has been tested; CI has never run on a remote.
- Nothing assigns a department to a patient yet, so AYUSH mode is switched per patient by staff.

## 32. Roadmap

1. Clinician and language review using the exported sample interviews; adjust prompts and rules.
2. A deterministic safety net for AI-written answers (keyword and answer-pattern red flags independent of the model).
3. A consent purpose for external model processing, and an admin setting to disable it per department.
4. Paid model quota or a hospital-hosted model; compare Gemini and Claude on the same interviews.
5. Real hospital-system, ABDM and SMS OTP integrations; production hosting, backups and monitoring.
6. A hospital-hosted Bhashini / AI4Bharat speech service.
7. Reading handwritten prescriptions and scanned PDFs; more conditions and specialities.
8. Pilot in one department with synthetic-then-supervised real use, then wider rollout and training; mobile app and kiosk versions.

## 33. Frequently asked questions

**Does the AI diagnose?** No. The AI only writes questions and overview text. Every question and every overview is checked for diagnosis wording and advice. The doctor sees a labelled "possible conditions" list as decision support and makes every decision.

**What if the AI writes an unsafe question?** The system refuses it and uses the fixed question tree. Emergency signs, medicines and allergies are never left to the AI.

**What if the patient has an emergency the rules do not cover?** Three layers: red-flag rules, a word scan in three languages, and an urgent-help button that always works. A person still sees every patient.

**Is patient data safe? Does it go to Google?** Identifiers are encrypted and every action is audited. Only de-identified facts (age group, sex, answers, never name, phone number or date of birth) go to an AI model, and only if the hospital switches it on. The SIH statement asks for processing within the platform, so a real deployment needs hospital approval and ideally a hospital-hosted speech and language service.

**Does it work without internet or without the AI key?** Yes for everything except the optional AI features and the first use of the document reader (Tesseract downloads its language data once). Without a key the app uses the fixed question tree and rule-based text, and everything still works end to end.

**Why does the patient see a recap if the original plan said they would not see any analysis?** The product owner asked for it. It contains only the patient's own answers, no findings, flags or checks, and needs the clinical lead's approval.

**What stops a wrong-patient file from being used?** The analysis reads name, age and sex from document headers and flags mismatches for the doctor; thresholds are configurable but untested on real documents.

**How accurate is it?** On synthetic data written by the developers: the right condition first in 48 of 48 typical stories, 9 of 10 harder cases as expected, 273 server tests passing. Real-world accuracy is not measured, and it needs a pilot.

## 34. Glossary

| Term | Meaning |
|---|---|
| **OPD** | Outpatient department |
| **HIS** | Hospital information system |
| **ABHA / ABDM** | Ayushman Bharat Health Account / Ayushman Bharat Digital Mission |
| **AYUSH** | Ayurveda, Yoga, Unani, Siddha, Homeopathy |
| **Dashavidha Pariksha** | The Ayurvedic "tenfold examination" |
| **Prakriti / Vikriti** | A person's lifelong tendencies / what has changed lately (Ayurveda) |
| **FHIR** | A standard format for exchanging health records |
| **OCR** | Reading text from an image |
| **TOTP** | A time-based one-time code from an authenticator app (second factor) |
| **DPDP Act** | India's Digital Personal Data Protection Act, 2023 |
| **Bhashini / AI4Bharat** | Indian-language speech technology named in the SIH statement |
| **Red flag** | An answer pattern suggesting a patient may need attention |
| **SOCRATES** | A pain history method (Site, Onset, Character, Radiation, Associations, Time, Exacerbating, Severity) |
| **Derived answer** | An answer filled in from the patient's own words, not asked |
| **Live view** | The doctor's view of an interview that has not been submitted |
| **Fallback** | The fixed question tree or rule-based text used when an AI model fails or is refused |
| **De-identified** | With no name, mobile number, identifier or date of birth |
| **Decision support** | Information for the doctor to consider; not a diagnosis |
