// 4-in-1 Classroom Helper: app logic
(() => {
const C = window.APP_CONFIG || {};
const DEMO = !!window.DEMO;
const $ = s => document.querySelector(s);
const capFirst = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ds = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ds(new Date());
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const nice = s => { const d = pd(s); return d.getDate() + ' ' + MON[d.getMonth()]; };
const hm = t => String(t || '').replace(/^0/, '');
const monday = s => { const x = pd(s); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ds(x); };
const addDays = (s, n) => { const x = pd(s); x.setDate(x.getDate() + n); return ds(x); };
const best = list => list.reduce((a, b) => (b.probability > a.probability ? b : a));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const hash = v => { let h = 0; for (const c of String(v)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const longDate = () => pd(today()).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const UNI_MISSES = C.UNIFORM_MISS_CLASSES || ['ID card missing', 'Tie missing', 'Not in uniform'];
const reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------------- Icons ---------------- */
const P = {
  home: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  cam: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  ticks: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  eyeoff: '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const GLYPH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg>';
const MARK = `<span class="appic">${GLYPH}</span>`;
const PAL = [['#DBEAFE', '#1E40AF'], ['#DCFCE7', '#166534'], ['#FEF3C7', '#92400E'], ['#FFE4E6', '#9F1239'], ['#EDE9FE', '#5B21B6'], ['#CCFBF1', '#115E59'], ['#FFEDD5', '#9A3412'], ['#E0F2FE', '#075985']];
const tint = id => { const [b, f] = PAL[hash(id) % PAL.length]; return `background:${b};color:${f}`; };
const initials = n => String(n || '?').replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const av = (name, id, cls = '') => `<span class="av ${cls}" style="${tint(id)}">${esc(initials(name))}</span>`;

/* ---------------- Setup check ---------------- */
if (!DEMO && (!C.SUPABASE_URL || C.SUPABASE_URL.includes('YOUR-PROJECT'))) {
  $('#gate').innerHTML = `<section class="card login"><div class="brand" style="padding:0">${MARK}<div><b>Classroom Helper</b></div></div><h1 style="margin-top:24px;font-size:26px">Almost ready</h1><p class="mut">Open <b>config.js</b> and paste your Supabase Project URL and anon key, then reload this page.</p></section>`;
  return;
}
const db = DEMO ? window.DEMO_DB : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
  auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }   // signed in only while this window is open
});
if (!DEMO) { try { for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token$/.test(k) || k === 'ch-accounts') localStorage.removeItem(k); } catch (e) {} }   // forget sign-ins kept by older versions

/* ---------------- State ---------------- */
const S = { me: null, tab: 'home', students: [], recs: [], sid: null, range: 'term', q: '', more: false, edit: null, msgs: [], period: null, leaving: null, err: '', anim: true, booted: false, chat: null, chatQ: '', chatF: 'all', copied: new Set() };
const M = {}, MS = {};
const live = { on: false, status: '', rec: 0 };
const att = { on: false, session: null, seen: new Set(), streak: { name: null, n: 0 } };
const test = { on: false, since: 0, label: null, max: 0 };
const sound = { prev: null };   // the sound model's previous answer
const hud = { face: null, uni: null, pose: null, snd: null, smile: null };
const fc = { looks: [], boxes: [], n: 0, scan: 0, busy: false, cv: null, timer: null };   // face check: recent looks at faces
const demo = { person: null, uni: 'Full uniform', pose: 'Writing', voice: null, smile: false, t1: 0, t2: 0 };
const lastFlag = {}, warned = {};
let stream = null, timer = null, ticking = false, tickN = 0, voiceLog = [];
let recorder = null, initChunk = null, ring_ = [], waiting = [];
const video = document.createElement('video');
video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');

const nm = id => S.students.find(s => s.id === id)?.name || 'Name not added';
const first = id => nm(id).split(' ')[0];
const byName = n => S.students.find(s => s.name.trim().toLowerCase() === String(n).trim().toLowerCase());
const isMiss = x => x.type === 'uniform' && x.result !== C.FULL_UNIFORM_CLASS && x.result !== 'Not sure';
const isSound = x => (C.SOUND_FLAG_CLASSES || []).includes(x.result);
const who = x => x.student_id ? first(x.student_id) : x.voice_guess ? 'likely ' + first(x.voice_guess) : 'name not added';
const whoFull = x => x.student_id ? nm(x.student_id) : x.voice_guess ? 'Likely ' + nm(x.voice_guess) : 'Name not added';
const order = (a, b) => (b.day + b.time).localeCompare(a.day + a.time) || b.id - a.id;
const pct = a => { const t = a.filter(x => x.type === 'attendance'); return t.length ? Math.round(100 * t.filter(x => x.result !== 'Absent').length / t.length) : 0; };
const kindLabel = x => x.type === 'attendance' ? 'Attendance' : x.type === 'uniform' ? 'Uniform' : 'Flag · ' + x.status;

/* ---------------- Messages ---------------- */
function toast(t, k) {
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (k || '');
  el.innerHTML = ic(k === 'f' ? 'flag' : k === 'e' ? 'alert' : 'check') + `<div>${esc(t)}</div>`;
  box.prepend(el);
  while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => el.remove(), k === 'e' ? 7000 : 3800);
}
const say = (t, k) => {
  if (k === true) k = 'e';
  S.msgs.push({ t, e: k === 'e', f: k === 'f' });
  if (S.msgs.length > 30) S.msgs.shift();
  toast(t, k);
  if (S.tab === 'class') draw();
};

/* ---------------- Data ---------------- */
async function loadAll() {
  const st = await db.from('students').select('*').order('roll_no');
  if (st.error) throw st.error;
  S.students = st.data;
  let all = [], from = 0;
  for (;;) {
    const r = await db.from('records').select('*').gte('day', C.YEAR_START).order('day').order('time').order('id').range(from, from + 999);
    if (r.error) throw r.error;
    all = all.concat(r.data);
    if (r.data.length < 1000) break;
    from += 1000;
  }
  S.recs = all;
  if (!S.students.some(s => s.id === S.sid)) S.sid = S.students[0]?.id ?? null;
}
async function addRec(o) {
  const r = await db.from('records').insert(o).select().single();
  if (r.error) { say('Could not save: ' + r.error.message, 'e'); return null; }
  S.recs.push(r.data);
  return r.data;
}

/* ---------------- Saved on this device ---------------- */
const store = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
};
const roleLabel = m => m.admin || m.role === 'admin' ? 'App admin' : { class_teacher: 'Class teacher', teacher: (m.subject || 'Subject') + ' teacher', principal: 'Principal' }[m.role] || '';

/* ---------------- Back button and pop-ups ---------------- */
let modal = null;
function pushModal(k) { modal = k; try { history.pushState({ m: k }, ''); } catch (e) {} }
function hideModal(k) {
  if (k === 'sheet') $('#sheet').classList.remove('on');
  if (k === 'clip') closeClipNow();
  if (k === 'story') closeStoryNow();
  if (k === 'chat') { S.chat = null; draw(); }
}
function closeModal() {
  if (!modal) return;
  if (history.state && history.state.m === modal) history.back();   // the popstate below hides it
  else { const k = modal; modal = null; hideModal(k); }
}
function goTab(t) {
  if (modal === 'chat') { modal = null; S.chat = null; }
  S.tab = t; S.edit = null; S.leaving = null; S.more = false; S.anim = true;
  if (location.hash.slice(1) !== t) { try { history.pushState({ t }, '', '#' + t); } catch (e) {} }
  draw(); scrollTo(0, 0);
}
addEventListener('popstate', () => {
  if (modal) { const k = modal; modal = null; hideModal(k); return; }
  if (!S.me) return;
  const t = location.hash.slice(1) || tabsFor()[0][0];
  if (VIEWS[t] && t !== S.tab) { S.tab = t; S.edit = null; S.leaving = null; S.more = false; S.anim = true; draw(); scrollTo(0, 0); }
});
function openSheet() {
  $('#sheetBody').innerHTML = `<div class="grab"></div>
    <div class="row1">${av(S.me.name, S.me.id)}<div><b>${esc(S.me.name)}</b><small>${esc(roleLabel(S.me))} · ${esc(C.CLASS_NAME || '')}</small></div></div>
    <button data-switch="1">${ic('users')}Switch user</button>
    <button class="out" data-out="1">${ic('out')}Sign out</button>
    <p class="foot">Classroom Helper</p>`;
  $('#sheet').classList.add('on');
  pushModal('sheet');
}

