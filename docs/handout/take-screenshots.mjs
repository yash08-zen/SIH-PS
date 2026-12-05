// Takes the three screenshots used in the handout from the running app (web on :5173, API on :4000), by driving headless Chrome over its debugging port.
// No packages needed. Run: node docs/handout/take-screenshots.mjs <encounter-id-for-the-doctor-screen>
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'assets');
mkdirSync(out, { recursive: true });
const encounter = process.argv[2];
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const profile = mkdtempSync(path.join(tmpdir(), 'handout-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let version;
for (let i = 0; i < 50 && !version; i++) { try { version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await sleep(200); } }
const pages = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const ws = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0; const waiting = new Map(); const listeners = [];
ws.onmessage = (m) => { const msg = JSON.parse(m.data); if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); } else listeners.forEach((l) => l(msg)); };
const send = (method, params = {}) => new Promise((resolve) => { const n = ++id; waiting.set(n, resolve); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
const go = async (url) => { await send('Page.navigate', { url }); await sleep(1500); };
const until = async (test, ms = 25000) => { for (let t = 0; t < ms; t += 400) { if (await run(test)) return true; await sleep(400); } return false; };
const shot = async (name, w, h) => {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await sleep(600);
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(path.join(out, name), Buffer.from(r.result.data, 'base64'));
  console.log('saved', name);
};
const api = (method, p, body) => `fetch('/api${p}', { method: '${method}', headers: { 'content-type': 'application/json' }, credentials: 'include', body: ${body ? `JSON.stringify(${JSON.stringify(body)})` : 'undefined'} }).then(async (r) => ({ s: r.status, b: await r.json().catch(() => null) }))`;

await send('Page.enable');
await go('http://localhost:5173/');

// 1. the patient's interview screen: a new demo patient, up to the first question the AI interviewer writes
const mobile = `9${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
const otp = await run(`(${api('POST', '/patient/otp/send', { mobile })})`);
const ver = await run(`(${api('POST', '/patient/otp/verify', { challengeId: otp.b.challengeId, code: otp.b.devCode })})`);
await run(`(${api('POST', '/patient/register', { fullName: 'Demo Patient', age: 47, sex: 'male', mobile, language: 'en', registrationConsent: true, verificationToken: ver.b.verificationToken })})`);
await run(`(${api('POST', '/patient/consent', { purposes: { history: true, documents: true, his_sharing: false, abha_linking: false }, language: 'en' })})`);
await run(`(${api('PUT', '/patient/interview/listening-mode', { mode: 'listen_tap' })})`);
const CONFIRM = { visual: true, audio: true };
await run(`(${api('POST', '/patient/interview/answer', { questionKey: 'cc.reason', value: 'I have a hard painful corn on the sole of my foot near the toe. It hurts when I walk or wear shoes.', modality: 'tap' })})`);
await run(`(${api('POST', '/patient/interview/answer', { questionKey: 'emergency.screen', value: ['none'], modality: 'tap', confirmation: CONFIRM })})`);
const next = await run(`(${api('GET', '/patient/interview/next')})`);
console.log('next question:', next?.b?.question?.key, '-', next?.b?.question?.text);
await go('http://localhost:5173/patient');
await until(`document.body.innerText.includes(${JSON.stringify((next?.b?.question?.text ?? 'question').slice(0, 25))})`);
await shot('patient-interview.png', 1280, 820);

// 2. the doctor's screen with the possible-conditions list
await go('http://localhost:5173/');
await run(`(${api('POST', '/auth/login', { username: 'doctor.test', password: 'doctor-demo-pass' })})`);
await go(`http://localhost:5173/doctor/workspace?encounter=${encounter}`);
await until(`document.body.innerText.includes('Possible conditions to consider')`);
await run(`document.querySelector('.dx-card')?.scrollIntoView({ block: 'start' })`);
await sleep(500);
await shot('doctor-dashboard.png', 1440, 900);

// 3. the staff alert screen
await go('http://localhost:5173/');
await run(`(${api('POST', '/auth/login', { username: 'staff.test', password: 'staff-demo-pass' })})`);
await go('http://localhost:5173/staff/alerts');
await until(`document.querySelector('.alert-card') !== null`, 12000);
await shot('staff-alerts.png', 1440, 900);

ws.close();
chrome.kill();
process.exit(0);
