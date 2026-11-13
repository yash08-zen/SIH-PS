# PatientCase_AI: Explanation and Demo Guide

A guide for explaining the project to your faculty guide and demonstrating it live. Read sections 1 to 6 to learn the story, section 7 to rehearse the demo, and section 9 to prepare for questions.

---

## 1. The project in one minute (say this first)

"In Indian government hospitals, a doctor sees 4,000 to 10,000 patients a day and gets about 2 to 5 minutes per patient. History taking, which is the most important step in diagnosis, gets squeezed. Patients also carry paper reports that nobody has time to read.

**PatientCase_AI** lets the patient give their own medical history *before* they meet the doctor, by **speaking or tapping**, in **English, Hindi or Marathi**. An AI asks follow-up questions that fit what the patient says. The patient can upload old prescriptions and lab reports, and the system reads them. The doctor then opens a **ready summary, with a source for every line**, and decides: accept, amend or reject. The software never diagnoses. It flags emergencies to staff immediately."

This is Smart India Hackathon problem statement **26047: Patient Case-Taking Software**.

## 2. The problem it solves

| Problem | Effect |
|---|---|
| 2 to 5 minute consultations | History is under-elicited; allergies and medicines get missed |
| Paper prescriptions and lab reports | Doctors skim them or skip them |
| Apps need smartphones and literacy | Elderly, rural and low-literacy patients are excluded |
| No first-mile digital capture | Nothing flows into ABDM (India's digital health mission) before the visit |
| Emergencies sit in the same queue | A sick patient waits behind routine ones |

## 3. Key features

1. **Voice or touch for every question.** The patient chooses a listening mode with big icons: listen and speak, listen and tap, or read and tap. Questions are spoken aloud in the patient's language.
2. **Three languages:** English, Hindi, Marathi, for screens, questions, voice and summaries.
3. **Adaptive AI interview.** The first question is "why are you here?" in the patient's own words. An AI (Gemini) then writes each next question from what they said, not from a fixed list. If the AI is off or fails, a fixed branching question tree takes over.
4. **Safety questions always asked.** Emergency signs, medicines and allergies are always asked, last and confirmed on screen and by audio.
5. **Emergency alerts, three layers:**
   - fixed red-flag rules (for example chest pain with breathlessness),
   - a word scan of what the patient types or says (for example "unconscious", "seizure"),
   - a red **"I need urgent help"** button on every patient screen.
6. **Document digitization.** Photos or PDFs of prescriptions and lab reports are read (OCR), classified, and their medicines, doses and lab values extracted.
7. **Cross-document analysis.** Timeline, medicine reconciliation (what the patient said versus the papers), lab flags (high or low), drug interactions, allergy conflicts, consistency checks.
8. **Doctor-ready summary** with a source on every item, a list of what was *not answered* (never shown as "no"), and an overview card. The doctor accepts, amends or rejects.
9. **Live view.** The doctor can open a patient who is still answering and see what has been said so far.
10. **Patient recap.** After submitting, the patient sees "What you told us", labelled as written automatically.
11. **Four role-based portals:** patient, staff, doctor, admin, each seeing only what they should.
12. **Consent and audit.** Four separate consents (history, documents, sharing with the hospital system, ABHA linking), revocable; every action goes into an append-only audit log.
13. **AYUSH mode.** An extended Ayurvedic history (Dashavidha Pariksha).
14. **Hospital system link.** Completed records are packaged as FHIR bundles for the HIS and ABHA (simulated in the prototype).
15. **Dashboard** with charts for each role (patients per day, complaints, arrivals by hour, alerts, insights).

## 4. How it works (the flow)

```
Patient (voice or tap)
   -> registers + gives consent
   -> interview: reason for visit -> emergency screen -> AI follow-ups -> medicines and allergies
   -> uploads old reports (OCR reads them)
   -> submits
        |
        v
Server checks every answer
   - red-flag rules + emergency words  -> instant alert to staff and doctor
   - analysis engine cross-checks answers with the reports
   - summary generator builds a draft with sources
   - AI writes an overview (doctor's version and patient's version)
        |
        v
Doctor opens the summary -> accepts / amends / rejects
        |
        v
Record delivered to hospital system (FHIR) and ABHA
```

**The key design idea:** the AI is *never trusted alone*. It proposes; fixed rules and checks decide. Every AI question is checked (no diagnosis, no advice, no repeats, all three languages). If the AI fails, the fixed question tree or rule-based text takes over. The doctor always makes the final decision.

## 5. Technology used

| Layer | Technology |
|---|---|
| Front end | React 19, Vite, React Router; charts drawn in plain SVG |
| Back end | Node.js with Express 5 |
| Database | PostgreSQL (12 versioned migrations) |
| Speech | Browser speech (default) or **Bhashini / AI4Bharat** (as the problem statement names) for recognition and spoken prompts |
| AI | Google Gemini for follow-up questions and the overview (optional, off by default); Claude supported as an alternative |
| Documents | Tesseract OCR, rule-based extraction |
| Security | cookie sessions, role gateway, optional second factor, encrypted identifiers, audit log |
| Standards | FHIR, ABDM (ABHA), DPDP Act-aligned consent |
| Quality | 253 server tests and 43 front-end tests, linting, continuous integration workflow |

## 6. Where AI is used, and where it is not (important to say clearly)

| Part | AI or rules? |
|---|---|
| Next follow-up question | **AI (Gemini)**, checked by rules; falls back to a fixed tree |
| Overview text for doctor and patient | **AI (Gemini)** or rule-based; checked for diagnosis wording |
| Speech to text and text to speech | **Bhashini / AI4Bharat** (or browser speech) |
| Emergency red flags | **Rules** (deterministic) plus word scan; no AI decides |
| Reading documents | OCR plus **rules** |
| Analysis and summary | **Rules** with sources |

"We use AI where flexibility helps, and rules where safety needs a guarantee."

## 7. Demo script (about 10 to 12 minutes)

### Setup before the guide arrives
1. Start the app: in the project folder run `npm run dev` (or start the `api` and `web` servers). Open **http://localhost:5173**.
2. Have two or three browser windows ready: one for the patient, one for staff, one for the doctor.
3. Logins (demo accounts): `staff.test` / `staff-demo-pass`, `doctor.test` / `doctor-demo-pass`, `admin.test` / `admin-demo-pass`.
4. For the AI questions, `server/.env` needs `AI_INTERVIEW_PROVIDER=gemini` and a working `GEMINI_API_KEY` with quota. The free key allows only about 20 requests a day, so **test the day before** and keep a spare model name. If the AI is unavailable the interview still works with the fixed questions; say so.
5. Have a sample prescription or lab report photo ready (the synthetic ones in `server/test/fixtures/docs`).
6. Use a microphone for the voice part. Rehearse once. If it fails, switch to tapping and say the app does this automatically.

### Step by step
| # | What you do | What you say |
|---|---|---|
| 1 | Show the landing page: four portals | "One system, four role-based portals. Each user sees only what they need." |
| 2 | **Patient portal**: choose Marathi, then switch back to English | "Everything is in three languages. Prompts can be read aloud." |
| 3 | Register: mobile, OTP (the dev code appears on screen), name, age, sex | "The OTP is simulated for the prototype. A real SMS service plugs in later." |
| 4 | Show the four consent questions | "Four separate, revocable consents, including sharing with the hospital and ABHA. Nothing is collected without consent." |
| 5 | Choose a listening mode; answer the first question by **voice**: "my knee hurts when I climb stairs" | "The patient speaks naturally. The system reads the complaint and duration and won't ask for what it already knows." |
| 6 | Answer the emergency screen: "None of these" | "Emergency signs are always asked, confirmed on screen and by audio." |
| 7 | Show the AI follow-ups appearing: "Which knee hurts?" and so on; answer by tapping | "The AI writes each question from the answers. Every question is checked: no diagnosis, no advice, three languages. A tap or a voice works for each." |
| 8 | Medicines and allergies come last; answer them | "The AI cannot skip or reorder these safety questions. The system asks them." |
| 9 | Review screen: change one answer | "The patient can correct anything before submitting." |
| 10 | Upload a sample report | "It checks the photo quality, reads the text, classifies it and extracts medicines and lab values. The patient never sees the findings." |
| 11 | Submit; show the **"What you told us"** recap | "A plain recap, labelled as written automatically. It is never a diagnosis." |
| 12 | **Emergency demo**: start a second patient and type the reason "my father is unconscious" (or press the red **I need urgent help** button) | "Three layers: fixed rules, a word scan, and this button. Watch the staff screen." |
| 13 | **Staff portal**: show the alert at the top, the queue and help requests; acknowledge it | "Alerts sort first with the exact words that triggered them. The patient was told only that staff know." |
| 14 | **Doctor portal**: show the dashboard charts, then open the submitted patient | "Real data from the database. Not mock numbers." |
| 15 | Show the summary: sources on each line, "not answered" list, overview card | "Every line points to where it came from. 'Not answered' is never shown as 'no'." |
| 16 | Show the Analysis tab: timeline, medicine check, lab flags | "Facts only, from the patient's answers and the reports. No diagnosis." |
| 17 | Open a patient who is still answering: show the **live view** | "The doctor doesn't have to wait for submission." |
| 18 | Accept or amend the summary | "The doctor is always in control." |
| 19 | **Admin portal**: users, audit log | "Every action is recorded and cannot be edited." |
| 20 | Close with the slide of the architecture or the as-built PRD | "Built, tested, and honest about what remains." |

If the AI or microphone fails during the demo, say: "This is exactly why we built fallbacks: the interview carries on with the fixed question tree and tapping."

## 8. Results and evidence you can quote
- The prototype runs end to end for all four roles.
- 253 server tests and 43 front-end tests pass; the code is linted and builds cleanly.
- The question tree is checked on every possible answer path, and no path exceeds the question limit.
- The AI path was tested against a stand-in model and with short live calls to Gemini (questions came back in about 2.5 seconds, in all three languages).
- Detailed documents are in the `docs/` folder: the PRD, the as-built PRD, use cases, test plan, security report, compliance checklist and more.

## 9. Questions your guide may ask, with answers

**Does the AI diagnose?** No. It only asks questions. Every question and every overview is checked for diagnosis wording and advice, and the doctor makes the decision.

**What if the AI gives a wrong or unsafe question?** The system refuses it and uses a fixed question tree instead. The safety questions are never left to the AI.

**What if the patient has an emergency the rules don't cover?** Three layers: red-flag rules, a word scan in three languages, and an urgent-help button that always works. A person still sees every patient.

**Is patient data safe? Does it go to Google?** Identifiers are encrypted and every action is audited. Only de-identified facts (age group, sex, answers, never name or phone number) go to the AI, and only if the hospital switches it on. The statement asks for processing "within the platform", so a real deployment needs hospital approval and ideally a hospital-hosted speech service.

**Why Bhashini / AI4Bharat?** The problem statement names them for Indian-language speech. We built the connection, but have not tested it with real credentials. Browser speech is the working default and the fallback.

**How accurate is the speech in a noisy hospital?** Not measured yet. A benchmark harness is ready but no recordings have been run. We say so rather than claim a number.

**How does it read handwritten prescriptions?** The OCR works best on printed text. Handwriting is the hardest case and a known limit; unreadable files get a retake request.

**What about children, the blind, or patients who can't speak?** The staff portal lets a nurse register and assist the patient. Dedicated child and accessibility flows are future work.

**How would it scale to 5,000 patients a day?** Stateless API servers behind a load balancer, a PostgreSQL database, and a background queue for documents. A load test report exists, from synthetic data only.

**What is real and what is simulated?** Real: the interview, alerts, document reading, analysis, summary, portals, audit. Simulated: SMS OTP, ABDM and HIS connections. Not yet done: clinician review of rules, a usability test with real patients, and a pilot.

**Why not use a single big LLM for everything?** Safety. Rules give guarantees that a model can't: they are consistent, testable and auditable. The AI makes the interview flexible; the rules keep it safe.

## 10. Honest limitations (say these yourself before they are asked)
1. Red-flag rules and emergency words are a developer draft, not yet reviewed by a clinician.
2. Hindi and Marathi wording is unreviewed by native speakers.
3. Bhashini was not tested with real credentials; no field accuracy numbers.
4. The free Gemini key limits real use to a few patients a day.
5. HIS, ABDM and SMS are simulated.
6. No usability study with real patients yet.
7. Sending patient text to an outside AI needs hospital approval and a consent decision.

## 11. Future work
1. Clinician and language review of rules, questions and the word list.
2. Pilot in one hospital department with supervised use.
3. Real SMS OTP, ABDM and HIS integrations.
4. Hospital-hosted Bhashini so audio never leaves the hospital.
5. Paid or hospital-hosted model quota; compare Gemini and Claude on the same interviews.
6. Usability test with elderly and low-literacy patients; child and accessibility flows.
7. An AI safety net that reads free text and can only add alerts.

## 12. Files to open if asked
| Topic | File |
|---|---|
| Full requirements as built | `docs/PatientCase_AI_PRD_v2_as_built.md` |
| Use cases | `docs/use-cases.md` |
| Red-flag rules and word list | `docs/redflag-rules-review.md` |
| Data flow and privacy | `docs/data-flow.md` |
| Presentation slides | `docs/PatientCase_AI_SIH2026_Presentation.pdf` |
| How to run | `README.md` |