/* ---------------- Keep the screen on while the camera runs ---------------- */
let wake = null;
async function keepAwake(on) {
  try {
    if (on && !wake && navigator.wakeLock && document.visibilityState === 'visible') {
      wake = await navigator.wakeLock.request('screen');
      wake.addEventListener('release', () => { wake = null; });
    }
    if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch (e) { wake = null; }
}
document.addEventListener('visibilitychange', () => { if (live.on && document.visibilityState === 'visible') keepAwake(true); });

/* ---------------- Sign in ---------------- */
async function afterLogin() {
  const u = (await db.auth.getUser()).data.user;
  if (!u) return showLogin();
  const r = await db.from('staff').select('*').eq('id', u.id).maybeSingle();
  if (r.error || !r.data) { await db.auth.signOut(); return showLogin('This account is not on the staff list. Ask the class teacher to add it.'); }
  S.me = r.data;
  if (S.me.role === 'admin') { S.me.admin = true; S.me.role = 'class_teacher'; }   // app admin: same rights as the class teacher
  S.period = S.me.subject && C.SUBJECTS.includes(S.me.subject) ? S.me.subject : C.SUBJECTS[0];
  S.err = '';
  if (!S.booted) { S.booted = true; const h = location.hash.slice(1); if (VIEWS[h]) S.tab = h; }   // opened from a saved link
  try { await loadAll(); } catch (e) { S.err = 'Could not load data: ' + e.message; }
  S.anim = true;
  draw();
}
const DEMO_PASS = 'demo123';
const signInError = m => /invalid login credentials/i.test(m) ? 'Wrong email or password. Try again.' : /email not confirmed/i.test(m) ? 'This email is not confirmed yet. Open the confirmation email first.' : m;
function showLogin(err, email) {
  // nothing from the last person stays in memory
  S.me = null; S.chat = null; S.students = []; S.recs = []; S.msgs = []; S.copied = new Set(); S.sid = null; S.q = ''; S.edit = null; S.leaving = null;
  $('#shell').hidden = true;
  const demoBox = DEMO ? `<div class="demoacc"><b>Demo accounts</b><small>Each person has their own login. Tap one to fill it in, then press Sign in. The password for all four is ${DEMO_PASS}.</small>
    ${(window.DEMO_STAFF || []).map(a => `<button type="button" class="acc" data-fill="${esc(a.email)}">${av(a.name, a.id, 's')}<span><b>${esc(a.name)}</b><small>${esc(capFirst(a.label))} · ${esc(a.email)}</small></span></button>`).join('')}</div>` : '';
  $('#gate').innerHTML = `<section class="card login">
    <div class="brand" style="padding:0">${MARK}<div><b>Classroom Helper</b><small>${esc(C.CLASS_NAME || '')}</small></div></div>
    <h1>Sign in</h1>
    <p class="sub">Everyone signs in with their own account, on every computer and phone. Closing the app signs you out.</p>
    <form id="login" novalidate>
      <label>Email<input id="em" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(email || '')}"></label>
      <label>Password<span class="pw"><input id="pw" type="password" autocomplete="current-password"><button type="button" class="eye" data-a="showpw" aria-label="Show password" aria-pressed="false">${ic('eye')}</button></span></label>
      ${err ? `<p class="err" role="alert">${ic('alert')}<span>${esc(err)}</span></p>` : ''}
      <button class="b1" id="signin">Sign in</button>
    </form>
    ${demoBox || '<p class="sub" style="margin-top:16px">No account yet? Ask the class teacher to make one for you.</p>'}
  </section>`;
  $('#login').addEventListener('submit', async e => {
    e.preventDefault();
    const em = $('#em').value.trim(), pw = $('#pw').value, btn = $('#signin');
    if (!em || !pw) return showLogin('Enter your email and password.', em);
    btn.disabled = true; btn.textContent = 'Signing in…';
    const r = await db.auth.signInWithPassword({ email: em, password: pw });
    if (r.error) return showLogin(signInError(r.error.message), em);
    afterLogin();
  });
  setTimeout(() => { const f = email ? $('#pw') : $('#em'); if (f && matchMedia('(pointer: fine)').matches) f.focus(); }, 60);
}

/* ---------------- Models ---------------- */
async function loadAudio(p) {
  const base = new URL(p, location.href).href;   // the sound library only accepts full http(s) addresses
  const r = speechCommands.create('BROWSER_FFT', undefined, base + 'model.json', base + 'metadata.json');
  await r.ensureModelLoaded();
  return r;
}
const MP_VERSION = '0.10.32';   // MediaPipe face landmark library
async function loadFaceCheck(p) {
  if (!p) throw new Error('off');
  const base = new URL(p, location.href).href;
  const smile = await fetch(base + 'smile.json').then(r => { if (!r.ok) throw new Error('smile.json ' + r.status); return r.json(); });
  const cdn = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}`;
  const mp = await import(cdn + '/vision_bundle.mjs');
  const files = await mp.FilesetResolver.forVisionTasks(cdn + '/wasm');
  const make = delegate => mp.FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate },
    runningMode: 'IMAGE', numFaces: 4, outputFaceBlendshapes: true, minFaceDetectionConfidence: 0.5
  });
  let lm;
  try { lm = await make('GPU'); } catch (e) { lm = await make('CPU'); }
  const idx = {}; smile.names.forEach((n, i) => { idx[n] = i; });
  let pic = null;   // picture-based smile model (looks at the face itself), used together with the expression scores
  if (smile.mix) { try { pic = await tf.loadLayersModel(base + 'smile-model.json'); tf.tidy(() => pic.predict(tf.zeros([1, 64, 64, 1]))); } catch (e) { console.warn('smile picture model', e); } }
  return { lm, smile, idx, pic };
}
async function loadModels() {
  const P_ = C.MODELS;
  const jobs = {
    faces: () => tmImage.load(P_.faces + 'model.json', P_.faces + 'metadata.json'),
    uniform: () => tmImage.load(P_.uniform + 'model.json', P_.uniform + 'metadata.json'),
    pose: () => tmPose.load(P_.pose + 'model.json', P_.pose + 'metadata.json'),
    sounds: () => loadAudio(P_.sounds),
    voices: () => loadAudio(P_.voices),
    facecheck: () => loadFaceCheck(P_.facecheck)
  };
  for (const k of Object.keys(jobs)) {
    if (M[k]) continue;
    MS[k] = 'loading';
    draw();
    try { M[k] = await jobs[k](); MS[k] = 'ready'; } catch (e) { MS[k] = 'not found'; console.warn(k, e); }
  }
}
function demoModels() {
  const r = Math.random;
  M.faces = { predict: async () => demo.person ? [{ className: demo.person, probability: 0.9 + r() * 0.08 }, { className: C.NO_ONE_CLASS, probability: 0.02 }] : [{ className: C.NO_ONE_CLASS, probability: 0.93 + r() * 0.05 }] };
  M.uniform = { predict: async () => [{ className: demo.uni, probability: 0.84 + r() * 0.12 }] };
  M.pose = { estimatePose: async () => ({ posenetOutput: null }), predict: async () => [{ className: demo.pose, probability: 0.82 + r() * 0.14 }] };
  M.sounds = { demo: true }; M.voices = { demo: true }; M.facecheck = { demo: true };
}

/* ---------------- Camera and dashcam memory ---------------- */
async function camOn() {
  if (DEMO) {
    demoModels();
    ['faces', 'uniform', 'pose', 'sounds', 'voices', 'facecheck'].forEach(k => { MS[k] = 'ready'; });
    live.on = true; live.status = 'Demo camera running'; keepAwake(true);
    hud.snd = { label: 'Background Noise', p: 0.9 }; hud.smile = { label: 'Faces, no smile', p: 0.08 };
    timer = setInterval(tick, 400);
    draw();
    say('Demo camera on. Use the demo buttons to act out what the camera would see.');
    return;
  }
  live.status = 'Starting camera…'; draw();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
  } catch (e) { live.status = ''; say('Camera or microphone blocked: ' + e.message, 'e'); return; }
  video.srcObject = stream;
  await video.play();
  live.on = true; live.status = 'Loading models…'; keepAwake(true); draw();
  await loadModels();
  startDashcam();
  await startListening();
  timer = setInterval(tick, 400);
  if (M.facecheck) faceLoop();
  live.status = 'Running'; draw();
}
async function camOff() {
  clearInterval(timer); timer = null;
  clearTimeout(fc.timer); fc.timer = null; fc.looks = []; fc.boxes = [];
  if (!DEMO) {
    try { if (typeof M.sounds?.isListening === 'function' && M.sounds.isListening()) await M.sounds.stopListening(); } catch (e) {}
    try { if (typeof M.voices?.isListening === 'function' && M.voices.isListening()) await M.voices.stopListening(); } catch (e) {}
    waiting.forEach(w => w.done());
    waiting = [];
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null; initChunk = null; ring_ = []; voiceLog = [];
    stream?.getTracks().forEach(t => t.stop()); stream = null;
  }
  demo.person = null; demo.pose = 'Writing';
  if (att.on) await endAtt();
  live.on = false; test.on = false; live.status = ''; keepAwake(false);
  hud.face = hud.uni = hud.pose = hud.snd = hud.smile = null;
  draw();
}
function startDashcam() {
  const type = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!type) { say('This browser cannot record clips. Use Chrome or Edge.', 'e'); return; }
  recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: C.CLIP_BITRATE });
  recorder.ondataavailable = e => {
    if (!e.data || !e.data.size) return;
    if (!initChunk) { initChunk = e.data; return; }          // first chunk holds the file header
    ring_.push(e.data);                                      // the last seconds, in memory only
    while (ring_.length > C.CLIP_SECONDS_BEFORE) ring_.shift();
    for (const w of waiting.slice()) { w.after.push(e.data); if (w.after.length >= C.CLIP_SECONDS_AFTER) w.done(); }
  };
  recorder.start(1000);
}
function captureClip() {
  if (DEMO) return new Promise(res => setTimeout(() => res(null), 4000));
  return new Promise(res => {
    if (!recorder || !initChunk) return res(null);
    const w = { before: ring_.slice(), after: [], done: null };
    w.done = () => { waiting = waiting.filter(x => x !== w); res(new Blob([initChunk, ...w.before, ...w.after], { type: recorder?.mimeType || 'video/webm' })); };
    waiting.push(w);
  });
}

/* ---------------- Listening: sounds and voices ---------------- */
const LISTEN = { probabilityThreshold: 0, invokeCallbackOnNoiseAndUnknown: true, overlapFactor: 0.5, includeSpectrogram: false };
async function startListening() {
  sound.prev = null;
  if (M.sounds) {
    const labels = M.sounds.wordLabels();
    await M.sounds.listen(async r => {
      const sc = Array.from(r.scores);
      let bi = 0; sc.forEach((s, i) => { if (s > sc[bi]) bi = i; });
      hud.snd = { label: labels[bi], p: sc[bi] }; paintHUD();
      // A new answer comes about every half second, each about the last 1 second of sound.
      // Flag when two answers in a row point to laughing: one very sure (SOUND_MIN), the other at least a little (SOUND_SUPPORT).
      // Two answers in a row catch short giggles but skip most single coughs and bangs.
      const prev = sound.prev; sound.prev = { sc, bi };
      if (!prev) return;
      for (const lab of C.SOUND_FLAG_CLASSES) {
        const i = labels.indexOf(lab);
        if (i < 0) continue;
        const now = sc[i], before = prev.sc[i];
        const peak = min => (bi === i && now >= min && before >= C.SOUND_SUPPORT) || (prev.bi === i && before >= min && now >= C.SOUND_SUPPORT);
        let how = null;
        if (lab === 'Laughing' && M.facecheck) {
          // With the face check on: a laughing sound plus a smiling face at the same moment,
          // or, if no smiling face is seen, a laughing sound that is very sure two answers in a row.
          if (smilesNow() >= C.SMILE_LOOKS && peak(C.SOUND_MIN_WITH_FACE)) how = 'heard and seen';
          else if (bi === i && prev.bi === i && now >= C.SOUND_MIN_ALONE && before >= C.SOUND_MIN_ALONE) how = 'heard';
        } else if (peak(C.SOUND_MIN)) how = 'heard';
        if (how) {
          sound.prev = null;
          raiseFlag(lab, Math.max(now, before), 'sound', how);
          break;
        }
      }
    }, LISTEN);
  }
  if (M.voices) {
    await M.voices.listen(async r => {
      voiceLog.push({ t: Date.now(), s: Array.from(r.scores) });
      voiceLog = voiceLog.filter(v => Date.now() - v.t < 6000);
    }, LISTEN);
  }
}
function guessVoice() {
  if (DEMO) { const v = demo.voice; demo.voice = null; return v ? { id: v.id, conf: 72 + Math.floor(Math.random() * 18) } : null; }
  if (!M.voices) return null;
  const labels = M.voices.wordLabels();
  const recent = voiceLog.filter(v => Date.now() - v.t < 3000);
  if (!recent.length) return null;
  const avg = labels.map((_, i) => recent.reduce((a, v) => a + v.s[i], 0) / recent.length);
  let bi = -1;
  avg.forEach((s, i) => { if (!C.VOICE_IGNORE_CLASSES.includes(labels[i]) && (bi < 0 || s > avg[bi])) bi = i; });
  if (bi < 0 || avg[bi] < C.VOICE_MIN) return null;
  const st = byName(labels[bi]);
  return st ? { id: st.id, conf: Math.round(avg[bi] * 100) } : null;
}

/* ---------------- Face check: smiling faces near the camera ---------------- */
// About six times a second, look at one part of the picture: mostly close-ups of faces found in the last
// 3 seconds, otherwise the whole picture and then each quarter (so faces further away are found too).
const sigmoid = z => 1 / (1 + Math.exp(-z));
function smileLogit(cats) {   // expression-score checker: returns its score before the 0-to-1 squash
  const S = M.facecheck.smile; let z = S.b;
  for (const c of cats) { const i = M.facecheck.idx[c.categoryName]; if (i !== undefined) z += S.w[i] * c.score; }
  return z;
}
function faceCut(box) {   // the face as a 64x64 grey picture, cut the same way as for training
  const c = fc.fcv || (fc.fcv = document.createElement('canvas')); c.width = c.height = 64;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, 64, 64);
  const s = Math.max(box.w, box.h) * 1.1;
  g.drawImage(video, box.x + box.w / 2 - s / 2, box.y + box.h / 2 - s / 2, s, s, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data, a = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) a[i] = ((d[4 * i] * 19595 + d[4 * i + 1] * 38470 + d[4 * i + 2] * 7471 + 32768) >> 16) / 255;
  return a;
}
function smilesNow() {   // looks with a smiling face in the last 2 seconds
  const now = performance.now();
  return DEMO ? (demo.smile ? C.SMILE_LOOKS : 0) : fc.looks.filter(l => now - l.t <= 2000 && l.s >= C.SMILE_MIN).length;
}
function faceLoop() {   // a slower computer gets fewer looks a second, so the page stays smooth
  if (!live.on || !M.facecheck?.lm) return;
  const t0 = performance.now();
  faceLook();
  fc.timer = setTimeout(faceLoop, Math.max(160, 2.5 * (performance.now() - t0)));
}
function faceLook() {
  if (fc.busy || !M.facecheck?.lm || !live.on || video.readyState < 2 || !video.videoWidth) return;
  fc.busy = true;
  try {
    const W = video.videoWidth, H = video.videoHeight, now = performance.now();
    const clamp = (x, y, w, h) => { w = Math.min(w, W); h = Math.min(h, H); return [Math.max(0, Math.min(x, W - w)), Math.max(0, Math.min(y, H - h)), w, h]; };
    fc.boxes = fc.boxes.filter(b => now - b.t < 3000);
    fc.n++;
    let r;
    if (fc.boxes.length && fc.n % 4) {
      const b = fc.boxes[fc.n % fc.boxes.length], s = Math.max(b.w, b.h) * 2.6;
      r = clamp(b.x + b.w / 2 - s * 0.67, b.y + b.h / 2 - s * 0.5, s * 1.33, s);
    } else {
      const q = [[0, 0, W, H], [0, 0, W / 2, H / 2], [W / 2, 0, W / 2, H / 2], [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2]];
      r = q[fc.scan++ % q.length];
    }
    const cv = fc.cv || (fc.cv = document.createElement('canvas'));
    cv.width = Math.max(1, Math.round(r[2])); cv.height = Math.max(1, Math.round(r[3]));
    cv.getContext('2d').drawImage(video, r[0], r[1], r[2], r[3], 0, 0, cv.width, cv.height);
    const res = M.facecheck.lm.detect(cv);
    const found = res.faceBlendshapes || [];
    const faces = found.map((bs, k) => {
      let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
      for (const p of res.faceLandmarks[k]) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
      const box = { x: r[0] + x0 * r[2], y: r[1] + y0 * r[3], w: (x1 - x0) * r[2], h: (y1 - y0) * r[3], t: now };
      const same = fc.boxes.findIndex(o => Math.abs(o.x + o.w / 2 - box.x - box.w / 2) < box.w && Math.abs(o.y + o.h / 2 - box.y - box.h / 2) < box.h);
      if (same >= 0) fc.boxes[same] = box; else fc.boxes.push(box);
      return { z: smileLogit(bs.categories), box };
    });
    const { pic, smile } = M.facecheck;
    if (pic && faces.length) {   // both checks together: the expression scores and the face picture
      const cuts = new Float32Array(faces.length * 4096); faces.forEach((f, k) => cuts.set(faceCut(f.box), k * 4096));
      const pp = tf.tidy(() => pic.predict(tf.tensor4d(cuts, [faces.length, 64, 64, 1])).dataSync());
      faces.forEach((f, k) => { const q = Math.min(1 - 1e-4, Math.max(1e-4, pp[k])); f.s = sigmoid(smile.mix.picture * Math.log(q / (1 - q)) + smile.mix.scores * f.z + smile.mix.b); });
    } else faces.forEach(f => { f.s = sigmoid(f.z); });
    const best = faces.reduce((m, f) => Math.max(m, f.s), 0);
    fc.boxes = fc.boxes.slice(-6);
    fc.looks.push({ t: now, s: best, n: found.length });
    fc.looks = fc.looks.filter(l => now - l.t < 4000);
    const recent = fc.looks.filter(l => now - l.t <= 2000);
    const top = Math.max(0, ...recent.map(l => l.s));
    hud.smile = recent.some(l => l.n) ? { label: top >= C.SMILE_MIN ? 'Smiling face' : 'Faces, no smile', p: top } : { label: 'No face close enough', p: 0 };
    paintHUD();
  } catch (e) { console.warn('face check', e); }
  fc.busy = false;
}

/* ---------------- Watching: faces, uniform, pose ---------------- */
async function tick() {
  if (ticking || !live.on || (!DEMO && video.readyState < 2)) return;
  ticking = true; tickN++;
  try {
    if (M.faces) {
      const top = best(await M.faces.predict(video));
      const someone = top.className !== C.NO_ONE_CLASS;
      hud.face = { label: someone ? top.className : 'No one in view', p: top.probability };
      if (att.on) {
        if (someone && top.probability >= C.FACE_MIN) {
          att.streak = att.streak.name === top.className ? { name: top.className, n: att.streak.n + 1 } : { name: top.className, n: 1 };
          if (att.streak.n >= 3) await markPresent(top);
        } else att.streak = { name: null, n: 0 };
      }
      if (M.uniform && (DEMO || tickN % 3 === 0)) {
        if (someone) { const u = best(await M.uniform.predict(video)); hud.uni = { label: u.className, p: u.probability }; }
        else hud.uni = { label: 'No one in view', p: 0 };
      }
    }
    if (test.on && M.pose) {
      const { posenetOutput } = await M.pose.estimatePose(video);
      const top = best(await M.pose.predict(posenetOutput));
      hud.pose = { label: top.className, p: top.probability };
      if (C.POSE_FLAG_CLASSES.includes(top.className) && top.probability >= C.POSE_MIN) {
        if (!test.since || test.label !== top.className) { test.since = Date.now(); test.label = top.className; test.max = top.probability; }
        test.max = Math.max(test.max, top.probability);
        if (Date.now() - test.since >= C.POSE_SECONDS * 1000) { test.since = 0; raiseFlag(top.className, test.max, 'pose'); }
      } else test.since = 0;
    }
    paintHUD();
  } catch (e) { console.warn(e); }
  ticking = false;
}
function startAtt() {
  att.session = nowHM() < C.AFTERNOON_FROM ? 'Morning' : 'Afternoon';
  att.seen = new Set(S.recs.filter(x => x.day === today() && x.type === 'attendance' && x.session === att.session).map(x => x.student_id));
  att.on = true;
  say(att.session + ' attendance started. Students face the camera one at a time.');
}
async function endAtt() {
  att.on = false;
  for (const st of S.students) {
    if (att.seen.has(st.id)) continue;
    att.seen.add(st.id);
    await addRec({ day: today(), time: nowHM(), session: att.session, period: S.period, student_id: st.id, type: 'attendance', result: 'Absent' });
    S.msgs.push({ t: first(st.id) + ': absent', e: true });
  }
  say(att.session + ' attendance ended.');
}
async function markPresent(top) {
  const st = byName(top.className);
  if (!st) { if (!warned[top.className]) { warned[top.className] = 1; say(`Face class “${top.className}” doesn't match any student name. Check Students.`, 'e'); } return; }
  if (att.seen.has(st.id)) return;
  att.seen.add(st.id);
  const t = nowHM(), late = att.session === 'Morning' && t > C.LATE_AFTER;
  await addRec({ day: today(), time: t, session: att.session, period: S.period, student_id: st.id, type: 'attendance', result: late ? 'Late' : 'Present', confidence: Math.round(top.probability * 100) });
  let u = '';
  if (M.uniform) {
    const b = best(await M.uniform.predict(video));
    const res = b.probability >= C.UNIFORM_MIN ? b.className : 'Not sure';
    await addRec({ day: today(), time: t, session: att.session, period: S.period, student_id: st.id, type: 'uniform', result: res, confidence: Math.round(b.probability * 100) });
    if (res !== C.FULL_UNIFORM_CLASS) u = ' · ' + res.toLowerCase();
  }
  say(`${first(st.id)}: ${late ? 'late' : 'present'}, ${hm(t)}${u}`);
}

