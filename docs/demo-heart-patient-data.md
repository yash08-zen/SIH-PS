# Demo script: synthetic heart patients for the AI interview

All people, numbers and medicines below are **invented**. No real patient data is used. Mobile numbers are placeholders; the one-time code is shown on the screen in development, so no SMS is sent.

Use **Case 1** as the main demo. Use **Case 2** if the evaluators ask for another example, and **Case 3** to show the emergency alert.

> Before the demo: run Case 1 once yourself the day before. If Gemini is switched on, the free key allows only about 20 requests a day, so do not rehearse more than once on the same day. If the AI is unavailable the interview carries on with the fixed question tree; the answers below work for both.

---

## Case 1 (main): Chest pressure on effort, possible angina

### Registration

| Field | Enter |
|---|---|
| Language | English (switch to Hindi or Marathi to show three languages) |
| New or returning | I am new |
| Full name | Ramesh Kulkarni |
| Age | 58 |
| Sex | Male |
| Mobile | 9000000001 |
| One-time code | Type the code shown on the screen |
| Consent | Accept all four (history, documents, hospital sharing, ABHA) |
| Listening mode | Listen and Tap (or Listen and Speak to show voice) |

### Interview answers (say or type these)

| # | Question the system asks | Your answer |
|---|---|---|
| 1 | What is the reason for your visit today? | **"Pressure in my chest when I walk fast. I sweat a lot and the pain goes to my left arm. It eases when I rest."** |
| 2 | Are you having any of these right now? (emergency signs) | **None of these** |
| 3 | Which is closest to your problem? (skipped if it reads "chest" from your words) | **Chest pain** |
| 4 | How long has this been going on? | **1 to 3 days** |
| 5 | Did the pain start suddenly or slowly? | **Suddenly** |
| 6 | Do you also have any of these? | **Sweating** and **Nausea** |
| 7 | How bad is the pain, 0 to 10? | **7** |
| 8 | Are you taking any medicines now? | **Yes** |
| 9 | Which medicines? | **"Metformin 500 mg twice daily, Amlodipine 5 mg once daily, Omeprazole 20 mg once daily, and Aspirin 75 mg sometimes."** |
| 10 | Are you allergic to any medicine or food? | **Yes** |
| 11 | What are you allergic to? | **"Penicillin. It gives me a rash."** |

If the **AI interviewer** is on, the model writes the middle questions itself, so the wording and order differ from the table. Answer them naturally from this background:

| If the AI asks about | Answer |
|---|---|
| Where the pain is, and what it feels like | Centre and left of the chest, a heavy pressure, like a weight, not sharp |
| Where it spreads | To the left arm and a little to the jaw |
| What brings it on | Walking fast, climbing stairs; comes within a few minutes of effort |
| What eases it | Resting for about 10 minutes |
| How long each episode lasts | About 10 to 15 minutes |
| Breathlessness | Yes, a little, along with the pain |
| Past illnesses | Diabetes for 8 years, high blood pressure for 6 years |
| Heart disease before, or an operation | No heart problem diagnosed earlier; no operations |
| Smoking, tobacco, alcohol | Smokes about 10 beedis a day for 30 years; no alcohol |
| Family history | Father had a heart attack at 55 |
| Work | Shop owner, mostly sitting |

### Review step
Open **Review** and change one answer (for example the pain score from 7 to 8) to show that a patient can correct anything.

### Documents (optional, shows the cross-checking)
Upload these synthetic files from `server/test/fixtures/docs/`:

| File | What it shows |
|---|---|
| `en-rx-printed.png` | A prescription: Metformin, Amlodipine and Omeprazole; diabetes and hypertension. These match the medicines in answer 9, so the medicine check reconciles them. **Aspirin is in your answer but not on the prescription**, so the doctor sees it listed as "patient said, not in files". |
| `en-lab-printed.png` | Fasting glucose 142 (high), HbA1c 7.8 (high), haemoglobin 10.2 (low) |
| `en-lab-scan.jpg` | Total cholesterol 231 (high), TSH 6.2 (high), from a poor-quality scan |

Note: these synthetic files were generated with other names and a female haemoglobin range; they are for showing the reading and cross-checking, not for the story to match perfectly.

### What the evaluators should see after you submit

