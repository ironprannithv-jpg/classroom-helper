// 4-in-1 Classroom Helper: app logic
(() => {
const C = window.APP_CONFIG || {};
const DEMO = !!window.DEMO;
const $ = s => document.querySelector(s);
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
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const MARK = '<div class="mark"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg></div>';
const GR = ['linear-gradient(135deg,#22d3ee,#6366f1)', 'linear-gradient(135deg,#f472b6,#8b5cf6)', 'linear-gradient(135deg,#34d399,#22d3ee)', 'linear-gradient(135deg,#fbbf24,#f43f5e)', 'linear-gradient(135deg,#a78bfa,#22d3ee)', 'linear-gradient(135deg,#fb923c,#f472b6)'];
const initials = n => String(n || '?').replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const av = (name, id, cls = '') => `<span class="av ${cls}" style="background:${GR[hash(id) % GR.length]}">${esc(initials(name))}</span>`;

/* ---------------- Setup check ---------------- */
if (!DEMO && (!C.SUPABASE_URL || C.SUPABASE_URL.includes('YOUR-PROJECT'))) {
  $('#gate').innerHTML = `<section class="card login"><div class="brand" style="padding:0">${MARK}<div><b>Classroom Helper</b></div></div><h1 style="margin-top:24px;font-size:26px">Almost ready</h1><p class="mut">Open <b>config.js</b> and paste your Supabase Project URL and anon key, then reload this page.</p></section>`;
  return;
}
const db = DEMO ? window.DEMO_DB : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);

/* ---------------- State ---------------- */
const S = { me: null, tab: 'home', students: [], recs: [], sid: null, range: 'term', q: '', more: false, edit: null, msgs: [], period: null, leaving: null, err: '', anim: true };
const M = {}, MS = {};
const live = { on: false, status: '', rec: 0 };
const att = { on: false, session: null, seen: new Set(), streak: { name: null, n: 0 } };
const test = { on: false, since: 0, label: null, max: 0 };
const sound = { since: 0, label: null, max: 0 };
const hud = { face: null, uni: null, pose: null, snd: null };
const demo = { person: null, uni: 'Full uniform', pose: 'Writing', voice: null, t1: 0, t2: 0 };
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
  try { await loadAll(); } catch (e) { S.err = 'Could not load data: ' + e.message; }
  S.anim = true;
  draw();
}
function showLogin(err) {
  S.me = null;
  $('#shell').hidden = true;
  $('#gate').innerHTML = `<section class="card login"><div class="brand" style="padding:0">${MARK}<div><b>Classroom Helper</b><small>${esc(C.CLASS_NAME || '')}</small></div></div>
    <h1 style="margin-top:26px;font-size:28px">Sign in</h1>
    <p class="mut" style="margin:6px 0 0">${DEMO ? 'Demo mode: any email and password works.' : 'Teachers and the principal sign in with the account the class teacher made for them.'}</p>
    <form id="login"><label>Email<input id="em" type="email" autocomplete="username" required></label>
    <label>Password<input id="pw" type="password" autocomplete="current-password" required></label>
    <button class="b1">Sign in</button>${err ? `<p class="err">${esc(err)}</p>` : ''}</form></section>`;
  $('#login').addEventListener('submit', async e => {
    e.preventDefault();
    const r = await db.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    if (r.error) return showLogin(r.error.message);
    afterLogin();
  });
}