/* ---------------- Flags ---------------- */
async function raiseFlag(label, prob, kind, how) {
  const now = Date.now();
  if (now - (lastFlag[kind] || 0) < C.FLAG_COOLDOWN_SECONDS * 1000) return;
  lastFlag[kind] = now;
  const t = nowHM(), day = today();
  let sid = null, guess = null;
  if (kind === 'pose' && M.faces) {
    try { const f = best(await M.faces.predict(video)); const st = byName(f.className); if (st && f.probability >= C.FACE_MIN) sid = st.id; } catch (e) {}
  }
  if (kind === 'sound') guess = guessVoice();
  const m = { t: `Possible: ${label.toLowerCase()}${how ? ' (' + how + ')' : ''}${sid ? ' (' + first(sid) + ')' : guess ? ', voice sounds like ' + first(guess.id) + ' (' + guess.conf + '%)' : ''}, ${hm(t)}. Please check`, f: true, rec: true };
  S.msgs.push(m);
  toast(m.t, 'f');
  live.rec++;
  draw();
  const blob = await captureClip();
  live.rec = Math.max(0, live.rec - 1);
  m.rec = false;
  let path = null;
  if (DEMO) path = 'demo';
  else if (blob) {
    path = `${day}/${now}-${kind}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
    let up;
    try { up = await db.storage.from('clips').upload(path, blob, { contentType: blob.type }); } catch (e) { up = { error: e }; }
    if (up.error) { say('Clip not saved: ' + up.error.message, 'e'); path = null; }
  }
  await addRec({ day, time: t, period: S.period, student_id: sid, type: 'flag', result: label, confidence: Math.round(prob * 100), clip_path: path, status: 'Pending', voice_guess: guess?.id ?? null, voice_conf: guess?.conf ?? null });
  if (path) m.t += ' · 20-second clip saved';
  draw();
}

/* ---------------- Demo actions ---------------- */
function sim(kind) {
  const here = S.students.filter(s => S.recs.some(x => x.day === today() && x.student_id === s.id && x.type === 'attendance' && x.result !== 'Absent'));
  const pool = here.length ? here : S.students;
  if (!pool.length) return say('Add a student first.', 'e');
  if (kind === 'face') {
    const st = S.students.find(s => !att.seen.has(s.id));
    if (!st) return say('Everyone has been seen. Tap End attendance.', 'e');
    demo.person = st.name;
    demo.uni = Math.random() < 0.7 ? C.FULL_UNIFORM_CLASS : rnd(UNI_MISSES);
    clearTimeout(demo.t1); demo.t1 = setTimeout(() => { demo.person = null; }, 2600);
  }
  if (kind === 'pose') {
    demo.person = rnd(pool).name; demo.pose = 'Looking sideways';
    clearTimeout(demo.t2); demo.t2 = setTimeout(() => { demo.pose = 'Writing'; demo.person = null; }, 3800);
  }
  if (kind === 'laugh') {
    if (Date.now() - (lastFlag.sound || 0) < C.FLAG_COOLDOWN_SECONDS * 1000) return say('One sound flag at a time. Try again in a few seconds.', 'e');
    demo.voice = Math.random() < 0.8 ? rnd(pool) : null;
    hud.snd = { label: 'Laughing', p: 0.87 }; hud.smile = { label: 'Smiling face', p: 0.91 }; demo.smile = true; paintHUD();
    raiseFlag('Laughing', 0.87, 'sound', smilesNow() >= C.SMILE_LOOKS ? 'heard and seen' : 'heard');
    setTimeout(() => { hud.snd = { label: 'Background Noise', p: 0.9 }; hud.smile = { label: 'Faces, no smile', p: 0.08 }; demo.smile = false; paintHUD(); }, 2500);
  }
}

/* ---------------- Charts ---------------- */
let gid = 0;
function ring(p, color = '#1F5FE0', size = 64, txt) {
  const r = size / 2 - 6, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p ?? 0)), h = size / 2;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="#EEF1F5" stroke-width="7"/>${p == null ? '' : `<circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c * v / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${h} ${h})"/>`}<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central">${txt ?? (p == null ? '–' : Math.round(v) + '%')}</text></svg>`;
}
function spark(vals, color = '#1F5FE0') {
  if (vals.length < 2) return '';
  const W = 120, H = 40, mn = Math.min(...vals), mx = Math.max(...vals);
  const x = i => i * W / (vals.length - 1), y = v => H - 5 - (H - 10) * ((v - mn) / ((mx - mn) || 1));
  const d = vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d} L${W} ${H} L0 ${H} Z" fill="${color}" opacity=".12"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function lineChart(series, labels, o = {}) {
  const n = labels.length;
  if (!n) return '<div class="empty">No records in this range yet.</div>';
  const W = 640, H = 230, L = 44, R = 16, T = 16, B = 30, min = o.min ?? 0, max = o.max ?? 100, id = 'ga' + (++gid);
  const x = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1));
  const y = v => T + (H - T - B) * (1 - (v - min) / ((max - min) || 1));
  const f = v => v.toFixed(1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Line chart')}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${series[0].color}" stop-opacity=".32"/><stop offset="1" stop-color="${series[0].color}" stop-opacity="0"/></linearGradient></defs>`;
  for (let k = 0; k <= 4; k++) { const v = min + (max - min) * k / 4; s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L - 8}" y="${f(y(v) + 4)}" text-anchor="end">${Math.round(v)}${o.unit || ''}</text>`; }
  if (o.threshold != null && o.threshold >= min && o.threshold <= max) s += `<line x1="${L}" x2="${W - R}" y1="${f(y(o.threshold))}" y2="${f(y(o.threshold))}" stroke="#E5484D" stroke-width="1.5" stroke-dasharray="5 5" opacity=".8"/>`;
  const step = Math.ceil(n / 7);
  labels.forEach((l, i) => { const lastI = i === n - 1; if ((i % step === 0 && n - 1 - i >= step) || lastI) s += `<text class="ax" x="${f(x(i))}" y="${H - 8}" text-anchor="${n > 1 && lastI ? 'end' : n > 1 && i === 0 ? 'start' : 'middle'}">${esc(l)}</text>`; });
  series.forEach((se, k) => {
    const segs = []; let cur = [];
    se.vals.forEach((v, i) => { if (v == null) { if (cur.length) segs.push(cur); cur = []; } else cur.push([x(i), y(v), v, i]); });
    if (cur.length) segs.push(cur);
    const pathOf = sg => sg.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1])).join(' ');
    let len = 0;
    segs.forEach(sg => sg.forEach((p, i) => { if (i) len += Math.hypot(p[0] - sg[i - 1][0], p[1] - sg[i - 1][1]); }));
    if (k === 0) segs.forEach(sg => { if (sg.length > 1) s += `<path d="${pathOf(sg)} L${f(sg[sg.length - 1][0])} ${f(y(min))} L${f(sg[0][0])} ${f(y(min))} Z" fill="url(#${id})"/>`; });
    const d = segs.filter(sg => sg.length > 1).map(pathOf).join(' ');
    if (d) s += `<path class="${se.dash ? 'ln2' : 'ln'}" d="${d}" stroke="${se.color}" style="--len:${Math.ceil(len) + 2}"/>`;
    segs.forEach(sg => sg.forEach(p => { s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="9" fill="transparent"><title>${esc(labels[p[3]])}: ${esc(se.name)} ${Math.round(p[2])}${o.unit || ''}</title></circle>`; if (sg.length === 1) s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.5" fill="${se.color}"/>`; }));
    const lastSeg = segs[segs.length - 1];
    if (lastSeg && !se.dash) { const lp = lastSeg[lastSeg.length - 1]; s += `<circle cx="${f(lp[0])}" cy="${f(lp[1])}" r="5" fill="${se.color}" stroke="#ffffff" stroke-width="2.5"/>`; }
  });
  s += '</svg>';
  const items = (series.length > 1 ? series.map(se => `<span><i style="background:${se.color}"></i>${esc(se.name)}</span>`) : []).concat(o.threshold != null ? [`<span><i style="background:#E5484D"></i>${o.threshold}${o.unit || ''} limit</span>`] : []);
  return `<div class="chart">${s}</div>${items.length ? `<div class="legend">${items.join('')}</div>` : ''}`;
}
function donut(parts, center) {
  const tot = parts.reduce((a, p) => a + p.v, 0), r = 56, c = 2 * Math.PI * r;
  if (!tot) return '<div class="empty">Nothing to show in this range.</div>';
  let off = 0, s = `<svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="${esc(center)}"><circle cx="75" cy="75" r="${r}" fill="none" stroke="#EEF1F5" stroke-width="18"/>`;
  for (const p of parts) { const L = c * p.v / tot; s += `<circle cx="75" cy="75" r="${r}" fill="none" stroke="${p.color}" stroke-width="18" stroke-dasharray="${L.toFixed(1)} ${(c - L).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 75 75)"><title>${esc(p.label)}: ${p.v}</title></circle>`; off += L; }
  s += `<text x="75" y="73" text-anchor="middle" font-weight="700" font-size="28" fill="#101828">${tot}</text><text x="75" y="94" text-anchor="middle" font-size="12" fill="#667085">${esc(center)}</text></svg>`;
  return `<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">${s}<div class="legend" style="flex-direction:column;gap:10px;margin:0">${parts.map(p => `<span><i style="background:${p.color}"></i>${esc(p.label)} · <b style="color:var(--ink)">${p.v}</b></span>`).join('')}</div></div>`;
}
const hbars = (rows, max, unit = '') => rows.length ? `<div class="hbars">${rows.map(([l, v, col]) => `<div class="hbar"><span>${esc(l)}</span><div class="tr"><i style="width:${max ? Math.max(2, 100 * v / max) : 2}%;${col ? 'background:' + col : ''}"></i></div><em>${v}${unit}</em></div>`).join('')}</div>` : '<div class="empty">Nothing to show in this range.</div>';
function heat(from, to, statusOf) {
  let d = pd(monday(from)), cells = '';
  const end = pd(to), L = { p: 'Present', l: 'Late', a: 'Absent', h: 'Half day', '': 'No record' };
  while (d <= end) {
    const wd = d.getDay();
    if (wd > 0 && wd < 6) { const s = ds(d); if (s < from) cells += '<i class="x"></i>'; else { const st = statusOf(s); cells += `<i class="${st}" title="${nice(s)}: ${L[st]}"></i>`; } }
    d.setDate(d.getDate() + 1);
  }
  return `<div class="heat">${cells}</div>`;
}
const kpi = (icon, label, valHtml, sub, side) => `<div class="card kpi"><div><div class="lab">${ic(icon)}${esc(label)}</div><div class="val">${valHtml}</div><div class="del">${sub}</div></div>${side || ''}</div>`;
const num = (v, suf = '') => v == null ? '–' : `<span data-count="${v}" data-suf="${suf}">${v}${suf}</span>`;