| Screen | What appears |
|---|---|
| Patient | "What you told us" recap in the patient's own words, labelled as automatically written. No findings or alerts. |
| Staff | An emergency-level alert for chest pain with sweating (the red-flag rule `RF-CHEST-SWEATING`), live, with the triggering answers. Acknowledge it. This rule reads the fixed tree's "Do you also have any of these?" question (answer 6). With the AI interviewer on, that exact question may not be asked, so the alert may not appear; run it once beforehand, and use Case 3 for a dependable alert. |
| Doctor | Summary with a source on every line, a "not answered" list, the overview card, out-of-range labs, the medicine check, and **Possible conditions to consider** with **Heart attack or angina** near the top, a "can't miss" marker, and what to ask or check at the bedside. |

In the developers' test of all 48 conditions, this story ranked heart attack or angina first. That test used synthetic stories written by the developers, so describe it as a demonstration and not as proven accuracy.

### Same sentence in Hindi and Marathi (to show three languages)

These are draft translations; check them with a native speaker before the demo.

- **Hindi:** "तेज़ चलने पर मेरी छाती में दबाव होता है। बहुत पसीना आता है और दर्द बाएँ हाथ में जाता है। आराम करने से कम हो जाता है।"
- **Marathi:** "वेगाने चालताना माझ्या छातीत दाब जाणवतो. खूप घाम येतो आणि वेदना डाव्या हातात जातात. विश्रांती घेतल्यावर कमी होते."

---

## Case 2: Breathless lying flat, swollen feet (possible heart failure)

| Field | Enter |
|---|---|
| Name, age, sex | Savitri Deshmukh, 71, Female (the test story used a male patient; either works) |
| Mobile | 9000000002 |
| Reason | **"I get breathless when I lie flat and both my feet swell by the evening. I feel tired all the time. I have a heart problem."** |
| Emergency signs | None of these |
| Closest to your problem | Something else (or leave it if read from the words) |
| How long | 1 to 4 weeks |
| Where exactly, what do you feel | "Breathless at night, I need two pillows. Both ankles are swollen." |
| Getting better, same or worse | **Same** |
| Long-term illnesses | **Heart** and **High blood pressure** |
| Heart: any of these | **Leg swelling** (add Palpitations if you like) |
| Medicines | Yes: "Furosemide 40 mg morning, Telmisartan 40 mg once daily, Aspirin 75 mg once daily." |
| Allergy | No |

Expected doctor view: **Heart failure** suggested, with the "heart" history and leg swelling shown as what fits.

---

## Case 3: Emergency, to show the alert (about 2 minutes)

Use a new patient so the staff screen shows a fresh alert.

| Field | Enter |
|---|---|
| Name, age, sex | Mohan Patil, 55, Male |
| Mobile | 9000000003 |
| Reason | **"Crushing chest pain since this morning, I am sweating a lot and feel faint."** |
| Emergency signs | Tick **Chest pain** (and optionally **Fainting**) |

What happens: a **priority (emergency) alert** appears on the staff screen and on the doctor's banner within about a second, naming the rule or the exact words that triggered it. The patient only sees "Please wait. Staff will be with you shortly." Acknowledge it on the staff screen.

You can also press the red **I need urgent help** button on any patient screen to show the third layer.

---

## Suggested 6-minute order

1. Two browser windows: patient on the left, staff on the right (signed in as `staff.test`).
2. Case 1 registration and interview (3 minutes). Say that the questions follow what the patient says and that medicines and allergies are always asked last.
3. Show the alert arriving on the staff screen while the patient finishes.
4. Open the doctor screen (`doctor.test`) and walk through summary, sources, labs, medicine check and possible conditions (2 minutes).
5. Close with Case 3 or the red button for the emergency layers.

Demo accounts: `staff.test` / `staff-demo-pass`, `doctor.test` / `doctor-demo-pass`, `admin.test` / `admin-demo-pass`.

## Things to say, and not to say

- Say: "The software never diagnoses. This list is decision support for the doctor, who decides."
- Say: "Every number here is synthetic."
- Do not say the possible-conditions accuracy is proven; it was checked on stories the developers wrote.
- If the microphone or the AI fails, say that falling back to tapping and to the fixed question tree is the designed behaviour.