/* ---------------- Models ---------------- */
async function loadAudio(p) {
  const r = speechCommands.create('BROWSER_FFT', undefined, p + 'model.json', p + 'metadata.json');
  await r.ensureModelLoaded();
  return r;
}
async function loadModels() {
  const P_ = C.MODELS;
  const jobs = {
    faces: () => tmImage.load(P_.faces + 'model.json', P_.faces + 'metadata.json'),
    uniform: () => tmImage.load(P_.uniform + 'model.json', P_.uniform + 'metadata.json'),
    pose: () => tmPose.load(P_.pose + 'model.json', P_.pose + 'metadata.json'),
    sounds: () => loadAudio(P_.sounds),
    voices: () => loadAudio(P_.voices)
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
  M.sounds = { demo: true }; M.voices = { demo: true };
}

/* ---------------- Camera and dashcam memory ---------------- */
async function camOn() {
  if (DEMO) {
    demoModels();
    ['faces', 'uniform', 'pose', 'sounds', 'voices'].forEach(k => { MS[k] = 'ready'; });
    live.on = true; live.status = 'Demo camera running';
    hud.snd = { label: 'Quiet class', p: 0.9 };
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
  live.on = true; live.status = 'Loading models…'; draw();
  await loadModels();
  startDashcam();
  await startListening();
  timer = setInterval(tick, 400);
  live.status = 'Running'; draw();
}
async function camOff() {
  clearInterval(timer); timer = null;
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
  live.on = false; test.on = false; live.status = '';
  hud.face = hud.uni = hud.pose = hud.snd = null;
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
  if (M.sounds) {
    const labels = M.sounds.wordLabels();
    await M.sounds.listen(async r => {
      let bi = 0; r.scores.forEach((s, i) => { if (s > r.scores[bi]) bi = i; });
      const lab = labels[bi], sc = r.scores[bi];
      hud.snd = { label: lab, p: sc }; paintHUD();
      if (C.SOUND_FLAG_CLASSES.includes(lab) && sc >= C.SOUND_MIN) {
        if (!sound.since || sound.label !== lab) { sound.since = Date.now(); sound.label = lab; sound.max = sc; }
        sound.max = Math.max(sound.max, sc);
        if (Date.now() - sound.since >= C.SOUND_SECONDS * 1000) { sound.since = 0; raiseFlag(lab, sound.max, 'sound'); }
      } else sound.since = 0;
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
async function raiseFlag(label, prob, kind) {
  const now = Date.now();
  if (now - (lastFlag[kind] || 0) < C.FLAG_COOLDOWN_SECONDS * 1000) return;
  lastFlag[kind] = now;
  const t = nowHM(), day = today();
  let sid = null, guess = null;
  if (kind === 'pose' && M.faces) {
    try { const f = best(await M.faces.predict(video)); const st = byName(f.className); if (st && f.probability >= C.FACE_MIN) sid = st.id; } catch (e) {}
  }
  if (kind === 'sound') guess = guessVoice();
  const m = { t: `Possible: ${label.toLowerCase()}${sid ? ' (' + first(sid) + ')' : guess ? ', voice sounds like ' + first(guess.id) + ' (' + guess.conf + '%)' : ''}, ${hm(t)}. Please check`, f: true, rec: true };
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
    const up = await db.storage.from('clips').upload(path, blob, { contentType: blob.type });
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
    hud.snd = { label: 'Laughing', p: 0.87 }; paintHUD();
    raiseFlag('Laughing', 0.87, 'sound');
    setTimeout(() => { hud.snd = { label: 'Quiet class', p: 0.9 }; paintHUD(); }, 2500);
  }
}

/* ---------------- Charts ---------------- */
let gid = 0;
function ring(p, color = '#22d3ee', size = 64, txt) {
  const r = size / 2 - 6, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p ?? 0)), h = size / 2;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="rgba(130,160,255,.12)" stroke-width="7"/>${p == null ? '' : `<circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c * v / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${h} ${h})" style="filter:drop-shadow(0 0 6px ${color}66)"/>`}<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central">${txt ?? (p == null ? '–' : Math.round(v) + '%')}</text></svg>`;
}
function spark(vals, color = '#22d3ee') {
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
  if (o.threshold != null && o.threshold >= min && o.threshold <= max) s += `<line x1="${L}" x2="${W - R}" y1="${f(y(o.threshold))}" y2="${f(y(o.threshold))}" stroke="#f43f5e" stroke-width="1.5" stroke-dasharray="6 5" opacity=".75"/>`;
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
    if (lastSeg && !se.dash) { const lp = lastSeg[lastSeg.length - 1]; s += `<circle cx="${f(lp[0])}" cy="${f(lp[1])}" r="5" fill="${se.color}" stroke="#060a17" stroke-width="2.5"/>`; }
  });
  s += '</svg>';
  const items = (series.length > 1 ? series.map(se => `<span><i style="background:${se.color}"></i>${esc(se.name)}</span>`) : []).concat(o.threshold != null ? [`<span><i style="background:#f43f5e"></i>${o.threshold}${o.unit || ''} limit</span>`] : []);
  return `<div class="chart">${s}</div>${items.length ? `<div class="legend">${items.join('')}</div>` : ''}`;
}
function donut(parts, center) {
  const tot = parts.reduce((a, p) => a + p.v, 0), r = 56, c = 2 * Math.PI * r;
  if (!tot) return '<div class="empty">Nothing to show in this range.</div>';
  let off = 0, s = `<svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="${esc(center)}"><circle cx="75" cy="75" r="${r}" fill="none" stroke="rgba(130,160,255,.1)" stroke-width="18"/>`;
  for (const p of parts) { const L = c * p.v / tot; s += `<circle cx="75" cy="75" r="${r}" fill="none" stroke="${p.color}" stroke-width="18" stroke-dasharray="${L.toFixed(1)} ${(c - L).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 75 75)"><title>${esc(p.label)}: ${p.v}</title></circle>`; off += L; }
  s += `<text x="75" y="72" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="28" fill="#e9eeff">${tot}</text><text x="75" y="94" text-anchor="middle" font-size="11" fill="#8d99c4">${esc(center)}</text></svg>`;
  return `<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">${s}<div class="legend" style="flex-direction:column;gap:10px;margin:0">${parts.map(p => `<span><i style="background:${p.color}"></i>${esc(p.label)} · <b class="mono" style="color:var(--ink)">${p.v}</b></span>`).join('')}</div></div>`;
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
function vHome() {
  const n = S.students.length, t = today();
  const attDays = [...new Set(S.recs.filter(x => x.type === 'attendance').map(x => x.day))].sort();
  const dayK = attDays.includes(t) ? t : attDays[attDays.length - 1] || null;
  const dayLbl = !dayK ? 'No attendance yet' : dayK === t ? 'Today' : 'Last school day, ' + nice(dayK);
  const dAtt = dayK ? S.recs.filter(x => x.day === dayK && x.type === 'attendance') : [];
  const sess = dAtt.some(x => x.session === 'Afternoon') ? 'Afternoon' : 'Morning';
  const cur = dAtt.filter(x => x.session === sess);
  const present = cur.filter(x => x.result !== 'Absent').length, late = cur.filter(x => x.result === 'Late').length, absent = cur.filter(x => x.result === 'Absent').length;
  const dUni = dayK ? S.recs.filter(x => x.day === dayK && x.type === 'uniform' && x.result !== 'Not sure') : [];
  const uOk = dUni.filter(x => x.result === C.FULL_UNIFORM_CLASS).length, uPct = dUni.length ? Math.round(100 * uOk / dUni.length) : null;
  const tp = pct(S.recs.filter(x => x.day >= C.TERM_START));
  const days = attDays.slice(-30);
  const trend = days.map(d => pct(S.recs.filter(x => x.day === d)));
  const avg = a => a.length ? a.reduce((p, v) => p + v, 0) / a.length : 0;
  const delta = Math.round(avg(trend.slice(-10)) - avg(trend.slice(-20, -10)));
  const pend = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').length;
  const wkC = S.recs.filter(x => x.type === 'flag' && x.status === 'Correct' && x.day >= monday(t)).length;
  const lo = trend.length ? Math.max(0, Math.floor((Math.min(...trend, C.ALERT_ATTENDANCE_BELOW) - 10) / 10) * 10) : 0;
  const A = computeAlerts();
  const recent = S.recs.slice().sort(order).slice(0, 7);
  return `
  <div class="g g4">
    ${kpi('users', dayK === t ? 'Present today' : 'Present, ' + (dayK ? nice(dayK) : '–'), num(present) + `<small> / ${n}</small>`, cur.length ? `${late} late · ${absent} absent · ${sess.toLowerCase()}` : 'Attendance not taken yet', ring(n && cur.length ? 100 * present / n : null, '#22d3ee'))}
    ${kpi('chart', 'Attendance this term', num(tp, '%'), trend.length > 10 ? `<b class="${delta < 0 ? 'dn' : ''}">${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}%</b> on the 10 days before` : 'Builds up as days are recorded', spark(trend.slice(-20)))}
    ${kpi('shirt', 'In full uniform', num(uPct, '%'), dUni.length ? `${uOk} of ${dUni.length} checks · ${dayLbl.toLowerCase()}` : 'No uniform checks yet', ring(uPct, '#34d399'))}
    ${kpi('flag', 'Flags to review', num(pend), `${wkC} confirmed this week`, `<button class="sm ${pend ? 'b3' : ''}" data-go="review">Review</button>`)}
  </div>
  <div class="g g21" style="margin-top:18px">
    <div class="card"><div class="hd"><div><h2>${ic('chart')}Class attendance</h2><p class="sub">Last ${days.length} school days · the dashed line is the ${C.ALERT_ATTENDANCE_BELOW}% limit</p></div><span class="chip c">${tp}% this term</span></div>
      ${lineChart([{ name: 'Class', vals: trend, color: '#22d3ee' }], days.map(nice), { threshold: C.ALERT_ATTENDANCE_BELOW, unit: '%', min: lo, label: 'Class attendance by day' })}
      ${trend.length ? `<div class="minis"><div><small>Average</small><b>${Math.round(avg(trend))}%</b></div><div><small>Best day</small><b>${Math.max(...trend)}%</b></div><div><small>Lowest day</small><b>${Math.min(...trend)}%</b></div><div><small>Days below ${C.ALERT_ATTENDANCE_BELOW}%</small><b>${trend.filter(v => v < C.ALERT_ATTENDANCE_BELOW).length}</b></div></div>` : ''}</div>
    <div class="card"><div class="hd"><div><h2>${ic('users')}Register</h2><p class="sub">${esc(dayLbl)}${cur.length ? ' · ' + sess : ''}</p></div>${S.me.role !== 'principal' ? `<button class="sm" data-go="class">${ic('cam')}Classroom</button>` : ''}</div>
      <ul class="list">${S.students.map(s => { const a = cur.find(x => x.student_id === s.id); return `<li>${av(s.name, s.id)}<div class="t"><b>${esc(s.name)}</b><small>Roll ${esc(s.roll_no || '–')}${a && a.result !== 'Absent' ? ' · arrived ' + hm(a.time) : ''}</small></div>${a ? `<span class="chip ${a.result === 'Present' ? 'ok' : a.result === 'Late' ? 'w' : 'f'}">${esc(a.result)}</span>` : '<span class="chip">Not seen</span>'}</li>`; }).join('') || '<li class="empty">No students yet.</li>'}</ul></div>
  </div>
  <div class="g g2" style="margin-top:18px">
    <div class="card"><div class="hd"><h2>${ic('clock')}Recent activity</h2></div><ul class="list">${recent.map(recItem).join('') || '<li class="empty">Nothing recorded yet.</li>'}</ul></div>
    <div class="card"><div class="hd"><h2>${ic('bell')}Alerts</h2><button class="sm" data-go="alerts">See all</button></div>${A.slice(0, 4).map(alertHtml).join('') || '<div class="empty">No alerts. Everyone is within the limits.</div>'}</div>
  </div>`;
}

/* ---------------- Classroom ---------------- */
function vClass() {
  const todayRecs = S.recs.filter(x => x.day === today()).sort(order);
  const names = { faces: 'Faces', uniform: 'Uniform', pose: 'Test behaviour', sounds: 'Sounds', voices: 'Voices' };
  const mcls = s => s === 'ready' ? 'ready' : s === 'loading' ? 'loading' : s === 'not found' ? 'missing' : '';
  const meter = (id, t) => `<div class="meter" id="m-${id}"><small><span>${t}</span><span class="pc">—</span></small><b>Waiting…</b><div class="tr"><i style="width:0"></i></div></div>`;
  const meters = [M.faces && meter('face', 'FACE'), M.uniform && meter('uni', 'UNIFORM'), M.pose && test.on && meter('pose', 'TEST'), M.sounds && meter('snd', 'SOUND')].filter(Boolean).join('');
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
        <div class="ctrl" style="margin-top:14px">
          <button class="b1" data-a="cam">${ic(live.on ? 'power' : 'cam')}${live.on ? 'Turn off camera' : 'Turn on camera'}</button>
          <button data-a="att" ${!live.on || !M.faces ? 'disabled' : ''}>${ic('scan')}${att.on ? 'End attendance' : 'Start attendance'}<span class="k">${att.on ? att.seen.size + ' / ' + S.students.length : ''}</span></button>
          <button class="${test.on ? 'b3' : ''}" data-a="test" ${!live.on || !M.pose ? 'disabled' : ''}>${ic('eye')}${test.on ? 'Test finished' : 'Test in progress'}</button>
        </div>
        ${DEMO && live.on ? `<div class="sim" style="margin-top:14px"><p>Demo: these buttons act out what the camera and microphone would notice.</p>
          <button class="sm" data-sim="face" ${!att.on ? 'disabled' : ''}>${ic('scan')}A student walks up to the camera</button>
          <button class="sm" data-sim="pose" ${!test.on ? 'disabled' : ''}>${ic('eye')}A student looks sideways in the test</button>
          <button class="sm" data-sim="laugh">${ic('mic')}Someone laughs loudly</button></div>` : ''}
        <h3 style="font-size:14px;margin:18px 0 10px">Models</h3>
        <div class="models">${Object.keys(names).map(k => `<div class="model ${mcls(MS[k])}"><i></i>${names[k]}<span class="mut" style="margin-left:auto;font-size:11px">${esc(MS[k] || 'off')}</span></div>`).join('')}</div>
        <p class="sub" style="margin-top:12px">Laughing and shouting are listened for whenever the camera is on.</p>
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
  const dp = document.getElementById('dpers'); if (dp) dp.style.opacity = demo.person ? '.95' : '.12';
}

/* ---------------- Review ---------------- */
const canReview = x => S.me.role === 'class_teacher' || (S.me.role === 'teacher' && x.period === S.me.subject);
function vReview() {
  const P_ = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').sort(order);
  const done = S.recs.filter(x => x.type === 'flag' && x.status !== 'Pending' && x.day >= addDays(today(), -7)).sort(order);
  const allDone = S.recs.filter(x => x.type === 'flag' && x.status !== 'Pending');
  const acc = allDone.length ? Math.round(100 * allDone.filter(x => x.status === 'Correct').length / allDone.length) : null;
  const card = x => {
    const snd = isSound(x), name = whoFull(x);
    const src = x.student_id ? (snd ? 'Named by a teacher' : 'Face recognised at the moment of the flag') : x.voice_guess ? `Voice match ${x.voice_conf}%. Listen, then confirm or change the name.` : (snd ? 'Several voices or an unknown voice. Pick the name after listening.' : 'Face not recognised. Pick the name after watching.');
    return `<div class="flagc"><div class="thumb"><span class="cf">${x.confidence}%</span>${x.clip_path ? `<button data-clip="${x.id}" aria-label="Play clip">${ic('play')}</button>` : '<span class="mut" style="font-size:12px">No clip saved</span>'}</div>
      <div><div class="hd" style="margin-bottom:10px"><div><h3 style="font-size:17px;display:flex;gap:8px;align-items:center">${ic(snd ? 'mic' : 'eye')}${esc(x.result)}</h3><p class="sub">${nice(x.day)}, ${hm(x.time)} · ${esc(x.period || '')} · AI ${x.confidence}% sure</p></div><span class="chip w">Pending</span></div>
      <div class="who">${av(name, x.student_id || x.voice_guess || 0)}<div><b>${esc(name)}</b><div class="sub" style="margin:0">${esc(src)}</div></div></div>
      ${canReview(x) ? `<div class="row">${x.student_id ? '' : `<select id="who${x.id}" aria-label="Who was it"><option value="">Who was it?</option>${S.students.map(s => `<option value="${s.id}" ${s.id === x.voice_guess ? 'selected' : ''}>${esc(s.name)}${s.id === x.voice_guess ? ' (AI guess)' : ''}</option>`).join('')}</select>`}<input id="note${x.id}" placeholder="Teacher's note (optional)" aria-label="Teacher's note"></div>
        <div class="row"><button class="ok" data-rv="${x.id}" data-v="Correct">${ic('check')}Mark correct</button><button data-rv="${x.id}" data-v="Wrong">${ic('x')}Mark wrong</button></div>`
      : `<p class="sub">Waiting for the ${esc(x.period)} teacher to review.</p>`}</div></div>`;
  };
  return `<div class="g g21">
    <div class="card"><div class="hd"><div><h2>${ic('flag')}Waiting for review</h2><p class="sub">Watch the clip, then decide. Nothing happens to a student until a teacher marks a flag correct.</p></div><span class="chip ${P_.length ? 'w' : 'ok'}">${P_.length}</span></div>
      ${P_.map(card).join('') || '<div class="empty">No flags waiting. All caught up.</div>'}</div>
    <div class="g" style="align-content:start">
      <div class="g" style="grid-template-columns:1fr 1fr">${kpi('check', 'Reviewed this week', num(done.length), 'Last 7 days')}${kpi('eye', 'AI was right', num(acc, '%'), allDone.length + ' flags reviewed')}</div>
      <div class="card"><div class="hd"><h2>${ic('clock')}Reviewed in the last 7 days</h2></div><ul class="list scrolly">${done.map(x => `<li><span class="ic ${x.status === 'Correct' ? 'f' : ''}">${ic(isSound(x) ? 'mic' : 'eye')}</span><div class="t"><b>${esc(whoFull(x))}: ${esc(x.result)}</b><small>${esc(x.status)}${x.reviewed_by ? ' by ' + esc(x.reviewed_by) : ''}${x.note ? ' · “' + esc(x.note) + '”' : ''}</small></div><time>${nice(x.day)}</time></li>`).join('') || '<li class="empty">None yet.</li>'}</ul></div>
    </div></div>`;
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
  const COLS = ['#22d3ee', '#8b5cf6', '#f472b6', '#fbbf24', '#34d399'];
  const items = [...new Set(all.filter(isMiss).map(x => x.result))];
  const parts = items.map((u, i) => ({ label: u, v: uni.filter(x => x.result === u).length, color: COLS[i % COLS.length] })).filter(p => p.v);
  const weeks = [...new Set(all.filter(x => x.type === 'attendance').map(x => monday(x.day)))].sort().slice(-8);
  const fRows = weeks.map(w => ['w/c ' + nice(w), fl.filter(x => monday(x.day) === w).length]);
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
  return `
  <div class="card" style="margin-bottom:18px">
    <div class="hd" style="align-items:center">
      <div class="prof">${av(st.name, st.id)}<div><h2 style="font-size:24px">${esc(st.name)}</h2><p class="sub">Roll ${esc(st.roll_no || '–')} · ${esc(st.class || C.CLASS_NAME || '')}${st.parent_contact ? ' · Parent ' + esc(st.parent_contact) : ''}</p></div></div>
      <div class="seg" role="group" aria-label="Time range">${[['week', 'This week'], ['month', 'This month'], ['term', 'This term'], ['year', 'Whole year']].map(([k, l]) => `<button data-rg="${k}" aria-pressed="${k === S.range}">${l}</button>`).join('')}</div>
    </div>
    <input id="q" placeholder="Type a few letters of a name" value="${esc(S.q)}" aria-label="Search student" autocomplete="off" style="width:min(380px,100%)">
    <div class="sugg">${sug.map(s => `<button class="sm" data-sid="${s.id}" aria-pressed="${s.id === S.sid}">${esc(s.name)}</button>`).join('') || '<span class="mut">No match</span>'}</div>
  </div>
  <div class="g g4">
    ${kpi('check', 'Attendance', att_.length ? num(ap, '%') : '–', `Class average ${cA}%`, ring(att_.length ? ap : null, ap < C.ALERT_ATTENDANCE_BELOW ? '#f43f5e' : '#22d3ee'))}
    ${kpi('clock', 'Days late', num(late), late ? 'Arrived after ' + hm(C.LATE_AFTER) : 'On time every day')}
    ${kpi('shirt', 'Uniform misses', num(uni.length), `Class average ${cU}`)}
    ${kpi('flag', 'Flags confirmed', num(fl.length), `Class average ${cF}`)}
  </div>
  <div class="g g2" style="margin-top:18px">
    <div class="card"><h2>${ic('chart')}Attendance ${byDay ? 'by day' : 'by week'}</h2><p class="sub">${esc(first(st.id))} against the class</p><div style="margin-top:10px">${lineChart([{ name: first(st.id), vals: sv, color: '#22d3ee' }, { name: 'Class', vals: cv, color: '#8b5cf6', dash: true }], buckets.map(nice), { threshold: C.ALERT_ATTENDANCE_BELOW, unit: '%', label: 'Attendance compared with the class' })}</div></div>
    <div class="card"><h2>${ic('clock')}Attendance calendar</h2><p class="sub">Each square is a school day</p><div style="margin-top:16px">${heat(hFrom, t, statusOf)}</div>
      <div class="legend"><span><i style="background:#34d399"></i>Present</span><span><i style="background:#fbbf24"></i>Late</span><span><i style="background:linear-gradient(135deg,#34d399 50%,#f43f5e 50%)"></i>Half day</span><span><i style="background:#f43f5e"></i>Absent</span><span><i style="background:rgba(130,160,255,.14)"></i>No record</span></div></div>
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

/* ---------------- Alerts ---------------- */
function vAlerts() {
  const A = computeAlerts(), wk = monday(today()), term = S.recs.filter(x => x.day >= C.TERM_START), week = S.recs.filter(x => x.day >= wk);
  const rank = S.students.map(s => { const m = term.filter(x => x.student_id === s.id); return { s, p: pct(m), u: m.filter(isMiss).length, f: m.filter(x => x.type === 'flag' && x.status === 'Correct').length }; })
    .sort((a, b) => b.p - a.p || a.u - b.u || a.f - b.f);
  const sums = S.students.map(s => {
    const m = week.filter(x => x.student_id === s.id), a = m.filter(x => x.type === 'attendance');
    const txt = `${s.name}, week of ${nice(wk)}: present ${a.filter(x => x.result !== 'Absent').length} of ${a.length} sessions, late ${a.filter(x => x.result === 'Late').length} time(s), ${m.filter(isMiss).length} uniform miss(es), ${m.filter(x => x.type === 'flag' && x.status === 'Correct').length} flag(s) confirmed by a teacher.`;
    return `<div class="card"><div class="who">${av(s.name, s.id)}<div><b>${esc(s.name)}</b><div class="sub" style="margin:0">Week of ${nice(wk)}</div></div></div><p style="margin:12px 0;color:var(--mut)">${esc(txt)}</p><div class="row" style="margin:0"><button class="sm" data-copy="${esc(txt)}">${ic('copy')}Copy message for parent</button>${s.parent_contact ? `<span class="mut" style="font-size:12px">Parent: ${esc(s.parent_contact)}</span>` : ''}</div></div>`;
  });
  return `<div class="g g21">
    <div class="g" style="align-content:start">
      <div class="card"><div class="hd"><div><h2>${ic('bell')}Alerts</h2><p class="sub">Attendance below ${C.ALERT_ATTENDANCE_BELOW}%, ${C.ALERT_UNIFORM_PER_WEEK}+ uniform misses in a week, or ${C.ALERT_FLAGS_IN_14_DAYS}+ confirmed flags in two weeks</p></div><span class="chip ${A.length ? 'f' : 'ok'}">${A.length}</span></div>
        ${A.map(alertHtml).join('') || '<div class="empty">No alerts. Everyone is within the limits.</div>'}</div>
      <div class="card"><div class="hd"><div><h2>${ic('chart')}Class ranking this term</h2><p class="sub">Teachers and the principal only</p></div></div>
        <div class="scroll"><table><thead><tr><th>#</th><th>Student</th><th>Attendance</th><th>Uniform misses</th><th>Confirmed flags</th></tr></thead><tbody>
        ${rank.map((x, i) => `<tr><td class="mono">${i + 1}</td><td><div class="who">${av(x.s.name, x.s.id, 's')}${esc(x.s.name)}</div></td><td><div style="display:flex;gap:10px;align-items:center;min-width:140px"><span class="mono" style="width:42px">${x.p}%</span><div style="flex:1;height:8px;border-radius:9px;background:rgba(130,160,255,.1)"><div style="width:${x.p}%;height:100%;border-radius:9px;background:${x.p < C.ALERT_ATTENDANCE_BELOW ? '#f43f5e' : 'linear-gradient(90deg,#22d3ee,#8b5cf6)'}"></div></div></div></td><td class="mono">${x.u}</td><td class="mono">${x.f}</td></tr>`).join('')}</tbody></table></div></div>
    </div>
    <div class="g" style="align-content:start"><h2 style="font-size:17px">Weekly summaries</h2>${sums.join('') || '<div class="empty">No students yet.</div>'}<p class="sub">Parents don't open the app. Copy a summary and send it as a message.</p></div>
  </div>`;
}

/* ---------------- Students ---------------- */
function vStudents() {
  const term = S.recs.filter(x => x.day >= C.TERM_START);
  return `<div class="g g21">
    <div class="stu">${S.students.map(s => {
      const m = term.filter(x => x.student_id === s.id), p = m.some(x => x.type === 'attendance') ? pct(m) : null;
      return `<div class="card"><div class="top2">${av(s.name, s.id)}<div style="flex:1"><b>${esc(s.name)}</b><div class="sub" style="margin:0">Roll ${esc(s.roll_no || '–')} · ${esc(s.class || '')}</div></div>${ring(p, p != null && p < C.ALERT_ATTENDANCE_BELOW ? '#f43f5e' : '#22d3ee', 54)}</div>
        <p class="sub">${s.parent_contact ? 'Parent: ' + esc(s.parent_contact) : 'No parent contact'}</p>
        ${S.leaving === s.id
          ? `<div class="alert" style="margin:12px 0 0">${ic('alert')}<div>Delete all of ${esc(s.name)}'s records and clips? This can't be undone.<div class="row"><button class="sm b3" data-del="${s.id}">${ic('trash')}Delete</button><button class="sm" data-a="cancel">Cancel</button></div></div></div>`
          : `<div class="row"><button class="sm" data-sid="${s.id}" data-go="history">${ic('chart')}History</button><button class="sm" data-left="${s.id}">${ic('trash')}Student has left</button></div>`}</div>`;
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
  alerts: ['Alerts and summaries', () => 'Who needs attention, and messages for parents'],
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
  const roleName = S.me.admin ? 'App admin' : { class_teacher: 'Class teacher', teacher: (S.me.subject || 'Subject') + ' teacher', principal: 'Principal' }[S.me.role];
  $('#me').innerHTML = `<div class="row1">${av(S.me.name, S.me.id)}<div><b>${esc(S.me.name)}</b><small>${esc(roleName)}</small></div></div>${DEMO ? `<label class="sub" style="display:grid;gap:4px;margin:0">View the demo as<select id="viewas">${(window.DEMO_STAFF || []).map(s => `<option value="${esc(s.id)}" ${s.id === window.DEMO_USER ? 'selected' : ''}>${esc(s.name)}, ${esc(s.label)}</option>`).join('')}</select></label>` : ''}<button class="sm" data-out="1">${ic('out')}Sign out</button>`;
  $('#cls').textContent = C.CLASS_NAME || '';
  $('#title').textContent = TITLES[S.tab][0];
  $('#subtitle').textContent = TITLES[S.tab][1]();
  $('#dbdot').style.cssText = DEMO ? 'background:#8b5cf6;box-shadow:0 0 10px #8b5cf6' : S.err ? 'background:#f43f5e;box-shadow:0 0 10px #f43f5e' : '';
  $('#dbtxt').textContent = DEMO ? 'Demo data' : S.err ? 'Connection problem' : 'Connected';
  const v = $('#view'), y = scrollY, f = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  const keep = {};
  v.querySelectorAll('input[id],select[id]').forEach(e => { if (/^(note|who|s[nrcp]$)/.test(e.id)) keep[e.id] = e.value; });
  v.innerHTML = (S.err ? `<p class="err">${esc(S.err)}</p>` : '') + VIEWS[S.tab]();
  for (const [k, val] of Object.entries(keep)) { const e = document.getElementById(k); if (e && val) e.value = val; }
  v.classList.toggle('anim', S.anim && !reduced);
  if (S.anim) { countUp(); S.anim = false; }
  if (S.tab === 'class' && live.on && !DEMO) { const w = $('#camwrap'); if (w) { w.prepend(video); if (video.paused) video.play().catch(() => {}); } }
  paintHUD();
  if (f && f !== 'viewas') { const e = document.getElementById(f); if (e && e.tagName === 'INPUT') { e.focus(); try { e.setSelectionRange(pos, pos); } catch (x) {} } }
  scrollTo(0, y);
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !S.me) return;
  const d = b.dataset;
  if (d.out) { if (live.on) await camOff(); await db.auth.signOut(); return showLogin(); }
  if (d.t) { S.tab = d.t; S.edit = null; S.leaving = null; S.more = false; S.anim = true; draw(); scrollTo(0, 0); return; }
  if (d.go) { if (d.sid) { S.sid = +d.sid; S.q = ''; S.more = false; } S.tab = d.go; S.edit = null; S.anim = true; draw(); scrollTo(0, 0); return; }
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
document.addEventListener('change', async e => {
  if (e.target.id === 'period') S.period = e.target.value;
  if (e.target.id === 'viewas' && DEMO) { if (live.on) await camOff(); window.DEMO_USER = e.target.value; S.tab = 'home'; afterLogin(); }
});
document.addEventListener('input', e => {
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
  $('#clip').classList.add('on');
  $('#clipX').focus();
}
const closeClip = () => { const v = $('#clipV'); if (v) { v.pause(); v.removeAttribute('src'); } $('#clipBody').innerHTML = ''; $('#clip').classList.remove('on'); };
$('#clipX').addEventListener('click', closeClip);
$('#clip').addEventListener('click', e => { if (e.target.id === 'clip') closeClip(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeClip(); });

const tickClock = () => { const c = $('#clock'); if (c) c.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
tickClock(); setInterval(tickClock, 1000);

db.auth.getSession().then(r => r.data.session ? afterLogin() : showLogin());
})();