/* ---------------- Shared pieces ---------------- */
function recMeta(x) {
  if (x.type === 'attendance') return x.result === 'Absent' ? ['x', 'f'] : x.result === 'Late' ? ['clock', 'w'] : ['check', 'ok'];
  if (x.type === 'uniform') return x.result === C.FULL_UNIFORM_CLASS ? ['shirt', 'ok'] : x.result === 'Not sure' ? ['shirt', ''] : ['shirt', 'w'];
  return [isSound(x) ? 'mic' : 'eye', x.status === 'Wrong' ? '' : 'f'];
}
function recItem(x) {
  const [i, k] = recMeta(x);
  return `<li><span class="ic ${k}">${ic(i)}</span><div class="t"><b>${esc(whoFull(x))}: ${esc(x.result)}</b><small>${kindLabel(x)}${x.period ? ' · ' + esc(x.period) : ''}${x.confidence ? ' · AI ' + x.confidence + '%' : ''}</small></div><time>${nice(x.day)} ${hm(x.time)}</time></li>`;
}
function computeAlerts() {
  const wk = monday(today()), term = S.recs.filter(x => x.day >= C.TERM_START), week = S.recs.filter(x => x.day >= wk), two = S.recs.filter(x => x.day >= addDays(today(), -13));
  const A = [];
  for (const s of S.students) {
    const m = term.filter(x => x.student_id === s.id);
    if (m.some(x => x.type === 'attendance')) { const p = pct(m); if (p < C.ALERT_ATTENDANCE_BELOW) A.push({ s, sev: 'f', icon: 'clock', t: `attendance ${p}% this term`, d: `Below the ${C.ALERT_ATTENDANCE_BELOW}% limit.` }); }
    const u = week.filter(x => x.student_id === s.id && isMiss(x)).length;
    if (u >= C.ALERT_UNIFORM_PER_WEEK) A.push({ s, sev: 'w', icon: 'shirt', t: `${u} uniform misses this week`, d: `The limit is ${C.ALERT_UNIFORM_PER_WEEK} a week.` });
    const f = two.filter(x => x.student_id === s.id && x.type === 'flag' && x.status === 'Correct').length;
    if (f >= C.ALERT_FLAGS_IN_14_DAYS) A.push({ s, sev: 'f', icon: 'flag', t: `${f} confirmed flags in two weeks`, d: 'Flags that a teacher marked correct.' });
  }
  return A;
}
const alertHtml = a => `<div class="alert ${a.sev === 'w' ? 'w' : ''}">${ic(a.icon)}<div style="flex:1"><b>${esc(a.s.name)}</b>: ${esc(a.t)}<div class="sub" style="margin:2px 0 0">${esc(a.d)}</div></div><button class="sm" data-sid="${a.s.id}" data-go="history">History</button></div>`;

