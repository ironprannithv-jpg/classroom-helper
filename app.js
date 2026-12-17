// 4-in-1 Classroom Helper: app logic
(() => {
const C = window.APP_CONFIG;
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

$('#sub').textContent = (C && C.CLASS_NAME ? C.CLASS_NAME + ' · ' : '') + pd(today()).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

if (!C || !C.SUPABASE_URL || C.SUPABASE_URL.includes('YOUR-PROJECT')) {
  $('#view').innerHTML = '<section class="card login"><h2>Almost ready</h2><p>Open <b>config.js</b> and paste your Supabase Project URL and anon key, then reload this page.</p></section>';
  return;
}
const db = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);

/* ---------------- State ---------------- */
const S = { me: null, tab: 'class', students: [], recs: [], sid: null, range: 'term', q: '', more: false, edit: null, msgs: [], period: null, leaving: null, err: '' };
const M = {};                 // loaded models
const MS = {};                // model status text
const live = { on: false, status: '' };
const att = { on: false, session: null, seen: new Set(), streak: { name: null, n: 0 } };
const test = { on: false, since: 0, label: null, max: 0 };
const sound = { since: 0, label: null, max: 0 };
const lastFlag = {};
const warned = {};
let stream = null, timer = null, ticking = false, voiceLog = [];
let recorder = null, initChunk = null, ring = [], waiting = [];
const video = document.createElement('video');
video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');

const nm = id => S.students.find(s => s.id === id)?.name || 'Name not added';
const first = id => nm(id).split(' ')[0];
const byName = n => S.students.find(s => s.name.trim().toLowerCase() === String(n).trim().toLowerCase());
const isMiss = x => x.type === 'uniform' && x.result !== C.FULL_UNIFORM_CLASS && x.result !== 'Not sure';
const who = x => x.student_id ? first(x.student_id) : x.voice_guess ? 'likely ' + first(x.voice_guess) + ' (' + x.voice_conf + '%)' : 'name not added';
const say = (t, e) => { S.msgs.push({ t, e }); if (S.msgs.length > 30) S.msgs.shift(); draw(); };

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
  if (r.error) { say('Could not save: ' + r.error.message, true); return null; }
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
  if (S.me.role === 'principal') S.tab = 'history';
  try { await loadAll(); } catch (e) { S.err = 'Could not load data: ' + e.message; }
  draw();
}
function showLogin(err) {
  S.me = null;
  $('#who').innerHTML = ''; $('#tabs').innerHTML = '';
  $('#view').innerHTML = `<section class="card login"><h2>Sign in</h2><form id="login">
    <label>Email<input id="em" type="email" autocomplete="username" required></label>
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
  const P = C.MODELS;
  const jobs = {
    faces: () => tmImage.load(P.faces + 'model.json', P.faces + 'metadata.json'),
    uniform: () => tmImage.load(P.uniform + 'model.json', P.uniform + 'metadata.json'),
    pose: () => tmPose.load(P.pose + 'model.json', P.pose + 'metadata.json'),
    sounds: () => loadAudio(P.sounds),
    voices: () => loadAudio(P.voices)
  };
  for (const k of Object.keys(jobs)) {
    if (M[k]) continue;
    MS[k] = 'loading';
    draw();
    try { M[k] = await jobs[k](); MS[k] = 'ready'; } catch (e) { MS[k] = 'not found'; console.warn(k, e); }
  }
}

/* ---------------- Camera, dashcam memory ---------------- */
async function camOn() {
  live.status = 'Starting camera…'; draw();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true });
  } catch (e) { live.status = ''; say('Camera or microphone blocked: ' + e.message, true); return; }
  video.srcObject = stream;
  await video.play();
  live.on = true; live.status = 'Loading models…'; draw();
  await loadModels();
  startDashcam();
  await startListening();
  timer = setInterval(tick, 400);
  live.status = 'Ready'; draw();
}
async function camOff() {
  clearInterval(timer); timer = null;
  try { if (M.sounds?.isListening()) await M.sounds.stopListening(); } catch (e) {}
  try { if (M.voices?.isListening()) await M.voices.stopListening(); } catch (e) {}
  waiting.forEach(w => w.done());
  waiting = [];
  if (recorder && recorder.state !== 'inactive') recorder.stop();
  recorder = null; initChunk = null; ring = []; voiceLog = [];
  stream?.getTracks().forEach(t => t.stop()); stream = null;
  if (att.on) await endAtt();
  live.on = false; test.on = false; live.status = ''; draw();
}
function startDashcam() {
  const type = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!type) { say('This browser cannot record clips. Use Chrome or Edge.', true); return; }
  recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: C.CLIP_BITRATE });
  recorder.ondataavailable = e => {
    if (!e.data || !e.data.size) return;
    if (!initChunk) { initChunk = e.data; return; }        // first chunk holds the file header
    ring.push(e.data);                                     // the last seconds, in memory only
    while (ring.length > C.CLIP_SECONDS_BEFORE) ring.shift();
    for (const w of waiting.slice()) { w.after.push(e.data); if (w.after.length >= C.CLIP_SECONDS_AFTER) w.done(); }
  };
  recorder.start(1000);
}
function captureClip() {
  return new Promise(res => {
    if (!recorder || !initChunk) return res(null);
    const w = { before: ring.slice(), after: [], done: null };
    w.done = () => { waiting = waiting.filter(x => x !== w); res(new Blob([initChunk, ...w.before, ...w.after], { type: recorder?.mimeType || 'video/webm' })); };
    waiting.push(w);
  });
}

/* ---------------- Listening (sounds and voices) ---------------- */
const LISTEN = { probabilityThreshold: 0, invokeCallbackOnNoiseAndUnknown: true, overlapFactor: 0.5, includeSpectrogram: false };
async function startListening() {
  if (M.sounds) {
    const labels = M.sounds.wordLabels();
    await M.sounds.listen(async r => {
      let bi = 0; r.scores.forEach((s, i) => { if (s > r.scores[bi]) bi = i; });
      const lab = labels[bi], sc = r.scores[bi];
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

/* ---------------- Watching (faces, uniform, pose) ---------------- */
async function tick() {
  if (ticking || !live.on || video.readyState < 2) return;
  ticking = true;
  try {
    if (att.on && M.faces) {
      const top = best(await M.faces.predict(video));
      if (top.className !== C.NO_ONE_CLASS && top.probability >= C.FACE_MIN) {
        att.streak = att.streak.name === top.className ? { name: top.className, n: att.streak.n + 1 } : { name: top.className, n: 1 };
        if (att.streak.n >= 3) await markPresent(top);
      } else att.streak = { name: null, n: 0 };
    }
    if (test.on && M.pose) {
      const { posenetOutput } = await M.pose.estimatePose(video);
      const top = best(await M.pose.predict(posenetOutput));
      if (C.POSE_FLAG_CLASSES.includes(top.className) && top.probability >= C.POSE_MIN) {
        if (!test.since || test.label !== top.className) { test.since = Date.now(); test.label = top.className; test.max = top.probability; }
        test.max = Math.max(test.max, top.probability);
        if (Date.now() - test.since >= C.POSE_SECONDS * 1000) { test.since = 0; raiseFlag(top.className, test.max, 'pose'); }
      } else test.since = 0;
    }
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
    S.msgs.push({ t: first(st.id) + ': absent' });
  }
  say(att.session + ' attendance ended.');
}
async function markPresent(top) {
  const st = byName(top.className);
  if (!st) { if (!warned[top.className]) { warned[top.className] = 1; say(`Face class “${top.className}” doesn't match any student name. Check the Students tab.`, true); } return; }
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
  S.msgs.push(m); draw();
  const blob = await captureClip();
  m.rec = false;
  let path = null;
  if (blob) {
    path = `${day}/${now}-${kind}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
    const up = await db.storage.from('clips').upload(path, blob, { contentType: blob.type });
    if (up.error) { say('Clip not saved: ' + up.error.message, true); path = null; }
  }
  await addRec({ day, time: t, period: S.period, student_id: sid, type: 'flag', result: label, confidence: Math.round(prob * 100), clip_path: path, status: 'Pending', voice_guess: guess?.id ?? null, voice_conf: guess?.conf ?? null });
  if (path) m.t += ' · 20-second clip saved';
  draw();
}

/* ---------------- Screens ---------------- */
function chip(x) {
  if (x.type === 'attendance') return `<span class="chip ${x.result === 'Present' ? 'ok' : x.result === 'Late' ? 'w' : 'f'}">Attendance</span>`;
  if (x.type === 'uniform') return `<span class="chip ${x.result === C.FULL_UNIFORM_CLASS ? 'ok' : 'w'}">Uniform</span>`;
  return `<span class="chip f">Flag · ${esc(x.status)}</span>`;
}
const order = (a, b) => (b.day + b.time).localeCompare(a.day + a.time) || b.id - a.id;

function vClass() {
  const todayRecs = S.recs.filter(x => x.day === today()).sort(order);
  const models = ['faces', 'uniform', 'pose', 'sounds', 'voices'].map(k => `${k}: ${MS[k] || 'not loaded'}`).join(' · ');
  return `<div class="grid"><section class="card"><h2>Classroom</h2>
    <div class="row" style="margin:0 0 12px"><label>Period&nbsp;<select id="period">${C.SUBJECTS.map(s => `<option ${s === S.period ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label></div>
    <div class="feed" aria-live="polite">
      <div id="camslot" class="camslot">${live.on ? '' : '<p>Camera is off.</p>'}</div>
      <div class="live">${live.on ? '<b>●</b> Camera and microphone on' : 'Camera off'}${live.status ? ' · ' + esc(live.status) : ''}${att.on ? ' · Taking ' + att.session.toLowerCase() + ' attendance' : ''}${test.on ? ' · Test in progress' : ''}</div>
      ${S.msgs.slice(-4).map(m => `<div class="msg ${m.f ? 'f' : m.e ? 'e' : ''}">${esc(m.t)}${m.rec ? '<div class="rec"><i></i></div><small>Keeping the last 10 seconds and recording 10 more</small>' : ''}</div>`).join('')}
      <div class="live">The last 10 seconds are held in memory only. Nothing is saved on this device.</div>
    </div>
    <div class="btns">
      <button class="b1" data-a="cam">${live.on ? 'Turn off camera' : 'Turn on camera'}</button>
      <button data-a="att" ${!live.on || !M.faces ? 'disabled' : ''}>${att.on ? 'End attendance' : 'Start attendance'}</button>
      <button class="b3" data-a="test" ${!live.on || !M.pose ? 'disabled' : ''}>${test.on ? 'Test finished' : 'Test in progress'}</button>
    </div>
    <p class="note">Models: ${esc(models)}. Laughing and shouting are listened for whenever the camera is on.</p>
  </section>
  <section class="card"><h2>Saved today</h2><ul class="log">${todayRecs.length ? todayRecs.map(x => `<li><time>${hm(x.time)}</time><div>${chip(x)} ${esc(who(x))}: ${esc(x.result)}</div></li>`).join('') : '<li><time></time><div>Nothing yet today.</div></li>'}</ul></section></div>`;
}

const canReview = x => S.me.role === 'class_teacher' || (S.me.role === 'teacher' && x.period === S.me.subject);
function vReview() {
  const P = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').sort(order);
  const done = S.recs.filter(x => x.type === 'flag' && x.status !== 'Pending' && x.day >= addDays(today(), -7)).sort(order);
  const card = x => `<div class="flag"><h3 style="margin:0">${esc(x.result)} · ${esc(x.student_id ? nm(x.student_id) : x.voice_guess ? 'Likely ' + nm(x.voice_guess) + ' (' + x.voice_conf + '% voice match)' : 'Name not added')}</h3>
    <div class="note" style="margin-top:4px">${nice(x.day)}, ${hm(x.time)} · ${esc(x.period)} · AI ${x.confidence}% sure</div>
    <div class="row">${x.clip_path ? `<button class="sm" data-clip="${x.id}">Play clip</button>` : '<span class="note">No clip saved</span>'}</div>
    ${canReview(x) ? `<div class="row">${x.student_id ? '' : `<select id="who${x.id}" aria-label="Who was it"><option value="">Who was it?</option>${S.students.map(s => `<option value="${s.id}" ${s.id === x.voice_guess ? 'selected' : ''}>${esc(s.name)}${s.id === x.voice_guess ? ' (AI guess)' : ''}</option>`).join('')}</select>`}
      <input id="note${x.id}" placeholder="Teacher's note (optional)" aria-label="Teacher's note"></div>
      <div class="row"><button class="ok" data-rv="${x.id}" data-v="Correct">Mark correct</button><button data-rv="${x.id}" data-v="Wrong">Mark wrong</button></div>`
    : `<p class="note">Waiting for the ${esc(x.period)} teacher.</p>`}</div>`;
  return `<div class="grid"><section class="card"><h2>Waiting for review (${P.length})</h2>
    <p class="note" style="margin-top:0">The AI only flags. Watch the clip, then decide.</p>${P.map(card).join('') || '<p>No flags waiting.</p>'}</section>
    <section class="card"><h2>Reviewed in the last 7 days</h2><ul class="log">${done.map(x => `<li><time>${nice(x.day)}</time><div>${chip(x)} ${esc(who(x))}: ${esc(x.result)}${x.note ? ' · “' + esc(x.note) + '”' : ''}</div></li>`).join('') || '<li><time></time><div>None yet.</div></li>'}</ul></section></div>`;
}
async function review(id, v) {
  const x = S.recs.find(y => y.id === id), w = $('#who' + id);
  if (v === 'Correct' && w && !w.value) { w.focus(); return; }
  const ch = { status: v, reviewed_by: S.me.name, note: $('#note' + id)?.value.trim() || null };
  if (w && w.value) ch.student_id = +w.value;
  const r = await db.from('records').update(ch).eq('id', id).select().single();
  if (r.error) return say('Could not save review: ' + r.error.message, true);
  Object.assign(x, r.data); draw();
}

const pct = a => { const t = a.filter(x => x.type === 'attendance'); return t.length ? Math.round(100 * t.filter(x => x.result !== 'Absent').length / t.length) : 0; };
const bars = (rows, max, unit = '') => `<div class="bars">${rows.map(([l, v, c]) => `<div class="bar"><span>${esc(l)}</span><u class="${c || ''}" style="width:${max ? Math.max(2, 100 * v / max) : 2}%"></u><em>${v}${unit}</em></div>`).join('')}</div>`;
function vHistory() {
  if (!S.students.length) return '<section class="card"><h2>Student history</h2><p>No students yet. The class teacher adds them in the Students tab.</p></section>';
  const START = { week: monday(today()), month: today().slice(0, 8) + '01', term: C.TERM_START, year: C.YEAR_START };
  const from = START[S.range], all = S.recs.filter(x => x.day >= from), mine = all.filter(x => x.student_id === S.sid);
  const att_ = mine.filter(x => x.type === 'attendance'), uni = mine.filter(isMiss), fl = mine.filter(x => x.type === 'flag' && x.status === 'Correct');
  const ap = pct(mine), late = att_.filter(x => x.result === 'Late').length, n = S.students.length;
  const months = [...new Set(att_.map(x => x.day.slice(0, 7)))].sort();
  const mRows = months.map(m => { const p = pct(att_.filter(x => x.day.startsWith(m))); return [MON[+m.slice(5) - 1], p, p < C.ALERT_ATTENDANCE_BELOW ? 'a' : '']; });
  const items = [...new Set(all.filter(isMiss).map(x => x.result))];
  const uRows = items.map(u => [u, uni.filter(x => x.result === u).length]);
  const weeks = [...new Set(all.filter(x => x.type === 'attendance').map(x => monday(x.day)))].sort().slice(-8);
  const fRows = weeks.map(w => ['w/c ' + nice(w), fl.filter(x => monday(x.day) === w).length]);
  const cA = pct(all), cU = +(all.filter(isMiss).length / n).toFixed(1), cF = +(all.filter(x => x.type === 'flag' && x.status === 'Correct' && x.student_id).length / n).toFixed(1);
  const cmp = [['Attendance %', ap, cA], ['Uniform misses', uni.length, cU], ['Correct flags', fl.length, cF]];
  const tl = mine.slice().sort(order), shown = S.more ? tl : tl.slice(0, 30);
  const sug = S.q ? S.students.filter(s => s.name.toLowerCase().includes(S.q.toLowerCase())) : S.students;
  const opts = x => x.type === 'attendance' ? ['Present', 'Late', 'Absent'] : x.type === 'uniform' ? [C.FULL_UNIFORM_CLASS, ...new Set([...items, x.result])].filter((v, i, a) => a.indexOf(v) === i) : [...C.POSE_FLAG_CLASSES, ...C.SOUND_FLAG_CLASSES];
  const fname = first(S.sid);
  return `<section class="card">
    <h2>Student history</h2>
    <input id="q" placeholder="Type a few letters of a name" value="${esc(S.q)}" aria-label="Search student" autocomplete="off" style="width:min(420px,100%)">
    <div class="sugg">${sug.map(s => `<button class="sm" data-sid="${s.id}" ${s.id === S.sid ? 'style="outline:2px solid var(--acc)"' : ''}>${esc(s.name)}</button>`).join('') || '<span class="note">No match</span>'}</div>
    <div class="seg" role="group" aria-label="Time range">${[['week', 'This week'], ['month', 'This month'], ['term', 'This term'], ['year', 'Whole year']].map(([k, l]) => `<button class="sm" data-rg="${k}" aria-pressed="${k === S.range}">${l}</button>`).join('')}</div>
    <h2 style="font-size:30px;margin-top:22px">${esc(nm(S.sid))}</h2>
    <div class="stats">
      <div class="stat ${att_.length && ap < C.ALERT_ATTENDANCE_BELOW ? 'bad' : ''}"><b>${att_.length ? ap + '%' : '–'}</b><span>Attendance (class ${cA}%)</span></div>
      <div class="stat"><b>${late}</b><span>Days late</span></div>
      <div class="stat"><b>${uni.length}</b><span>Uniform misses</span></div>
      <div class="stat"><b>${fl.length}</b><span>Flags marked correct</span></div>
    </div>
    <div class="charts">
      <div><h3>Attendance % by month</h3>${mRows.length ? bars(mRows, 100, '%') : '<p class="note">No records in this range.</p>'}</div>
      <div><h3>Uniform misses by item</h3>${uRows.length ? bars(uRows, Math.max(1, ...uRows.map(x => x[1]))) : '<p class="note">No uniform misses in this range.</p>'}</div>
      <div><h3>Correct flags by week</h3>${fRows.length ? bars(fRows, Math.max(1, ...fRows.map(x => x[1]))) : '<p class="note">No records in this range.</p>'}</div>
      <div><h3>${esc(fname)} against the class average</h3><div class="bars">${cmp.map(([l, a, b]) => { const m = Math.max(a, b, 1); return `<div class="bar"><span>${l}</span><div class="two"><u style="width:${Math.max(2, 100 * a / m)}%"></u><u class="c" style="width:${Math.max(2, 100 * b / m)}%"></u></div><em>${a}<br><small style="color:var(--mut)">${b}</small></em></div>`; }).join('')}</div><p class="note">Dark bar: ${esc(fname)}. Grey bar: class average.</p></div>
    </div>
    <h3 style="margin-top:26px">Timeline (${tl.length} records)</h3>
    <ul class="tl">${shown.map(x => `<li><time>${nice(x.day)}, ${hm(x.time)}</time><div>${chip(x)}${S.edit === x.id ? `<select id="ed${x.id}" aria-label="New result">${opts(x).map(o => `<option ${o === x.result ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select> <button class="sm ok" data-save="${x.id}">Save</button>` : esc(x.result)}${x.period ? ' · ' + esc(x.period) : ''}${x.confidence ? ' · ' + x.confidence + '%' : ''}${x.note ? ' · “' + esc(x.note) + '”' : ''}</div>
      <div>${x.clip_path ? `<button class="sm" data-clip="${x.id}">Play clip</button> ` : ''}${S.me.role === 'class_teacher' && S.edit !== x.id ? `<button class="sm" data-ed="${x.id}">Correct</button>` : ''}</div></li>`).join('')}</ul>
    ${tl.length > 30 && !S.more ? '<div class="btns"><button data-a="more">Show all records</button></div>' : ''}
  </section>`;
}
async function saveCorrection(id) {
  const x = S.recs.find(y => y.id === id), nv = $('#ed' + id).value;
  S.edit = null;
  if (nv === x.result) return draw();
  const ch = { result: nv, note: (x.note ? x.note + ' ' : '') + `Corrected by ${S.me.name} (was ${x.result}).` };
  if (x.type === 'flag' && x.status === 'Pending') ch.status = 'Correct';
  const r = await db.from('records').update(ch).eq('id', id).select().single();
  if (r.error) return say('Could not save correction: ' + r.error.message, true);
  Object.assign(x, r.data); draw();
}

function vAlerts() {
  const wk = monday(today()), term = S.recs.filter(x => x.day >= C.TERM_START), week = S.recs.filter(x => x.day >= wk), two = S.recs.filter(x => x.day >= addDays(today(), -13));
  const A = [];
  for (const s of S.students) {
    const m = term.filter(x => x.student_id === s.id);
    if (m.some(x => x.type === 'attendance')) { const p = pct(m); if (p < C.ALERT_ATTENDANCE_BELOW) A.push(`<b>${esc(s.name)}</b>: attendance ${p}% this term, below ${C.ALERT_ATTENDANCE_BELOW}%.`); }
    const u = week.filter(x => x.student_id === s.id && isMiss(x)).length;
    if (u >= C.ALERT_UNIFORM_PER_WEEK) A.push(`<b>${esc(s.name)}</b>: ${u} uniform misses this week.`);
    const f = two.filter(x => x.student_id === s.id && x.type === 'flag' && x.status === 'Correct').length;
    if (f >= C.ALERT_FLAGS_IN_14_DAYS) A.push(`<b>${esc(s.name)}</b>: ${f} flags marked correct in the last two weeks.`);
  }
  const rank = S.students.map(s => { const m = term.filter(x => x.student_id === s.id); return { s, p: pct(m), u: m.filter(isMiss).length, f: m.filter(x => x.type === 'flag' && x.status === 'Correct').length }; })
    .sort((a, b) => b.p - a.p || a.u - b.u || a.f - b.f);
  const sums = S.students.map(s => {
    const m = week.filter(x => x.student_id === s.id), a = m.filter(x => x.type === 'attendance');
    const txt = `${s.name}, week of ${nice(wk)}: present ${a.filter(x => x.result !== 'Absent').length} of ${a.length} sessions, late ${a.filter(x => x.result === 'Late').length} time(s), ${m.filter(isMiss).length} uniform miss(es), ${m.filter(x => x.type === 'flag' && x.status === 'Correct').length} flag(s) confirmed by a teacher.`;
    return `<div class="card"><h3 style="margin-top:0">${esc(s.name)}</h3><p>${esc(txt)}</p><button class="sm" data-copy="${esc(txt)}">Copy message for parent</button>${s.parent_contact ? `<p class="note">Parent: ${esc(s.parent_contact)}</p>` : ''}</div>`;
  }).join('');
  return `<div class="grid"><section class="card"><h2>Alerts</h2>${A.map(a => `<div class="alert">${a}</div>`).join('') || '<p>No alerts.</p>'}
    <h3>Class ranking this term</h3><p class="note" style="margin-top:0">Teachers and the principal only.</p>
    <div class="scroll"><table><thead><tr><th>#</th><th>Student</th><th>Attendance</th><th>Uniform misses</th><th>Correct flags</th></tr></thead><tbody>
    ${rank.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.s.name)}</td><td>${x.p}%</td><td>${x.u}</td><td>${x.f}</td></tr>`).join('')}</tbody></table></div></section>
    <section><h2 style="margin-bottom:12px">Weekly summaries</h2><div class="sum">${sums || '<p>No students yet.</p>'}</div></section></div>`;
}

function vStudents() {
  return `<div class="grid"><section class="card"><h2>Students (${S.students.length})</h2>
    <p class="note" style="margin-top:0">Each name must match the class name in the Faces and Voices models exactly.</p>
    <div class="scroll"><table><thead><tr><th>Roll</th><th>Name</th><th>Class</th><th>Parent contact</th><th></th></tr></thead><tbody>
    ${S.students.map(s => `<tr><td>${esc(s.roll_no)}</td><td>${esc(s.name)}</td><td>${esc(s.class)}</td><td>${esc(s.parent_contact)}</td><td>${S.leaving === s.id
      ? `<div>Delete all of ${esc(s.name)}'s records and clips? This can't be undone.</div><div class="row"><button class="sm b3" data-del="${s.id}">Delete</button><button class="sm" data-a="cancel">Cancel</button></div>`
      : `<button class="sm" data-left="${s.id}">Student has left</button>`}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="card"><h2>Add a student</h2><form id="addst">
      <div class="row"><input id="sn" placeholder="Full name (same as in the models)" required aria-label="Name"></div>
      <div class="row"><input id="sr" placeholder="Roll number" aria-label="Roll number"><input id="sc" placeholder="Class" value="${esc(C.CLASS_NAME)}" aria-label="Class"></div>
      <div class="row"><input id="sp" placeholder="Parent contact" aria-label="Parent contact"></div>
      <div class="btns"><button class="b1">Add student</button></div></form></section></div>`;
}
async function addStudent() {
  const o = { name: $('#sn').value.trim(), roll_no: $('#sr').value.trim() || null, class: $('#sc').value.trim() || null, parent_contact: $('#sp').value.trim() || null };
  if (!o.name) return;
  const r = await db.from('students').insert(o).select().single();
  if (r.error) return say('Could not add student: ' + r.error.message, true);
  S.students.push(r.data); if (!S.sid) S.sid = r.data.id; draw();
}
async function removeStudent(id) {
  const paths = S.recs.filter(x => x.student_id === id && x.clip_path).map(x => x.clip_path);
  for (let i = 0; i < paths.length; i += 100) {
    const r = await db.storage.from('clips').remove(paths.slice(i, i + 100));
    if (r.error) return say('Could not delete clips: ' + r.error.message, true);
  }
  const r = await db.from('students').delete().eq('id', id);
  if (r.error) return say('Could not delete student: ' + r.error.message, true);
  S.leaving = null;
  await loadAll(); draw();
}

/* ---------------- Shell ---------------- */
function tabsFor() {
  const t = [];
  if (S.me.role !== 'principal') t.push(['class', 'Classroom']);
  t.push(['review', 'Review flags'], ['history', 'Student history'], ['alerts', 'Alerts and summaries']);
  if (S.me.role === 'class_teacher') t.push(['students', 'Students']);
  return t;
}
function draw() {
  if (!S.me) return;
  const roleName = S.me.admin ? 'app admin' : { class_teacher: 'class teacher', teacher: (S.me.subject || 'subject') + ' teacher', principal: 'principal' }[S.me.role];
  $('#who').innerHTML = `<span>${esc(S.me.name)}, ${esc(roleName)}</span><button data-out="1">Sign out</button>`;
  const tabs = tabsFor();
  if (!tabs.some(t => t[0] === S.tab)) S.tab = tabs[0][0];
  $('#tabs').innerHTML = tabs.map(([k, l]) => `<button role="tab" data-t="${k}" aria-selected="${k === S.tab}">${l}</button>`).join('');
  const v = $('#view'), y = scrollY, f = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  const keep = {};
  v.querySelectorAll('input[id],select[id]').forEach(e => { if (/^(note|who|s[nrcp])/.test(e.id)) keep[e.id] = e.value; });
  v.innerHTML = (S.err ? `<p class="err">${esc(S.err)}</p>` : '') + ({ class: vClass, review: vReview, history: vHistory, alerts: vAlerts, students: vStudents }[S.tab])();
  for (const [k, val] of Object.entries(keep)) { const e = document.getElementById(k); if (e && val) e.value = val; }
  if (S.tab === 'class' && live.on) $('#camslot').appendChild(video);
  if (f) { const e = document.getElementById(f); if (e && e.tagName === 'INPUT') { e.focus(); try { e.setSelectionRange(pos, pos); } catch (x) {} } }
  scrollTo(0, y);
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !S.me) return;
  const d = b.dataset;
  if (d.out) { if (live.on) await camOff(); await db.auth.signOut(); return showLogin(); }
  if (d.t) { S.tab = d.t; S.edit = null; S.leaving = null; return draw(); }
  if (d.a === 'cam') return live.on ? camOff() : camOn();
  if (d.a === 'att') return att.on ? endAtt() : startAtt();
  if (d.a === 'test') { test.on = !test.on; test.since = 0; return say(test.on ? 'Test started: watching for looking sideways, looking down and turning back.' : 'Test finished.'); }
  if (d.a === 'more') { S.more = true; return draw(); }
  if (d.a === 'cancel') { S.leaving = null; return draw(); }
  if (d.rv) return review(+d.rv, d.v);
  if (d.sid) { S.sid = +d.sid; S.more = false; S.edit = null; return draw(); }
  if (d.rg) { S.range = d.rg; return draw(); }
  if (d.ed) { S.edit = +d.ed; return draw(); }
  if (d.save) return saveCorrection(+d.save);
  if (d.clip) return openClip(+d.clip);
  if (d.left) { S.leaving = +d.left; return draw(); }
  if (d.del) return removeStudent(+d.del);
  if (d.copy) { try { await navigator.clipboard.writeText(d.copy); b.textContent = 'Copied'; } catch (x) { b.textContent = 'Copy not allowed'; } }
});
document.addEventListener('change', e => { if (e.target.id === 'period') S.period = e.target.value; });
document.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  S.q = e.target.value;
  const m = S.students.filter(s => s.name.toLowerCase().includes(S.q.toLowerCase()));
  if (m.length === 1) S.sid = m[0].id;
  draw();
});
document.addEventListener('submit', e => { if (e.target.id === 'addst') { e.preventDefault(); addStudent(); } });

async function openClip(id) {
  const x = S.recs.find(y => y.id === id);
  const r = await db.storage.from('clips').createSignedUrl(x.clip_path, 600);
  if (r.error) return say('Could not open clip: ' + r.error.message, true);
  $('#clipT').textContent = `${x.result} · ${x.student_id ? nm(x.student_id) : x.voice_guess ? 'Likely ' + nm(x.voice_guess) : 'Name not added'} · ${nice(x.day)}, ${hm(x.time)}`;
  $('#clipV').src = r.data.signedUrl;
  $('#clip').classList.add('on'); $('#clipX').focus();
}
const closeClip = () => { $('#clip').classList.remove('on'); $('#clipV').pause(); $('#clipV').removeAttribute('src'); };
$('#clipX').addEventListener('click', closeClip);
$('#clip').addEventListener('click', e => { if (e.target.id === 'clip') closeClip(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeClip(); });

db.auth.getSession().then(r => r.data.session ? afterLogin() : showLogin());
})();