/* ---------------- Overview ---------------- */
function dayInfo() {   // the latest school day with attendance (today, or the last school day)
  const t = today();
  const attDays = [...new Set(S.recs.filter(x => x.type === 'attendance').map(x => x.day))].sort();
  const dayK = attDays.includes(t) ? t : attDays[attDays.length - 1] || null;
  return { t, attDays, dayK, label: !dayK ? 'No attendance yet' : dayK === t ? 'Today' : 'Last school day, ' + nice(dayK) };
}
function dayCounts(dayK) {
  const dAtt = dayK ? S.recs.filter(x => x.day === dayK && x.type === 'attendance') : [];
  const sess = dAtt.some(x => x.session === 'Afternoon') ? 'Afternoon' : 'Morning';
  const cur = dAtt.filter(x => x.session === sess);
  const dUni = dayK ? S.recs.filter(x => x.day === dayK && x.type === 'uniform' && x.result !== 'Not sure') : [];
  const uOk = dUni.filter(x => x.result === C.FULL_UNIFORM_CLASS).length;
  return { sess, cur, present: cur.filter(x => x.result !== 'Absent').length, late: cur.filter(x => x.result === 'Late').length, absent: cur.filter(x => x.result === 'Absent').length, dUni, uOk, uPct: dUni.length ? Math.round(100 * uOk / dUni.length) : null };
}
const rail = (title, inner, more = '') => inner ? `<section class="rowx"><div class="rh"><h2>${title}</h2>${more}</div><div class="railwrap"><button class="ra l" data-scroll="-1" aria-label="Scroll left">${ic('chevL')}</button><div class="rail">${inner}</div><button class="ra r" data-scroll="1" aria-label="Scroll right">${ic('chevR')}</button></div></section>` : '';
function vHome() {
  const n = S.students.length, { attDays, dayK, label: dayLbl } = dayInfo();
  const { sess, cur, present, late, absent, uPct } = dayCounts(dayK);
  const tp = pct(S.recs.filter(x => x.day >= C.TERM_START));
  const days = attDays.slice(-30);
  const trend = days.map(d => pct(S.recs.filter(x => x.day === d)));
  const avg = a => a.length ? a.reduce((p, v) => p + v, 0) / a.length : 0;
  const delta = Math.round(avg(trend.slice(-10)) - avg(trend.slice(-20, -10)));
  const pendList = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').sort(order), pend = pendList.length;
  const wkC = S.recs.filter(x => x.type === 'flag' && x.status === 'Correct' && x.day >= monday(today())).length;
  const lo = trend.length ? Math.max(0, Math.floor((Math.min(...trend, C.ALERT_ATTENDANCE_BELOW) - 10) / 10) * 10) : 0;
  const A = computeAlerts();
  const recent = S.recs.slice().sort(order).slice(0, 7);
  const term = S.recs.filter(x => x.day >= C.TERM_START);
  const top = S.students.map(s => { const m = term.filter(x => x.student_id === s.id && x.type === 'attendance'); return { s, p: m.length ? pct(m) : null }; })
    .filter(x => x.p != null).sort((a, b) => b.p - a.p).slice(0, 10);
  const pp = n && cur.length ? Math.round(100 * present / n) : null;
  const heroT = !n ? 'Add your students to begin' : cur.length ? `${present} of ${n} present` : 'Attendance not taken yet';
  const bits = [cur.length ? `${late} late · ${absent} absent · ${sess.toLowerCase()}` : null, uPct != null ? `${uPct}% in full uniform` : null, pend ? `${pend} flag${pend > 1 ? 's' : ''} waiting for review` : 'No flags waiting'].filter(Boolean).join(' · ');
  const first_ = S.me.role === 'principal' ? `<button class="b1" data-go="history">${ic('chart')}Student history</button>`
    : !n && S.me.role === 'class_teacher' ? `<button class="b1" data-go="students">${ic('plus')}Add students</button>`
    : `<button class="b1" data-go="class">${ic('play')}Start class</button>`;
  const onTime = present - late, unseen = Math.max(0, n - cur.length);
  const parts_ = [['ok', onTime, 'on time'], ['w', late, 'late'], ['f', absent, 'absent'], ['', unseen, 'not seen']];
  const hero = `<section class="card today">
    <div class="tmain">
      <p class="eyebrow">${esc(dayLbl)} · ${esc(C.CLASS_NAME || '')}</p>
      <h2>${esc(heroT)}</h2>
      ${n && cur.length ? `<div class="stackbar" role="img" aria-label="${parts_.map(p => p[1] + ' ' + p[2]).join(', ')}">${parts_.filter(p => p[1] > 0).map(p => `<i class="${p[0] || 'n'}" style="flex:${p[1]}"></i>`).join('')}</div>
        <div class="legend2">${parts_.filter(p => p[1] > 0 || p[0] !== '').map(p => `<span><i class="${p[0] || 'n'}"></i>${p[1]} ${p[2]}</span>`).join('')}</div>`
        : `<p class="sub" style="margin:0">${n ? 'Turn on the camera in Classroom and start attendance.' : 'The class teacher adds students in Students.'}</p>`}
      <div class="acts">${first_}<button data-go="review">${ic('flag')}Review flags${pend ? ` (${pend})` : ''}</button></div>
    </div>
    <div class="tstats">
      <div><small>Attendance</small><b>${tp}%</b><em class="${trend.length > 10 ? (delta < 0 ? 'dn' : 'up') : ''}">${trend.length > 10 ? `This term · ${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% on the 10 days before` : 'This term, since ' + nice(C.TERM_START)}</em></div>
      <div><small>Full uniform</small><b>${uPct == null ? '–' : uPct + '%'}</b><em>${uPct == null ? 'No checks yet' : esc(dayLbl)}</em></div>
      <div><small>To review</small><b>${pend}</b><em>${wkC} confirmed this week</em></div>
    </div>
  </section>`;
  const attn = A.map(a => `<button class="pcard" data-chat="${a.s.id}" data-go="alerts"><span class="pimg" style="${tint(a.s.id)}">${esc(initials(a.s.name))}<i class="sev ${a.sev}">${ic(a.icon)}</i></span><span class="pbody"><b>${esc(a.s.name)}</b><small class="${a.sev}">${esc(capFirst(a.t))}</small></span></button>`).join('');
  const flags = pendList.map(x => `<button class="wcard" ${x.clip_path ? `data-clip="${x.id}"` : 'data-go="review"'}><span class="wimg ${isSound(x) ? 'snd' : 'eye'}"><span class="glyph">${ic(isSound(x) ? 'mic' : 'eye')}</span><span class="cf">AI ${x.confidence}%</span>${x.clip_path ? `<span class="play">${ic('play')}</span>` : ''}</span><span class="wbody"><b>${esc(x.result)}</b><small>${esc(whoFull(x))} · ${esc(x.period || '')} · ${nice(x.day)} ${hm(x.time)}</small></span></button>`).join('');
  const tops = top.map((x, i) => `<button class="tcard" data-sid="${x.s.id}" data-go="history" aria-label="Number ${i + 1}, ${esc(x.s.name)}, ${x.p}%"><span class="rk">${i + 1}</span><span class="timg" style="${tint(x.s.id)}"><span>${esc(initials(x.s.name))}</span><em>${x.p}%</em><small>${esc(first(x.s.id))}</small></span></button>`).join('');
  const reg = S.students.map(s => { const a = cur.find(x => x.student_id === s.id); const k = a ? (a.result === 'Present' ? 'ok' : a.result === 'Late' ? 'w' : 'f') : ''; return `<button class="rcard" data-sid="${s.id}" data-go="history">${av(s.name, s.id)}<b>${esc(first(s.id))}</b><span class="chip ${k}">${a ? esc(a.result) : 'Not seen'}</span><small>${a && a.result !== 'Absent' ? 'Arrived ' + hm(a.time) : 'Roll ' + esc(s.roll_no || '–')}</small></button>`; }).join('');
  return `${storiesRow(dayK)}${hero}
  ${rail('Needs attention', attn, '<button class="more" data-go="alerts">See all</button>')}
  ${rail('Flags to review', flags, '<button class="more" data-go="review">See all</button>')}
  ${rail(top.length >= 10 ? 'Top 10 attendance this term' : 'Top attendance this term', tops)}
  ${rail('Register · ' + esc(dayLbl), reg)}
  <div class="g g21" style="margin-top:26px">
    <div class="card"><div class="hd"><div><h2>${ic('chart')}Class attendance</h2><p class="sub">Last ${days.length} school days · the dashed line is the ${C.ALERT_ATTENDANCE_BELOW}% limit</p></div><span class="chip c">${tp}% this term</span></div>
      ${lineChart([{ name: 'Class', vals: trend, color: '#1F5FE0' }], days.map(nice), { threshold: C.ALERT_ATTENDANCE_BELOW, unit: '%', min: lo, label: 'Class attendance by day' })}
      ${trend.length ? `<div class="minis"><div><small>Average</small><b>${Math.round(avg(trend))}%</b></div><div><small>Best day</small><b>${Math.max(...trend)}%</b></div><div><small>Lowest day</small><b>${Math.min(...trend)}%</b></div><div><small>Days below ${C.ALERT_ATTENDANCE_BELOW}%</small><b>${trend.filter(v => v < C.ALERT_ATTENDANCE_BELOW).length}</b></div></div>` : ''}</div>
    <div class="card"><div class="hd"><h2>${ic('clock')}Recent activity</h2></div><ul class="list">${recent.map(recItem).join('') || '<li class="empty">Nothing recorded yet.</li>'}</ul></div>
  </div>`;
}

/* ---------------- Stories ---------------- */
const SDUR = 4500;
const ST = { order: [], i: 0, j: 0, p: null, timer: null, t0: 0, left: 0, down: 0 };
const storySeen = () => { try { return new Set(JSON.parse(store.get('ch-seen-' + today()) || '[]')); } catch (e) { return new Set(); } };
function markSeen(id) { const s = storySeen(); if (!s.has(String(id))) { s.add(String(id)); store.set('ch-seen-' + today(), JSON.stringify([...s])); } }
function storiesRow(dayK) {
  if (!S.students.length) return '';
  const seen = storySeen();
  const fresh = id => dayK && S.recs.some(x => x.day === dayK && x.student_id === id);
  return `<div class="stories" aria-label="Stories for ${esc(dayK ? nice(dayK) : 'today')}">
    <button class="story ${seen.has('class') ? 'seen' : ''}" data-story="class"><span class="rg"><span class="av cls">${GLYPH}</span></span><span class="nm">${esc(C.CLASS_NAME || 'Class')}</span></button>
    ${S.students.map(s => `<button class="story ${seen.has(String(s.id)) || !fresh(s.id) ? 'seen' : ''}" data-story="${s.id}"><span class="rg">${av(s.name, s.id)}</span><span class="nm">${esc(first(s.id))}</span></button>`).join('')}</div>`;
}
const FLAGWORD = { Pending: 'waiting for review', Correct: 'confirmed by a teacher', Wrong: 'marked wrong' };
function storySlides(id) {
  const { dayK } = dayInfo(), when = !dayK || dayK === today() ? 'Today' : nice(dayK);
  const tp = pct(S.recs.filter(x => x.day >= C.TERM_START));
  if (id === 'class') {
    const n = S.students.length, k = dayCounts(dayK);
    const pend = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').length;
    return { id: 'class', name: C.CLASS_NAME || 'Class', when, slides: [
      { bg: 'g1', icon: 'users', tag: 'Attendance', big: k.cur.length ? `${k.present} of ${n}` : 'Not taken', txt: k.cur.length ? `present · ${k.late} late · ${k.absent} absent` : 'Attendance has not been taken yet.' },
      { bg: 'g2', icon: 'shirt', tag: 'Uniform', big: k.uPct == null ? 'No checks' : k.uPct + '%', txt: k.uPct == null ? 'Uniform is checked during attendance.' : `${k.uOk} of ${k.dUni.length} checks in full uniform` },
      { bg: pend ? 'g4' : 'g3', icon: 'flag', tag: 'Flags', big: pend ? String(pend) : 'None', txt: pend ? `flag${pend > 1 ? 's' : ''} waiting for a teacher to review` : 'No flags waiting for review.', go: pend ? ['review', 'Review now'] : null },
      { bg: 'g5', icon: 'chart', tag: 'This term', big: tp + '%', txt: 'class attendance since ' + nice(C.TERM_START) }
    ] };
  }
  const s = S.students.find(x => x.id === id); if (!s) return null;
  const mine = dayK ? S.recs.filter(x => x.day === dayK && x.student_id === id) : [];
  const a = mine.filter(x => x.type === 'attendance').sort(order)[0];
  const u = mine.filter(x => x.type === 'uniform').sort(order)[0];
  const f = mine.filter(x => x.type === 'flag').sort(order);
  const tm = S.recs.filter(x => x.day >= C.TERM_START && x.student_id === id);
  const sp = tm.some(x => x.type === 'attendance') ? pct(tm) : null;
  return { id: s.id, name: s.name, when, slides: [
    a ? { bg: a.result === 'Present' ? 'g3' : a.result === 'Late' ? 'g6' : 'g4', icon: a.result === 'Absent' ? 'x' : a.result === 'Late' ? 'clock' : 'check', tag: 'Attendance', big: a.result, txt: a.result === 'Absent' ? `Marked absent · ${a.session.toLowerCase()}` : `Arrived at ${hm(a.time)} · ${a.session.toLowerCase()}` }
      : { bg: 'g0', icon: 'scan', tag: 'Attendance', big: 'Not seen', txt: dayK ? 'No attendance record for this day.' : 'Attendance has not been taken yet.' },
    u ? { bg: u.result === C.FULL_UNIFORM_CLASS ? 'g2' : u.result === 'Not sure' ? 'g0' : 'g6', icon: 'shirt', tag: 'Uniform', big: u.result, txt: u.result === C.FULL_UNIFORM_CLASS ? 'Checked at attendance' : u.result === 'Not sure' ? 'The camera could not tell' : 'Noticed at attendance' }
      : { bg: 'g0', icon: 'shirt', tag: 'Uniform', big: 'Not checked', txt: 'No uniform check for this day.' },
    f.length ? { bg: 'g4', icon: 'flag', tag: 'Flags', big: f.length === 1 ? f[0].result : f.length + ' flags', txt: f.slice(0, 3).map(x => `${x.result} at ${hm(x.time)}, ${FLAGWORD[x.status] || x.status}`).join('\n'), go: f.some(x => x.status === 'Pending') ? ['review', 'Review now'] : null }
      : { bg: 'g3', icon: 'check', tag: 'Flags', big: 'No flags', txt: 'Nothing was flagged for this day.' },
    { bg: 'g5', icon: 'chart', tag: 'This term', big: sp == null ? '–' : sp + '%', txt: `attendance · class average ${tp}%`, go: ['history', 'See full history', s.id] }
  ] };
}
function openStory(id) {
  ST.order = ['class', ...S.students.map(s => s.id)];
  ST.i = Math.max(0, ST.order.findIndex(k => String(k) === String(id)));
  ST.j = 0;
  $('#story').classList.add('on');
  pushModal('story');
  renderStory();
}
function renderStory() {
  clearTimeout(ST.timer); ST.timer = null;
  const p = storySlides(ST.order[ST.i]);
  if (!p) return closeModal();
  ST.p = p; markSeen(p.id);
  const sl = p.slides[ST.j];
  $('#storyFrame').innerHTML = `<div class="sbg s${sl.bg}"></div>
    <div class="bars">${p.slides.map((_, k) => `<i class="${k < ST.j ? 'done' : k === ST.j ? 'now' : ''}"><b style="animation-duration:${SDUR}ms"></b></i>`).join('')}</div>
    <div class="shead">${p.id === 'class' ? `<span class="av cls">${GLYPH}</span>` : av(p.name, p.id)}<b>${esc(p.name)}</b><small>${esc(p.when)}</small><button class="x" data-a="storyx" aria-label="Close">${ic('x')}</button></div>
    <div class="slide" aria-live="polite"><span class="tagx">${esc(sl.tag)}</span><span class="ico">${ic(sl.icon)}</span><span class="big">${esc(sl.big)}</span><p>${esc(sl.txt).replace(/\n/g, '<br>')}</p></div>
    <div class="tap l" data-tap="-1"></div><div class="tap r" data-tap="1"></div>
    ${sl.go ? `<div class="sfoot"><button data-sgo="${sl.go[0]}" ${sl.go[2] ? `data-sid="${sl.go[2]}"` : ''}>${esc(sl.go[1])}${ic('chevR')}</button></div>` : ''}`;
  ST.left = SDUR; ST.t0 = performance.now();
  ST.timer = setTimeout(() => storyStep(1), SDUR);
}
function storyPause() {
  if (!ST.timer) return;
  clearTimeout(ST.timer); ST.timer = null; ST.left -= performance.now() - ST.t0;
  const b = $('#storyFrame .bars i.now b'); if (b) b.style.animationPlayState = 'paused';
}
function storyResume() {
  if (ST.timer || !ST.p) return;
  const b = $('#storyFrame .bars i.now b'); if (b) b.style.animationPlayState = 'running';
  ST.t0 = performance.now(); ST.timer = setTimeout(() => storyStep(1), Math.max(0, ST.left));
}
function storyStep(dir) {
  if (!ST.p) return;
  ST.j += dir;
  if (ST.j >= ST.p.slides.length) { ST.i++; ST.j = 0; if (ST.i >= ST.order.length) return closeModal(); }
  if (ST.j < 0) { if (ST.i === 0) ST.j = 0; else { ST.i--; const q = storySlides(ST.order[ST.i]); ST.j = q ? q.slides.length - 1 : 0; } }
  renderStory();
}
function closeStoryNow() {
  clearTimeout(ST.timer); ST.timer = null; ST.p = null;
  $('#story').classList.remove('on'); $('#storyFrame').innerHTML = '';
  if (S.me && S.tab === 'home') draw();
}

/* ---------------- Classroom ---------------- */
function vClass() {
  const todayRecs = S.recs.filter(x => x.day === today()).sort(order);
  const names = { faces: 'Faces', uniform: 'Uniform', pose: 'Test behaviour', sounds: 'Sounds', voices: 'Voices', facecheck: 'Face check' };
  const mcls = s => s === 'ready' ? 'ready' : s === 'loading' ? 'loading' : s === 'not found' ? 'missing' : '';
  const meter = (id, t) => `<div class="meter" id="m-${id}"><small><span>${t}</span><span class="pc">—</span></small><b>Waiting…</b><div class="tr"><i style="width:0"></i></div></div>`;
  const meters = [M.faces && meter('face', 'FACE'), M.uniform && meter('uni', 'UNIFORM'), M.pose && test.on && meter('pose', 'TEST'), M.sounds && meter('snd', 'SOUND'), M.facecheck && meter('smile', 'FACE CHECK')].filter(Boolean).join('');
  const tags = `<span class="live">LIVE</span>${att.on ? `<span>${att.session.toUpperCase()} ATTENDANCE ${att.seen.size}/${S.students.length}</span>` : ''}${test.on ? '<span>TEST MODE</span>' : ''}${live.rec ? '<span class="rec">REC 20 s</span>' : ''}`;
  const feed = S.msgs.slice(-4).reverse();
  return `<div class="g g21">
    <div class="card"><div class="hd"><div><h2>${ic('cam')}Live classroom</h2><p class="sub">${live.on ? esc(live.status || 'Running') : 'Camera is off'}</p></div>
      <label class="mut" style="display:flex;gap:8px;align-items:center;font-size:13px">Period<select id="period">${C.SUBJECTS.map(s => `<option ${s === S.period ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label></div>
      <div class="camwrap" id="camwrap">${live.on
        ? (DEMO ? '<div class="demo-feed"><div class="desk"></div><div class="pers" id="dpers"></div></div>' : '') + `<div class="hud"><div class="scan"></div><div class="br tl"></div><div class="br tr2"></div><div class="br bl"></div><div class="br br2"></div><div class="tag">${tags}</div><div class="meters" id="meters">${meters}</div><div class="mem">MEMORY 10 s<div class="segs">${Array.from({ length: 10 }, (_, i) => `<i style="animation-delay:${i}s"></i>`).join('')}</div>NOTHING SAVED</div></div>`
        : `<div class="off"><div>${ic('cam')}<p>Turn on the camera to start.<br><small>${DEMO ? 'Demo mode acts out the camera with buttons.' : 'Allow the camera and microphone when the browser asks.'}</small></p></div></div>`}</div>
      ${feed.length ? `<ul class="list" style="margin-top:10px">${feed.map(m => `<li><span class="ic ${m.f ? 'f' : m.e ? 'w' : 'c'}">${ic(m.f ? 'flag' : m.e ? 'alert' : 'check')}</span><div class="t"><b style="font-weight:500">${esc(m.t)}</b>${m.rec ? `<div class="recbar"><i style="animation-duration:${DEMO ? 4 : C.CLIP_SECONDS_AFTER}s"></i></div><small>Keeping the last 10 seconds and recording 10 more</small>` : ''}</div></li>`).join('')}</ul>` : ''}
    </div>
    <div class="g" style="align-content:start">
      <div class="card"><h2>${ic('power')}Controls</h2>
        <div class="shut">
          <button class="shutter ${live.on ? 'on' : ''}" data-a="cam" aria-label="${live.on ? 'Turn off camera' : 'Turn on camera'}"><i></i></button>
          <div><b>${live.on ? 'Camera on' : 'Camera off'}</b><small>${live.on ? 'Tap the red button to stop' : 'Tap the button to turn on the camera'}</small></div>
        </div>
        <div class="modes">
          <button class="mode ${att.on ? 'on' : ''}" data-a="att" ${!live.on || !M.faces ? 'disabled' : ''}>${ic('scan')}<span>${att.on ? 'End attendance' : 'Start attendance'}</span>${att.on ? `<em>${att.seen.size}/${S.students.length}</em>` : ''}</button>
          <button class="mode ${test.on ? 'on t' : ''}" data-a="test" ${!live.on || !M.pose ? 'disabled' : ''}>${ic('eye')}<span>${test.on ? 'Test finished' : 'Test in progress'}</span></button>
        </div>
        ${DEMO && live.on ? `<div class="sim" style="margin-top:14px"><p>Demo: these buttons act out what the camera and microphone would notice.</p>
          <button class="sm" data-sim="face" ${!att.on ? 'disabled' : ''}>${ic('scan')}A student walks up to the camera</button>
          <button class="sm" data-sim="pose" ${!test.on ? 'disabled' : ''}>${ic('eye')}A student looks sideways in the test</button>
          <button class="sm" data-sim="laugh">${ic('mic')}Someone laughs loudly</button></div>` : ''}
        <h3 style="font-size:14px;margin:18px 0 10px">Models</h3>
        <div class="models">${Object.keys(names).map(k => `<div class="model ${mcls(MS[k])}"><i></i>${names[k]}<span class="mut" style="margin-left:auto;font-size:11px">${esc(MS[k] || 'off')}</span></div>`).join('')}</div>
        <p class="sub" style="margin-top:12px">Laughing and giggling are listened for whenever the camera is on, and checked against smiling faces near the camera.</p>
      </div>
      <div class="card"><div class="hd"><h2>${ic('clock')}Saved today</h2><span class="chip c">${todayRecs.length}</span></div>
        <ul class="list scrolly">${todayRecs.map(recItem).join('') || '<li class="empty">Nothing yet today.</li>'}</ul></div>
    </div></div>`;
}
function paintHUD() {
  const set = (id, v, hot) => {
    const el = document.getElementById('m-' + id); if (!el) return;
    const p = v ? Math.round(v.p * 100) : 0;
    el.querySelector('b').textContent = v ? v.label : 'Waiting…';
    el.querySelector('.pc').textContent = v ? p + '%' : '—';
    el.querySelector('.tr i').style.width = p + '%';
    el.classList.toggle('hot', !!hot);
  };
  set('face', hud.face);
  set('uni', hud.uni, hud.uni && hud.uni.p && hud.uni.label !== C.FULL_UNIFORM_CLASS && hud.uni.label !== 'No one in view');
  set('pose', hud.pose, hud.pose && C.POSE_FLAG_CLASSES.includes(hud.pose.label));
  set('snd', hud.snd, hud.snd && C.SOUND_FLAG_CLASSES.includes(hud.snd.label));
  set('smile', hud.smile, hud.smile && hud.smile.label === 'Smiling face');
  const dp = document.getElementById('dpers'); if (dp) dp.style.opacity = demo.person ? '.95' : '.12';
}

/* ---------------- Review ---------------- */
const canReview = x => S.me.role === 'class_teacher' || (S.me.role === 'teacher' && x.period === S.me.subject);
function vReview() {
  const P_ = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').sort(order);
  const done = S.recs.filter(x => x.type === 'flag' && x.status !== 'Pending' && x.day >= addDays(today(), -7)).sort(order);
  const allDone = S.recs.filter(x => x.type === 'flag' && x.status !== 'Pending');
  const acc = allDone.length ? Math.round(100 * allDone.filter(x => x.status === 'Correct').length / allDone.length) : null;
  const post = x => {
    const snd = isSound(x), name = whoFull(x), idk = x.student_id || x.voice_guess || 0, can = canReview(x);
    const src = x.student_id ? (snd ? 'Named by a teacher.' : 'Face recognised at the moment of the flag.') : x.voice_guess ? `Voice match ${x.voice_conf}%. Listen, then confirm or change the name.` : (snd ? 'Several voices or an unknown voice. Pick the name after listening.' : 'Face not recognised. Pick the name after watching.');
    return `<article class="post">
      <header><span class="rg">${av(name, idk)}</span><div><b>${esc(name)}</b><small>${esc(x.period || '')} · ${nice(x.day)}, ${hm(x.time)}</small></div><span class="chip w">Pending</span></header>
      <div class="media ${snd ? 'snd' : 'eye'}">${x.clip_path ? `<button class="playbig" data-clip="${x.id}" aria-label="Play the 20-second clip">${ic('play')}</button>` : '<span class="noclip">No clip saved</span>'}<span class="cf">AI ${x.confidence}% sure</span><span class="lab">${ic(snd ? 'mic' : 'eye')}${esc(x.result)}</span><span class="len">20 s</span></div>
      ${can ? `<div class="pacts"><button class="ok" data-rv="${x.id}" data-v="Correct">${ic('check')}Correct</button><button data-rv="${x.id}" data-v="Wrong">${ic('x')}Wrong</button></div>` : ''}
      <p class="cap"><b>${esc(x.result)}.</b> ${esc(src)}</p>
      ${can ? `<div class="cmts">${x.student_id ? '' : `<select id="who${x.id}" aria-label="Who was it"><option value="">Who was it?</option>${S.students.map(s => `<option value="${s.id}" ${s.id === x.voice_guess ? 'selected' : ''}>${esc(s.name)}${s.id === x.voice_guess ? ' (AI guess)' : ''}</option>`).join('')}</select>`}<input class="cmt" id="note${x.id}" placeholder="Add a teacher's note…" aria-label="Teacher's note"></div>`
        : `<p class="cap mut">Waiting for the ${esc(x.period)} teacher to review.</p>`}
    </article>`;
  };
  return `<div class="feedwrap">
    <div class="feed">${P_.length ? P_.map(post).join('') : `<div class="card allclear">${ic('check')}<b>All caught up</b><span>No flags waiting for review.</span></div>`}</div>
    <aside class="g" style="align-content:start">
      <div class="g" style="grid-template-columns:1fr 1fr">${kpi('check', 'Reviewed this week', num(done.length), 'Last 7 days')}${kpi('eye', 'AI was right', num(acc, '%'), allDone.length + ' flags reviewed')}</div>
      <div class="card"><div class="hd"><h2>${ic('clock')}Reviewed in the last 7 days</h2></div><ul class="list scrolly">${done.map(x => `<li>${av(whoFull(x), x.student_id || x.voice_guess || 0, 's')}<div class="t"><b>${esc(whoFull(x))}: ${esc(x.result)}</b><small>${esc(x.status)}${x.reviewed_by ? ' by ' + esc(x.reviewed_by) : ''}${x.note ? ' · “' + esc(x.note) + '”' : ''}</small></div><span class="chip ${x.status === 'Correct' ? 'f' : ''}">${esc(x.status)}</span></li>`).join('') || '<li class="empty">None yet.</li>'}</ul></div>
      <p class="sub">The AI only flags. Nothing happens to a student until a teacher marks a flag correct.</p>
    </aside></div>`;
}
async function review(id, v) {
  const x = S.recs.find(y => y.id === id), w = $('#who' + id);
  if (v === 'Correct' && w && !w.value) { w.focus(); return say('Pick who it was first.', 'e'); }
  const ch = { status: v, reviewed_by: S.me.name, note: $('#note' + id)?.value.trim() || null };
  if (w && w.value) ch.student_id = +w.value;
  const r = await db.from('records').update(ch).eq('id', id).select().single();
  if (r.error) return say('Could not save review: ' + r.error.message, 'e');
  Object.assign(x, r.data);
  toast(`Marked ${v.toLowerCase()}.`);
  draw();
}

/* ---------------- History ---------------- */
function vHistory() {
  if (!S.students.length) return '<div class="card"><div class="empty">No students yet. The class teacher adds them in Students.</div></div>';
  const START = { week: monday(today()), month: today().slice(0, 8) + '01', term: C.TERM_START, year: C.YEAR_START };
  const from = START[S.range], t = today();
  const all = S.recs.filter(x => x.day >= from), mine = all.filter(x => x.student_id === S.sid);
  const att_ = mine.filter(x => x.type === 'attendance'), uni = mine.filter(isMiss), fl = mine.filter(x => x.type === 'flag' && x.status === 'Correct');
  const ap = pct(mine), late = att_.filter(x => x.result === 'Late').length, n = S.students.length || 1, cA = pct(all);
  const st = S.students.find(s => s.id === S.sid) || S.students[0];
  const byDay = S.range === 'week' || S.range === 'month';
  const keyOf = d => byDay ? d : monday(d);
  const buckets = [...new Set(all.filter(x => x.type === 'attendance').map(x => keyOf(x.day)))].sort().slice(-24);
  const sv = buckets.map(b => { const r = att_.filter(x => keyOf(x.day) === b); return r.length ? pct(r) : null; });
  const cv = buckets.map(b => pct(all.filter(x => x.type === 'attendance' && keyOf(x.day) === b)));
  const COLS = ['#1F5FE0', '#14B8A6', '#F5A524', '#E5484D', '#8B5CF6'];
  const items = [...new Set(all.filter(isMiss).map(x => x.result))];
  const parts = items.map((u, i) => ({ label: u, v: uni.filter(x => x.result === u).length, color: COLS[i % COLS.length] })).filter(p => p.v);
  const weeks = [...new Set(all.filter(x => x.type === 'attendance').map(x => monday(x.day)))].sort().slice(-8);
  const fRows = weeks.map(w => ['Week of ' + nice(w), fl.filter(x => monday(x.day) === w).length]);
  const cU = +(all.filter(isMiss).length / n).toFixed(1), cF = +(all.filter(x => x.type === 'flag' && x.status === 'Correct' && x.student_id).length / n).toFixed(1);
  const statusOf = d => { const r = att_.filter(x => x.day === d); if (!r.length) return ''; const ab = r.filter(x => x.result === 'Absent').length; if (ab === r.length) return 'a'; if (ab) return 'h'; return r.some(x => x.result === 'Late') ? 'l' : 'p'; };
  const firstAtt = S.recs.find(x => x.type === 'attendance')?.day, hFrom = firstAtt && firstAtt > from ? firstAtt : from;
  const tl = mine.slice().sort(order), shown = S.more ? tl : tl.slice(0, 30);
  const sug = S.q ? S.students.filter(s => s.name.toLowerCase().includes(S.q.toLowerCase())) : S.students;
  const opts = x => x.type === 'attendance' ? ['Present', 'Late', 'Absent'] : x.type === 'uniform' ? [...new Set([C.FULL_UNIFORM_CLASS, ...UNI_MISSES, ...items, x.result])] : [...C.POSE_FLAG_CLASSES, ...C.SOUND_FLAG_CLASSES];
  const tli = x => {
    const [i, k] = recMeta(x), editing = S.edit === x.id;
    const extra = `${x.clip_path ? `<button class="sm" data-clip="${x.id}" aria-label="Play clip">${ic('play')}</button>` : ''}${S.me.role === 'class_teacher' ? `<button class="sm" data-ed="${x.id}" aria-label="Correct this record">${ic('edit')}</button>` : ''}`;
    return `<li><span class="ic ${k}">${ic(i)}</span><div class="t">${editing ? `<div class="row" style="margin:0 0 4px"><select id="ed${x.id}" aria-label="New result">${opts(x).map(o => `<option ${o === x.result ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select><button class="sm ok" data-save="${x.id}">${ic('check')}Save</button><button class="sm" data-a="noedit">Cancel</button></div>` : `<b>${esc(x.result)}</b>`}<small>${kindLabel(x)}${x.period ? ' · ' + esc(x.period) : ''}${x.confidence ? ' · AI ' + x.confidence + '%' : ''}${x.note ? ' · “' + esc(x.note) + '”' : ''}</small></div>${editing ? '' : extra}<time>${nice(x.day)} ${hm(x.time)}</time></li>`;
  };
  const low = att_.length && ap < C.ALERT_ATTENDANCE_BELOW;
  return `
  <section class="card profile">
    <div class="phead">
      <span class="rg big ${low ? 'low' : ''}">${av(st.name, st.id)}</span>
      <div class="pmain">
        <div class="pname"><h2>${esc(st.name)}</h2><button class="sm" data-chat="${st.id}" data-go="alerts">${ic('chat')}Message for parent</button></div>
        <div class="pstats">
          <div><b class="${low ? 'bad' : ''}">${att_.length ? ap + '%' : '–'}</b><small>attendance</small></div>
          <div><b>${late}</b><small>days late</small></div>
          <div><b>${uni.length}</b><small>uniform misses</small></div>
          <div><b>${fl.length}</b><small>flags confirmed</small></div>
        </div>
        <p class="bio">Roll ${esc(st.roll_no || '–')} · ${esc(st.class || C.CLASS_NAME || '')}${st.parent_contact ? ' · Parent ' + esc(st.parent_contact) : ''}<br><span>Class average: ${cA}% attendance · ${cU} uniform misses · ${cF} flags</span></p>
      </div>
    </div>
    <div class="hl">
      <label class="hlq">${ic('search')}<input id="q" placeholder="Search" value="${esc(S.q)}" aria-label="Find a student" autocomplete="off"></label>
      ${sug.map(s => `<button class="story mini ${s.id === S.sid ? 'cur' : 'seen'}" data-sid="${s.id}" aria-pressed="${s.id === S.sid}"><span class="rg">${av(s.name, s.id)}</span><span class="nm">${esc(first(s.id))}</span></button>`).join('') || '<span class="mut" style="align-self:center">No match</span>'}
    </div>
    <div class="ptabs" role="group" aria-label="Time range">${[['week', 'This week'], ['month', 'This month'], ['term', 'This term'], ['year', 'Whole year']].map(([k, l]) => `<button data-rg="${k}" aria-pressed="${k === S.range}">${l}</button>`).join('')}</div>
  </section>
  <div class="g g2" style="margin-top:18px">
    <div class="card"><h2>${ic('clock')}Attendance calendar</h2><p class="sub">Each square is a school day</p><div style="margin-top:16px">${heat(hFrom, t, statusOf)}</div>
      <div class="legend"><span><i style="background:#32A85A"></i>Present</span><span><i style="background:#F5A524"></i>Late</span><span><i style="background:linear-gradient(135deg,#32A85A 50%,#E5484D 50%)"></i>Half day</span><span><i style="background:#E5484D"></i>Absent</span><span><i style="background:#E6EAF0"></i>No record</span></div></div>
    <div class="card"><h2>${ic('chart')}Attendance ${byDay ? 'by day' : 'by week'}</h2><p class="sub">${esc(first(st.id))} against the class</p><div style="margin-top:10px">${lineChart([{ name: first(st.id), vals: sv, color: '#1F5FE0' }, { name: 'Class', vals: cv, color: '#98A2B3', dash: true }], buckets.map(nice), { threshold: C.ALERT_ATTENDANCE_BELOW, unit: '%', label: 'Attendance compared with the class' })}</div></div>
    <div class="card"><h2>${ic('shirt')}Uniform misses by item</h2><div style="margin-top:14px">${donut(parts, 'misses')}</div></div>
    <div class="card"><h2>${ic('flag')}Confirmed flags by week</h2><div style="margin-top:14px">${hbars(fRows, Math.max(1, ...fRows.map(r => r[1])))}</div></div>
  </div>
  <div class="card" style="margin-top:18px"><div class="hd"><div><h2>${ic('clock')}Timeline</h2><p class="sub">${tl.length} records · newest first${S.me.role === 'class_teacher' ? ' · the pencil corrects a record' : ''}</p></div></div>
    <ul class="list">${shown.map(tli).join('') || '<li class="empty">No records in this range.</li>'}</ul>
    ${tl.length > 30 && !S.more ? '<div class="row"><button data-a="more">Show all records</button></div>' : ''}</div>`;
}
async function saveCorrection(id) {
  const x = S.recs.find(y => y.id === id), nv = $('#ed' + id).value;
  S.edit = null;
  if (nv === x.result) return draw();
  const ch = { result: nv, note: (x.note ? x.note + ' ' : '') + `Corrected by ${S.me.name} (was ${x.result}).` };
  if (x.type === 'flag' && x.status === 'Pending') ch.status = 'Correct';
  const r = await db.from('records').update(ch).eq('id', id).select().single();
  if (r.error) return say('Could not save correction: ' + r.error.message, 'e');
  Object.assign(x, r.data);
  toast('Record corrected.');
  draw();
}

/* ---------------- Alerts: chats ---------------- */
function weekSummary(s) {
  const wk = monday(today()), m = S.recs.filter(x => x.day >= wk && x.student_id === s.id), a = m.filter(x => x.type === 'attendance');
  return `${s.name}, week of ${nice(wk)}: present ${a.filter(x => x.result !== 'Absent').length} of ${a.length} sessions, late ${a.filter(x => x.result === 'Late').length} time(s), ${m.filter(isMiss).length} uniform miss(es), ${m.filter(x => x.type === 'flag' && x.status === 'Correct').length} flag(s) confirmed by a teacher.`;
}
function vAlerts() {
  const A = computeAlerts(), wk = monday(today()), term = S.recs.filter(x => x.day >= C.TERM_START);
  const rank = S.students.map(s => { const m = term.filter(x => x.student_id === s.id); return { s, p: pct(m), u: m.filter(isMiss).length, f: m.filter(x => x.type === 'flag' && x.status === 'Correct').length }; })
    .sort((a, b) => b.p - a.p || a.u - b.u || a.f - b.f);
  const people = new Set(A.map(a => a.s.id)).size;
  const chats = S.students.map(s => { const mine = A.filter(a => a.s.id === s.id); return { id: s.id, s, name: s.name, alerts: mine, last: mine.length ? capFirst(mine[0].t) : 'Weekly message ready for the parent', n: mine.length }; })
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  chats.unshift({ id: 'class', group: true, name: C.CLASS_NAME || 'Class', last: `Class ranking this term · ${A.length} alert${A.length === 1 ? '' : 's'}`, n: 0 });
  const q = (S.chatQ || '').toLowerCase();
  const list = chats.filter(c => (!q || c.name.toLowerCase().includes(q)) && (S.chatF !== 'alerts' || c.n));
  const cur = S.chat == null ? null : chats.find(c => String(c.id) === String(S.chat)) || null;
  const rowHtml = c => `<li><button class="crow ${cur && String(cur.id) === String(c.id) ? 'on' : ''}" data-chat="${c.id}">${c.group ? `<span class="av grp">${GLYPH}</span>` : av(c.name, c.id)}<span class="cmid"><b>${esc(c.name)}</b><small class="${c.n ? 'hot' : ''}">${c.n ? ic('alert') : ''}${esc(c.last)}</small></span><span class="cend"><time>${c.group ? 'Today' : 'This week'}</time>${c.n ? `<em>${c.n}</em>` : ''}</span></button></li>`;
  const listHtml = `<div class="clist">
    <div class="chd"><h2>Chats</h2><span class="mut">${people ? `${people} need${people === 1 ? 's' : ''} attention` : 'Everyone is within the limits'}</span></div>
    <label class="csearch">${ic('search')}<input id="cq" placeholder="Search a name" value="${esc(S.chatQ || '')}" autocomplete="off" aria-label="Search chats"></label>
    <div class="cfil" role="group" aria-label="Filter chats"><button data-cf="all" aria-pressed="${S.chatF !== 'alerts'}">All</button><button data-cf="alerts" aria-pressed="${S.chatF === 'alerts'}">Needs attention${people ? ` <em>${people}</em>` : ''}</button></div>
    <ul>${list.map(rowHtml).join('') || '<li class="empty" style="margin:10px">No chats match.</li>'}</ul></div>`;
  let conv;
  if (!cur) {
    conv = `<div class="conv none"><div>${MARK}<h3>Alerts and messages for parents</h3><p class="mut">Pick a chat. Each student's alerts are listed there with a message ready to copy and send to the parent.</p></div></div>`;
  } else if (cur.group) {
    conv = `<div class="conv">
      <header class="chead"><button class="back" data-a="chatback" aria-label="Back to chats">${ic('chevL')}</button><span class="av grp">${GLYPH}</span><div><b>${esc(cur.name)}</b><small>${S.students.length} students · teachers and the principal only</small></div></header>
      <div class="msgs">
        <div class="daysep"><span>This term</span></div>
        <div class="msg in"><b class="from">Classroom Helper</b>Alerts appear when attendance is below ${C.ALERT_ATTENDANCE_BELOW}%, when there are ${C.ALERT_UNIFORM_PER_WEEK} or more uniform misses in a week, or ${C.ALERT_FLAGS_IN_14_DAYS} or more confirmed flags in two weeks.<time>${esc(nice(today()))}</time></div>
        <div class="msg in wide"><b class="from">Class ranking this term</b>
          <div class="rk2">${rank.map((x, i) => `<div><span class="mono">${i + 1}</span>${av(x.s.name, x.s.id, 's')}<span class="nm">${esc(x.s.name)}</span><span class="bar"><i style="width:${x.p}%;${x.p < C.ALERT_ATTENDANCE_BELOW ? 'background:#E5484D' : ''}"></i></span><span class="mono">${x.p}%</span></div>`).join('') || '<span class="mut">No students yet.</span>'}</div>
          <small class="mut">Order: attendance, then fewer uniform misses, then fewer confirmed flags.</small><time>${esc(nice(today()))}</time></div>
        <div class="msg in"><b class="from">Classroom Helper</b>Parents don't open the app. Open a student's chat, copy the message and send it to the parent.<time>${esc(nice(today()))}</time></div>
      </div></div>`;
  } else {
    const s = cur.s, txt = weekSummary(s), copied = S.copied.has(s.id + '|' + wk);
    conv = `<div class="conv">
      <header class="chead"><button class="back" data-a="chatback" aria-label="Back to chats">${ic('chevL')}</button>${av(s.name, s.id)}<div><b>${esc(s.name)}</b><small>${s.parent_contact ? 'Parent: ' + esc(s.parent_contact) : 'No parent contact saved'}</small></div><button class="sm" data-sid="${s.id}" data-go="history">${ic('chart')}History</button></header>
      <div class="msgs">
        <div class="daysep"><span>Week of ${esc(nice(wk))}</span></div>
        ${cur.alerts.map(a => `<div class="msg in ${a.sev === 'w' ? 'w' : 'f'}"><b class="from">${ic(a.icon)}Alert</b>${esc(capFirst(a.t))}. ${esc(a.d)}<time>${esc(nice(today()))}</time></div>`).join('') || `<div class="msg in ok"><b class="from">${ic('check')}No alerts</b>${esc(first(s.id))} is within all the limits this week.<time>${esc(nice(today()))}</time></div>`}
        <div class="msg out"><b class="from">Message for the parent</b>${esc(txt)}<time>${esc(nice(today()))}<span class="ticks ${copied ? 'on' : ''}" title="${copied ? 'Copied' : 'Not copied yet'}">${ic('ticks')}</span></time></div>
      </div>
      <footer class="composer"><textarea id="draft${s.id}" rows="3" aria-label="Message for the parent">${esc(txt)}</textarea><button class="send" data-copyfrom="draft${s.id}" aria-label="Copy the message">${ic('copy')}</button></footer>
      <p class="chint">Copy, then paste it into a message to the parent. Nothing is sent from here.</p>
    </div>`;
  }
  return `<div class="wa ${cur ? 'open' : ''}">${listHtml}${conv}</div>`;
}

/* ---------------- Students ---------------- */
function vStudents() {
  const term = S.recs.filter(x => x.day >= C.TERM_START);
  return `<div class="g g21">
    <div class="sgrid">${S.students.map(s => {
      const m = term.filter(x => x.student_id === s.id), p = m.some(x => x.type === 'attendance') ? pct(m) : null;
      return `<div class="card scard">
        <button class="story big2 ${p != null && p < C.ALERT_ATTENDANCE_BELOW ? 'low' : ''}" data-sid="${s.id}" data-go="history" aria-label="Open ${esc(s.name)}'s history"><span class="rg">${av(s.name, s.id)}</span></button>
        <b>${esc(s.name)}</b><small>Roll ${esc(s.roll_no || '–')} · ${esc(s.class || '')}</small>
        <span class="chip ${p == null ? '' : p < C.ALERT_ATTENDANCE_BELOW ? 'f' : 'ok'}">${p == null ? 'No attendance yet' : p + '% attendance'}</span>
        <small class="mut">${s.parent_contact ? 'Parent: ' + esc(s.parent_contact) : 'No parent contact'}</small>
        ${S.leaving === s.id
          ? `<div class="alert" style="margin:6px 0 0;text-align:left">${ic('alert')}<div>Delete all of ${esc(s.name)}'s records and clips? This can't be undone.<div class="row"><button class="sm b3" data-del="${s.id}">${ic('trash')}Delete</button><button class="sm" data-a="cancel">Cancel</button></div></div></div>`
          : `<div class="row" style="justify-content:center"><button class="sm" data-sid="${s.id}" data-go="history">${ic('chart')}History</button><button class="sm" data-left="${s.id}">${ic('trash')}Student has left</button></div>`}</div>`;
    }).join('') || '<div class="empty">No students yet. Add the first one.</div>'}</div>
    <div class="card" style="align-self:start"><h2>${ic('plus')}Add a student</h2><p class="sub">The name must match the class name in the Faces and Voices models exactly.</p>
      <form id="addst" style="display:grid;gap:10px;margin-top:14px">
        <input id="sn" placeholder="Full name" required aria-label="Full name">
        <div class="row" style="margin:0"><input id="sr" placeholder="Roll number" aria-label="Roll number"><input id="sc" placeholder="Class" value="${esc(C.CLASS_NAME || '')}" aria-label="Class"></div>
        <input id="sp" placeholder="Parent contact" aria-label="Parent contact">
        <button class="b1">${ic('plus')}Add student</button></form></div></div>`;
}
async function addStudent() {
  const o = { name: $('#sn').value.trim(), roll_no: $('#sr').value.trim() || null, class: $('#sc').value.trim() || null, parent_contact: $('#sp').value.trim() || null };
  if (!o.name) return;
  const r = await db.from('students').insert(o).select().single();
  if (r.error) return say('Could not add student: ' + r.error.message, 'e');
  S.students.push(r.data);
  if (!S.sid) S.sid = r.data.id;
  $('#sn').value = ''; $('#sr').value = ''; $('#sp').value = '';
  toast(`${r.data.name} added.`);
  draw();
}
async function removeStudent(id) {
  const name = nm(id);
  const paths = S.recs.filter(x => x.student_id === id && x.clip_path && x.clip_path !== 'demo').map(x => x.clip_path);
  for (let i = 0; i < paths.length; i += 100) {
    const r = await db.storage.from('clips').remove(paths.slice(i, i + 100));
    if (r.error) return say('Could not delete clips: ' + r.error.message, 'e');
  }
  const r = await db.from('students').delete().eq('id', id);
  if (r.error) return say('Could not delete student: ' + r.error.message, 'e');
  S.leaving = null;
  await loadAll();
  toast(`${name}'s records and clips were deleted.`);
  draw();
}

/* ---------------- Shell ---------------- */
const VIEWS = { home: vHome, class: vClass, review: vReview, history: vHistory, alerts: vAlerts, students: vStudents };
const TITLES = {
  home: ['Overview', () => `${C.CLASS_NAME || ''} · ${longDate()}`],
  class: ['Classroom', () => 'Attendance, uniform and live flags'],
  review: ['Review flags', () => 'The AI only flags. A teacher decides.'],
  history: ['Student history', () => 'Every record for one student'],
  alerts: ['Alerts and messages', () => 'Who needs attention, with a message ready for each parent'],
  students: ['Students', () => 'Add students and manage their records']
};
function tabsFor() {
  const t = [['home', 'Overview', 'home']];
  if (S.me.role !== 'principal') t.push(['class', 'Classroom', 'cam']);
  t.push(['review', 'Review', 'flag'], ['history', 'History', 'chart'], ['alerts', 'Alerts', 'bell']);
  if (S.me.role === 'class_teacher') t.push(['students', 'Students', 'users']);
  return t;
}
function countUp() {
  if (reduced) return;
  document.querySelectorAll('#view [data-count]').forEach(el => {
    const to = +el.dataset.count, suf = el.dataset.suf || '';
    if (!isFinite(to) || !el.firstChild) return;
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 750); el.firstChild.nodeValue = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function draw() {
  if (!S.me) return;
  $('#shell').hidden = false;
  $('#gate').innerHTML = '';
  const tabs = tabsFor();
  if (!tabs.some(t => t[0] === S.tab)) S.tab = tabs[0][0];
  const pend = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').length, nA = computeAlerts().length;
  $('#tabs').innerHTML = tabs.map(([k, l, i]) => `<button data-t="${k}" ${k === S.tab ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${k === 'review' && pend ? `<span class="badge">${pend}</span>` : ''}${k === 'alerts' && nA ? `<span class="badge">${nA}</span>` : ''}</button>`).join('');
  $('#me').innerHTML = `<div class="row1">${av(S.me.name, S.me.id)}<div><b>${esc(S.me.name)}</b><small>${esc(roleLabel(S.me))}</small></div></div><button class="sm" data-switch="1">${ic('users')}Switch user</button><button class="sm" data-out="1">${ic('out')}Sign out</button>`;
  const st = DEMO ? 'demo' : S.err ? 'bad' : 'ok';
  $('#hdacts').innerHTML = `<button class="hdbtn" data-t="alerts" aria-label="Alerts${nA ? ', ' + nA : ''}" ${S.tab === 'alerts' ? 'aria-current="page"' : ''}>${ic('bell')}${nA ? `<span class="badge">${nA}</span>` : ''}</button><button class="hdbtn avbtn" data-sheet="1" aria-label="Account and sign out">${av(S.me.name, S.me.id)}<i class="st ${st}"></i></button>`;
  $('#cls').textContent = C.CLASS_NAME || '';
  $('#title').textContent = TITLES[S.tab][0];
  $('#subtitle').textContent = TITLES[S.tab][1]();
  $('#dbdot').style.cssText = DEMO ? 'background:#8B5CF6' : S.err ? 'background:#F04438' : '';
  $('#dbtxt').textContent = DEMO ? 'Demo data' : S.err ? 'Connection problem' : 'Connected';
  const v = $('#view'), y = scrollY, f = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  const keep = {};
  v.querySelectorAll('input[id],select[id],textarea[id]').forEach(e => { if (/^(note|who|draft|s[nrcp]$)/.test(e.id)) keep[e.id] = e.value; });
  v.innerHTML = (S.err ? `<p class="err">${esc(S.err)}</p>` : '') + VIEWS[S.tab]();
  for (const [k, val] of Object.entries(keep)) { const e = document.getElementById(k); if (e && val) e.value = val; }
  v.classList.toggle('anim', S.anim && !reduced);
  if (S.anim) { countUp(); S.anim = false; }
  if (S.tab === 'class' && live.on && !DEMO) { const w = $('#camwrap'); if (w) { w.prepend(video); if (video.paused) video.play().catch(() => {}); } }
  paintHUD();
  if (f) { const e = document.getElementById(f); if (e && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA')) { e.focus(); try { e.setSelectionRange(pos, pos); } catch (x) {} } }
  scrollTo(0, y);
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (!S.me) {   // sign-in screen
    if (d.a === 'showpw') {
      const p = $('#pw'); if (!p) return;
      const show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      b.innerHTML = ic(show ? 'eyeoff' : 'eye');
      return;
    }
    if (d.fill) { $('#em').value = d.fill; $('#pw').value = DEMO_PASS; $('#signin').focus(); return; }
    return;
  }
  if (d.out || d.switch) {
    if (modal) { modal = null; $('#sheet').classList.remove('on'); }
    if (live.on) await camOff();
    await db.auth.signOut();
    S.tab = 'home'; try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {}
    return showLogin();
  }
  if (d.sheet) return openSheet();
  if (d.scroll) { const r = b.parentElement.querySelector('.rail'); if (r) r.scrollBy({ left: +d.scroll * r.clientWidth * 0.85, behavior: reduced ? 'auto' : 'smooth' }); return; }
  if (d.story) return openStory(d.story);
  if (d.a === 'storyx') return closeModal();
  if (d.sgo) {   // a button inside a story: leave the story and open that screen
    modal = null; closeStoryNow();
    if (d.sid) { S.sid = +d.sid; S.q = ''; }
    S.tab = d.sgo; S.edit = null; S.more = false; S.anim = true;
    try { history.replaceState({ t: d.sgo }, '', '#' + d.sgo); } catch (x) {}
    draw(); scrollTo(0, 0); return;
  }
  if (d.chat != null) {
    if (d.go && S.tab !== d.go) goTab(d.go);
    S.chat = d.chat === 'class' ? 'class' : +d.chat;
    if (modal !== 'chat') pushModal('chat');
    draw();
    if (matchMedia('(max-width: 900px)').matches) scrollTo(0, 0);
    return;
  }
  if (d.a === 'chatback') { if (modal === 'chat') return closeModal(); S.chat = null; return draw(); }
  if (d.cf) { S.chatF = d.cf; return draw(); }
  if (d.copyfrom) {
    const el = document.getElementById(d.copyfrom), txt = el ? el.value.trim() : '';
    if (!txt) return;
    try { await navigator.clipboard.writeText(txt); S.copied.add(S.chat + '|' + monday(today())); toast('Copied. Paste it into a message to the parent.'); draw(); }
    catch (x) { toast('Copying is not allowed here. Select the text and copy it.', 'e'); }
    return;
  }
  if (d.t) return goTab(d.t);
  if (d.go) { if (d.sid) { S.sid = +d.sid; S.q = ''; } return goTab(d.go); }
  if (d.a === 'cam') return live.on ? camOff() : camOn();
  if (d.a === 'att') return att.on ? endAtt() : startAtt();
  if (d.a === 'test') { test.on = !test.on; test.since = 0; hud.pose = null; return say(test.on ? 'Test started: watching for looking sideways, looking down and turning back.' : 'Test finished.'); }
  if (d.a === 'more') { S.more = true; return draw(); }
  if (d.a === 'cancel') { S.leaving = null; return draw(); }
  if (d.a === 'noedit') { S.edit = null; return draw(); }
  if (d.sim) return sim(d.sim);
  if (d.rv) return review(+d.rv, d.v);
  if (d.sid) { S.sid = +d.sid; S.more = false; S.edit = null; S.anim = true; return draw(); }
  if (d.rg) { S.range = d.rg; S.anim = true; return draw(); }
  if (d.ed) { S.edit = +d.ed; return draw(); }
  if (d.save) return saveCorrection(+d.save);
  if (d.clip) return openClip(+d.clip);
  if (d.left) { S.leaving = +d.left; return draw(); }
  if (d.del) return removeStudent(+d.del);
  if (d.copy) { try { await navigator.clipboard.writeText(d.copy); toast('Copied. Paste it into a message to the parent.'); } catch (x) { toast('Copying is not allowed here. Select the text and copy it.', 'e'); } }
});
document.addEventListener('change', e => { if (e.target.id === 'period') S.period = e.target.value; });
document.addEventListener('input', e => {
  if (e.target.id === 'cq') { S.chatQ = e.target.value; return draw(); }
  if (e.target.id !== 'q') return;
  S.q = e.target.value;
  const m = S.students.filter(s => s.name.toLowerCase().includes(S.q.toLowerCase()));
  if (m.length === 1) S.sid = m[0].id;
  draw();
});
document.addEventListener('submit', e => { if (e.target.id === 'addst') { e.preventDefault(); addStudent(); } });

async function openClip(id) {
  const x = S.recs.find(y => y.id === id); if (!x) return;
  $('#clipT').textContent = `${x.result} · ${whoFull(x)}`;
  $('#clipS').textContent = `${nice(x.day)}, ${hm(x.time)} · ${x.period || ''} · AI ${x.confidence}% sure`;
  if (DEMO || x.clip_path === 'demo') {
    $('#clipBody').innerHTML = `<div class="ph"><div>${ic('play')}<p>Sample flag in demo mode.<br><small>In the real app, the 20-second clip with sound plays here: 10 seconds before the flag and 10 after.</small></p></div></div>`;
  } else {
    const r = await db.storage.from('clips').createSignedUrl(x.clip_path, 600);
    if (r.error) return say('Could not open clip: ' + r.error.message, 'e');
    $('#clipBody').innerHTML = '<video id="clipV" controls playsinline autoplay></video>';
    $('#clipV').src = r.data.signedUrl;
  }
  if (!$('#clip').classList.contains('on')) { $('#clip').classList.add('on'); pushModal('clip'); }
  $('#clipX').focus();
}
function closeClipNow() { const v = $('#clipV'); if (v) { v.pause(); v.removeAttribute('src'); } $('#clipBody').innerHTML = ''; $('#clip').classList.remove('on'); }
$('#clipX').addEventListener('click', closeModal);
$('#clip').addEventListener('click', e => { if (e.target.id === 'clip') closeModal(); });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeModal(); });
addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (modal === 'story' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) storyStep(e.key === 'ArrowRight' ? 1 : -1);
});
// Stories: tap the right side for next, the left side for back, hold to pause
$('#story').addEventListener('pointerdown', e => { if (!e.target.closest('[data-tap]')) return; ST.down = performance.now(); storyPause(); });
$('#story').addEventListener('pointerup', e => {
  const z = e.target.closest('[data-tap]'); if (!z || !ST.down) return;
  const held = performance.now() - ST.down; ST.down = 0;
  if (held < 250) storyStep(+z.dataset.tap); else storyResume();
});
$('#story').addEventListener('pointercancel', () => { ST.down = 0; storyResume(); });
$('#story').addEventListener('click', e => { if (e.target.id === 'story') closeModal(); });
document.addEventListener('visibilitychange', () => { if (modal === 'story') document.visibilityState === 'visible' ? storyResume() : storyPause(); });

const tickClock = () => { const c = $('#clock'); if (c) c.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
tickClock(); setInterval(tickClock, 1000);

db.auth.getSession().then(r => r.data.session ? afterLogin() : showLogin());
})();
