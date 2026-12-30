// Third Eye: app logic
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
const hm = t => { const [h, m] = String(t || '').split(':').map(Number); return h >= 0 && m >= 0 ? `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}` : ''; };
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
  cut: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  shoe: '<path d="M3 18V9c1.6 1 3.4 1 5 0l3 4c1.4 1.6 3.4 1.7 5.5 2 2.6 0.4 4.5 1 4.5 3Z"/><path d="M3 21h18"/><path d="m11 13 2-1.5"/><path d="m13.5 14.5 1.5-1.5"/>',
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
  $('#gate').innerHTML = `<section class="card login"><div class="brand" style="padding:0">${MARK}<div><b>Third Eye</b></div></div><h1 style="margin-top:24px;font-size:26px">Almost ready</h1><p class="mut">Open <b>config.js</b> and paste your Supabase Project URL and anon key, then reload this page.</p></section>`;
  return;
}
const db = DEMO ? window.DEMO_DB : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
  auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }   // signed in only while this window is open
});
if (!DEMO) { try { for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token$/.test(k) || k === 'ch-accounts') localStorage.removeItem(k); } catch (e) {} }   // forget sign-ins kept by older versions

/* ---------------- State ---------------- */
const S = { me: null, tab: 'home', students: [], recs: [], sid: null, range: 'term', q: '', more: false, edit: null, msgs: [], period: null, leaving: null, editSt: null, err: '', anim: true, booted: false, chat: null, chatQ: '', chatF: 'all', copied: new Set() };
const M = {}, MS = {};
const live = { on: false, status: '', rec: 0 };
const att = { on: false, ask: false, session: null, seen: new Set(), streak: { name: null, n: 0 } };   // ask: "End attendance" was tapped while some students were not seen yet
const test = { on: false, t0: 0, since: 0, heard: [], fresh: 0, flags: 0 };   // heard: the ear's last scores for talking or muttering; fresh: how many came since the last flag
const sound = { last: null, points: 0 };   // the ear's last answer about laughing, and the points collected so far
const hud = { face: null, uni: null, pose: null, mut: null, snd: null, smile: null };
const fc = { looks: [], boxes: [], n: 0, scan: 0, ids: 0, busy: false, cv: null, timer: null, pairs: {}, phones: [], people: [], pids: 0, ppAt: 0, ppN: 0, ppMs: 0, bdAt: 0, bdMs: 0, phAt: 0, phN: 0, phMs: 0, view: null };   // recent looks at faces; boxes: one entry per student seen
const demo = { person: null, uni: 'Full uniform', pose: 'Writing', mutter: false, voice: null, smile: false, t1: 0, t2: 0 };
const MUTTER = 'Muttering';
const lastFlag = {}, warned = {};
let stream = null, timer = null, ticking = false, tickN = 0;
let recorder = null, headParts = [], ring_ = [], ringCut = false, waiting = [];
const video = document.createElement('video');
video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');

const nm = id => S.students.find(s => s.id === id)?.name || 'Name not added';
const first = id => nm(id).split(' ')[0];
const byName = n => S.students.find(s => s.name.trim().toLowerCase() === String(n).trim().toLowerCase());
const HAIRCUT = 'Haircut', FEET = 'Shoes and socks';
const isLook = x => x.type === 'flag' && (x.result.startsWith(HAIRCUT) || x.result.startsWith(FEET)), isPicture = x => !!x.pic || /\.jpg$/.test(x.clip_path || '');
const isMiss = x => (x.type === 'uniform' && x.result !== C.FULL_UNIFORM_CLASS && x.result !== 'Not sure') || (isLook(x) && x.status === 'Correct');   // a haircut or shoe flag that a teacher marked correct counts with the uniform
const missName = x => isLook(x) ? x.result.split(':')[0] : x.result;
const isFlag = x => x.type === 'flag' && !isLook(x);
const isSound = x => x.result === MUTTER || (C.SOUND_FLAG_CLASSES || []).includes(x.result);
const who = x => x.student_id ? first(x.student_id) : x.voice_guess ? 'likely ' + first(x.voice_guess) : 'name not added';
const whoAv = (x, cls) => { const id = x.student_id || x.voice_guess; return id ? av(nm(id), id, cls) : av('?', 0, cls); };
const whoFull = x => x.student_id ? nm(x.student_id) : x.voice_guess ? 'Likely ' + nm(x.voice_guess) : 'Name not added';
const order = (a, b) => (b.day + b.time).localeCompare(a.day + a.time) || b.id - a.id;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const pct = a => { const t = a.filter(x => x.type === 'attendance'); return t.length ? Math.round(100 * t.filter(x => x.result !== 'Absent').length / t.length) : 0; };
const hasAtt = a => a.some(x => x.type === 'attendance');
const byRoll = (a, b) => (parseInt(a.roll_no, 10) || 1e9) - (parseInt(b.roll_no, 10) || 1e9) || a.name.localeCompare(b.name);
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
  S.students = st.data.sort(byRoll);
  let all = [], from = 0, step = 1;
  for (;;) {
    const pages = await Promise.all(Array.from({ length: step }, (_, i) => db.from('records').select('*').gte('day', C.YEAR_START).order('day').order('time').order('id').range(from + 1000 * i, from + 1000 * i + 999)));
    for (const r of pages) { if (r.error) throw r.error; all = all.concat(r.data); }
    if (pages[pages.length - 1].data.length < 1000) break;
    from += 1000 * step; step = 5;
  }
  S.recs = all.concat(queue.map(q => q.x)); freshAt = Date.now();
  if (S.me?.role !== 'principal') await loadSamples();
  if (!S.students.some(s => s.id === S.sid)) S.sid = S.students[0]?.id ?? null;
  S.rules = st.data.length ? 'rule' in st.data[0] : !(await db.from('students').select('rule')).error;   // false: the database does not have the two haircut columns yet
}
// If the internet drops, new records (and clips) wait here and are sent again every 10 seconds
const queue = [], offline = e => /fetch|network|load failed|timed? ?out/i.test(e?.message || '');
let resend = null, sending = false;
async function addRec(o, clip) {   // clip: { path, blob } when the clip could not be uploaded yet
  if (!clip) {
    const r = await db.from('records').insert(o).select().single();
    if (!r.error) { S.recs.push(r.data); return r.data; }
    if (!offline(r.error)) { say('Could not save: ' + r.error.message, 'e'); return null; }
  }
  const x = { ...o, id: -Date.now() - queue.length, wait: true };
  S.recs.push(x); queue.push({ x, clip });
  if (queue.length === 1) say('No internet. New records are kept on this device and will be saved when it is back. Keep this page open.', 'e');
  if (!resend) resend = setInterval(sendAgain, 10000);
  return x;
}
async function sendAgain() {
  if (sending || !S.me) return;
  sending = true;
  let lost = 0;
  try {
    while (queue.length) {
      const { x, clip } = queue[0], { id, wait, ...o } = x;
      if (clip) {
        let up; try { up = await db.storage.from('clips').upload(clip.path, clip.blob, { contentType: clip.blob.type, upsert: false }); } catch (e) { up = { error: e }; }
        if (up.error && offline(up.error)) break;
        if (!up.error || /exists/i.test(up.error.message)) o.clip_path = clip.path;
      }
      const r = await db.from('records').insert(o).select().single();
      if (r.error && offline(r.error)) break;
      queue.shift();
      if (r.error) { lost++; S.recs = S.recs.filter(y => y !== x); } else { delete x.wait; Object.assign(x, r.data); }
    }
  } catch (e) {}
  sending = false;
  if (queue.length) return;
  clearInterval(resend); resend = null;
  say(lost ? `The internet is back, but ${plural(lost, 'record')} could not be saved.` : 'The internet is back. Everything is saved.', lost ? 'e' : '');
  draw();
}
addEventListener('beforeunload', e => { if (queue.length) { e.preventDefault(); e.returnValue = ''; } });
addEventListener('online', () => { if (queue.length) sendAgain(); });
// New flags and reviews made on other devices show up here by themselves
let freshAt = 0;
async function refresh() {
  const el = document.activeElement;
  if (DEMO || !S.me || S.err || modal || S.edit || S.editSt || document.visibilityState !== 'visible' || Date.now() - freshAt < 40000 || /^(INPUT|SELECT|TEXTAREA)$/.test(el?.tagName || '')) return;
  freshAt = Date.now();
  const me = S.me.id, top = S.recs.reduce((m, x) => Math.max(m, x.id), 0), q = () => db.from('records').select('*');
  try {
    const [a, b] = await Promise.all([q().gt('id', top).order('id').range(0, 999), q().eq('type', 'flag').gte('day', addDays(today(), -14)).order('id').range(0, 999)]);
    if (a.error || b.error || S.me?.id !== me) return;
    const have = new Map(S.recs.map(x => [x.id, x])); let changed = false;
    for (const r of [...a.data, ...b.data]) {
      const x = have.get(r.id);
      if (!x) { S.recs.push(r); have.set(r.id, r); changed = true; } else if (x.status !== r.status || x.result !== r.result || x.student_id !== r.student_id) { Object.assign(x, r); changed = true; }
    }
    if (changed) draw();
  } catch (e) {}
}
setInterval(refresh, 15000);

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
  S.tab = t; S.edit = null; S.leaving = null; S.editSt = null; S.more = false; S.anim = true;
  if (location.hash.slice(1) !== t) { try { history.pushState({ t }, '', '#' + t); } catch (e) {} }
  draw(); scrollTo(0, 0);
}
addEventListener('popstate', () => {
  if (modal) { const k = modal; modal = null; hideModal(k); return; }
  if (!S.me) return;
  const t = location.hash.slice(1) || tabsFor()[0][0];
  if (VIEWS[t] && t !== S.tab) { S.tab = t; S.edit = null; S.leaving = null; S.editSt = null; S.more = false; S.anim = true; draw(); scrollTo(0, 0); }
});
function openSheet() {
  $('#sheetBody').innerHTML = `<div class="grab"></div>
    <div class="row1">${av(S.me.name, S.me.id)}<div><b>${esc(S.me.name)}</b><small>${esc(roleLabel(S.me))} · ${esc(C.CLASS_NAME || '')}</small></div></div>
    <button data-switch="1">${ic('users')}Switch user</button>
    <button class="out" data-out="1">${ic('out')}Sign out</button>
    <p class="foot">Third Eye</p>`;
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
document.addEventListener('visibilitychange', () => { if (live.on && document.visibilityState === 'visible') keepAwake(true); refresh(); });

/* ---------------- Sign in ---------------- */
async function afterLogin() {
  const g = await db.auth.getUser(), u = g.data?.user;
  if (!u) return showLogin(g.error && offline(g.error) ? NO_NET : '');
  const r = await db.from('staff').select('*').eq('id', u.id).maybeSingle();
  if (r.error && offline(r.error)) return showLogin(NO_NET);
  if (r.error || !r.data) { await db.auth.signOut(); return showLogin('This account is not on the staff list. Ask the class teacher to add it.'); }
  S.me = r.data;
  if (S.me.role === 'admin') { S.me.admin = true; S.me.role = 'class_teacher'; }   // app admin: same rights as the class teacher
  S.period = S.me.subject && C.SUBJECTS.includes(S.me.subject) ? S.me.subject : C.SUBJECTS[0];
  S.err = '';
  if (!S.booted) { S.booted = true; const h = location.hash.slice(1); if (VIEWS[h]) S.tab = h; }   // opened from a saved link
  try { await loadAll(); tidyPictures().catch(() => {}); } catch (e) { S.err = 'Could not load data: ' + e.message; }
  S.anim = true;
  draw();
}
const DEMO_PASS = 'demo123';
const NO_NET = 'No internet connection. Check it and try again.';
const signInError = m => offline({ message: m }) ? NO_NET : /invalid login credentials/i.test(m) ? 'Wrong email or password. Try again.' : /email not confirmed/i.test(m) ? 'This email is not confirmed yet. Open the confirmation email first.' : m;
function showLogin(err, email) {
  // nothing from the last person stays in memory
  S.me = null; S.chat = null; S.students = []; S.recs = []; S.msgs = []; S.copied = new Set(); S.sid = null; S.q = ''; S.edit = null; S.leaving = null; S.editSt = null; S.err = '';
  $('#shell').hidden = true;
  const demoBox = DEMO ? `<div class="demoacc"><b>Demo accounts</b><small>Each person has their own login. Tap one to fill it in, then press Sign in. The password for all four is ${DEMO_PASS}.</small>
    ${(window.DEMO_STAFF || []).map(a => `<button type="button" class="acc" data-fill="${esc(a.email)}">${av(a.name, a.id, 's')}<span><b>${esc(a.name)}</b><small>${esc(capFirst(a.label))} · ${esc(a.email)}</small></span></button>`).join('')}</div>` : '';
  $('#gate').innerHTML = `<section class="card login">
    <div class="brand" style="padding:0">${MARK}<div><b>Third Eye</b><small>${esc(C.CLASS_NAME || '')}</small></div></div>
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
  setTimeout(() => { const f = email ? $('#pw') : $('#em'); if (f && !$('#login').contains(document.activeElement) && matchMedia('(pointer: fine)').matches) f.focus(); }, 60);
}

/* ---------------- Models ---------------- */
// Reads a network saved as plain numbers (8 bits each, with a scale for every output)
async function loadTables(base, get) {
  const net = JSON.parse(new TextDecoder().decode(await get(base + 'net.json'))), bits = await Promise.all(net.parts.map(p => get(base + p))), all = new Uint8Array(net.bytes), W = {}; let at = 0;
  for (const b of bits) { all.set(new Uint8Array(b), at); at += b.byteLength; }
  if (at !== net.bytes) throw new Error('the network is incomplete');
  at = 0;
  for (const [name, shape, kind] of net.tables) {
    const n = shape.reduce((a, b) => a * b, 1), c = shape.length === 4 && shape[3] === 1 ? shape[2] : shape[shape.length - 1]; let v;
    if (kind === 'f4') { v = new Float32Array(all.buffer.slice(at, at + 4 * n)); at += 4 * n; }
    else { const s = new Float32Array(all.buffer.slice(at, at + 4 * c)), q = new Int8Array(all.buffer, at + 4 * c, n); v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = q[i] * s[i % c]; at += 4 * c + n; }
    at = (at + 3) & ~3; W[name] = tf.keep(tf.tensor(v, shape));
  }
  return { net, W };
}
// The ear network: a small MobileNetV3 that already knew 527 kinds of sound before it was taught ours. In: 128 bands x 200 moments; out: a score for each kind.
async function loadEar(base, get) {
  const { net, W } = await loadTables(base, get), act = (x, a) => a === 'HS' ? x.mul(x.add(3).clipByValue(0, 6)).mul(1 / 6) : a === 'RE' ? x.relu() : x;
  net.run = x => tf.tidy(() => {
    let kept = null;
    for (const [k, n, s, p, a] of net.plan) {
      if (k === 'c') x = act(tf.conv2d(x, W[n], s, p, 'NHWC', 1, 'floor').add(W[n + '_b']), a);
      else if (k === 'd') x = act(tf.depthwiseConv2d(x, W[n], s, p, 'NHWC', 1, 'floor').add(W[n + '_b']), a);
      else if (k === 'se') { const c = x.shape[3], g = x.mean([1, 2]).matMul(W[n + '_fc1']).add(W[n + '_fc1_b']).relu().matMul(W[n + '_fc2']).add(W[n + '_fc2_b']).sigmoid(); x = x.mul(g.reshape([-1, 1, 1, c])); }
      else if (k === 'keep') kept = x;
      else if (k === 'add') x = x.add(kept);
      else if (k === 'mean') x = x.mean([1, 2]);
      else x = act(x.matMul(W[n]).add(W[n + '_b']), s);
    }
    return x.softmax();
  });
  return net;
}
async function loadSounds(p) {
  if (!p) throw new Error('off');
  const net = await loadEar(new URL(p, location.href).href, async f => { const r = await fetch(f); if (!r.ok) throw new Error('sounds ' + r.status); return r.arrayBuffer(); });
  tf.tidy(() => net.run(tf.zeros([1, EAR.mel, EAR.frames, 1])).dataSync());   // the first answer is slow, so get it over with now
  return earMic(net);
}
const MP_VERSION = '0.10.32';   // MediaPipe face landmark library
// On some laptops the graphics chip is faster, on others the processor. Try both on an empty picture and keep the faster one.
async function fastest(make) {
  const c = document.createElement('canvas'); c.width = c.height = 448; const g = c.getContext('2d'); g.fillStyle = '#99a'; g.fillRect(0, 0, 448, 448);
  let best = null, err;
  for (const delegate of ['GPU', 'CPU']) {
    try {
      const m = await make(delegate); m.detect(c);
      const t = performance.now(); m.detect(c); m.detect(c); const ms = (performance.now() - t) / 2;
      if (best && best.ms <= ms) { m.close(); continue; }
      if (best) best.m.close();
      best = { m, ms };
      if (ms < 25) break;   // fast enough
    } catch (e) { err = e; }
  }
  if (!best) throw err;
  return best.m;
}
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
  const lm = await fastest(make);
  const idx = {}; smile.names.forEach((n, i) => { idx[n] = i; });
  let pic = null;   // picture-based smile model (looks at the face itself), used together with the expression scores
  if (smile.mix) { try { pic = await tf.loadLayersModel(base + 'smile-model.json'); tf.tidy(() => pic.predict(tf.zeros([1, 96, 96, 1])).dataSync()); } catch (e) { console.warn('smile picture model', e); } }
  return { lm, smile, idx, pic };
}
async function loadHead(p) {   // our network that turns face points into how far a head is turned and bent down
  if (!p) throw new Error('off');
  const r = await fetch(new URL(p, location.href).href + 'head.json');
  if (!r.ok) throw new Error('head.json ' + r.status);
  const N = await r.json();
  N.layers.forEach(l => { l.w = Float32Array.from(l.w); l.b = Float32Array.from(l.b); });
  return N;
}
async function loadLayers(p, warm, most) {   // most: give up when one answer takes more milliseconds than this, so a slow computer keeps up with the rest
  if (!p) throw new Error('off');
  const m = await tf.loadLayersModel(new URL(p, location.href).href + 'model.json');
  const run = () => tf.tidy(() => { const o = warm(m); (Array.isArray(o) ? o[0] : o).dataSync(); });
  run();   // the first answer is slow, so get it over with now
  if (most) { const t = performance.now(); run(); run(); if ((performance.now() - t) / 2 > most) throw new Error('slow'); }
  return m;
}
// Our own networks that read which way a head is facing, even from behind: small vision transformers. They cut the picture into 16 tiles and let every tile compare itself with all the others.
async function loadTurn(base, name, get) {
  const net = JSON.parse(new TextDecoder().decode(await get(base + name))), bits = await Promise.all(net.parts.map(p => get(base + p))), all = new Uint8Array(net.bytes); let at = 0;
  for (const b of bits) { all.set(new Uint8Array(b), at); at += b.byteLength; }
  if (at !== net.bytes) throw new Error('the network is incomplete');
  const W = {}; at = 0;
  for (const [name, shape, kind, lo, k] of net.tables) {
    const n = shape.reduce((a, b) => a * b, 1), c = shape[shape.length - 1]; let v;
    if (kind === 'f4') { v = new Float32Array(all.buffer.slice(at, at + 4 * n)); at += 4 * n; }
    else if (kind === 'u2') { const q = new Uint16Array(all.buffer, at, n); v = Float32Array.from(q, a => a * k + lo); at += 2 * n; }
    else { const s = new Float32Array(all.buffer.slice(at, at + 4 * c)), q = new Int8Array(all.buffer, at + 4 * c, n); v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = q[i] * s[i % c]; at += 4 * c + n; }
    at = (at + 3) & ~3; W[name] = tf.keep(tf.tensor(v, shape));
  }
  const D = net.width, H = net.heads, K = D / H, G = net.size / net.patch, T = G * G + 1;
  W.cos = tf.keep(tf.concat([tf.ones([1, K]), W.cos], 0).reshape([1, T, 1, K])); W.sin = tf.keep(tf.concat([tf.zeros([1, K]), W.sin], 0).reshape([1, T, 1, K]));
  const spots = tf.keep(tf.tensor1d(net.head, 'int32'));
  const dense = (x, n) => x.matMul(W[n]).add(W[n + '_b']);
  const norm = (x, n) => { const { mean, variance } = tf.moments(x, 1, true); return x.sub(mean).mul(variance.add(1e-5).rsqrt()).mul(W[n + '_g']).add(W[n + '_b']); };
  const gelu = x => x.mul(tf.erf(x.mul(Math.SQRT1_2)).add(1)).mul(0.5);
  net.run = x => tf.tidy(() => {                                    // x: pictures of 64x64x3 between -1 and 1; answers: 8 numbers for each picture
    const n = x.shape[0], turn = q => { const [a, b] = tf.split(q, 2, 3); return q.mul(W.cos).add(tf.concat([b.neg(), a], 3).mul(W.sin)).transpose([0, 2, 1, 3]).reshape([n * H, T, K]); };
    let t = tf.concat([W.cls.tile([n, 1]).reshape([n, 1, D]), tf.conv2d(x, W.patch, net.patch, 'valid').add(W.patch_b).reshape([n, G * G, D])], 1).reshape([n * T, D]);
    for (let i = 0; i < net.blocks; i++) {
      const [q, k, v] = tf.split(dense(norm(t, i + '.n1'), i + '.qkv'), 3, 1).map(a => a.reshape([n, T, H, K])), a = tf.softmax(tf.matMul(turn(q), turn(k), false, true).mul(1 / Math.sqrt(K)));
      t = t.add(dense(tf.matMul(a, v.transpose([0, 2, 1, 3]).reshape([n * H, T, K])).reshape([n, H, T, K]).transpose([0, 2, 1, 3]).reshape([n * T, D]), i + '.proj'));
      t = t.add(dense(gelu(dense(norm(t, i + '.n2'), i + '.f1')), i + '.f2'));
    }
    t = t.reshape([n, T, D]); return dense(gelu(dense(tf.concat([t.slice([0, 0, 0], [n, 1, D]).reshape([n, D]), tf.gather(t, spots, 1).mean(1)], 1), 'h')), 'out');
  });
  return net;
}
const BODY_SLOW = 700;   // ms for one group of students
async function loadBody(p) {   // head and shoulders: the network that finds the place of the head, the two that read which way it is facing, and the one that looks at the chest
  if (!p) throw new Error('off');
  const base = new URL(p, location.href).href, place = await tf.loadLayersModel(base + 'model.json');
  const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error('head and shoulders ' + r.status); return r.arrayBuffer(); }, readers = await Promise.all(['head1.json', 'head2.json'].map(f => loadTurn(base, f, get)));
  const chest = await tf.loadLayersModel(base + 'chest.json').catch(() => null);   // without it, everything else still works
  const m = { place: x => place.predict(x), turn: x => tf.concat(readers.map(r => r.run(x))), chest: chest && (x => chest.predict(x)) }, run = () => tf.tidy(() => { m.place(tf.zeros([GROUP, BN, BN, 3])).dataSync(); m.turn(tf.zeros([2 * GROUP, TN, TN, 3])).dataSync(); });
  run(); if (m.chest) tf.tidy(() => m.chest(tf.zeros([GROUP, BN, BN, 3])).dataSync()); 
  let ms = 1e9; for (let i = 0; i < 4 && ms > BODY_SLOW; i++) { if (i > 1) await new Promise(r => setTimeout(r, 600)); const t = performance.now(); run(); ms = Math.min(ms, performance.now() - t); }   // the best of a few tries counts, because another program may be busy just now
  if (ms > BODY_SLOW) throw new Error('slow');   // a very slow computer keeps up with the rest instead
  return m;
}
async function loadFinder(urls) {   // the ready-made object finder from Google's MediaPipe library, asked only about people and phones
  if (!urls || !urls.length) throw new Error('off');
  const cdn = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}`, mp = await import(cdn + '/vision_bundle.mjs'), files = await mp.FilesetResolver.forVisionTasks(cdn + '/wasm');
  let err;
  for (const u of urls) {
    try {
      const get = async p => { const r = await fetch(p); if (!r.ok) throw new Error('finder ' + r.status); return r; }, base = new URL(u, location.href).href;
      let file;
      if (base.endsWith('/')) {   // the copy in this project is cut into parts
        const list = await (await get(base + 'parts.json')).json(), bits = await Promise.all(list.parts.map(async f => new Uint8Array(await (await get(base + f)).arrayBuffer())));
        file = new Uint8Array(list.size); let at = 0; for (const b of bits) { file.set(b, at); at += b.length; }
        if (at !== list.size) throw new Error('finder is incomplete');
      } else file = new Uint8Array(await (await get(base)).arrayBuffer());
      return await fastest(delegate => mp.ObjectDetector.createFromOptions(files, { baseOptions: { modelAssetBuffer: file.slice(), delegate }, runningMode: 'IMAGE', scoreThreshold: 0.1, maxResults: 40, categoryAllowlist: ['person', 'cell phone'] }));
    } catch (e) { err = e; }
  }
  throw err;
}
async function loadPhones(p) {   // the phone finder: a strong network that works in its own worker, so that nothing else has to wait for it
  if (!p) throw new Error('off');
  if (!window.Worker || !window.DecompressionStream || !window.BigInt64Array) throw new Error('this browser is too old');
  const w = new Worker(new URL(p, location.href).href + 'worker.js'), open = new Map(); let n = 0;
  const end = e => { for (const q of open.values()) q.no(e); open.clear(); };
  w.onmessage = e => { const q = open.get(e.data.id); if (!q) return; open.delete(e.data.id); if (e.data.error) q.no(new Error(e.data.error)); else q.yes(e.data); };
  w.onerror = e => end(new Error(e.message || 'the phone finder stopped'));
  const ask = (m, files, ms) => new Promise((yes, no) => {
    const id = ++n, t = setTimeout(() => { open.delete(id); no(new Error('no answer')); }, ms);
    open.set(id, { yes: v => { clearTimeout(t); yes(v); }, no: v => { clearTimeout(t); no(v); } }); w.postMessage({ id, ...m }, files);
  });
  try {
    const r = await ask({}, [], 180000); if (r.ms > 4000) throw new Error('slow');
    return { size: r.size, ms: r.ms, look: d => ask({ data: d }, [d], 20000).then(a => a.found) };
  } catch (e) { w.terminate(); throw e; }
}
const phoneHands = () => M.phones?.two ? 2 : 1;   // how many looks for phones can run at the same time
function phoneAsk(d) {   // the one that is free does this look
  const m = M.phones, q = m.busy && m.two ? m.two : m; q.busy = (q.busy || 0) + 1;
  return q.look(d).catch(e => { if (q === m) throw e; m.two = null; return []; }).finally(() => { q.busy--; });
}
function startPhones() {   // loaded beside the rest; until it is ready, the people finder also looks for phones
  if (M.phones || ['loading', 'computer too slow'].includes(MS.phones)) return;
  MS.phones = 'loading';
  loadPhones(C.MODELS.phones).then(m => {
    M.phones = m; MS.phones = 'ready';
    if ((navigator.hardwareConcurrency || 2) >= 8 && m.ms < 900) loadPhones(C.MODELS.phones).then(q => { if (M.phones === m) m.two = q; }, e => console.warn('second phone finder', e));   // a computer with many cores: two of them work side by side
  }, e => { MS.phones = e.message === 'slow' ? 'computer too slow' : 'not found'; console.warn('phones', e); }).then(() => draw());
}
async function loadModels() {
  const P_ = C.MODELS;
  const jobs = {
    faces: () => loadFaces(P_),
    uniform: () => { throw new Error(uniformSets().length ? 'learned' : 'no photos yet'); },
    pose: () => loadHead(P_.pose),
    eyes: () => loadLayers(P_.eyes, m => m.predict([tf.zeros([2, EH, EW, 1]), tf.zeros([2, 3])])),
    sounds: () => loadSounds(P_.sounds),
    voices: () => { if (!taught.voices.size) throw new Error('no voices yet'); return loadVoices(P_.voices); },
    facecheck: () => loadFaceCheck(P_.facecheck),
    body: () => loadBody(P_.body),
    finder: () => loadFinder(P_.finder)
  };
  for (const k of Object.keys(jobs)) {
    if (M[k] || MS[k] === 'computer too slow') continue;
    MS[k] = 'loading';
    draw();
    try { M[k] = await jobs[k](); MS[k] = 'ready'; } catch (e) { MS[k] = e.message === 'slow' ? 'computer too slow' : e.message === 'learned' ? null : /^no .* yet$/.test(e.message) ? e.message : 'not found'; if (MS[k] === 'not found' || MS[k] === 'computer too slow') console.warn(k, e); }
  }
}
function demoModels() {
  const r = Math.random;
  M.faces = { predict: async () => demo.person ? [{ className: demo.person, probability: 0.9 + r() * 0.08 }, { className: C.NO_ONE_CLASS, probability: 0.02 }] : [{ className: C.NO_ONE_CLASS, probability: 0.93 + r() * 0.05 }] };
  M.uniform = { taught: true, predict: async () => [{ className: demo.uni, probability: 0.84 + r() * 0.12 }] };
  M.pose = { demo: true }; M.eyes = { demo: true }; M.finder = { demo: true }; M.phones = { demo: true }; M.body = { demo: true };
  M.sounds = { demo: true }; M.voices = { demo: true }; M.facecheck = { demo: true }; M.look = { demo: true };
}

/* ---------------- Camera and dashcam memory ---------------- */
function camError(e) {
  if (!navigator.mediaDevices) return 'The camera works only on the https:// link of this app.';
  return { NotAllowedError: 'The browser is not allowed to use the camera or microphone. Click the icon left of the web address, allow both, then try again.', NotFoundError: 'No camera or microphone was found. Connect one and try again.', NotReadableError: 'Another program is using the camera or microphone. Close it and try again.' }[e.name] || 'The camera could not start: ' + e.message;
}
// A bigger picture shows students further away more clearly. A computer with 8 or more processor threads asks for 1920 x 1080; a webcam that can't do that gives what it has
const camSize = () => { const big = (navigator.hardwareConcurrency || 4) >= 8 && !matchMedia('(pointer: coarse)').matches; return { width: { ideal: C.CAMERA_WIDTH || (big ? 1920 : 1280) }, height: { ideal: C.CAMERA_HEIGHT || (big ? 1080 : 720) } }; };
let starting = false;
async function camOn() {
  if (starting || live.on) return;
  if (DEMO) {
    demoModels();
    ['faces', 'uniform', 'pose', 'eyes', 'body', 'finder', 'phones', 'sounds', 'voices', 'facecheck', 'look'].forEach(k => { MS[k] = 'ready'; });
    live.on = true; live.status = 'Demo camera running'; keepAwake(true);
    hud.snd = { label: 'Background Noise', p: 0.9 }; hud.smile = { label: 'Faces, no smile', p: 0.08 };
    timer = setInterval(tick, 400);
    draw();
    say('Demo camera on. Use the demo buttons to act out what the camera would see.');
    return;
  }
  if (blind) return say(BLIND, 'e');
  starting = true; live.status = 'Starting camera…'; draw();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { ...camSize(), frameRate: { ideal: 20, max: 30 } }, audio: MIC });
  } catch (e) { starting = false; live.status = ''; say(camError(e), 'e'); draw(); return; }
  const mine = stream;
  mine.getVideoTracks()[0]?.addEventListener('ended', () => { if (live.on && stream === mine) { camOff(); say('The camera was disconnected. Connect it and turn it on again.', 'e'); } });
  video.srcObject = stream;
  await video.play().catch(() => {});
  starting = false;
  live.on = true; live.status = 'Loading models…'; keepAwake(true); draw();
  await loadModels(); watchGraphics(); startPhones(); startLook(); startWear();
  if (stream !== mine) return;   // turned off while the models were loading
  startDashcam();
  try { await startListening(); } catch (e) { console.warn('sound', e); say('The microphone could not be used, so sounds are not heard.', 'e'); }
  if (stream !== mine) { stopListening(); return; }
  timer = setInterval(tick, 400);
  if (M.facecheck) faceLoop();
  live.status = 'Running'; draw();
}
async function stopListening() {
  try { if (M.sounds?.isListening?.()) await M.sounds.stopListening(); } catch (e) {}
  heard.n = 0;
}
// The networks run on the graphics chip. If the browser loses it (after the laptop slept, or when the chip is reset), they would all answer zero: say so and stop watching
let blind = false;
const BLIND = 'The graphics part of this browser has stopped, so nothing can be watched. Reload the page, then turn the camera on again.';
function watchGraphics() {
  const gl = (tf.ENV.backend || tf.backend?.())?.gpgpu?.gl;
  if (blind || watchGraphics.on || !gl?.canvas?.addEventListener) return;
  watchGraphics.on = true;
  gl.canvas.addEventListener('webglcontextlost', () => { blind = true; if (live.on) camOff(); say(BLIND, 'e'); });
}
async function camOff() {
  clearInterval(timer); timer = null;
  clearTimeout(fc.timer); fc.timer = null; fc.looks = []; fc.boxes = []; fc.people = []; fc.phones = [];
  if (!DEMO) {
    await stopListening();
    waiting.forEach(w => w.done());
    waiting = [];
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null; headParts = []; ring_ = []; ringCut = false; room.list = [];
    stream?.getTracks().forEach(t => t.stop()); stream = null;
  }
  demo.person = null; demo.pose = 'Writing'; demo.mutter = false;
  if (look.st) lookStop();
  if (att.on) stopAtt();
  if (M.faces?.taught) M.faces = null;
  live.on = false; test.on = false; test.heard = []; test.fresh = 0; live.status = ''; keepAwake(false);
  hud.face = hud.uni = hud.pose = hud.mut = hud.snd = hud.smile = null;
  draw();
}
function startDashcam() {
  const type = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!type) { say('This browser cannot record clips. Use Chrome or Edge.', 'e'); return; }
  recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: C.CLIP_BITRATE, videoKeyFrameIntervalDuration: 2000 });   // a full picture every 2 seconds, where the browser allows it
  recorder.ondataavailable = e => {
    if (!e.data || !e.data.size) return;
    if (headParts.length < 3) headParts.push(e.data);        // the first pieces hold the file header
    ring_.push(e.data);                                      // the last seconds, in memory only
    while (ring_.length > C.CLIP_SECONDS_BEFORE + 22) { ring_.shift(); ringCut = true; }   // some more than needed, because a clip can only start at a full picture
    for (const w of waiting.slice()) { w.after.push(e.data); if (w.after.length >= C.CLIP_SECONDS_AFTER) w.done(); }
  };
  recorder.start(1000);
}
// A clip is cut out of a recording that never stops. Put together just like that, it would start in the middle of a moving picture and look broken.
// So the pieces are read, everything before the last full picture ahead of the wanted start is dropped, and a proper file is written: clock from 0, known length, and an index for jumping.
function cleanClip(head, before, after, seconds) {   // Uint8Arrays: the first piece of the recording, the pieces before the flag, the pieces after it
  const join = l => { const o = new Uint8Array(l.reduce((s, a) => s + a.length, 0)); let i = 0; for (const a of l) { o.set(a, i); i += a.length; } return o; };
  const lead = b => { let n = 1, m = 0x80; while (n < 9 && !(b & m)) { n++; m >>= 1; } return n; };   // how many bytes a number takes
  const num = (u, i, keep) => { const n = lead(u[i]); if (n > 8 || i + n > u.length) return null; let v = keep ? u[i] : u[i] & (0xff >> n), all = v === (0xff >> n); for (let k = 1; k < n; k++) { v = v * 256 + u[i + k]; all = all && u[i + k] === 255; } return { v, n, open: !keep && all }; };
  const el = (u, i) => { const a = num(u, i, true), b = a && num(u, i + a.n); return b && { id: a.v, at: i, from: i + a.n + b.n, size: b.open ? Infinity : b.v }; };
  const find = (u, i, end, id) => { while (i < end) { const e = el(u, i); if (!e) return null; if (e.id === id) return e; if (e.size === Infinity) return null; i = e.from + e.size; } return null; };
  const uint = (u, e) => { let v = 0; for (let k = 0; k < e.size; k++) v = v * 256 + u[e.from + k]; return v; };
  const CLUSTER = 0x1F43B675, isCluster = (u, i) => u[i] === 0x1F && u[i + 1] === 0x43 && u[i + 2] === 0xB6 && u[i + 3] === 0x75;
  // the start of the recording: who made it, and what tracks it has
  const ebml = el(head, 0), seg = ebml && el(head, ebml.from + ebml.size); if (!seg || seg.id !== 0x18538067) throw new Error('no start');
  const tracks = find(head, seg.from, head.length, 0x1654AE6B); if (!tracks) throw new Error('no tracks');
  let video = 0; for (let i = tracks.from; i < tracks.from + tracks.size;) { const t = el(head, i); if (t.id === 0xAE) { const e = t.from + t.size, kind = find(head, t.from, e, 0x83), no = find(head, t.from, e, 0xD7); if (kind && no && uint(head, kind) === 1) video = uint(head, no); } i = t.from + t.size; }
  // the pieces: small blocks of picture or sound, each with its own time
  const u = join([...before, ...after]), split = before.reduce((s, a) => s + a.length, 0), blocks = []; let i = 0, T = 0, cut = 0, inside = false;
  while (i < u.length - 12) {
    if (isCluster(u, i)) { const c = el(u, i); if (!c) break; i = c.from; inside = true; continue; }
    if (!inside) { i++; continue; }                                                                           // in the middle of a group: wait for the next one
    const e = el(u, i); if (!e || e.size === Infinity || e.from + e.size > u.length) break;                    // the end was cut off
    if (e.id === 0xE7) T = uint(u, e);
    else if (e.id === 0xA3) {
      const tr = num(u, e.from), p = e.from + tr.n, rel = (u[p] << 24 >> 16) | u[p + 1]; blocks.push({ tr: tr.v, t: T + rel, key: tr.v === video && !!(u[p + 2] & 0x80), fl: u[p + 2], d: u.subarray(p + 3, e.from + e.size) }); if (e.at < split) cut = Math.max(cut, T + rel);
    } else if (![0xAB, 0xA7, 0xEC, 0xBF, 0xA0].includes(e.id)) { inside = false; i++; continue; }
    i = e.from + e.size;
  }
  const keys = blocks.filter(b => b.key); if (!keys.length) throw new Error('no full picture');
  const early = keys.filter(b => b.t <= cut - 1000 * seconds), start = (early.length ? early[early.length - 1] : keys[0]).t, use = blocks.filter(b => b.t >= start).sort((a, b) => a.t - b.t); while (use.length && !use[0].key) use.shift();
  // writing
  const size = (v, n = 8) => { const o = new Uint8Array(n); for (let k = n - 1; k >= 0; k--) { o[k] = v % 256; v = Math.floor(v / 256); } o[0] |= 0x80 >> (n - 1); return o; }, idb = id => { const o = []; while (id > 0) { o.unshift(id % 256); id = Math.floor(id / 256); } return Uint8Array.from(o); };
  const box = (id, ...d) => { const b = join(d); return join([idb(id), size(b.length), b]); }, u64 = v => { const o = new Uint8Array(8); for (let k = 7; k >= 0; k--) { o[k] = v % 256; v = Math.floor(v / 256); } return o; };
  const base = use[0].t, end = use[use.length - 1].t - base + 40, f = new Uint8Array(8); new DataView(f.buffer).setFloat64(0, end);
  const groups = []; for (const b of use) { const t = b.t - base; if (!groups.length || b.key || t - groups[groups.length - 1].t > 30000) groups.push({ t, b: [], key: b.key }); groups[groups.length - 1].b.push(b); }
  const G = groups.map(g => box(CLUSTER, box(0xE7, u64(g.t)), ...g.b.map(b => { const r = b.t - base - g.t; return box(0xA3, Uint8Array.from([0x80 | b.tr, (r >> 8) & 255, r & 255, b.fl]), b.d); })));
  const info = box(0x1549A966, box(0x2AD7B1, u64(1000000)), box(0x4489, f), box(0x4D80, new TextEncoder().encode('Third Eye')), box(0x5741, new TextEncoder().encode('Third Eye'))), tr = head.slice(tracks.at, tracks.from + tracks.size);
  const cues = pos => { let p = pos; return box(0x1C53BB6B, ...groups.map((g, k) => { const c = box(0xBB, box(0xB3, u64(g.t)), box(0xB7, box(0xF7, u64(video)), box(0xF1, u64(p)))); p += G[k].length; return c; })); };
  const first = info.length + tr.length, body = join([info, tr, cues(first + cues(0).length), ...G]);
  return { data: join([head.slice(0, ebml.from + ebml.size), idb(0x18538067), size(body.length), body]), seconds: end / 1000, lead: (cut - base) / 1000 };
}
function captureClip() {
  if (DEMO) return new Promise(res => setTimeout(() => res(null), 4000));
  return new Promise(res => {
    if (!recorder) return res(null);
    const w = { before: ring_.slice(), after: [], done: null }, cut = ringCut, type = (recorder.mimeType || 'video/webm').split(';')[0];
    w.done = async () => {
      waiting = waiting.filter(x => x !== w);
      try {
        if (type !== 'video/webm') throw new Error(type);
        const read = l => Promise.all(l.map(async b => new Uint8Array(await b.arrayBuffer()))), all = async l => { const a = await read(l), o = new Uint8Array(a.reduce((n, b) => n + b.length, 0)); let i = 0; for (const b of a) { o.set(b, i); i += b.length; } return o; };
        res(new Blob([cleanClip(await all(headParts), await read(w.before), await read(w.after), C.CLIP_SECONDS_BEFORE).data], { type }));
      } catch (e) { console.warn('clip', e); res(new Blob(cut ? [headParts[0], ...w.before.slice(-C.CLIP_SECONDS_BEFORE), ...w.after] : [...w.before, ...w.after], { type })); }
    };
    waiting.push(w);
  });
}

/* ---------------- The ear: sound as a picture ---------------- */
// The ear. Sound from the microphone becomes a picture of 128 pitch bands every hundredth of a second, the same way as in training.
const EAR = { rate: 32000, fft: 1024, win: 800, hop: 320, mel: 128, frames: 200 };
function melMaker() {
  const N = EAR.fft, H = N / 2, B = EAR.mel, win = new Float32Array(N), off = (N - EAR.win) / 2, mel = f => 1127 * Math.log(1 + f / 700), top = mel(15000), d = top / (B + 1), bands = [];
  for (let i = 0; i < EAR.win; i++) win[off + i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (EAR.win - 1));
  for (let b = 0; b < B; b++) { const w = []; for (let k = 0; k < H; k++) { const m = mel(k * EAR.rate / N), v = Math.min((m - b * d) / d, ((b + 2) * d - m) / d); if (v > 0) w.push([k, v]); } bands.push(w); }
  const cs = new Float32Array(H), sn = new Float32Array(H), rev = new Uint16Array(N), re = new Float32Array(N), im = new Float32Array(N), p = new Float32Array(H + 1);
  for (let i = 0; i < H; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = -Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 1, q = i; b < N; b <<= 1) { r = (r << 1) | (q & 1); q >>= 1; } rev[i] = r; }
  return (x, at, out, o) => {   // x: sound after the high-pitch lift; one frame starts at `at`; its 128 numbers go to out from o
    for (let i = 0; i < N; i++) { re[rev[i]] = x[at + i] * win[i]; im[i] = 0; }
    for (let s = 2; s <= N; s <<= 1) for (let i = 0, h = s >> 1, q = N / s; i < N; i += s) for (let j = 0; j < h; j++) {
      const a = i + j, b = a + h, c = cs[j * q], z = sn[j * q], r = re[b] * c - im[b] * z, t = re[b] * z + im[b] * c; re[b] = re[a] - r; im[b] = im[a] - t; re[a] += r; im[a] += t;
    }
    for (let k = 0; k <= H; k++) p[k] = re[k] * re[k] + im[k] * im[k];
    for (let b = 0; b < B; b++) { let s = 0; for (const [k, v] of bands[b]) s += p[k] * v; out[o + b] = (Math.log(s + 1e-5) + 4.5) / 5; }
  };
}
// Keeps the last seconds of sound and hands out the picture of the newest 2 seconds, long enough to hear the rhythm of a laugh. push() takes any number of samples.
function earMemory() {
  const cut = melMaker(), F = EAR.frames, need = EAR.fft, buf = []; let x = new Float32Array(0), last = 0;
  return {
    get full() { return buf.length >= F; },
    push(s) {
      const y = new Float32Array(x.length + s.length); y.set(x); for (let i = 0, p = last; i < s.length; i++) { y[x.length + i] = s[i] - 0.97 * p; p = s[i]; } if (s.length) last = s[s.length - 1];
      let at = 0; for (; at + need <= y.length; at += EAR.hop) { const m = new Float32Array(EAR.mel); cut(y, at, m, 0); buf.push(m); if (buf.length > F) buf.shift(); }
      x = y.slice(at);
    },
    picture() { const a = new Float32Array(EAR.mel * F); buf.forEach((m, t) => { for (let b = 0; b < EAR.mel; b++) a[b * F + t] = m[b]; }); return a; },   // 128 bands x 200 moments
    clear() { buf.length = 0; x = new Float32Array(0); }
  };
}

/* ---------------- Listening: sounds and voices ---------------- */
// Browsers normally clean up microphone sound, and that clean-up wipes out whispers. It is switched off for listening and for the saved clips.
const MIC = { echoCancellation: false, noiseSuppression: false, autoGainControl: true };
const LISTEN = { probabilityThreshold: 0, invokeCallbackOnNoiseAndUnknown: true, overlapFactor: 0.5, includeSpectrogram: false };
// The microphone, for the ear network: every half second it hands over the scores for the newest 2 seconds of sound
const EAR_TAP = 'registerProcessor("ear", class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(1600); this.n = 0; } process(inputs) { const c = inputs[0]; if (c.length) for (let i = 0; i < c[0].length; i++) { let v = 0; for (const x of c) v += x[i]; this.b[this.n++] = v / c.length; if (this.n === 1600) { this.port.postMessage({ x: this.b.slice(), t: currentTime }); this.n = 0; } } return true; } });';
function toRate(from, to) {   // for browsers that only give sound at the microphone's own speed
  const k = from / to, half = 12, cut = Math.min(1, to / from) * 0.94; let old = new Float32Array(0), at = half * Math.max(1, k);
  return x => {
    const y = new Float32Array(old.length + x.length), out = [], w = half * Math.max(1, k); y.set(old); y.set(x, old.length);
    while (at + w + 1 < y.length) { let s = 0; for (let i = Math.ceil(at - w); i <= at + w; i++) { const d = i - at, z = Math.PI * d * cut; s += y[i] * cut * (Math.abs(z) < 1e-6 ? 1 : Math.sin(z) / z) * (0.5 + 0.5 * Math.cos(Math.PI * d / (w + 1e-9))); } out.push(s); at += k; }
    const drop = Math.max(0, Math.floor(at - w) - 1); old = y.slice(drop); at -= drop; return Float32Array.from(out);
  };
}
function earMic(net) {
  let ctx = null, tap = null;
  return {
    labels: net.labels, isListening: () => !!ctx,
    async listen(cb) {
      const mem = earMemory(), track = new MediaStream(stream.getAudioTracks()), Ctx = window.AudioContext || window.webkitAudioContext; let fresh = 0, src, fit = null;
      try { ctx = new Ctx({ sampleRate: EAR.rate }); src = ctx.createMediaStreamSource(track); }
      catch (e) { try { await ctx?.close(); } catch (x) {} ctx = new Ctx(); src = ctx.createMediaStreamSource(track); fit = toRate(ctx.sampleRate, EAR.rate); }
      const mine = ctx, heard = (x, t) => {
        if (ctx !== mine) return;
        if (fit) x = fit(x);
        if (M.voices?.hear) keepSound(x);
        mem.push(x); fresh += x.length; if (fresh < EAR.rate / 2 || !mem.full) return;
        fresh = 0; if (mine.currentTime - t > 3) return;   // the computer was busy and this sound is old: catch up first
        cb(Array.from(tf.tidy(() => net.run(tf.tensor4d(mem.picture(), [1, EAR.mel, EAR.frames, 1])).dataSync())));
      };
      try {
        const url = URL.createObjectURL(new Blob([EAR_TAP], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url); if (ctx !== mine) return;
        tap = new AudioWorkletNode(ctx, 'ear', { numberOfOutputs: 1 }); tap.port.onmessage = e => heard(e.data.x, e.data.t);
      } catch (e) { if (ctx !== mine) return; tap = ctx.createScriptProcessor(2048, 1, 1); tap.onaudioprocess = e => heard(e.inputBuffer.getChannelData(0).slice(), mine.currentTime); }   // an older browser
      src.connect(tap); tap.connect(ctx.destination);   // it plays nothing; without this some browsers stop it
      if (ctx.state === 'suspended') await ctx.resume();
    },
    async stopListening() { const c = ctx; ctx = null; try { tap?.disconnect(); } catch (e) {} tap = null; try { await c?.close(); } catch (e) {} }
  };
}
async function startListening() {
  sound.last = null; sound.points = 0;
  if (M.sounds) {
    const labels = M.sounds.labels, laugh = labels.indexOf('Laughing'), talk = labels.indexOf('Talking'), low = labels.indexOf(MUTTER);
    await M.sounds.listen(sc => {   // a new answer comes every half second, each about the newest 2 seconds of sound
      let bi = 0; sc.forEach((p, i) => { if (p > sc[bi]) bi = i; });
      hud.snd = { label: bi === low && !test.on ? 'Talking softly' : labels[bi], p: sc[bi] };
      fc.laugh = sc[laugh] >= 0.1;
      if (test.on) hearMutter(bi === laugh ? 0 : sc[talk] + sc[low]);   // laughing has its own flag
      hearLaugh(sc[laugh], bi === laugh);
      paintHUD();
    });
  }
}
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
// Laughing: a laughing sound together with a smiling face (two answers in a row, one of them can be weak).
// When no smiling face is seen, the answers add up like points: a sure answer adds points, an unsure one takes some away. Single coughs and bangs don't collect enough.
function hearLaugh(p, top) {
  const now = performance.now(), b = { p, top }, a = sound.last, q = Math.min(0.999, Math.max(0.001, p)), strong = (x, y) => x.top && x.p >= C.SOUND_MIN_WITH_FACE && y.p >= C.SOUND_SUPPORT;
  sound.last = b; sound.points = Math.max(0, sound.points + Math.log(q / (1 - q)) - C.SOUND_STEP);
  const seen = M.facecheck && a && (strong(a, b) || strong(b, a)) && smilesNow() >= C.SMILE_LOOKS;
  if (!seen && sound.points < C.SOUND_POINTS) return;
  let sure = Math.max(p, a ? a.p : 0);
  if (seen) sure = (sure + Math.max(...fc.looks.filter(l => now - l.t <= 2000).map(l => l.s))) / 2;   // the average of what was heard and what was seen
  sound.last = null; sound.points = 0; raiseFlag('Laughing', sure, 'sound', seen ? 'heard and seen' : 'heard', { guess: seen ? likely(fc.looks.filter(l => now - l.t <= 2000).reduce((a, l) => l.s > a.s ? l : a, { s: -1 }).who, 'smiling') : null });
}
// Muttering, only during a test. Every half second gets a score from 0 (quiet room) to 1 (whispering, mumbling or talking).
// A flag needs a high average over a few answers in a row, and over a longer stretch too, so that a cough or a falling pen is not enough. Moving lips are proof enough without the longer stretch.
function hearMutter(p) {
  const h = test.heard, n = C.MUTTER_ANSWERS; h.push(p); while (h.length > C.MUTTER_LONG_ANSWERS) h.shift(); test.fresh++;
  const now = mean(h.slice(-n)), lips = now >= C.MUTTER_MIN && lipsMoving(), over = now >= C.MUTTER_MIN && (lips || mean(h) >= C.MUTTER_LONG_MIN);
  hud.mut = { label: over ? MUTTER : 'Quiet', p: now };
  if (over && test.fresh >= n) { test.fresh = 0; raiseFlag(MUTTER, now, 'mutter', lips ? 'heard and seen' : 'heard', { guess: lips ? likely(lips, 'lips moving') : null }); }
}
function lipsMoving() {   // has anyone's mouth been opening and closing in the last 3 seconds?
  const now = performance.now();
  return fc.boxes.find(b => {
    const m = (b.log || []).filter(l => !l.miss && now - l.t <= 3000).map(l => l.mouth), a = mean(m);
    return m.length >= 4 && Math.sqrt(mean(m.map(q => (q - a) ** 2))) >= C.LIPS_MIN;
  });
}
/* ---------------- Faces near the camera: smiles, lips, and which way each head is turned ---------------- */
// About six times a second, look at one part of the picture: mostly close-ups of faces found in the last
// 3 seconds, otherwise the whole picture and then each quarter (so faces further away are found too).
const sigmoid = z => 1 / (1 + Math.exp(-z));
function smileLogit(cats) {   // expression-score checker: returns its score before the 0-to-1 squash
  const S = M.facecheck.smile; let z = S.b;
  for (const c of cats) { const i = M.facecheck.idx[c.categoryName]; if (i !== undefined) z += S.w[i] * c.score; }
  return z;
}
function faceCut(box) {   // the face as a grey picture, cut the same way as for training: 64x64, then made bigger to 96x96, from -1 to 1
  const c = fc.fcv || (fc.fcv = document.createElement('canvas')); c.width = c.height = 64;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, 64, 64);
  const s = Math.max(box.w, box.h) * 1.1;
  g.drawImage(video, box.x + box.w / 2 - s / 2, box.y + box.h / 2 - s / 2, s, s, 0, 0, 64, 64);
  const b = fc.fcv2 || (fc.fcv2 = document.createElement('canvas')); b.width = b.height = 96;
  const h = b.getContext('2d', { willReadFrequently: true }); h.imageSmoothingQuality = 'low'; h.drawImage(c, 0, 0, 96, 96);
  const d = h.getImageData(0, 0, 96, 96).data, a = new Float32Array(9216);
  for (let i = 0; i < 9216; i++) a[i] = ((d[4 * i] * 19595 + d[4 * i + 1] * 38470 + d[4 * i + 2] * 7471 + 32768) >> 16) / 127.5 - 1;
  return a;
}
function smilesNow() {   // looks with a smiling face in the last 2 seconds
  const now = performance.now();
  return DEMO ? (demo.smile ? C.SMILE_LOOKS : 0) : fc.looks.filter(l => now - l.t <= 2000 && l.s >= C.SMILE_MIN).length;
}
function faceLoop() {   // a slower computer gets fewer looks a second, so the page stays smooth
  if (!live.on || !M.facecheck?.lm) return;
  const t0 = performance.now();
  if (test.on) { viewCheck(t0); movedCheck(); }
  if (test.on && fc.view && fc.view.since) { fc.timer = setTimeout(faceLoop, 250); return; }   // nothing can be judged while the camera is covered
  // During a test, looks at faces take turns with three other jobs. A slow computer does these less often.
  const due = (at, ms, every, rest = 12) => t0 - fc[at] > Math.max(1000 * every, rest * fc[ms]), did = (at, ms) => { const n = performance.now(); fc[ms] = fc[ms] ? 0.8 * fc[ms] + 0.2 * (n - t0) : n - t0; fc[at] = n; };
  const early = t0 - test.t0 < 1000 * C.TEST_LEARN_SECONDS, ask = fc.people.some(p => p.wantAt && p.wantAt <= t0 && p.gone < 3) || fc.boxes.some(b => vanished(b, t0));
  if (test.on && M.finder?.detect && M.body && due('ppAt', 'ppMs', early || ask ? 0.3 : 1.5, ask ? 3 : 12)) { peopleLook(t0); did('ppAt', 'ppMs'); }
  else if (test.on && M.body?.turn && fc.people.length && due('bdAt', 'bdMs', 0.35, 1.6)) { bodyLook(t0); did('bdAt', 'bdMs'); }
  else if (test.on && !early && (fc.phBusy || 0) < phoneHands() && (M.phones?.look ? t0 - fc.phAt > 1000 * C.PHONE_EVERY_SECONDS / phoneHands() : M.finder?.detect && due('phAt', 'phMs', 1, fc.phones.some(q => phoneAgain(q, t0)) ? 3 : 12))) {   // a possible phone is checked again sooner
     fc.phBusy = (fc.phBusy || 0) + 1; phoneLook(t0).finally(() => { fc.phBusy--; }); did('phAt', 'phMs'); }
  else { faceLook(); fc.timer = setTimeout(faceLoop, Math.max(test.on ? 70 : 160, (test.on ? 1.2 : 2.5) * (performance.now() - t0))); return; }
  fc.timer = setTimeout(faceLoop, 40);
}
// Is the camera covered, pushed away, or is the light off? The whole picture turns flat or dark, or every student disappears at once.
function viewCheck(now) {
  if (video.readyState < 2) return;
  const c = fc.vcv || (fc.vcv = Object.assign(document.createElement('canvas'), { width: 32, height: 18 })), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(video, 0, 0, 32, 18);
  const d = g.getImageData(0, 0, 32, 18).data, a = []; for (let i = 0; i < d.length; i += 4) a.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
  const m = mean(a), sd = Math.sqrt(mean(a.map(q => (q - m) ** 2))), v = fc.view || (fc.view = { m: [], sd: [], since: 0, gone: 0 });
  if (v.m.length < 25) { v.m.push(m); v.sd.push(sd); return; }   // the usual picture, from the first seconds of the test
  const bad = sd < C.COVER_FLAT * median(v.sd) || m < C.COVER_DARK * median(v.m);
  v.since = bad ? v.since || now : 0;
  const known = fc.boxes.filter(b => b.norm && now - b.t < 60000);
  const at = known.map(b => b.lostAt || 0);   // everybody disappeared within 2 seconds, and nobody can be seen by head and shoulders either
  v.gone = known.length >= 2 && known.every(b => b.lost >= 3 && !(b.body && b.body.gone < 3)) && Math.max(...at) - Math.min(...at) < 2000 ? v.gone || now : 0;
  if ((v.since && now - v.since >= 1000 * C.POSE_SECONDS) || (v.gone && now - v.gone >= 6000)) raiseFlag(COVER, v.since ? 0.95 : 0.8, 'camera');
}
// Who moved since the last look at them? They are looked at next, so a quick peek is not missed while others are being checked.
function movedCheck() {
  const W = video.videoWidth, H = video.videoHeight, now = performance.now(), list = fc.boxes.filter(b => now - b.t < 9000);
  if (!W || !list.length) return;
  const c = fc.mcv || (fc.mcv = document.createElement('canvas')), w = 480, h = Math.round(480 * H / W); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(video, 0, 0, w, h);
  for (const b of list) {
    const q = b.ref ? b.ref.q : [b.x - 0.1 * b.w, b.y - 0.1 * b.h, 1.2 * b.w, 1.2 * b.h].map(v => Math.round(v * w / W)), [x, y, a, e] = [Math.max(0, q[0]), Math.max(0, q[1]), Math.max(4, q[2]), Math.max(4, q[3])];
    const d = g.getImageData(x, y, a, e).data, v = new Float32Array(d.length / 4); for (let i = 0; i < v.length; i++) v[i] = d[4 * i + 1];
    const m = mean(Array.from(v)); for (let i = 0; i < v.length; i++) v[i] -= m;
    if (!b.ref) { b.ref = { q, v }; b.moved = false; continue; }
    let s = 0, u = 0; for (let i = 0; i < v.length; i++) { s += Math.abs(v[i] - b.ref.v[i]); u += Math.abs(b.ref.v[i]); }
    b.moved = s > 0.35 * u;
  }
}
// Students whose face cannot be seen (bent over the paper, turned away, or too far) are followed by head and shoulders.
// The object finder looks for people in one part of the picture at a time. Then our own networks look at every student.
// The first sees the head, the shoulders and the desk: it finds the exact place of the head, and tells whether the student is bent over the own paper.
// Then two readers get a close picture of that head and read which way it is facing, even from behind. Their answers are averaged.
// The last one looks only when a head seems to face backwards: it sees the body with the head covered, and tells whether the chest still faces the desk.
const BN = 96, OVER = (a, b) => { const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)); return x / (a.w * a.h + b.w * b.h - x || 1); };
const PARTS = [[0, 0, 1, 1], [0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5], [.25, .25, .5, .5], [0, .1, 1 / 3, .5], [1 / 3, .1, 1 / 3, .5], [2 / 3, .1, 1 / 3, .5], [0, .4, 1 / 3, .5], [1 / 3, .4, 1 / 3, .5], [2 / 3, .4, 1 / 3, .5]];
// Who is standing? The head is much higher in the picture than all other heads of about the same size. That is the teacher, not a student.
function whoStands(now) {
  const H = fc.boxes.filter(b => now - b.t < 30000).map(b => ({ o: b, a: b.log.filter(q => !q.miss).map(q => [q.y, q.w]) })).concat(fc.people.filter(p => !p.face).map(p => ({ o: p, a: p.log.map(q => [q.y, q.s / 2.06]) }))).filter(h => h.a.length >= 5);
  for (const h of H) { h.y = median(h.a.map(q => q[0])); h.w = median(h.a.map(q => q[1])); }
  for (const h of H) { const d = H.filter(q => q !== h && q.w > 0.7 * h.w && q.w < 1.4 * h.w).map(q => (q.y - h.y) / h.w); h.o.stands = d.length >= 2 && Math.min(...d) > 2 && median(d) > 3; }
}
const upper = p => ({ x: p.x, y: p.y, w: p.w, h: Math.min(p.h, 1.1 * p.w) });   // people boxes are compared by their upper part
function peopleLook(now) {
  const W = video.videoWidth, H = video.videoHeight; if (!W || video.readyState < 2) return;
  const who = fc.people.filter(p => p.wantAt && p.wantAt <= now && p.gone < 3).sort((a, b) => a.wantAt - b.wantAt)[0], lost = who ? null : fc.boxes.filter(b => vanished(b, now)).sort((a, b) => (a.askAt || 0) - (b.askAt || 0))[0], q = who || lost ? null : PARTS[fc.ppN++ % PARTS.length];   // first where bodyLook asked for it, otherwise the next part
  let X, Y, w, h;
  if (who) { const s = 2.6 * who.w; w = Math.min(W, s); h = Math.min(H, s); X = Math.max(0, Math.min(W - w, who.x + who.w / 2 - w / 2)); Y = Math.max(0, Math.min(H - h, who.y + 0.6 * who.w - h / 2)); }
  else if (lost) { lost.askAt = now; w = h = Math.min(H, 10 * lost.w); X = Math.max(0, Math.min(W - w, lost.x + lost.w / 2 - w / 2)); Y = Math.max(0, Math.min(H - h, lost.y + lost.h / 2 - h / 2)); }
  else { X = q[0] * W; Y = q[1] * H; w = q[2] * W; h = q[3] * H; }
  const c = fc.pcv || (fc.pcv = document.createElement('canvas')); c.width = c.height = 448;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(video, X, Y, w, h, 0, 0, 448, 448);
  try {
    const all = M.finder.detect(c).detections.filter(d => d.categories[0].categoryName === 'person' && d.categories[0].score >= C.PERSON_MIN)
      .map(d => { const b = d.boundingBox; return { s: d.categories[0].score, x: X + b.originX * w / 448, y: Y + b.originY * h / 448, w: b.width * w / 448, h: b.height * h / 448, cut: (b.originX < 6 && X > 0) || (b.originX + b.width > 442 && X + w < W - 1) || (b.originY < 6 && Y > 0) }; });
    fc.tall = (fc.tall || []).filter(q => now - q.t < 5000).concat(all.filter(p => p.h >= 1.8 * p.w && p.w >= C.PERSON_PIXELS).map(p => ({ x: p.x, y: p.y, w: p.w, h: p.h, t: now })));   // people standing
    for (const b of fc.boxes) if (now - b.t < 3000 && !b.lost) {   // does this person stand or sit?
      const x = b.x + b.w / 2, y = b.y + b.h / 2, top = all.find(q => Math.abs(q.x + q.w / 2 - x) < 0.4 * q.w && y > q.y && y < q.y + 0.5 * q.w && q.w > 1.8 * b.w && q.w < 7 * b.w);
      if (top) { if (top.h >= 2.6 * top.w) b.tall = (b.tall || 0) + 1; else if (!top.cut) b.sit = (b.sit || 0) + 1; }
    }
    if (lost) lost.empty = all.some(q => Math.abs(q.x + q.w / 2 - lost.x - lost.w / 2) < 0.6 * q.w && q.y > lost.y - 2.5 * lost.h && q.y < lost.y + 2 * lost.h) ? 0 : (lost.empty || 0) + 1;   // is anybody at this place?
    if (lost && lost.home && lost.home.y - 0.65 * lost.h > 0.08 * H && all.some(q => q.y < 0.015 * H && q.h > 0.5 * H && q.h > 2 * lost.h && Math.abs(q.x + q.w / 2 - lost.home.x) < 0.5 * q.w)) lost.overAt = now;   // the body reaches the top of the picture, but the head used to be well below it: standing right in front of the camera
    const list = all.filter(p => !p.cut && p.w >= C.PERSON_PIXELS && p.h > 0.7 * p.w && p.h < 1.8 * p.w)   /* much taller boxes are people standing, such as the teacher */.sort((a, b) => b.s - a.s);
    const kept = []; for (const p of list) if (!kept.some(k => OVER(upper(k), upper(p)) > 0.45)) kept.push(p);
    for (const p of kept) {
      let o = null, best = 0.3; for (const e of fc.people) { const v = OVER(upper(e), upper(p)); if (v > best) { best = v; o = e; } }
      if (o) { const k = o.wantAt ? 1 : 0.6; o.x += k * (p.x - o.x); o.y += k * (p.y - o.y); o.w += k * (p.w - o.w); o.h += k * (p.h - o.h); o.t = now; o.gone = 0; o.seen++; o.top = Math.max(o.top, p.s); }
      else fc.people.push({ id: 'p' + ++fc.pids, x: p.x, y: p.y, w: p.w, h: p.h, t: now, log: [], gone: 0, seen: 1, lostN: 0, top: p.s });
    }
    for (const o of fc.people) if (o.wantAt && (o === who || (o.t === now && o.x > X && o.x + o.w < X + w))) { o.wantAt = 0; o.asked = now; }
    for (const p of fc.people) if (p.norm && !p.face && p.seen >= 5) {
      if (p.t === now) p.upN = p.upAt = 0;
      else if (all.some(q => q.h >= 1.8 * q.w && q.w > 0.55 * p.w && q.w < 1.6 * p.w && Math.abs(q.x + q.w / 2 - p.x - p.w / 2) < 1.2 * p.w && q.y < p.y - 0.4 * p.w && q.y + q.h > p.y + p.w)) {   // not seen sitting, and somebody of this size stands there or beside the chair
        if (!(now - p.upT < 8000)) { p.upN = 0; p.upAt = now; }
        p.upN++; p.upT = now; p.wantAt = now + 1500;   // look there again soon
        if (p.upN >= 2 && now - p.upAt >= 1000 * C.POSE_SECONDS) flagStudents({ label: AWAY, p: 0.85 }, [p], 'pose' + p.id);
      }
    }
    // someone who should be in this part of the picture but was not found
    if (!who) for (const o of fc.people) if (o.t !== now && o.x >= X && o.x + o.w <= X + w && o.y >= Y && o.y + 0.6 * o.w <= Y + h && o.w > 0.12 * w && o.w < 0.9 * w) {
      o.gone++; o.lostN++;
      if (o.gone === 5 && o.norm && !o.face && o.seen >= 10 && o.lostN - 5 <= 0.1 * o.seen && now - o.t >= 1000 * C.AWAY_SECONDS) flagStudents({ label: AWAY, p: 0.85 }, [o], 'pose' + o.id);
    }
    whoStands(now);
    fc.people = fc.people.filter(o => o.gone < 12 && now - o.t < 180000).slice(-C.PEOPLE_MAX);
  } catch (e) { console.warn('people look', e); }
}
const GROUP = 8, TN = 64;   // students per batch; always the same size, because the graphics chip has to prepare again for every new size. TN: points across the readers' picture
const FAR_PIC = [2.15, 0.3655], NEAR_PIC = [1.1, 0], CHEST_PIC = [3.1, 0.47];   // how many heads wide the three pictures are, and how far below the head's middle they are centred
function arrow(o, i) {   // a reader's answer as an arrow: x to the picture's right, y down, z to the camera
  const a = Math.hypot(o[i], o[i + 1]) || 1, b = Math.hypot(o[i + 3], o[i + 4]) || 1;
  return [-o[i + 1] * o[i + 3] / a / b, -o[i + 4] / b, o[i] * o[i + 3] / a / b];
}
// Really a student? The people finder must have been very sure once, or have found this person several times. A sleeve or half a head between two others is only found now and then, and never surely.
const known = (p, C) => p.top >= C.PERSON_SURE || (p.seen >= 2 && p.top >= C.PERSON_SURE - 0.15) || (p.seen >= 4 && p.seen >= 0.3 * (p.seen + p.lostN));
const aim = (turn, bend) => { const t = turn / 57.3, b = bend / 57.3; return [Math.sin(t) * Math.cos(b), Math.sin(b), Math.cos(t) * Math.cos(b)]; };   // the head angles of a face as an arrow, like the arrows of head and shoulders
// The face that belongs to a student found by head and shoulders: at the place of the head, not just somewhere inside a big frame. Once joined they stay together while the face is turned away.
function faceOf(p, l, now) {
  const far = o => Math.hypot(o.x + o.w / 2 - l.x, o.y + o.h / 2 - l.y) / Math.max(l.s, 1.5 * o.w), old = p.face && now - p.face.t < 9000 && fc.boxes.includes(p.face) && far(p.face) < (p.face.lost ? 1 : 0.6) ? p.face : null;
  const best = fc.boxes.filter(o => now - o.t < 9000 && far(o) < 0.5).sort((a, b) => far(a) - far(b))[0] || null, o = old && (!best || far(old) <= far(best) + 0.2) ? old : best;
  if (o && (o.body === p || !o.body || o.body.gone >= 3 || now - o.bodyAt > 4000 || far(o) < o.bodyD)) { o.body = p; o.bodyD = far(o); o.bodyAt = now; }
  return p.face = o && o.norm ? o : null;
}
// Another, bigger head in front covers this one: what is seen there is the other head
const covered = (h, p, now) => fc.people.some(q => q !== p && q.hdAt && now - q.hdAt.t < 5000 && q.hdAt.s > 1.25 * h.s && Math.hypot(q.hdAt.x - h.x, q.hdAt.y - h.y) < 0.6 * q.hdAt.s);
function bodyLook(now) {
  const W = video.videoWidth, H = video.videoHeight; if (!W || video.readyState < 2) return;
  // A slow computer checks a few students at a time: first those who have waited longest. Anyone turned away or just lost, or whose last look did not count, comes sooner.
  // While a student's face can be seen, the face decides; then head and shoulders are only looked at now and then, to know the usual direction.
  const early = now - test.t0 < 1500 * C.TEST_LEARN_SECONDS, seen = p => !early && p.face && !p.face.lost && now - p.face.t < 2500;
  const wait = p => (now - (p.look || 0)) * (p.hot || (p.skip > 0 && p.skip < 4) || (p.face && p.face.lost) ? 3 : 1), most = GROUP * Math.max(1, Math.floor(C.BODY_MS / (fc.bdPer || 60)));
  const list = fc.people.filter(p => p.gone < 3 && now - (p.look || 0) > (seen(p) ? 2500 : 0)).sort((a, b) => wait(b) - wait(a)).slice(0, most); if (!list.length) return;
  // one copy of the camera picture; outside it, its edge is repeated
  const E = Math.round(0.2 * H), f = fc.fr || (fc.fr = document.createElement('canvas')), a = f.getContext('2d', { willReadFrequently: true });
  if (f.width !== W + 2 * E || f.height !== H + 2 * E) { f.width = W + 2 * E; f.height = H + 2 * E; }
  a.drawImage(video, E, E, W, H);
  a.drawImage(f, E, E, 1, H, 0, E, E, H); a.drawImage(f, E + W - 1, E, 1, H, E + W, E, E, H);
  a.drawImage(f, 0, E, W + 2 * E, 1, 0, 0, W + 2 * E, E); a.drawImage(f, 0, E + H - 1, W + 2 * E, 1, 0, E + H, W + 2 * E, E);
  const c = fc.bcv || (fc.bcv = Object.assign(document.createElement('canvas'), { width: BN, height: BN * GROUP })), g = c.getContext('2d', { willReadFrequently: true }), n = GROUP;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const pics = (cuts, N, both, hide) => {   // square cuts of the camera picture (left, top, size) as colour pictures of N by N points, from -1 to 1. hide: cover the heads
    g.fillStyle = '#777'; g.fillRect(0, 0, N, N * n);
    cuts.forEach((q, i) => {
      if (!q) return;
      g.drawImage(f, q[0] + E, q[1] + E, q[2], q[2], 0, N * i, N, N);
      if (hide) { const h = N / CHEST_PIC[0]; g.fillStyle = '#767676'; g.beginPath(); g.ellipse(N / 2, N * i + N / 2 - CHEST_PIC[1] * h, 0.6 * h, 0.66 * h, 0, 0, 7); g.fill(); }
    });
    const k = N * N, d = g.getImageData(0, 0, N, N * n).data, x = new Float32Array((both ? 2 : 1) * n * k * 3);
    for (let i = 0, j = 0; i < d.length; i += 4) { x[j++] = d[i] / 127.5 - 1; x[j++] = d[i + 1] / 127.5 - 1; x[j++] = d[i + 2] / 127.5 - 1; }
    if (both) for (let y = 0, j = 3 * n * k; y < N * n; y++) for (let i = N - 1; i >= 0; i--, j += 3) { const o = 3 * (y * N + i); x[j] = x[o]; x[j + 1] = x[o + 1]; x[j + 2] = x[o + 2]; }
    return tf.tensor4d(x, [(both ? 2 : 1) * n, N, N, 3]);
  };
  const around = (h, [wide, low]) => [h.x - wide * h.s / 2, h.y + low * h.s - wide * h.s / 2, wide * h.s];
  for (let z = 0; z < list.length; z += n) {
    const t0 = performance.now(), part = list.slice(z, z + n);
    const box = p => { const s = Math.max(p.w, 0.8 * Math.min(p.h, 1.2 * p.w)) * 1.25; return [p.x + p.w / 2 - s / 2, p.y - 0.1 * s, s]; };   // the picture to start from when the place of the head is not known
    const find = cuts => {   // the finder looks at these pictures: the places of the heads (x, y: the middle, s: the height, in camera pixels) and all its answers
      const u = tf.tidy(() => M.body.place(pics(cuts, BN)).dataSync());
      return [cuts.map((c, i) => c && { x: c[0] + c[2] * (0.5 + u[9 * i + 5]), y: c[1] + c[2] * (0.5 + u[9 * i + 6]), s: c[2] * 2 ** (u[9 * i + 7] - 1.1) }), u];
    };
    const off = (h, k) => Math.hypot(h.x - k.x, h.y - k.y) / k.s;   // how far apart two places are, in heads
    const ask = p => { if (!p.wantAt && !(now - p.asked < 5000)) p.wantAt = now; };   // the place of this student is not certain: the object finder looks here next
    part.forEach(p => { p.look = now; });
    let [heads, u] = find(part.map(p => p.hd ? around(p.hd, FAR_PIC) : box(p)));
    // The head was not where it was expected (this student has moved, or is new): look once more, with the picture centred on it
    const move = part.map((p, i) => p.hd ? off(heads[i], p.hd) : 1), far = move.map(m => m > 0.12);
    if (far.some(v => v)) { const [h, v] = find(part.map((p, i) => far[i] ? around(heads[i], FAR_PIC) : null)); part.forEach((p, i) => { if (far[i]) { move[i] = off(h[i], heads[i]); heads[i] = h[i]; for (let k = 9 * i; k < 9 * i + 9; k++) u[k] = v[k]; } }); }
    part.forEach((p, i) => {
      const h = heads[i], mine = h.s > 0.35 * p.w && h.s < 1.5 * p.w && Math.abs(h.x - p.x - p.w / 2) < 0.4 * p.w && h.y > p.y - 0.05 * p.w && h.y < p.y + 0.9 * p.w;   // otherwise it is somebody else's head
      if (!mine) ask(p);
      p.hdN = mine ? (p.hdN || 0) + 1 : 0; p.hd = !mine ? null : p.hd && p.hdN > 2 && !far[i] ? { x: (p.hd.x + h.x) / 2, y: (p.hd.y + h.y) / 2, s: (p.hd.s + h.s) / 2 } : h;
    });
    // Two students can't have the same head: it belongs to the one whose place it fits better. The other one is looked for again
    const fit = p => Math.abs(p.hd.x - p.x - p.w / 2) / p.w + Math.abs(p.hd.y - p.y - 0.25 * p.w) / p.w;
    for (const p of part) for (const q of fc.people) if (p !== q && p.hd && q.hd && q.gone < 3 && off(p.hd, q.hd) < 0.4) { const r = fit(p) > fit(q) ? p : q; r.hd = null; r.hdN = 0; ask(r); }
    const v = tf.tidy(() => M.body.turn(pics(part.map(p => p.hd && around(p.hd, NEAR_PIC)), TN, true)).dataSync()), ms = performance.now() - t0;
    fc.bdPer = fc.bdPer ? 0.7 * fc.bdPer + 0.3 * ms : ms;
    const looks = part.map((p, i) => {
      if (!p.hd || !u[9 * i + 2]) return null;
      p.hdAt = { ...p.hd, t: now }; if (covered(p.hd, p, now)) return null;
      const q = 9 * i, w = Math.hypot(u[q], u[q + 1], u[q + 2]) || 1, r = [0, 0, 0]; let own = 0;
      for (let k = 0; k < v.length; k += 8 * n) {   // every reader sees the picture and its mirror image: all these answers are averaged
        const m = arrow(v, k + 8 * i), side = (k / (8 * n)) % 2 ? -1 : 1; r[0] += side * m[0]; r[1] += m[1]; r[2] += m[2]; own += v[k + 8 * i + 7] * 8 * n / v.length;
      }
      const l = { t: now, a: unit(r), b: [u[q] / w, u[q + 1] / w, u[q + 2] / w], ba: own, bb: u[q + 8], x: p.hd.x, y: p.hd.y, s: p.hd.s }; l.m = blend(l.a, l.b); return l;   // a and b: where the head points, read by the readers and by the finder; ba and bb: how sure they are that the student is bent over the own paper
    });
    // Seems to face backwards: is the head turned round, or bent so low that only hair is in view? Another network looks at the body with the head covered and tells where the chest points
    if (M.body.chest && looks.some((l, i) => l && part[i].norm && ahead(l.m, part[i].norm) < C.BODY_BACK + 0.2)) {
      const c = tf.tidy(() => M.body.chest(pics(part.map(p => p.hd && around(p.hd, CHEST_PIC)), BN, false, true)).dataSync());
      looks.forEach((l, i) => { if (l) { const w = Math.hypot(c[9 * i], c[9 * i + 2]) || 1; l.c = [c[9 * i] / w, 0, c[9 * i + 2] / w]; } });
    }
    // A student who suddenly seems to face somewhere else: is that really this student's head? Start again from the place of the whole person. If that leads to another head, this look does not count,
    // and as soon as the object finder has looked at this student again, the head found there is the right one
    // (and now and then anyway)
    const check = part.map((p, i) => { p.lookN = (p.lookN || 0) + 1; return looks[i] && p.norm && (p.lookN % 8 === 0 || looks[i].m[0] * p.norm[0] + looks[i].m[1] * p.norm[1] + looks[i].m[2] * p.norm[2] < 0.85); });
    if (check.some(v => v)) {
      const [a] = find(part.map((p, i) => check[i] ? box(p) : null)), [h] = find(part.map((p, i) => check[i] ? around(a[i], FAR_PIC) : null));
      part.forEach((p, i) => {
        if (!check[i]) return;
        if (off(h[i], p.hd) > 0.4) { looks[i] = null; if (now - p.asked < 5000 || (p.wantAt && now - p.wantAt > 2000)) { p.hd = h[i]; p.hdN = 0; } else ask(p); }
        else if (move[i] > 0.15 || u[9 * i + 3] > -1.1) looks[i] = null;   // the place of the head is not certain yet
      });
    }
    part.forEach((p, i) => {
      const l = looks[i]; p.skip = l ? 0 : (p.skip || 0) + 1; if (!l) { if (p.norm && p.skip % 10 === 2) ask(p); return; }   // several looks without a sure answer: is this student still sitting there?
      p.log.push(l); while (p.log.length > 400 || now - p.log[0].t > 90000) p.log.shift();
      const face = faceOf(p, l, now), o = fc.boxes.find(q => q.body === p && now - q.t < 1200), q = o && o.log[o.log.length - 1];
      if (q && !q.miss) l.f = aim(q.turn, q.bend);   // the face is in view: where it points
      l.big = l.s / W;
      const flag = judgeBody(p, C);
      if (flag && !p.stands && !(face && face.stands) && (face || known(p, C)) && !(face && !face.lost && now - face.t < 2500)) flagStudents(flag, [p], 'pose' + (face ? face.id : p.id));   // when the face can be seen, the face decides
    });
  }
  testHUD(now);
}
// Phones: look at one student's desk area at a time, every time a little differently. The finder must see a phone in the same place in several
// of the last looks there before a flag comes, so one strange shadow or a dark pencil box in one look is not enough.
const phoneLine = () => M.phones?.look ? C.PHONE_LINE : C.PHONE_MIN;
const phoneSure = q => {   // seen clearly in several looks, or fairly clearly in all of them or five times in a row, and for a few seconds: a hand that looks like a phone for a moment is not enough
  const s = q.log.slice().sort((a, b) => b - a), top = s[C.PHONE_LOOKS - 1] || 0, five = q.log.slice(-5), p = top >= phoneLine() ? top : M.phones?.look && s.length >= C.PHONE_OF && mean(s) >= C.PHONE_MEAN ? mean(s) : M.phones?.look && five.length === 5 && Math.min(...five) >= C.PHONE_ROW[0] && mean(five) >= C.PHONE_ROW[1] ? mean(five) : 0;
  const t = q.times.filter((_, i) => q.log[i] >= Math.min(top, phoneLine())); return p && t[t.length - 1] - t[0] >= 1000 * C.PHONE_SECONDS ? p : 0;
};
const phoneAgain = (q, now) => !q.told && q.extra < C.PHONE_OF - 2 && Math.max(...q.log) >= phoneLine() - (M.phones?.look ? 0.1 : 0) && !phoneSure(q) && now - q.times[q.times.length - 1] >= 500 * Math.max(0, q.extra - 1);   // seen, but not often enough yet: look there again first, soon and then a little later
async function phoneLook(now) {
  const W = video.videoWidth, H = video.videoHeight; if (!W || video.readyState < 2) return;
  const strong = !!M.phones?.look, N = strong ? M.phones.size : 448, start = strong ? C.PHONE_LINE - 0.2 : C.PHONE_MIN;
  const desks = fc.boxes.filter(b => now - b.t < 20000 && b.norm).map(b => [b.x + b.w / 2 - 2.6 * b.w, b.y - 0.5 * b.h, 5.2 * b.w]).concat(fc.people.filter(p => !p.face && p.norm && p.gone < 3).map(p => [p.x - 0.45 * p.w, p.y - 0.1 * p.w, 1.9 * p.w]));
  const cut = (x, y, k) => { k = Math.min(k, W, H); x = Math.max(0, Math.min(x, W - k)); y = Math.max(0, Math.min(y, H - k)); return [x, y, k]; };
  const see = async ([x, y, k]) => {
    const key = strong ? 'pcv' : 'pcv2', c = fc[key] || (fc[key] = document.createElement('canvas')); if (c.width !== N) c.width = c.height = N;
    const g = c.getContext('2d', strong ? { willReadFrequently: true } : undefined); g.imageSmoothingQuality = 'high'; g.drawImage(video, x, y, k, k, 0, 0, N, N);
    const list = strong ? (await phoneAsk(g.getImageData(0, 0, N, N).data.buffer)).map(([p, a, b, c2, d]) => ({ p, x: a, y: b, w: c2 - a, h: d - b }))
      : M.finder.detect(c).detections.filter(d => d.categories[0].categoryName === 'cell phone').map(d => ({ p: d.categories[0].score, x: d.boundingBox.originX, y: d.boundingBox.originY, w: d.boundingBox.width, h: d.boundingBox.height }));
    return list.map(q => ({ p: q.p, x: x + q.x * k / N, y: y + q.y * k / N, w: q.w * k / N, h: q.h * k / N })).sort((a, b) => b.p - a.p);
  };
  const same = (a, b) => OVER(a, b) > 0.25 || Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2) < 0.8 * Math.max(a.w, a.h, b.w, b.h);   // a phone in a hand moves a little
  const vary = (x, y, k) => { if (Math.random() < 0.2) return cut(x, y, k); const z = 0.78 + 0.34 * Math.random(), d = () => 0.12 * (Math.random() - 0.5) * k; return cut(x + k * (1 - z) / 2 + d(), y + k * (1 - z) / 2 + d(), k * z); };   // a little closer, wider or to the side
  try {
    fc.phones = fc.phones.filter(q => now - q.at < 90000 || (q.told && now - q.told < 1000 * C.PHONE_AGAIN_SECONDS));
    const again = fc.phones.find(q => phoneAgain(q, now)), n = fc.phN++, b = desks.length && n % 9 ? desks[n % desks.length] : null;
    const r = again ? vary(again.x + again.w / 2 - again.k / 2, again.y + again.h / 2 - again.k / 2, again.k) : b ? vary(...b) : cut((n % 3) * (W - H) / 2, 0, H);   // now and then the whole picture, in case something lies between the desks
    if (again) again.extra++;
    let seen = []; const reach = q => desks.some(([x, y, k]) => { const a = (q.x + q.w / 2 - x) / k, b = (q.y + q.h / 2 - y) / k; return a > -0.15 && a < 1.15 && b > -0.15 && b < 1.15; });   // only what a student can reach: a speaker on the wall is no phone
    for (const c of await see(r)) if (c.p >= (strong ? 0.2 : 0.15) && seen.length < (strong ? 5 : 1) && reach(c) && seen.every(e => OVER(e, c) < 0.45)) seen.push(c);   // every place in this look that may be a phone
    if (!test.on || !live.on) return;
    if (!strong && seen[0]) {   // the old finder: two closer looks at the same place, and the average of the three
      const c = seen[0]; for (const z of [3.5, 2.2]) { const k = Math.max(64, Math.max(c.w, c.h) * z), q = (await see(cut(c.x + c.w / 2 - k / 2, c.y + c.h / 2 - k / 2, k))).filter(e => OVER(e, c) > 0.25)[0]; c.p += q ? q.p : 0; }
      c.p /= 3; seen = seen.filter(q => q.p >= start);
    }
    const place = (q, c) => Object.assign(q, { x: c.x, y: c.y, w: c.w, h: c.h, k: q === again ? q.k : again ? again.k : b ? b[2] : Math.min(r[2], Math.max(c.w, c.h) * 7), at: now });
    const inside = e => { const x = (e.x + e.w / 2 - r[0]) / r[2], y = (e.y + e.h / 2 - r[1]) / r[2]; return x > 0.05 && x < 0.95 && y > 0.05 && y < 0.95; };
    const pair = new Map();   // every known place that was in this look: how sure is it this time?
    for (const e of fc.phones) { const c = seen.find(q => !q.used && same(e, q)); if (c) { c.used = true; pair.set(e, c); } }
    for (const c of seen) if (!c.used && c.p >= start) {   // a phone that moved: from the desk to the ear, for example
      const far = e => Math.hypot(e.x + e.w / 2 - c.x - c.w / 2, e.y + e.h / 2 - c.y - c.h / 2) / Math.max(e.w, e.h, c.w, c.h), e = fc.phones.filter(e => !pair.has(e) && !e.told && inside(e) && now - e.at < 6000 && far(e) < 3.2).sort((a, b) => far(a) - far(b))[0];
      if (e) { c.used = true; pair.set(e, c); }
    }
    for (const e of fc.phones) {
      const c = pair.get(e); if (c) { if (c.p >= start) place(e, c); } else if (!inside(e)) continue;
      e.log.push(c ? c.p : 0); e.times.push(now); if (e.log.length > C.PHONE_OF) { e.log.shift(); e.times.shift(); }
    }
    for (const c of seen) if (!c.used && c.p >= start) fc.phones.push(place({ log: [c.p], times: [now], told: 0, extra: 0 }, c));
    for (const q of fc.phones) {
      const p = q.at === now && phoneSure(q); if (!p || (q.told && now - q.told <= 1000 * C.PHONE_AGAIN_SECONDS)) continue;
      q.told = now; const at = 1 - (q.x + q.w / 2) / W;
      const by = fc.boxes.filter(b => now - b.t < 60000).map(b => ({ b, d: Math.abs(q.x + q.w / 2 - b.x - b.w / 2) / b.w, y: (q.y + q.h / 2 - b.y) / b.h })).filter(e => e.d < 2 && e.y > -0.6 && e.y < 5).sort((a, b) => a.d - b.d)[0];
      raiseFlag(PHONE, p ** 0.5, 'phone', null, { guess: by && likely(by.b, 'sits nearest'), key: 'phone' + Math.round(4 * at), note: `, ${at < 0.34 ? 'left side' : at > 0.66 ? 'right side' : 'middle'} of the screen` });
    }
  } catch (e) { console.warn('phone look', e); if (strong && /stopped|no answer/.test(e.message)) { M.phones = null; MS.phones = 'not found'; draw(); } }
}
// Is this the face of somebody else than student o? Yes when it is at the head of another student who is followed by head and shoulders, and not at the head of o.
function foreign(o, f, now) {
  if (!test.on || !o.body || now - (o.bodyAt || 0) > 20000) return false;
  const x = f.x + f.w / 2, y = f.y + f.h / 2, far = q => q && q.hdAt && q.gone < 3 && now - q.hdAt.t < 4000 ? Math.hypot(q.hdAt.x - x, q.hdAt.y - y) / q.hdAt.s : 9, mine = far(o.body);
  return fc.people.some(q => q !== o.body && far(q) < 0.4 && far(q) < mine - 0.15);
}
function faceLook() {
  if (fc.busy || !M.facecheck?.lm || !live.on || video.readyState < 2 || !video.videoWidth) return;
  fc.busy = true;
  try {
    const W = video.videoWidth, H = video.videoHeight, now = performance.now();
    const clamp = (x, y, w, h) => { w = Math.min(w, W); h = Math.min(h, H); return [Math.max(0, Math.min(x, W - w)), Math.max(0, Math.min(y, H - h)), w, h]; };
    // During a test each student's place is remembered for 2 minutes, so a normal direction is not forgotten when a face is hidden for a while
    fc.boxes = fc.boxes.filter(b => now - b.t < (test.on ? 120000 : 3000));
    const near = fc.boxes.filter(b => now - b.t < (test.on ? (b.norm && b.lost ? 16000 : 9000) : 3000));
    fc.n++;
    let r, at = null;
    const every = !test.on ? 4 : now - test.t0 < 1500 * C.TEST_LEARN_SECONDS ? 2 : 6;   // one look in how many goes to searching for new faces (more at the start of a test)
    if (near.length && fc.n % every) {
      // whoever has waited longest is next; during a test, anyone turned away or hidden is looked at three times as often
      const wait = b => (now - (b.look || 0)) * (test.on && now - b.t < 9000 && (b.hot || b.lost || b.moved || b.far) ? 3 : 1);
      at = near.reduce((a, b) => wait(b) > wait(a) ? b : a); at.look = now;
      const s = Math.max(at.w, at.h) * 2.6;
      r = clamp(at.x + at.w / 2 - s * 0.67, at.y + at.h / 2 - s * 0.5, s * 1.33, s);
    } else {
      const q = SCAN.slice(0, test.on ? SCAN.length : 5)[fc.scan++ % (test.on ? SCAN.length : 5)];
      r = [q[0] * W, q[1] * H, q[2] * W, q[3] * H];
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
      let who = fc.boxes.find(o => Math.abs(o.x + o.w / 2 - box.x - box.w / 2) < box.w && Math.abs(o.y + o.h / 2 - box.y - box.h / 2) < box.h && !foreign(o, box, now));
      if (!who && at && found.length === 1 && !foreign(at, box, now)) who = at;                       // the student moved a little
      if (who) Object.assign(who, box); else { who = Object.assign(box, { id: ++fc.ids, log: [] }); fc.boxes.push(who); }
      if (test.on && M.pose) {
        const q = headAngles(res.faceLandmarks[k], cv.width, cv.height), e = M.eyes ? eyeAngle(res.faceLandmarks[k], cv, q.dir) : null;
        addLook(who, { t: now, turn: q.turn, bend: q.bend, mouth: q.mouth, gaze: e && e.gaze, low: e ? e.low : 0, unsure: e ? e.unsure : 0, x: box.x + box.w / 2, y: box.y + box.h / 2, w: box.w });
        who.ref = null;
        if (now - (who.seenAt || now) > 4000) who.named = null; who.seenAt = now;   // back after a while: look again who it is
        if (namesReady() && Math.abs(q.turn) < 30 && now - (who.named || -1e9) > (who.name?.n >= 3 ? 15000 : 1200)) { who.named = now; nameFace(who, cv, res.faceLandmarks[k], now); }
      }
      return { z: smileLogit(bs.categories), box, who, pts: res.faceLandmarks[k] };
    });
    if (namesReady() && !test.on && !look.st) { if (att.on || now - (taught.at || 0) > 900) faces.forEach(f => nameFace(f.who, cv, f.pts, now)); if (now - (taught.at || 0) > 2500) { hud.face = { label: faces.some(f => f.who.small === now) ? 'Come a little closer' : 'No one in view', p: 0 }; } if (att.on) paintFaces(); }
    if (test.on && M.pose && at && at.t !== now) addLook(at, { t: now, miss: true });   // looked at this student, but no face could be seen
    const { pic, smile } = M.facecheck, smiles = !test.on || fc.laugh;   // during a test, smiles matter only when laughing is heard
    if (!smiles) faces.forEach(f => { f.s = 0; });
    else if (pic && faces.length) {   // both checks together: the expression scores and the face picture
      const cuts = new Float32Array(faces.length * 9216); faces.forEach((f, k) => cuts.set(faceCut(f.box), k * 9216));
      const pp = tf.tidy(() => pic.predict(tf.tensor4d(cuts, [faces.length, 96, 96, 1])).dataSync());
      faces.forEach((f, k) => { const cap = z => Math.max(-9.2, Math.min(9.2, z)); f.s = sigmoid(smile.mix.picture * cap(pp[k]) + smile.mix.scores * cap(f.z) + smile.mix.b); });
    } else faces.forEach(f => { f.s = sigmoid(f.z); });
    const best = faces.reduce((m, f) => Math.max(m, f.s), 0);
    fc.boxes = fc.boxes.slice(test.on ? -12 : -6);
    fc.looks.push({ t: now, s: best, n: found.length, who: faces.find(f => f.s === best)?.who });
    fc.looks = fc.looks.filter(l => now - l.t < 4000);
    const recent = fc.looks.filter(l => now - l.t <= 2000);
    const top = Math.max(0, ...recent.map(l => l.s));
    hud.smile = recent.some(l => l.n) ? { label: top >= C.SMILE_MIN ? 'Smiling face' : 'Faces, no smile', p: top } : { label: 'No face close enough', p: 0 };
    if (test.on && M.pose) testHUD(now);
    paintHUD();
  } catch (e) { console.warn('face check', e); }
  fc.busy = false;
}
const SCAN = [[0, 0, 1, 1], [0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5],   // the whole picture, then each quarter; during a test also small parts, for students further away
  [0, .28, .24, .38], [.15, .28, .24, .38], [.3, .28, .24, .38], [.46, .28, .24, .38], [.61, .28, .24, .38], [.76, .28, .24, .38],
  [0, .05, .24, .38], [.15, .05, .24, .38], [.3, .05, .24, .38], [.46, .05, .24, .38], [.61, .05, .24, .38], [.76, .05, .24, .38],
  [0, .52, .24, .38], [.15, .52, .24, .38], [.3, .52, .24, .38], [.46, .52, .24, .38], [.61, .52, .24, .38], [.76, .52, .24, .38]];

/* ---------------- Test in progress: what each student near the camera is doing ---------------- */
const SIDE = 'Looking sideways', EYES = 'Eyes looking sideways', LAP = 'Looking down at lap', BACK = 'Turning back', PEEKS = 'Repeated peeks', AWAY = 'Out of the seat', LEAN = 'Leaning to a neighbour', FACING = 'Two students facing each other', PHONE = 'Phone in view', COVER = 'Camera covered';
const median = a => { const q = a.slice().sort((x, y) => x - y), n = q.length; return n ? (q[(n - 1) >> 1] + q[n >> 1]) / 2 : 0; };
function headAngles(pts, w, h) {   // our network: face points in, degrees turned and bent down out
  const N = M.pose, n = N.points.length, v = new Float32Array(n * 3), c = [0, 0, 0];
  N.points.forEach((k, i) => { const q = pts[k]; v[3 * i] = q.x * w; v[3 * i + 1] = q.y * h; v[3 * i + 2] = q.z * w; for (let j = 0; j < 3; j++) c[j] += v[3 * i + j] / n; });
  let s = 0;
  for (let i = 0; i < v.length; i++) { v[i] -= c[i % 3]; s += v[i] * v[i]; }
  s = Math.sqrt(s / n) || 1;
  let a = v.map(q => q / s);
  for (const l of N.layers) {
    const o = Float32Array.from(l.b), J = o.length;
    for (let i = 0; i < a.length; i++) { const ai = a[i]; if (ai) for (let j = 0; j < J; j++) o[j] += ai * l.w[i * J + j]; }
    if (l.relu) for (let j = 0; j < J; j++) if (o[j] < 0) o[j] = 0;
    a = o;
  }
  const len = Math.hypot(a[0], a[1], a[2]) || 1, deg = 180 / Math.PI, d = (p, q) => Math.hypot((pts[p].x - pts[q].x) * w, (pts[p].y - pts[q].y) * h);
  return { turn: Math.atan2(a[0], a[2]) * deg, bend: Math.asin(a[1] / len) * deg, mouth: d(13, 14) / (d(10, 152) || 1), dir: [a[0] / len, a[1] / len, -a[2] / len] };
}
// Where the eyes point: a small network looks at a level strip of both eyes (128 x 48, grey) together with the head direction.
// Out come the sideways and downward angles of the eyes, in degrees from the camera, and how unsure the network is.
const EW = 128, EH = 48;
function eyeAngle(pts, cv, dir) {
  const W = cv.width, H = cv.height, at = k => [pts[k].x * W, pts[k].y * H], a = at(33), b = at(263), m = [33, 133, 362, 263].map(at), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < C.EYE_MIN_PIXELS || Math.abs(dir[0]) > 0.7) return null;   // too far away, or turned too much to see both eyes
  const r = Math.atan2(dy, dx), co = Math.cos(r), si = Math.sin(r), k = EW / (1.45 * L), cx = mean(m.map(q => q[0])), cy = mean(m.map(q => q[1]));
  const c = fc.ecv || (fc.ecv = Object.assign(document.createElement('canvas'), { width: EW, height: EH })), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.setTransform(co * k, -si * k, si * k, co * k, EW / 2 - k * (co * cx + si * cy), EH / 2 + k * (si * cx - co * cy));
  g.drawImage(cv, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  const d = g.getImageData(0, 0, EW, EH).data, n = EW * EH, x = new Float32Array(2 * n);
  let s = 0, q = 0;
  for (let i = 0; i < n; i++) { const v = (d[4 * i] * 19595 + d[4 * i + 1] * 38470 + d[4 * i + 2] * 7471 + 32768) >> 16; x[i] = v; s += v; }
  s /= n;
  for (let i = 0; i < n; i++) q += (x[i] - s) ** 2;
  q = Math.sqrt(q / n) + 4;
  for (let i = 0; i < n; i++) x[i] = (x[i] - s) / q;
  for (let y = 0; y < EH; y++) for (let i = 0; i < EW; i++) x[n + y * EW + i] = x[y * EW + EW - 1 - i];   // the mirrored strip too; the two answers are averaged
  const h = [co * dir[0] + si * dir[1], -si * dir[0] + co * dir[1], dir[2]];
  const o = tf.tidy(() => M.eyes.predict([tf.tensor4d(x, [2, EH, EW, 1]), tf.tensor2d([...h, -h[0], h[1], h[2]], [2, 3])]).dataSync());
  const v = [o[0] - o[4], o[1] + o[5], o[2] + o[6]], len = Math.hypot(...v) || 1;
  const ang = q => Math.asin(Math.max(-1, Math.min(1, q / len))) * 180 / Math.PI;
  return { gaze: ang(co * v[0] - si * v[1]), low: ang(si * v[0] + co * v[1]), unsure: Math.exp((o[3] + o[7]) / 2) * 57.3 };
}
const sureOf = (x, line, soft = 2.5) => 1 / (1 + Math.exp(-(x - line) / soft));   // how sure it is that x is past the line: 50% on the line, 98% at 10 degrees past it
// The own desk is wide. Eyes that look far down, no higher than usual, may point further to a side before it counts: that is an own book or paper lying to the side.
const ownDesk = (low, rise, C) => C.DESK_MORE * Math.max(0, Math.min(1, (low - C.DESK_LOW) / 8)) * Math.max(0, Math.min(1, (C.DESK_RISE - rise) / 8));
const newHere = (b, now, C) => { if (b.from == null) b.from = b.log[0].t; return C.TEST_EARLY * Math.max(0, 1 - (now - b.from) / (1000 * C.TEST_EARLY_SECONDS)); };   // the lines are higher while a student is still new
// b is one student: b.log holds the looks at that student in the last 90 seconds. Every look gets a score from 0 (facing own paper)
// to 1 (turned away). When the average of the last POSE_SECONDS reaches POSE_MIN, it returns a flag.
function judge(b, C) {
  const l = b.log[b.log.length - 1], now = l.t, seen = b.log.filter(q => !q.miss && !(q.away >= C.BODY_AWAY));   // looks at which head and shoulders were clearly turned don't count for what is normal: some students show their face only then
  l.p = 0; l.s = 'Writing'; l.d = 0;
  if (l.gaze != null && l.bend - l.low > C.EYE_UNDER) l.gaze = null;   // a bent head with the eyes far above the paper: nearly always read wrongly (a cap, glasses, hair)
  if (seen.length < 8 || now - b.log[0].t < C.TEST_LEARN_SECONDS * 1000 || b.stands || (b.tall >= 3 && b.tall > 2 * (b.sit || 0))) { b.state = 'Learning'; b.p = 0; b.hot = false; b.peeks = []; b.home = null; return null; }
  const there = seen.filter(q => !(q.off >= 0.5)), own = there.length >= 8 ? there : seen, eyed = own.filter(q => q.gaze != null);   // this student's own normal: head, eyes and place. Looks from away from the place don't count for head and eyes
  const n0 = b.norm = { turn: median(own.map(q => q.turn)), bend: median(own.map(q => q.bend)), gaze: eyed.length >= 8 ? median(eyed.map(q => q.gaze)) : null, low: median(eyed.map(q => q.low)) };
  if (l.x != null || b.home) b.home = { x: median(seen.map(q => q.x)), y: median(seen.map(q => q.y)), w: median(seen.map(q => q.w)) };
  let hidden = false, off = 0;
  if (!l.miss) {
    const early = newHere(b, now, C), dt = Math.abs(l.turn - n0.turn), db = l.bend - n0.bend, late = b.log.filter(q => now - q.t < 40000), side = sureOf(dt, C.TEST_SIDE + early) * (l.away != null && l.away < C.BODY_AGREE && late.length >= 10 && mean(late.map(q => q.miss ? 1 : 0)) > 0.5 ? 0.3 : 1), wr = b.write || (b.write = []);
    // a student who usually looks to the front and now bends the head is starting to write. Looking down at the lap must then be clearly lower than writing is
    if (l.bend >= 10 && l.bend <= 45 && (l.gaze != null ? l.low >= 20 : l.bend >= 15)) { wr.push(l.bend); if (wr.length > 150) wr.shift(); }
    const front = n0.bend < 12 && !(n0.gaze != null && n0.low >= 15), paper = front ? Math.max(0, (wr.length >= 8 ? median(wr) : C.WRITE_BEND) - n0.bend) : 0, down = sureOf(db, C.TEST_DOWN + early + paper);
    const dg = n0.gaze != null && l.gaze != null ? l.gaze - n0.gaze : 0, eyes = dg && down < 0.5 ? sureOf(Math.abs(dg), C.EYE_SIDE + early + ownDesk(l.low, n0.low - l.low, C), Math.max(2.5, 0.5 * l.unsure)) * sureOf(C.EYE_RISE, n0.low - l.low, 4) : 0;   // eyes lifted well above the desk are looking up to think, not at a neighbour's paper
    l.dg = l.gaze != null && n0.gaze != null ? dg : null; l.rise = l.dg == null ? 0 : n0.low - l.low;
    if (b.home) off = Math.hypot(l.x - b.home.x, l.y - b.home.y) / b.home.w;
    l.p = Math.max(side, down, eyes); l.d = Math.sign(side >= eyes ? l.turn - n0.turn : dg); l.o = side >= eyes ? dt : Math.abs(dg);
    if (l.p >= 0.5) l.s = down >= 0.5 && down >= side ? LAP : side < 0.5 ? EYES : dt >= C.TEST_BACK ? BACK : SIDE;
    l.off = sureOf(off, C.SEAT_MOVE, 0.12);
    b.last = { dt, db, p: l.p, s: l.s, d: l.d }; b.lost = b.empty = 0;
  } else if (l.up) {   // stands at the place
    if (!b.lost) b.lostAt = now;
    b.lost++; l.p = 0.9; l.s = AWAY; l.d = 0; l.off = 0;
  } else if (l.front) {   // somebody is in front of this student: this look says nothing
    l.off = 0;
  } else if (l.body != null) {   // the face is hidden, but the head and shoulders can be seen: go by those
    if (!b.lost) b.lostAt = now;
    b.lost++; l.p = l.body; l.s = l.p >= 0.5 ? l.bodyS : 'Writing'; l.d = l.bodyD; l.off = 0;
    const known = b.log.filter(q => q.t < b.lostAt), rare = (known.filter(q => q.miss).length + 1) / (known.length + 2), odds = v => Math.log(v / (1 - v)), gone = 0.4 / (0.4 + rare);   // a face that was nearly always visible is gone: together with a body that looks turned this says more than each sign alone
    if (gone >= C.GONE_MIN && b.lost >= 2 && l.bodyK != null) {
      const two = 1 / (1 + Math.exp(-odds(Math.min(0.98, Math.max(0.02, sureOf(l.bodyK, C.BODY_LINE, C.BODY_SOFT)))) - odds(Math.min(0.9, gone))));
      if (two > l.p) { l.p = two; if (l.s === 'Writing' && two >= 0.5) l.s = l.bodyB ? BACK : SIDE; }
    }
  } else if (b.last) {   // nothing to be seen: go by what this student was doing just before
    if (!b.lost) b.lostAt = now;
    b.lost++; l.off = 0;
    if (b.last.s === EYES && b.lost > 2) { l.p = 0; l.s = 'Writing'; l.d = 0; } else { l.p = b.last.p; l.s = b.last.s; l.d = b.last.d; }   // eyes that looked aside say nothing about a face that is gone
    if (l.s === SIDE && b.lost >= (b.last.dt >= 40 ? 2 : 3)) l.s = BACK;   // turned away until the face could no longer be seen
    // How telling is a hidden face? For a student who is nearly always visible, very; for one often hidden while writing, not at all.
    const before = b.log.filter(q => q.t < b.lostAt), rare = (before.filter(q => q.miss).length + 1) / (before.length + 2), gone = 0.4 / (0.4 + rare);
    hidden = b.last.s === 'Writing' && now - b.lostAt >= 1000 * C.POSE_SECONDS && b.lost >= 4 && rare ** b.lost <= 0.005 || (b.empty >= 3 && now - b.lostAt >= 1000 * C.AWAY_SECONDS);
    if (gone > l.p || hidden) {
      l.p = Math.max(gone, hidden ? 0.8 : 0);
      if (l.s === 'Writing' && l.p >= 0.5) l.s = now - b.lostAt >= 1000 * C.AWAY_SECONDS ? AWAY : b.last.db >= 2 ? LAP : BACK;
    }
  }
  if (b.empty >= 2 && l.miss && l.p >= 0.5 && !l.front && l.body == null) { l.s = AWAY; l.d = 0; }   // nobody is at this place any more
  b.state = l.s; b.p = l.p;
  // Quick peeks: short looks to the same side, each too short for a flag of its own
  b.peeks = (b.peeks || []).filter(q => now - q.t <= C.PEEK_SECONDS * 1000);
  if (l.p >= 0.5 && l.d && l.s !== LAP && l.s !== AWAY) {
    if (!b.peek || b.peek.d !== l.d) b.peek = { d: l.d, n: 0, p: 0, a: [] };
    b.peek.n++; b.peek.p += l.p; if (l.o != null) b.peek.a.push(l.o);
  } else if (b.peek) {
    if (b.peek.p / b.peek.n >= (b.peek.n >= 2 ? C.PEEK_MIN : C.PEEK_ONE)) b.peeks.push({ t: now, d: b.peek.d, p: b.peek.p / b.peek.n, a: b.peek.a.length ? median(b.peek.a) : 40 });
    b.peek = null;
  }
  // the average score over the last POSE_SECONDS; each look counts for the time it stands for
  const old = b.log[b.log.length - 3], span = Math.min(6000, Math.max(C.POSE_SECONDS * 1000, old ? now - old.t : 0)), w = b.log.filter(q => now - q.t <= span), over = key => {   // a slow computer looks less often: then the time is stretched until it holds three looks
    let a = 0;
    for (let i = b.log.length - 1; i > 0 && b.log[i].t > now - span; i--) a += (b.log[i].t - Math.max(b.log[i - 1].t, now - span)) * ((b.log[i][key] || 0) + (b.log[i - 1][key] || 0)) / 2 / span;
    return a;
  };
  const avg = over('p');
  b.hot = l.p >= 0.5; b.far = l.off >= 0.5 && b.log.length > 3 && now - b.log[b.log.length - 4].t > 2700;   // away from the place on a slow computer: look again sooner
  if (l.off >= 0.5 && w.length >= 3 && over('off') >= C.POSE_MIN) { b.state = AWAY; b.hot = true; return { label: AWAY, p: over('off') }; }
  if (hidden || (w.length >= 3 && l.p >= 0.5 && avg >= C.POSE_MIN)) {
    const n = {}; w.forEach(q => { if (q.p >= 0.5) n[q.s] = (n[q.s] || 0) + 1; });
    b.peeks = [];
    return { label: hidden || l.s === BACK || l.s === AWAY ? l.s : Object.keys(n).sort((x, y) => n[y] - n[x])[0], p: hidden ? l.p : avg };
  }
  // Eyes: one reading can be off by a few degrees, so the average angle over the same seconds is compared with the line
  const es = 1000 * C.EYE_SECONDS, ew = b.log.filter(q => now - q.t <= es), e = ew.filter(q => q.dg != null);
  if (e.length >= 3 && e.length >= 0.7 * ew.length && now - e[0].t >= 0.7 * es && b.last && b.last.db < C.TEST_DOWN) {
    let T = 0, m = 0, r = 0, side = 0;   // each look counts for the time it stands for
    e.forEach((q, i) => { q.wt = ((e[i + 1] || q).t - (e[i - 1] || { t: now - es }).t) / 2 + 1; T += q.wt; m += q.wt * Math.max(-35, Math.min(35, q.dg)); r += q.wt * q.rise; });
    m /= T; r /= T;
    const line = C.EYE_LINE + newHere(b, now, C) + ownDesk(e.reduce((a, q) => a + q.wt * q.low, 0) / T, r, C);
    e.forEach(q => { if (q.dg * m > 0 && Math.abs(q.dg) >= 0.6 * C.EYE_LINE) side += q.wt / T; });
    const p = sureOf(Math.abs(m), line, 2) * sureOf(C.EYE_RISE, r, 3);
    if (p >= C.EYE_MIN && side >= 0.8) {
      b.peeks = []; b.hot = true; if (l.s === 'Writing') b.state = l.s = EYES;
      return { label: mean(e.map(q => q.p >= 0.5 && q.s === SIDE ? 1 : 0)) >= 0.5 ? SIDE : EYES, p };
    }
  }
  for (const d of [-1, 1]) {
    const q = b.peeks.filter(k => k.d === d), a = q.map(k => Math.min(k.a, 60)).sort((x, y) => x - y);   // at the same neighbour every time: about the same angle
    if (a.some((v, i) => a[i + C.PEEKS - 1] - v <= C.PEEK_SPREAD)) { b.peeks = []; return { label: PEEKS, p: mean(q.map(k => k.p)) }; }
  }
  return null;
}
// A student followed by head and shoulders. Every look holds: a and b (where the head points, read by the two networks: x to the picture's right,
// y down, z to the camera), the place of the head, ba and bb (how sure each network is that the student
// is bent over the own paper), and sometimes c (where the chest points). A look is compared with this student's own earlier looks, in degrees:
//   turned: how far to the side (or backwards) it points, seen from the directions this student usually faces. Looking up or down does not count;
//   new:    how different it is from everything this student usually does.
// The sum of the two is the score. A student who is only bent over the paper, or looking to the front, stays low in at least one of them.
const unit = v => { const n = Math.hypot(v[0], v[1], v[2]) + 1e-9; return [v[0] / n, v[1] / n, v[2] / n]; }, blend = (a, b) => unit([a[0] + 0.4 * b[0], a[1] + 0.4 * b[1], a[2] + 0.4 * b[2]]);
const part = (a, q) => { const s = Float64Array.from(a).sort(), i = (s.length - 1) * q, j = Math.floor(i); return s[j] + (i - j) * ((s[j + 1] ?? s[j]) - s[j]); };   // the value that a share q of the list is below
const soft = v => 1 / (1 + Math.exp(-v));
const middle = m => { const k = i => part(m.map(v => v[i]), 0.5); return unit([k(0), k(1), k(2)]); };   // the usual direction
const ahead = (v, n) => { const h = Math.hypot(n[0], n[2]) + 1e-6; return (v[0] * n[0] + v[2] * n[2]) / h; };   // 1: just as usual, 0: straight to the side, -1: backwards
function bodyScore(l, mem, C) {
  const now = l.m, deg = 180 / Math.PI, n = middle(mem.map(o => o.m)), h = Math.hypot(n[0], n[2]) + 1e-6, nx = n[0] / h, nz = n[2] / h, side = [], away = [], same = [];
  for (const o of mem) {
    const v = o.m; let gx = v[0] + 0.35 * nx, gz = v[2] + 0.35 * nz; const g = Math.hypot(gx, gz) + 1e-6; gx /= g; gz /= g;   // the way this earlier look was facing, on the floor plan
    const x = now[0] * gz - now[2] * gx, z = now[0] * gx + now[2] * gz, s = Math.asin(Math.min(1, Math.abs(x))) * deg, a = Math.acos(Math.max(-1, Math.min(1, now[0] * v[0] + now[1] * v[1] + now[2] * v[2]))) * deg;
    side.push(z > 0 ? s : s + (150 - s) * Math.min(1, -z / 0.6)); away.push(a);
    same.push(Math.hypot(a, C.BODY_PLACE * Math.hypot(l.x - o.x, l.y - o.y) / o.s));   // the same pose at the same place
  }
  const x = now[0] * nz - now[2] * nx, z = ahead(now, n); let score = part(side, 0.3) + part(away, 0.12);
  // Only hair in view: is the head turned round, or bent low over the paper? Four facts, weighed by a small formula learned from classroom photos: how far the head
  // points away from the chest, the two networks' answers to "bent over the own paper", and how much lower the head is than when this student sits up
  if (z < 0) {
    const low = (l.y - part(mem.map(o => o.y), 0.15)) / l.s, d = l.c ? Math.abs(((Math.atan2(now[0], now[2]) - Math.atan2(l.c[0], l.c[2])) * deg + 540) % 360 - 180) : 100, clip = (v, a, b) => Math.max(a, Math.min(b, v)), H = C.BODY_HAIR;
    const bent = soft(H[0] * clip(d, 40, 170) / 50 + H[1] * clip(l.ba, -5, 3) + H[2] * clip(l.bb, -5, 3) + H[3] * clip(low, -0.2, 0.6) + H[4]);
    score *= 1 - 0.9 * soft((C.BODY_BACK - z) / 0.06) * bent;
  }
  same.sort((p, q) => p - q); const k = same[Math.min(same.length - 1, C.BODY_SAME - 1)];   // seen before: at least a few looks that were just like this one
  return { score: Math.min(score, C.BODY_LINE - 25 + 1.5 * k), way: Math.sign(x) || 1, back: z < -0.17, usual: n };
}
function judgeBody(p, C) {
  const l = p.log[p.log.length - 1], now = l.t, mem = p.mem || (p.mem = []), first = p.first || (p.first = []); l.m = l.m || blend(l.a, l.b); l.p = 0; l.s_ = 'Writing'; l.d = 0;
  if (p.log.length < 8 || now - p.log[0].t < C.TEST_LEARN_SECONDS * 1000) { first.push(l); p.state = 'Learning'; p.p = 0; p.hot = false; return null; }   // the first seconds are kept for the whole test
  const keep = () => { if (!mem.length || now - mem[mem.length - 1].t >= C.BODY_REMEMBER_EVERY * 1000) mem.push(l); while (mem.length > C.BODY_REMEMBER / C.BODY_REMEMBER_EVERY || now - mem[0].t > C.BODY_REMEMBER * 1000) mem.shift(); };
  const f = bodyScore(l, first.slice(-20).concat(mem), C); p.norm = f.usual;
  const all = first.concat(mem), usual = q => part(all.map(o => o[q]), 0.5), size = usual('s'), other = Math.hypot(l.x - usual('x'), l.y - usual('y')) / size > C.BODY_MOVE || Math.abs(Math.log2(l.s / size)) > Math.log2(C.BODY_SIZE);   // suddenly at another place or of another size: this is somebody else's head
  const same = l.f && f.score >= C.BODY_LINE && bodyScore({ ...l, m: l.f }, first.slice(-20).concat(mem), C).score >= C.BODY_LINE;   // the face says the same
  const early = same ? 0 : Math.max(0, 1 - (now - first[0].t) / (1000 * C.BODY_EARLY_SECONDS)) * Math.min(1, C.BODY_NEAR / (l.big || 0.01));   // stricter in the first minutes, while it has not seen much of this student yet
  l.score = f.score; l.p = sureOf(f.score, C.BODY_LINE + C.BODY_EARLY * early, C.BODY_SOFT); l.other = other; if (other) l.p = Math.min(l.p, 0.4); l.d = f.way; l.back = f.back; p.hot = l.p >= 0.5;
  if (p.hot) l.s_ = f.back ? BACK : SIDE;
  // This look joins the memory, unless the student seems to be turned. A way of sitting that goes on for a long time has become a usual one
  p.since = p.hot || other ? p.since || now : 0;
  if (!p.since || now - p.since > C.BODY_NEW_USUAL * 1000) keep();
  p.state = l.s_; p.p = l.p; p.d = l.d;
  const old = p.log[p.log.length - C.BODY_LOOKS], span = Math.min(6000, Math.max(C.BODY_SECONDS * 1000, now - old.t)), w = p.log.filter(q => now - q.t <= span); let avg = 0;   // a slow computer looks less often: then the time is stretched until it holds enough looks
  for (let i = p.log.length - 1; i > 0 && p.log[i].t > now - span; i--) avg += (p.log[i].t - Math.max(p.log[i - 1].t, now - span)) * ((p.log[i].p || 0) + (p.log[i - 1].p || 0)) / 2 / span;
  if (w.length < C.BODY_LOOKS || !p.hot || avg < C.BODY_MIN) return null;
  return { label: w.filter(q => q.s_ === BACK).length * 2 > w.length ? BACK : SIDE, p: avg };
}
// Two neighbours together: facing each other, or heads much closer than usual. s keeps the recent scores of every pair.
function judgePairs(list, now, C, s) {
  const out = [], ok = list.filter(b => b.home && b.norm && !b.lost && now - b.t < 4000);
  const facing = (b, dir) => {   // how sure is it that this student has been facing that way for the last 2 seconds?
    let w = b.log.filter(l => !l.miss && now - l.t <= 5000); if (w.filter(l => now - l.t <= 2000).length >= 2) w = w.filter(l => now - l.t <= 2000); else w = w.slice(-2);   // a slow computer looks less often: then the last two looks
    return w.length < 2 ? 0 : mean(w.map(l => Math.max(sureOf(dir * (l.turn - b.norm.turn), C.FACING_SIDE), l.gaze != null && b.norm.gaze != null ? sureOf(dir * (l.gaze - b.norm.gaze), C.EYE_SIDE + ownDesk(l.low, b.norm.low - l.low, C), Math.max(2.5, 0.5 * l.unsure)) : 0)));
  };
  for (const a of ok) for (const b of ok) {
    if (a.home.x >= b.home.x) continue;
    const w = (a.home.w + b.home.w) / 2, far = Math.hypot(b.home.x - a.home.x, b.home.y - a.home.y) / w, k = a.id + '-' + b.id;
    if (far > 7 || Math.abs(a.home.y - b.home.y) > 1.8 * w || Math.max(a.home.w, b.home.w) > 1.6 * Math.min(a.home.w, b.home.w)) continue;   // not side by side
    const f = Math.min(facing(a, 1), facing(b, -1));
    const la = a.log[a.log.length - 1], lb = b.log[b.log.length - 1], near = sureOf(C.LEAN_TO - Math.hypot(lb.x - la.x, lb.y - la.y) / w / far, 0, 0.03);
    const all = (s[k] = (s[k] || []).filter(q => now - q.t <= 2000 * C.POSE_SECONDS)); all.push({ t: now, f, near }); let h = all.filter(q => now - q.t <= 1000 * C.POSE_SECONDS); if (h.length < 4) h = all.slice(-4);
    if (h.length >= 2 && h.slice(-2).every(q => q.f >= C.FACING_MIN)) out.push({ label: FACING, p: f, key: 'pair' + k, a, b });
    else if (h.length >= 4 && now - h[0].t >= 800 * C.POSE_SECONDS && mean(h.map(q => q.near)) >= C.POSE_MIN && near >= 0.5) out.push({ label: LEAN, p: mean(h.map(q => q.near)), key: 'pair' + k, a, b });
  }
  return out;
}
function cutOut(b) {   // a picture of one student, to put a name to a flag
  const c = document.createElement('canvas'), s = Math.max(b.w, Math.min(b.h, 1.2 * b.w)) * 1.3; c.width = c.height = 224;
  c.getContext('2d').drawImage(video, b.x + b.w / 2 - s / 2, b.y - 0.1 * s, s, s, 0, 0, 224, 224); return c;
}
const ORD = ['', '', '2nd', '3rd'];
// When most of the class turns away or gets up at the same moment, something happened in the room: somebody came in, or the test is over. Nobody is flagged for that.
// It counts only when at least 6 students are followed, so a small group is always checked one by one.
function mostTurned(now) {
  const near = fc.boxes.filter(b => b.norm && now - b.t < 20000 && !(b.lost && b.body && b.body.gone < 3)), far = fc.people.filter(p => p.norm && p.seen >= 5 && now - p.t < 60000 && !near.some(b => b.body === p));
  const all = near.map(b => b.hot || b.lost >= 3).concat(far.map(p => p.hot || p.gone >= 3));
  return all.length >= 6 && all.filter(Boolean).length > all.length / 2;
}
// After a flag a student is left alone for a while. The wait ends early, when the clip is complete, for a student who went back to work in between and now does it again.
const backToWork = (b, from) => { let t = 0, last = null; return (b.log || []).some(l => { if (l.t <= from || l.miss || (l.p || 0) >= 0.3 || Math.abs(l.dg || 0) > 10) { t = 0; last = null; return false; } if (last) t += l.t - last; last = l.t; return t >= 2000; }); };
const waitOver = (ago, now, list, C) => ago >= 1000 * C.FLAG_COOLDOWN_SECONDS || ago >= 1000 * C.CLIP_SECONDS_AFTER && list.some(b => backToWork(b, now - ago));
function flagStudents(f, list, key) {   // list: the student or the two students it is about
  if (mostTurned(performance.now())) return;
  if (!waitOver(Date.now() - (lastFlag[key] || 0), performance.now(), list, C)) return;
  const now = performance.now(), W = video.videoWidth || 1, at = 1 - mean(list.map(b => (b.x + b.w / 2) / W));   // the picture on screen is mirrored
  list.forEach(b => { b.signs = (b.signs || []).filter(q => now - q.t < 300000); b.signs.push({ t: now, s: f.label }); });
  const n = Math.max(...list.map(b => b.signs.length)), kinds = Math.max(...list.map(b => new Set(b.signs.map(q => q.s)).size));
  const note = `, ${at < 0.34 ? 'left side' : at > 0.66 ? 'right side' : 'middle'} of the screen${n > 1 ? `, ${ORD[n] || n + 'th'} sign in 5 minutes${kinds > 1 ? ' (' + kinds + ' different signs)' : ''}` : ''}`;
  raiseFlag(f.label, f.p, 'pose', null, { key, again: true, front: list[0].front || (M.faces ? cutOut(list[0]) : null), who: list.map(knownFace).find(Boolean), note });
  if (list.length > 1) list.forEach(b => { lastFlag['pose' + b.id] = Date.now(); });
}
// Has this student stood up? Somebody of the same size stands right at this place, with the head higher than the student's was, and nobody sits there any more.
const stood = (b, now) => (fc.tall || []).some(q => now - q.t < 4000 && q.w > 1.6 * b.w && q.w < 4.5 * b.w && Math.abs(q.x + q.w / 2 - b.x - b.w / 2) < 0.5 * (q.w + b.w) && q.y < b.y - 1.2 * b.h && q.y + q.h > b.y + 2 * b.h) && !(b.body && b.body.gone < 2 && now - b.body.t < 2500);
// A face has just disappeared: the people finder looks at that place soon. Is the student still there, turned away, or standing?
const vanished = (b, now) => b.norm && b.lost >= 2 && now - b.t < 16000 && now - (b.askAt || 0) > 1500;
// Is somebody right in front of this student: another student whose body, not whose head, is there, or somebody standing?
function inFront(b, now) {
  const x = b.x + b.w / 2, y = b.y + b.h / 2, inside = q => q.w > 2.2 * b.w && x > q.x + 0.04 * q.w && x < q.x + 0.96 * q.w && y > q.y && y < q.y + q.h;
  return (fc.tall || []).some(q => now - q.t < 5000 && inside(q) && q.w > 4.5 * b.w && y > q.y + 0.6 * q.w) || fc.people.some(q => q !== b.body && q.gone < 3 && now - q.t < 20000 && q.hdAt && now - q.hdAt.t < 5000 && inside(q) && q.hdAt.s > 2.2 * b.w && Math.hypot(q.hdAt.x - x, q.hdAt.y - y) > 0.8 * q.hdAt.s);
}
function addLook(b, l) {
  const q = b.body, k = q && q.gone < 3 && q.norm && q.log[q.log.length - 1];
  if (l.miss && k && l.t - k.t < 1500 && k.other) l.front = true;
  else if (l.miss && k && l.t - k.t < 1500) { l.body = q.p; l.bodyS = q.state; l.bodyD = q.d; l.bodyK = k.score; l.bodyB = k.back; }
  if (!l.miss && k && l.t - k.t < 1500 && !k.other) l.away = k.score;
  if (l.miss && b.x != null && (stood(b, l.t) || l.t - b.overAt < 2500)) { l.up = true; l.front = false; }
  else if (l.miss && l.body == null && !l.front && b.x != null && inFront(b, l.t)) l.front = true;
  b.log.push(l);
  while (b.log.length > 500 || l.t - b.log[0].t > 90000) b.log.shift();
  const f = judge(b, C);
  if (M.faces && b.state === 'Writing' && !l.miss && l.t - (b.frontAt || -1e9) > 5000) {   // keep a front view of this student, to put a name to a flag
    b.frontAt = l.t;
    const c = b.front || (b.front = document.createElement('canvas')), s = Math.max(b.w, b.h) * 2.4; c.width = c.height = 224;
    c.getContext('2d').drawImage(video, b.x + b.w / 2 - s / 2, b.y + b.h / 2 - s / 2, s, s, 0, 0, 224, 224);
  }
  if (!l.miss) judgePairs(fc.boxes, l.t, C, fc.pairs).forEach(q => flagStudents(q, [q.a, q.b], q.key));
  // two students facing each other get one flag together, not one each
  const both = Object.keys(fc.pairs).some(k => { const h = fc.pairs[k], z = h[h.length - 1]; return z && k.split('-').includes(String(b.id)) && l.t - z.t < 1500 && z.f >= C.FACING_MIN; });
  if (f && !both) flagStudents(f, [b], 'pose' + b.id);
}
function startTest() {
  const raised = test.flags; test.flags = 0;
  test.on = !test.on; test.since = 0; test.t0 = performance.now(); test.heard = []; test.fresh = 0; hud.pose = hud.mut = null;
  fc.boxes.forEach(b => { b.log = []; b.state = ''; b.hot = false; b.last = b.peek = b.home = b.norm = b.from = b.write = b.tall = b.sit = b.stands = b.overAt = null; b.lost = 0; b.peeks = []; b.signs = []; b.seen = []; b.name = b.named = null; });
  fc.pairs = {}; fc.phones = []; fc.people = []; fc.view = null;
  startLook(); startWear();   // the uniform and the haircut are not needed during a test: the memory is given back
  paintFaces();
  say(test.on ? `Test started. For the first ${C.TEST_LEARN_SECONDS || 10} seconds everyone should look to the front and then start writing, so it can learn how each student sits. It watches heads, eyes and phones, students leaning over or leaving their seat, and listens for muttering.` : `Test ended. ${raised ? plural(raised, 'flag') + ' to check in Review.' : 'No flags.'}`);
}
const byBody = now => fc.people.filter(p => p.state && p.gone < 3 && !(p.face && now - p.face.t < 9000 && !p.face.lost));   // followed by head and shoulders only
function testHUD(now) {
  const on = fc.boxes.filter(b => now - b.t < 9000 && b.state && !(b.lost && b.body)).concat(byBody(now)), bad = on.filter(b => b.hot).sort((a, b) => b.p - a.p)[0], ok = on.filter(b => b.state === 'Writing');
  hud.pose = !on.length ? { label: 'No student seen', p: 0 } : mostTurned(now) ? { label: 'Most of the class turned', p: 1 } : bad ? { label: bad.state, p: bad.p, hot: true }
    : ok.length ? { label: `Writing: ${ok.length}`, p: 1 - Math.max(...ok.map(b => b.p)) } : { label: 'Learning…', p: 0 };
  paintFaces();
}
function paintFaces() {   // a box around each student being watched: solid for a face, thinner for head and shoulders
  const el = document.getElementById('fboxes'); if (!el) return;
  const now = performance.now(), W = video.videoWidth || 16, H = video.videoHeight || 9;
  const on = test.on && !DEMO ? fc.boxes.filter(b => now - b.t < 9000 && b.state && !(b.lost && b.body)).map(b => ({ b, x: b.x - 0.15 * b.w, y: b.y - 0.15 * b.h, w: 1.3 * b.w, h: 1.3 * b.h })).concat(byBody(now).map(b => ({ b, far: true, x: b.hd ? b.hd.x - 0.5 * b.hd.s : b.x + 0.15 * b.w, y: b.hd ? b.hd.y - 0.6 * b.hd.s : b.y, w: b.hd ? b.hd.s : 0.7 * b.w, h: b.hd ? 1.2 * b.hd.s : 0.7 * b.w }))) : att.on && !DEMO && !look.st ? namesOver(now) : [];
  while (el.children.length < on.length) { const d = document.createElement('div'); d.appendChild(document.createElement('span')); el.appendChild(d); }
  while (el.children.length > on.length) el.lastChild.remove();
  on.forEach((q, i) => {
    const d = el.children[i], b = q.b;   // the picture on screen is mirrored
    d.style.left = 100 * (1 - (q.x + q.w) / W) + '%'; d.style.top = 100 * q.y / H + '%'; d.style.width = 100 * q.w / W + '%'; d.style.height = 100 * q.h / H + '%';
    d.className = (b.state === 'Learning' ? 'wait' : b.hot ? 'hot' : '') + (q.far ? ' far' : ''); d.firstChild.textContent = q.far && !b.hot ? '' : b.state;
  });
}

/* ---------------- Watching: faces, uniform, pose ---------------- */
async function tick() {
  if (ticking || !live.on || (!DEMO && video.readyState < 2)) return;
  ticking = true; tickN++;
  try {
    if (M.faces && !M.faces.taught && (DEMO || !look.st)) {   // while a student shows the haircut and the shoes, nobody else is looked for
      const top = best(await M.faces.predict(video));
      const someone = top.className !== C.NO_ONE_CLASS;
      hud.face = { label: someone ? top.className : 'No one in view', p: top.probability };
      if (att.on && !look.st) {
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
    if (DEMO && test.on) {
      const bad = demo.pose !== 'Writing';
      hud.pose = { label: bad ? demo.pose : `Writing: ${S.students.length}`, p: 0.86 + Math.random() * 0.11, hot: bad };
      if (!demo.mutter) hud.mut = { label: 'Quiet', p: 0.02 + Math.random() * 0.05 };
      if (!bad) test.since = 0;
      else if (!test.since) test.since = Date.now();
      else if (Date.now() - test.since >= C.POSE_SECONDS * 1000) { test.since = 0; raiseFlag(demo.pose, hud.pose.p, 'pose'); }
    }
    paintHUD();
  } catch (e) { console.warn(e); }
  ticking = false;
}
function startAtt() {
  att.session = nowHM() < C.AFTERNOON_FROM ? 'Morning' : 'Afternoon';
  att.seen = new Set(S.recs.filter(x => x.day === today() && x.type === 'attendance' && x.session === att.session).map(x => x.student_id));
  att.on = true; att.ask = false;
  say(att.session + ' attendance started. ' + (namesReady() && !look.wear && !look.hair && !look.feet ? 'Students look at the camera. Several at the same time are fine.' : 'Students face the camera one at a time.'));
}
const notSeen = () => S.students.filter(st => !att.seen.has(st.id));
async function endAtt(sure) {
  const left = notSeen();
  if (left.length && !sure) { att.ask = true; $('#toasts')?.replaceChildren(); return draw(); }
  att.on = false; att.ask = false;
  for (const st of left) {
    att.seen.add(st.id);
    await addRec({ day: today(), time: nowHM(), session: att.session, period: S.period, student_id: st.id, type: 'attendance', result: 'Absent' });
  }
  say(`${att.session} attendance ended. ${left.length ? plural(left.length, 'student') + ' marked absent.' : 'Everyone is here.'}`);
}
function stopAtt() {   // the camera was turned off in the middle: nobody is marked absent by accident
  const n = notSeen().length;
  att.on = false; att.ask = false;
  if (n) say(`${att.session} attendance stopped. ${plural(n, 'student')} not seen yet, and not marked absent. Start attendance again to go on.`, 'e');
}
async function markPresent(top) {
  const st = byName(top.className);
  if (!st) { if (!warned[top.className]) { warned[top.className] = 1; say(`Face class “${top.className}” doesn't match any student name. Check Students.`, 'e'); } return; }
  if (att.seen.has(st.id)) return;
  att.seen.add(st.id);
  const t = nowHM(), late = att.session === 'Morning' && t > C.LATE_AFTER;
  await addRec({ day: today(), time: t, session: att.session, period: S.period, student_id: st.id, type: 'attendance', result: late ? 'Late' : 'Present', confidence: Math.round(top.probability * 100) });
  say(`${first(st.id)}: ${late ? 'late' : 'present'}, ${hm(t)}`);
  lookAt(st, true);
}

/* ---------------- Flags ---------------- */
async function raiseFlag(label, prob, kind, how, o = {}) {
  const now = Date.now(), key = o.key || kind;   // each student has a separate waiting time for the camera flags
  if (!o.again && now - (lastFlag[key] || 0) < C.FLAG_COOLDOWN_SECONDS * 1000) return;
  lastFlag[key] = now;
  const t = nowHM(), day = today();
  let sid = null, guess = null;
  if (o.who) sid = o.who.id;
  else if (kind === 'pose' && M.faces) {
    try { const f = best(await M.faces.predict(o.front || video)); const st = byName(f.className); if (st && f.probability >= C.FACE_MIN) sid = st.id; } catch (e) {}
  }
  const clip = captureClip();   // the 10 seconds before are kept from this moment
  if (kind === 'mutter' || (DEMO && kind === 'sound')) guess = await guessVoice();   // laughing sounds too different from talking to know the voice
  if (guess?.teacher) return teacherTalks(key);
  if (o.guess && !sid && (!guess || o.guess.conf > guess.conf)) guess = o.guess;
  if (DEMO && kind === 'sound' && guess) guess.how = 'smiling';
  const text = () => `Possible: ${label.toLowerCase()}${how ? ' (' + how + ')' : ''}${sid ? ' (' + first(sid) + ')' : ''}${o.note || ''}${!sid && guess ? guess.how ? `, likely ${first(guess.id)} (${guess.how})` : ', voice sounds like ' + first(guess.id) + ' (' + guess.conf + '%)' : ''}, ${hm(t)}. Please check`, m = { t: text(), f: true, rec: true };
  S.msgs.push(m); if (S.msgs.length > 30) S.msgs.shift();
  toast(m.t, 'f');
  live.rec++; if (test.on) test.flags++;
  draw();
  const more = kind === 'mutter' && M.voices?.hear ? pause(4500).then(guessVoice) : null, blob = await clip, v2 = await more;
  live.rec = Math.max(0, live.rec - 1);
  m.rec = false;
  if (v2?.teacher) { S.msgs = S.msgs.filter(x => x !== m); test.flags = Math.max(0, test.flags - 1); return teacherTalks(key); }
  if (v2 && !sid && (!guess || v2.conf > guess.conf)) { guess = v2; m.t = text(); }
  let path = null, later = null;
  if (DEMO) path = 'demo';
  else if (blob) {
    path = `${day}/${now}-${kind}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
    let up;
    try { up = await db.storage.from('clips').upload(path, blob, { contentType: blob.type }); } catch (e) { up = { error: e }; }
    if (up.error) { if (offline(up.error)) later = { path, blob }; else say('Clip not saved: ' + up.error.message, 'e'); path = null; }
  }
  await addRec({ day, time: t, period: S.period, student_id: sid, type: 'flag', result: label, confidence: Math.round(prob * 100), clip_path: path, status: 'Pending', voice_guess: guess?.id ?? null, voice_conf: guess?.conf ?? null }, later);
  if (path) m.t += ' · 20-second clip saved';
  draw();
}

/* ---------------- Haircut, shoes and socks ---------------- */
// Right after attendance, or when a teacher picks a name, one student stands about 3 metres away and shows the front, a side, the back and the other side of the head. The shoes are looked at while the student turns, and the socks at the end.
// A network in a worker (models/look) looks at the head or at the feet, two times for each side, and the average counts.
// Nothing else about a person is guessed. Boy or girl and "excused" come from the Students page, and a covered head (turban, patka, scarf) is not judged.
const look = { wear: C.LOOK_UNIFORM !== false, hair: C.LOOK_HAIR !== false, feet: C.LOOK_FEET !== false, st: null, steps: [], i: 0, run: 0, size: 0, at: null, note: '', got: {}, early: [], front: [], skip: 0, done: {} };
const SHOW = {
  wear: 'Stand 3 metres away and look at the camera',
  front: 'Look at the camera',
  side: 'Turn to the side',
  back: 'Turn your back to the camera',
  other: 'Now show the other side',
  feet: 'Go 3 metres back and show your shoes and socks'
};
const LIFT = 'Lift the trouser leg a little';
// With the shoe check on, the student stands 3 metres away from the start: then nobody has to walk in between, and the shoes are looked at while the student turns
const lookText = (k = look.steps[look.i]) => k === 'front' && look.steps.includes('feet') && !look.steps.includes('wear') ? 'Stand 3 metres away and look at the camera' : k === 'feet' && look.early.length > 1 ? LIFT : SHOW[k];
const pause = ms => new Promise(r => setTimeout(r, ms));
async function loadLook(p) {   // the network works in its own worker, so that nothing else has to wait for it
  if (!p) throw new Error('off');
  if (!window.Worker || !window.DecompressionStream || !window.BigInt64Array) throw new Error('this browser is too old');
  const w = new Worker(new URL(p, location.href).href + 'worker.js'), open = new Map(); let n = 0;
  const end = e => { for (const q of open.values()) q.no(e); open.clear(); };
  w.onmessage = e => { const q = open.get(e.data.id); if (!q) return; open.delete(e.data.id); if (e.data.error) q.no(new Error(e.data.error)); else q.yes(e.data); };
  w.onerror = e => end(new Error(e.message || 'the haircut check stopped'));
  const ask = (m, files, ms) => new Promise((yes, no) => {
    const id = ++n, t = setTimeout(() => { open.delete(id); no(new Error('no answer')); }, ms);
    open.set(id, { yes: v => { clearTimeout(t); yes(v); }, no: v => { clearTimeout(t); no(v); } }); w.postMessage({ id, ...m }, files);
  });
  try {
    const start = await ask({}, [], 240000);
    return { limits: start.limits, see: d => ask({ data: d }, [d], 40000).then(a => a.found), close: () => { w.terminate(); end(new Error('closed')); } };
  } catch (e) { w.terminate(); throw e; }
}
const wantLook = () => (look.hair || look.feet) && !test.on;
function startLook() {   // loaded beside the rest. It takes a lot of memory, so it is closed when both checks are switched off and during a test
  if (!wantLook()) { if (look.st) lookStop(); if (M.look?.close) { M.look.close(); M.look = null; MS.look = null; draw(); } return; }
  if (DEMO || M.look || MS.look === 'loading') return;
  MS.look = 'loading'; draw();
  loadLook(C.MODELS.look).then(m => { if (wantLook()) { M.look = m; MS.look = 'ready'; } else { m.close(); MS.look = null; } }, e => { MS.look = 'not found'; console.warn('look', e); }).then(() => draw());
}
// A square cut out of the camera picture and made N wide. Outside the camera picture, its edge is repeated
const picOf = () => look.pic || video, picW = () => { const v = picOf(); return v.videoWidth || v.width; }, picH = () => { const v = picOf(); return v.videoHeight || v.height; };   // the camera, or a photo that a teacher has chosen
function lookCut(cx, cy, size, N = 512) {
  const k = N / size, W = picW(), H = picH(), x0 = cx - size / 2, y0 = cy - size / 2, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  const a = Math.max(0, x0), b = Math.max(0, y0), e = Math.min(W, x0 + size), f = Math.min(H, y0 + size); if (e - a < 8 || f - b < 8) return null;
  const X = (a - x0) * k, Y = (b - y0) * k, w = (e - a) * k, h = (f - b) * k; g.drawImage(picOf(), a, b, e - a, f - b, X, Y, w, h);
  const L = Math.ceil(X), T = Math.ceil(Y), R = Math.floor(X + w) - 1, B = Math.floor(Y + h) - 1;   // the last full lines of the camera picture
  if (L > 0) g.drawImage(c, L, 0, 1, N, 0, 0, L, N);
  if (R < N - 1) g.drawImage(c, R, 0, 1, N, R + 1, 0, N - R - 1, N);
  if (T > 0) g.drawImage(c, 0, T, N, 1, 0, 0, N, T);
  if (B < N - 1) g.drawImage(c, 0, B, N, 1, 0, B + 1, N, N - B - 1);
  return { canvas: c, x: x0, y: y0, size, data: () => g.getImageData(0, 0, N, N).data };
}
function lookPerson() {   // the person nearest to the camera, seen by the people finder
  if (!M.finder?.detect || (!look.pic && video.readyState < 2)) return null;
  // The finder works with square pictures. A wide picture squeezed into a square makes a standing person far too thin, and 4 in 10 people were not found. So the whole picture is put on a grey square instead
  const c = fc.lcv || (fc.lcv = document.createElement('canvas')), W = picW(), H = picH(), N = 896, k = N / Math.max(W, H), X = (N - W * k) / 2, Y = (N - H * k) / 2; if (c.width !== N) c.width = c.height = N;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#727272'; g.fillRect(0, 0, N, N); g.drawImage(picOf(), X, Y, W * k, H * k);
  return M.finder.detect(c).detections.filter(d => d.categories[0].categoryName === 'person' && d.categories[0].score >= 0.4).map(({ boundingBox: b }) => ({ x: (b.originX - X) / k, y: (b.originY - Y) / k, w: b.width / k, h: b.height / k }))
    .sort((a, b) => b.w * b.h - a.w * a.h)[0] || null;
}
function lookPlace(p, last) {   // the head of this person: x and y (its middle) and s (its height), found by the head and shoulders network from any side
  const find = cut => {
    if (!cut) return null;
    const d = cut.data(), x = new Float32Array(GROUP * BN * BN * 3); for (let i = 0, j = 0; i < d.length; i += 4) { x[j++] = d[i] / 127.5 - 1; x[j++] = d[i + 1] / 127.5 - 1; x[j++] = d[i + 2] / 127.5 - 1; }
    const u = tf.tidy(() => M.body.place(tf.tensor4d(x, [GROUP, BN, BN, 3])).dataSync()); return { x: cut.x + cut.size * (0.5 + u[5]), y: cut.y + cut.size * (0.5 + u[6]), s: cut.size * 2 ** (u[7] - 1.1), to: u[0] / (Math.hypot(u[0], u[1], u[2]) || 1), away: -u[2] / (Math.hypot(u[0], u[1], u[2]) || 1) };   // to: the head points to the left or to the right of the picture, away: away from the camera
  };
  if (M.body?.place) {
    const good = h => h && h.s > 0.12 * p.h && h.s < 1.3 * p.w && h.x > p.x && h.x < p.x + p.w && h.y > p.y - 0.1 * p.w && h.y < p.y + p.w;
    if (last) { const h = find(lookCut(last.x, last.y + FAR_PIC[1] * last.s, FAR_PIC[0] * last.s, BN)); if (good(h)) return h; }   // the head was here a moment ago
    const s = Math.max(p.w, 0.8 * Math.min(p.h, 1.2 * p.w)) * 1.25; let h = find(lookCut(p.x + p.w / 2, p.y + 0.4 * s, s, BN));
    for (let i = 0; h && i < 2; i++) {
      const o = h; h = find(lookCut(o.x, o.y + FAR_PIC[1] * o.s, FAR_PIC[0] * o.s, BN));
      if (h && Math.hypot(h.x - o.x, h.y - o.y) < 0.06 * h.s && Math.abs(Math.log(h.s / o.s)) < 0.07) break;   // the same place twice: this is the head
    }
    if (good(h)) return h;
  }
  const s = Math.min(0.45 * p.w, 0.5 * p.h); return { x: p.x + p.w / 2, y: p.y + 0.5 * s, s, to: 0, away: 0 };   // without that network: the top of the person
}
function lookHead(kind, again) {   // net: what the network gets, shot: what the teacher sees
  const t = performance.now(), p = again && look.who && t - look.whoAt < 2500 ? look.who : (look.whoAt = t, look.who = lookPerson()); if (!p) return null;   // on the same side, the head is followed from the last look
  const h = lookPlace(p, again && look.at); look.at = h;
  return { net: lookCut(h.x, h.y - 0.052 * h.s, 1.656 * h.s, 224), shot: lookCut(h.x, h.y + (kind === 'back' ? 0.3 : 0.12) * h.s, (kind === 'back' ? 2.6 : 2) * h.s) };
}
const LIKE = { front: v => v[0] + 0.6 * v[1], side: v => v[2] + 0.5 * (v[1] + v[3]), back: v => v[3] + 0.4 * v[2], other: v => v[2] + 0.5 * (v[1] + v[3]) };   // v: how much the picture looks like the front, half turned, a side, the back
const lookShown = (kind, v, h) => LIKE[kind](v) >= 0.55 || (v[0] < 0.3 && kind !== 'front' && (kind === 'back' ? h.away > 0.6 : Math.abs(h.to) > 0.85));   // or the network that finds the head is sure where it points
const HEAD_ASKS = { front: ['ears', 'fringe', 'eyes', 'special', 'open', 'colour'], side: ['ears', 'special', 'open', 'colour'], back: ['collar', 'special', 'open', 'colour'], other: ['ears', 'special', 'open', 'colour'] };   // what each side is asked about
const lookMean = l => { const o = {}; for (const k in l[0]) o[k] = Array.isArray(l[0][k]) ? l[0][k].map((_, i) => l.reduce((a, r) => a + r[k][i], 0) / l.length) : l.reduce((a, r) => a + r[k], 0) / l.length; return o; };
const lookGrade = (p, [a, b]) => p < a ? 0.5 * p / a : p < b ? 0.5 + 0.25 * (p - a) / (b - a) : 0.75 + 0.25 * (p - b) / Math.max(0.001, 1 - b);   // a: from here on it is flagged, b: from here on it is certain (0.75)
function headAnswer(kind, looks) {
  const m = lookMean(looks.map(l => l.r)), L = M.look.limits, p = {}; for (const q of HEAD_ASKS[kind]) p[q] = lookGrade(m[q], L[(kind === 'other' ? 'side' : kind) + '.' + q] || L[q]);
  return { p, looks, hat: m.hat, covered: kind !== 'back' && m.hat >= (look.got.front?.hat < 0.2 ? 0.75 : L.hat), shot: looks[looks.length >> 1].shot };   // a hat can be seen from the front as well: with a clearly bare head there, a side has to be very sure
}
const lookEnough = a => {   // LOOK_TIMES looks. a: the answers of each look. If they differ a lot, the student was still moving: up to two more
  const n = a.length; return n >= C.LOOK_TIMES + 2 || (n >= C.LOOK_TIMES && Object.keys(a[0]).every(q => Math.max(...a.map(p => p[q])) - Math.min(...a.map(p => p[q])) < 0.2));
};
async function showHead(kind, going) {   // waits until this side of the head is really seen, and looks two to four times
  const t0 = performance.now(), seen = kind === 'front' ? [...look.front] : [], near = []; if (kind !== 'front') await lookEarly(going);
  while (going() && performance.now() - t0 < 1000 * C.LOOK_STEP_SECONDS) {
    await pause(60);
    if (!going()) return null;
    const c = lookHead(kind, seen.length > 0); if (!c?.net || !c.shot) { lookNote('Nobody is in the picture'); continue; }
    if (look.at.s < C.LOOK_NEAR) { lookNote('Come a little closer', true); continue; }
    const close = closeCut(kind, look.at, seen.length), r = await M.look.see(c.net.data().buffer), like = LIKE[kind](r.view), now = { r, shot: c.shot.canvas, net: c.net, close, n: seen.length }; if (!going()) return null;
    if (r.head < M.look.limits.headSeen) { lookNote('The whole head has to be in the picture'); continue; }
    if (!lookShown(kind, r.view, look.at)) { if (like > 0.3) near.push(now); lookNote(SHOW[kind]); continue; }
    if (kind === 'other' && look.at.to * look.side > 0.25) { near.push(now); lookNote(SHOW.other, true); continue; }   // still the same side as before
    if (kind === 'side') look.side = look.at.to;
    lookNote('Stand still for a moment'); seen.push(now); if (lookEnough(seen.map(x => headAnswer(kind, [x]).p))) break;
  }
  return seen.length || near.length ? headAnswer(kind, seen.length ? seen : near) : null;   // near: almost the right side
}
function feetAnswer(looks) {
  const L = M.look.limits, m = lookMean(looks.map(l => l.r)), [black, other, bare] = m.shoe, wrong = lookGrade(1 - black, L.shoes), sock = lookGrade((m.sock[1] + m.sock[2]) / Math.max(0.01, 1 - m.sock[3]), L.socks), hidden = m.sock[3] > 0.5, none = m.sock[2] > m.sock[1];
  return { p: { shoes: bare > other ? 0 : wrong, open: bare > other ? wrong : 0, socks: hidden || none ? 0 : sock, none: hidden || !none ? 0 : sock }, socks: !hidden ? 'seen' : m.dark > 0.5 ? 'same' : 'hidden', shot: looks[looks.length >> 1].shot };
}
async function feetLook() {   // one look at the shoes and socks. why: what is missing in the picture
  const p = lookPerson(), H = video.videoHeight;
  if (!p || p.y + p.h > 0.985 * H || p.h < 0.4 * H) return { why: p && p.h >= 0.4 * H ? 'The feet are not in the picture yet' : 'The whole body has to be in the picture' };
  const x = p.x + p.w / 2, y = p.y + p.h, net = lookCut(x, y - 0.15 * p.h, 0.33 * p.h, 224), legs = lookCut(x, y - 0.24 * p.h, 0.56 * p.h);   // legs: the picture for the teacher
  if (!net || !legs) return { why: '' };
  const r = await M.look.see(net.data().buffer); return { r, shot: legs.canvas, why: r.feet < M.look.limits.feetSeen ? 'The feet are not in the picture yet' : '' };   // something can hide them
}
async function lookEarly(going) {   // the 0.8 seconds that a student needs to turn are used for a look at the shoes, if the whole body is in the picture
  const t = performance.now(); await pause(200);
  if (going() && look.steps.includes('feet') && look.early.length < C.LOOK_TIMES) { const f = await feetLook(); if (f.r && !f.why) look.early.push(f); }
  await pause(Math.max(0, 800 - (performance.now() - t)));
}
async function showFeet(going) {
  const t0 = performance.now(), faint = [], all = [...look.early], early = all.length > 1 ? feetAnswer(all) : null; let seen = [], last = early, n = 0, asked = early ? 1 : 0;
  if (early && (early.socks === 'seen' || Math.max(early.p.shoes, early.p.open) >= 0.75)) return early;   // the socks were seen already (a skirt or shorts, for example), or the shoes are certainly wrong
  while (going() && performance.now() - t0 < 2000 * C.LOOK_STEP_SECONDS) {
    await pause(n++ ? 80 : early ? 1200 : 1500);
    if (!going()) return null;
    const f = await feetLook(); if (!going()) return null;
    if (!f.r) { if (f.why) lookNote(f.why, n > 8); continue; }
    if (f.why) { faint.push(f); lookNote(f.why, faint.length > 5); continue; }
    lookNote('Stand still for a moment'); seen.push(f); all.push(f);
    if (!lookEnough(seen.map(x => feetAnswer([x]).p))) continue;
    const a = feetAnswer(seen);
    const { shoes, open } = feetAnswer(all).p; last = { ...a, p: { ...a.p, shoes, open } };   // the shoes: every look so far. The socks: only the last ones, with the trouser leg lifted
    if (Math.max(shoes, open) >= 0.75 || last.socks === 'seen') return last;   // wrong shoes are certain already
    if (last.socks === 'same' && asked) return last;   // black socks look like black trousers: only socks of another colour can be noticed
    asked++; seen = []; lookNote(LIFT, true); await pause(1200);
  }
  if (last || seen.length) return last || feetAnswer(seen);
  const best = faint.sort((a, b) => b.r.feet - a.r.feet).slice(0, C.LOOK_TIMES); return best.length && best[0].r.feet > 0.15 ? feetAnswer(best) : null;   // feet that are hard to see
}
async function demoLook(st) {   // the demo acts it out with drawn pictures
  const w = window.DEMO_LOOK(st, demo.look, look); demo.look = null;
  for (const [kind, list, pic] of w) await lookFlag(st, kind, list, pic);
  if (!w.length) toast(`${first(st.id)}: haircut, shoes and socks fine.`);
}
function lookNote(t, aloud) { if (look.note === t) return; look.note = t; const el = document.getElementById('looknote'); if (el) el.textContent = t; if (aloud && look.told !== t) { look.told = t; lookSay(t); } }
async function lookAt(st, auto) {   // the whole check of one student. auto: right after attendance, once a day
  if (look.st || !live.on || test.on || (!DEMO && !M.look && !wearReady(st)) || (auto && look.done[st.id] === today())) return;
  const steps = [...(wearReady(st) ? ['wear'] : []), ...((DEMO || M.look) && look.hair && !st.hair_ok ? ['front', 'side', 'back', 'other'] : []), ...((DEMO || M.look) && look.feet ? ['feet'] : [])]; if (!steps.length) return;
  if (!DEMO && !M.finder?.detect) return say('This check needs the People model.', 'e');
  const run = ++look.run; let step = 0; const going = () => look.run === run && live.on && look.skip !== step;
  Object.assign(look, { st, steps, i: 0, got: {}, early: [], front: [], asks: [], side: 0, note: '', told: '', at: null, skip: 0 });
  try {
    for (; look.i < steps.length; look.i++) {
      const k = steps[look.i], ready = k === 'front' && frontReady() ? headAnswer('front', look.front) : null; look.note = ''; step = look.i + 1; if (!ready) { draw(); lookSay(lookText(k)); }
      if (DEMO) { look.early.push(0); await pause(1100); if (look.run !== run) return; if (k === 'wear') await wearResult(st, { result: demo.uni, p: 0.84 + Math.random() * 0.12, also: [] }); continue; }
      if (k === 'feet' && !look.got.front) { const c = lookHead('front'); if (c?.shot) look.got.face = { shot: c.shot.canvas }; }   // only the shoes are checked: the face is kept for the picture
      look.got[k] = ready || (k === 'wear' ? await showWear(st, going) : k === 'feet' ? await showFeet(going) : await showHead(k, going));
      if (look.got[k]?.looks) look.asks.push(askSecond(k, st, look.got[k]));   // in the background
      if (k === 'wear' && look.run === run && live.on && look.skip !== step) await wearResult(st, look.got.wear);
      if (look.run !== run || !live.on) return;
      if (look.skip === step) { steps[look.i] = '-'; delete look.got[k]; }   // skipped by the teacher
      if (look.got[k]?.covered) { look.i = steps.includes('feet') ? steps.length - 2 : steps.length; look.got = { covered: true, face: { shot: look.got[k].shot } }; }   // the head is covered: only the shoes and socks are left
    }
    const got = look.got, asks = look.asks; look.st = null; look.done[st.id] = today(); draw(); lookSay('Thank you');   // the next student can come
    if (DEMO) return demoLook(st);
    await Promise.all(asks); await lookFlags(st, got, steps);
  } catch (e) { console.warn('look', e); say(`${first(st.id)}: the check stopped. Try again.`, 'e'); }
  finally { if (look.run === run && look.st) { look.st = null; draw(); } }
}
function lookSay(t) {   // a student who faces away cannot read the screen
  if (DEMO || C.LOOK_VOICE === false || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-IN'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
}
function lookStop() { look.run++; look.st = null; look.note = ''; draw(); }
// What counts, for whom, and the words for the flag. Each one comes with a number from 0 to 1; from 0.5 on it is flagged, and under LOOK_SURE the flag says "please look"
const HAIR_RULES = [['ears', 'Boy', 'hair over the ears'], ['fringe', 'Boy', 'fringe on the eyebrows'], ['collar', 'Boy', 'hair on the collar'], ['special', 'Boy', 'special haircut'], ['eyes', 'Girl', 'fringe over the eyes'], ['open', 'Girl', 'long hair not tied'], ['colour', '', 'coloured hair']];
const FEET_RULES = [['shoes', 'shoes not black'], ['open', 'no closed shoes'], ['socks', 'socks not black'], ['none', 'no socks']];
// The teacher knows better: what was marked "Wrong" for this student in the last week is not flagged again, unless the app is clearly surer now.
// Shoes and socks can be others every day, so for them this counts only after a "please look"
function lookTold(st, kind, t, sure) {
  const c = Math.max(0, ...S.recs.filter(x => x.student_id === st.id && x.status === 'Wrong' && isLook(x) && x.day > addDays(today(), -7) && x.result.startsWith(kind) && x.result.includes(t)).map(x => x.confidence / 100));
  return c > 0 && (kind === HAIRCUT || c < C.LOOK_SURE) && sure < c + 0.1;
}
// The class teaches the app as well: a reason that was marked "Wrong" more often than "Correct" in the last 30 days needs a surer answer, step by step up to 70%
function lookNeed(kind, t) {
  let d = 0; for (const x of S.recs) if (isLook(x) && x.day > addDays(today(), -30) && x.result.startsWith(kind) && x.result.includes(t)) d += x.status === 'Wrong' ? 1 : x.status === 'Correct' ? -1 : 0;
  return 0.5 + 0.05 * Math.min(4, Math.max(0, d - 1));
}
function lookWrong(st, got, steps) {
  const hair = [], feet = [], sides = ['front', 'side', 'back', 'other'].filter(k => steps.includes(k));
  if (!got.covered && sides.length) {
    const seen = sides.filter(k => got[k]);
    for (const k of sides) if (!got[k]) hair.push({ t: `the ${k === 'other' ? 'other side' : k} was not shown`, sure: 0.6, k });
    for (const [q, who_, t] of HAIR_RULES) {
      if (who_ && who_ !== st.rule) continue;
      const v = seen.filter(k => got[k].p?.[q] != null).map(k => ({ k, p: got[k].p[q] })).sort((a, b) => b.p - a.p).filter((x, i, l) => q !== 'special' || !/side|other/.test(x.k) || l.findIndex(y => /side|other/.test(y.k)) === i); if (!v.length) continue;   // special: of the two sides, the clearer one counts
      const n = q === 'open' ? v.length : Math.min(2, v.length), all = v.slice(0, n).reduce((a, x) => a + x.p, 0) / n, sure = q === 'special' ? Math.min(0.7, all) : all;   // seen from several sides: the average of the two clearest, for open hair of all. A special haircut is never certain
      if (sure >= lookNeed(HAIRCUT, t) && !lookTold(st, HAIRCUT, t, sure)) hair.push({ t, sure, k: v[0].k });
    }
  }
  if (steps.includes('feet')) {
    const r = got.feet;
    if (!r) feet.push({ t: 'not shown', sure: 0.9, k: 'feet' });
    else {
      for (const [q, t] of FEET_RULES) if ((r.p[q] || 0) >= lookNeed(FEET, t) && !lookTold(st, FEET, t, r.p[q])) feet.push({ t, sure: r.p[q], k: 'feet' });
      if (r.socks === 'hidden' && !feet.length) feet.push({ t: 'socks not shown', sure: 0.6, k: 'feet' });
    }
  }
  const by = (a, b) => b.sure - a.sure; return { hair: hair.sort(by), feet: feet.sort(by) };
}
function lookPicture(got, k) {   // the face next to the side that shows it, so that the teacher sees who and what
  const a = got.front?.shot || got.face?.shot || got.side?.shot || null, b = got[k]?.shot || null, two = a && b && a !== b ? [a, b] : [b || a].filter(Boolean); if (!two.length) return null;
  const c = document.createElement('canvas'); c.width = 512 * two.length; c.height = 512; two.forEach((s, i) => c.getContext('2d').drawImage(s, 512 * i, 0));
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}
async function lookFlags(st, got, steps) {
  const w = lookWrong(st, got, steps);
  if (got.covered) say(`${first(st.id)}: the head looks covered, so the haircut was not checked.`);
  for (const [kind, list] of [[HAIRCUT, w.hair], [FEET, w.feet]]) if (list.length) await lookFlag(st, kind, list, await lookPicture(got, list[0].k));
  if (!w.hair.length && !w.feet.length && (got.front || got.feet)) toast(`${first(st.id)}: ${[steps.includes('front') && !got.covered && 'haircut', steps.includes('feet') && 'shoes and socks'].filter(Boolean).join(', ')} fine.`);
}
async function lookFlag(st, kind, list, blob) {   // one flag a day for the haircut and one for the shoes and socks, every day until it is right
  const day = today(), t = nowHM(), sure = Math.max(...list.map(b => b.sure)), what = `${kind}: ${sure < C.LOOK_SURE ? 'please look, ' : ''}${list.map(b => b.t).join(', ')}`;
  if (S.recs.some(x => x.day === day && x.student_id === st.id && isLook(x) && x.result.startsWith(kind))) return;
  const m = { t: `${first(st.id)} · ${what}, ${hm(t)}. Please check`, f: true }; S.msgs.push(m); if (S.msgs.length > 30) S.msgs.shift(); toast(m.t, 'f');
  let path = null, later = null;
  if (blob && !DEMO) {
    path = `${day}/${Date.now()}-look.jpg`; let up;
    try { up = await db.storage.from('clips').upload(path, blob, { contentType: 'image/jpeg' }); } catch (e) { up = { error: e }; }
    if (up.error) { if (offline(up.error)) later = { path, blob }; else say('Picture not saved: ' + up.error.message, 'e'); path = null; }
  }
  await addRec({ day, time: t, period: S.period, student_id: st.id, type: 'flag', result: what, confidence: Math.round(100 * sure), clip_path: DEMO ? 'demo' : path, status: 'Pending', voice_guess: null, voice_conf: null, ...(DEMO ? { pic: blob } : {}) }, later);
  draw();
}
// The picture of a student is kept only until a teacher has looked at the flag
async function dropPicture(x, quiet) {
  const no = t => { if (!quiet) say('The picture could not be deleted' + t, 'e'); };
  if (!isPicture(x)) return;
  if (x.pic) { Object.assign(x, { pic: null, clip_path: null }); await db.from('records').update({ pic: null, clip_path: null }).eq('id', x.id); return; }   // the demo's drawn picture
  const box = db.storage.from('clips'), r = await box.remove([x.clip_path]); if (r.error) return no(': ' + r.error.message);
  if (!r.data?.length && !(await box.createSignedUrl(x.clip_path, 60)).error) return no('. The class teacher has to run supabase-update.sql once in Supabase.');   // still there: the database did not allow it
  const u = await db.from('records').update({ clip_path: null }).eq('id', x.id).select().single(); if (!u.error) Object.assign(x, u.data);
}
async function tidyPictures() {   // a picture that could not be deleted when its flag was marked (no internet, for example) is deleted at the next sign-in
  if (DEMO || !S.me) return;
  for (const x of S.recs.filter(y => y.status !== 'Pending' && isLook(y) && isPicture(y) && canReview(y)).slice(0, 30)) await dropPicture(x, true);
}
const picUrls = new Map();
async function fillPictures() {   // pictures in the review list are fetched with a link that works for ten minutes
  for (const el of document.querySelectorAll('img[data-pic]:not([src])')) {
    const x = S.recs.find(y => y.id === +el.dataset.pic); if (!x) continue;
    if (x.pic) { el.src = x.pic; continue; }
    let u = picUrls.get(x.clip_path);
    if (!u || Date.now() - u.t > 500000) { const r = await db.storage.from('clips').createSignedUrl(x.clip_path, 600); if (r.error) { el.alt = 'The picture could not be opened'; continue; } u = { t: Date.now(), url: r.data.signedUrl }; picUrls.set(x.clip_path, u); }
    el.src = u.url;
  }
}

/* ---------------- Names and uniform: learned from a few photos ---------------- */
// A ready-made network (models/known-faces) turns a face into 512 numbers. Two photos of the same person give nearly the same numbers, so a few photos of each student are enough.
// The uniform is learned in the same way from photos of the full uniform. Only these numbers are kept, in the own database (table "samples"). The photos themselves are not kept anywhere.
const taught = { ok: null, rows: [], faces: new Map(), busy: 0, note: null };   // ok: false when the database does not have the table yet
const tableMissing = e => /samples|schema cache|does not exist/i.test(e?.message || '') && !offline(e);
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const len1 = a => { const n = Math.sqrt(dot(a, a)) || 1; return a.map(q => q / n); };
const meanFace = l => len1(l.reduce((a, v) => { for (let i = 0; i < a.length; i++) a[i] += v[i]; return a; }, new Float32Array(l[0].length)));   // the average of several faces
const pack = v => { const m = Math.max(...v.map(Math.abs)) || 1, b = Int8Array.from(v, q => Math.round(q / m * 127)); return btoa(String.fromCharCode(...new Uint8Array(b.buffer))); };   // numbers to text, one byte each
const unpack = t => { const s = atob(t), a = new Float32Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) << 24 >> 24; return len1(a); };
async function loadSamples() {
  const r = await db.from('samples').select('id, kind, student_id, label, data').order('id').range(0, 4999);
  if (r.error) { if (tableMissing(r.error)) taught.ok = false; else console.warn('samples', r.error); return; }
  taught.ok = true; taught.rows = r.data; sortSamples();
}
function sortSamples() {   // the average face of each student, and what the uniform is
  taught.faces = new Map();
  for (const x of taught.rows) if (x.kind === 'face' && x.data.startsWith('g1:') && S.students.some(s => s.id === x.student_id)) { const v = unpack(x.data.slice(3)); if (v.length === 512) (taught.faces.get(x.student_id) || taught.faces.set(x.student_id, { all: [] }).get(x.student_id)).all.push(v); }
  for (const k of taught.faces.values()) k.mean = meanFace(k.all);
  sortWear(); sortVoices();
}
async function helper(p, what) {   // a network that works in its own worker, so that nothing else has to wait for it
  if (!p) throw new Error('off');
  if (!window.Worker || !window.DecompressionStream || !window.BigInt64Array) throw new Error('this browser is too old');
  const w = new Worker(new URL(p, location.href).href + 'worker.js'), open = new Map(); let n = 0;
  const end = e => { for (const q of open.values()) q.no(e); open.clear(); };
  w.onmessage = e => { const q = open.get(e.data.id); if (!q) return; open.delete(e.data.id); if (e.data.error) q.no(new Error(e.data.error)); else q.yes(e.data); };
  w.onerror = e => end(new Error(e.message || `the ${what} stopped`));
  const ask = (m, files, ms) => new Promise((yes, no) => {
    const id = ++n, t = setTimeout(() => { open.delete(id); no(new Error('no answer')); }, ms);
    open.set(id, { yes: v => { clearTimeout(t); yes(v); }, no: v => { clearTimeout(t); no(v); } }); w.postMessage({ id, ...m }, files);
  });
  try { return { ms: (await ask({}, [], 180000)).ms, ask }; } catch (e) { w.terminate(); throw e; }
}
async function loadWho(p) { const w = await helper(p, 'face network'); return { ms: w.ms, see: d => w.ask({ data: d }, [d], 20000).then(a => a.found[0]) }; }
// The face is cut out so that the eyes, the nose and the mouth are always at the same place of a picture of 112 x 112 spots
const FIVE = [[33, 133], [362, 263], [1], [61], [291]], FIT = [[38.2946, 51.6963], [73.5318, 51.5014], [56.0252, 71.7366], [41.5493, 92.3655], [70.7299, 92.2041]];
function faceStraight(src, pts, w, h) {   // src: the picture (w x h) in which the face points pts were found. wide: how many spots the eyes are apart in it
  const p = FIVE.map(l => [l.reduce((a, i) => a + pts[i].x * w, 0) / l.length, l.reduce((a, i) => a + pts[i].y * h, 0) / l.length]), m = [0, 1].map(k => mean(p.map(q => q[k]))), M_ = [0, 1].map(k => mean(FIT.map(q => q[k])));
  let v = 0, a = 0, b = 0; p.forEach((q, i) => { const x = q[0] - m[0], y = q[1] - m[1], X = FIT[i][0] - M_[0], Y = FIT[i][1] - M_[1]; v += x * x + y * y; a += x * X + y * Y; b += x * Y - y * X; }); a /= v; b /= v;
  const k = Math.hypot(a, b), size = 112 * 1.5 / k, z = Math.min(1, 224 * 1.5 / size), x0 = m[0] - size / 2, y0 = m[1] - size / 2;   // first the part around the face, made smaller in one go, then turned: this keeps the picture clean
  const c = taught.cv || (taught.cv = document.createElement('canvas')), o = taught.cv2 || (taught.cv2 = Object.assign(document.createElement('canvas'), { width: 112, height: 112 })); c.width = c.height = Math.max(2, Math.round(size * z));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.width); g.drawImage(src, -x0 * z, -y0 * z, w * z, h * z);
  const q = o.getContext('2d', { willReadFrequently: true }); q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, 112, 112); q.imageSmoothingQuality = 'high';
  const A = a / z, B = b / z, u = (m[0] - x0) * z, t = (m[1] - y0) * z; q.setTransform(A, B, -B, A, M_[0] - A * u + B * t, M_[1] - B * u - A * t); q.drawImage(c, 0, 0);
  return { data: q.getImageData(0, 0, 112, 112).data, wide: Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) };
}
function nameOf(v) {   // whose face is it? p: how sure, from how alike it is to this student's average face, and how much more than to anybody else's
  let id = null, s = -1, other = 0.25; for (const [k, f] of taught.faces) { const q = dot(v, f.mean); if (q > s) { other = Math.max(other, s); s = q; id = k; } else other = Math.max(other, q); }
  return id === null ? null : { id, s, p: Math.min(0.99, sigmoid(18.21 * s + 19.77 * (s - other) - 9.24)) };
}
const namesReady = () => !DEMO && !!M.who?.see && taught.faces.size > 0;
async function nameFace(b, cv, pts, now) {   // b: a face near the camera (fc.boxes). The last looks at the same face are put together
  if (taught.busy > 1) return;
  const c = faceStraight(cv, pts, cv.width, cv.height); if (c.wide < C.FACE_PIXELS) { b.small = now; return; }
  taught.busy++;
  try {
    const v = await M.who.see(c.data.buffer), old = (b.seen || []).filter(q => now - q.t < (test.on ? 80000 : 4000)).slice(-4);
    b.seen = old.length >= 2 && dot(meanFace(old.map(q => q.v)), v) < 0.2 ? [{ t: now, v }] : old.concat({ t: now, v });   // quite another face: somebody else sits here now
    const n = nameOf(meanFace(b.seen.map(q => q.v))); b.name = n && { ...n, n: b.seen.length, t: now }; attFace(b);
  } catch (e) { console.warn('face', e); if (/stopped|no answer/.test(e.message)) { M.who = null; MS.faces = 'not found'; draw(); } }
  taught.busy--;
}
function attFace(b) {   // three looks at the same face, and sure enough: this student is here
  const n = b.name; hud.face = n && n.p >= 0.5 ? { label: nm(n.id), p: n.p } : { label: 'A face, but nobody we know', p: n ? 1 - n.p : 0.5 }; taught.at = performance.now(); paintHUD(); paintFaces();
  if (att.on && !look.st && n && n.n >= C.FACE_LOOKS && n.p >= C.FACE_MIN && !att.seen.has(n.id)) markPresent({ className: nm(n.id), probability: n.p });
}
const knownFace = b => b?.name && b.name.n >= 2 && b.name.p >= C.FACE_MIN ? b.name : null;   // the name of a face that has been looked at, when it is sure enough
const likely = (b, how) => { const n = knownFace(b); return n ? { id: n.id, conf: Math.round(100 * n.p), how } : null; };
async function facePicture(src) {   // the same for one still picture. Returns the biggest face, its numbers and its name
  if (!M.facecheck?.lm || !M.who?.see) return null;
  const w = src.videoWidth || src.width, h = src.videoHeight || src.height, r = M.facecheck.lm.detect(src), l = (r.faceLandmarks || []).map(p => ({ p, w: Math.max(...p.map(q => q.x)) - Math.min(...p.map(q => q.x)) })).sort((a, b) => b.w - a.w);
  if (!l.length) return null;
  const c = faceStraight(src, l[0].p, w, h), v = await M.who.see(c.data.buffer); return { v, wide: c.wide, many: l.length > 1 && l[1].w > 0.6 * l[0].w, name: taught.faces.size ? nameOf(v) : null };
}
// ---- Learning from photos. On the Students page the teacher picks photos from the computer, or lets the camera look for a few seconds
const TEACH_FACE = [['Look at the camera', 2], ['Turn your head a little to the left', 2], ['Now a little to the right', 2], ['Look down a little', 1], ['Look at the camera and smile', 1]];
async function needFaces() {   // the two networks for faces, loaded the first time they are needed
  if (!M.facecheck?.lm) { MS.facecheck = 'loading'; M.facecheck = await loadFaceCheck(C.MODELS.facecheck); MS.facecheck = 'ready'; }
  if (!M.who?.see) { M.who = await loadWho(C.MODELS.who); MS.faces = 'ready'; }
}
async function photoCanvas(file, most = 1600) {   // a photo as a canvas, the right way up, at most this many spots wide or high
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, most / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); b.close(); return c;
}
async function faceIn(c) {   // the face in a photo. A small face (a photo of the whole person) is looked for in parts of the photo
  let r = await facePicture(c); if (r) return r;
  const w = c.width, h = c.height, s = Math.min(w, h), p = document.createElement('canvas'); p.width = p.height = 640; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const z of [0.6, 0.38]) for (const fy of [0, 0.3, 0.6]) for (const fx of [0.5, 0.15, 0.85]) {
    const k = s * z, x = fx * (w - k), y = Math.min(h - k, fy * h); g.drawImage(c, x, y, k, k, 0, 0, 640, 640); r = await facePicture(p); if (r && r.wide * k / 640 >= C.FACE_PIXELS) return { ...r, wide: r.wide * k / 640 };
  }
  return null;
}
async function saveSamples(list) {   // list: { kind, student_id, label, data }
  const out = []; for (let i = 0; i < list.length; i += 50) { const r = await db.from('samples').insert(list.slice(i, i + 50)).select('id, kind, student_id, label, data'); if (r.error) { if (tableMissing(r.error)) taught.ok = false; throw r.error; } out.push(...r.data); }
  taught.ok = true; taught.rows.push(...out); sortSamples(); return out.length;
}
function goodFaces(id, got) {   // photos of somebody else are left out: every photo must be like most of the others
  const old = taught.faces.get(id)?.all || [], all = [...old, ...got.map(g => g.v)], bad = [], ok = [];
  for (const g of got) {
    const near = all.filter(v => v !== g.v).map(v => dot(v, g.v)).sort((a, b) => b - a), other = [...taught.faces].filter(([k]) => k !== id).map(([k, f]) => [k, dot(f.mean, g.v)]).sort((a, b) => b[1] - a[1])[0];
    if (near.length >= 2 && near[Math.floor(near.length / 2)] < 0.25) bad.push([g, 'does not look like the other photos']); else if (other && other[1] > 0.5 && (!near.length || other[1] > near[0])) bad.push([g, `looks like ${first(other[0])}`]); else ok.push(g);
  }
  return { ok, bad };
}
const teach = { kind: null, id: null, run: 0, busy: '', log: [], own: null, who: '', what: '' };
const WEARS = [['', 'Everyone'], ['Boy', 'Boys'], ['Girl', 'Girls']], wears = k => (WEARS.find(w => w[0] === (k || '')) || WEARS[0])[1];
const faceCount = id => taught.faces.get(id)?.all.length || 0;
function openTeach(kind, id) {
  Object.assign(teach, { kind, id, busy: '', log: [], what: C.FULL_UNIFORM_CLASS, who: '' }); teach.run++;
  $('#clipT').textContent = kind === 'face' ? 'Face photos of ' + nm(id) : kind === 'voice' ? (typeof id === 'string' ? 'Voice of a teacher' : 'Voice of ' + nm(id)) : 'Uniform photos'; $('#clipS').textContent = kind === 'face' ? 'So that attendance knows this student' : kind === 'voice' ? 'So that the app can tell who talked' : 'So that the app knows your uniform';
  paintTeach(); $('#clip').classList.add('on'); if (modal !== 'clip') pushModal('clip');
}
function teachStop() { teach.run++; teach.busy = ''; if (teach.own) { teach.own.getTracks().forEach(t => t.stop()); teach.own = null; } }
function paintTeach() {
  const body = $('#clipBody'); if (!body || body.querySelector('#teachV, .readit')) return;   // while the camera is looking, only the text over the picture changes
  if (teach.kind === 'voice') return paintVoice(body);
  const face = teach.kind === 'face', n = face ? faceCount(teach.id) : 0, off = teach.busy ? 'disabled' : '', rows = face ? [] : uniformCounts();
  body.innerHTML = `<div class="teach">
    ${taught.ok === false ? `<div class="alert w">${ic('alert')}<div>The database is not ready for this yet. Run supabase-update.sql once in Supabase (SQL Editor), then reload this page.</div></div>` : ''}
    <p>${face ? (n ? `<b>${plural(n, 'photo')} learned.</b> ${n < 5 ? 'A few more make it surer: 5 to 10 are best.' : 'That is enough.'}` : 'No photos yet. 5 to 10 are best.') : 'Best: 5 to 10 photos of the full uniform, of different students. The whole body, from the front, about 3 metres away. Then 2 or 3 photos with each thing missing.'}</p>
    ${face ? '<p class="mut">From the front, a little to each side, in different light. If the student wears glasses: some with, some without. Only this student in the photo.</p>' : `<div class="row"><label>Who wears it <select id="tw">${WEARS.map(([k, t]) => `<option value="${k}" ${k === teach.who ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>In the photos <select id="tm">${[C.FULL_UNIFORM_CLASS, ...UNI_MISSES].map(t => `<option ${t === teach.what ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>`}
    <div class="row"><button class="b1" data-a="tfiles" ${off || (taught.ok === false ? 'disabled' : '')}>${ic('plus')}Choose photos</button><button data-a="tcam" ${off || (taught.ok === false ? 'disabled' : '')}>${ic('cam')}Use the camera</button>${face && n ? `<button data-a="tdel" ${off}>${ic('trash')}Delete the photos</button>` : ''}</div>
    ${rows.length ? `<ul class="list">${rows.map(r => `<li><span class="ic c">${ic('shirt')}</span><div class="t"><b>${esc(wears(r.who))}: ${esc(r.what)}</b><small>${plural(r.n, 'photo')}</small></div><button class="sm" data-tdel="${esc(r.who + '|' + r.what)}" ${off} aria-label="Delete these photos">${ic('trash')}</button></li>`).join('')}</ul>${uniformFound()}` : ''}
    ${teach.busy ? `<p class="busy"><b>${esc(teach.busy)}</b></p>` : ''}
    ${teach.log.length ? `<ul class="list tlog">${teach.log.map(([ok, t]) => `<li><span class="ic ${ok ? 'c' : 'w'}">${ic(ok ? 'check' : 'alert')}</span><div class="t">${esc(t)}</div></li>`).join('')}</ul>` : ''}
    <p class="mut">Only numbers are kept, in your own database. The photos themselves are not saved.</p></div>`;
}
const pickFiles = (accept, many) => new Promise(yes => { const i = Object.assign(document.createElement('input'), { type: 'file', accept, multiple: many }); i.onchange = () => yes([...i.files]); i.oncancel = () => yes([]); i.click(); });
async function teachDemo() {   // the demo has no networks: it only shows what happens
  if (teach.kind === 'voice') { const t = typeof teach.id === 'string', v = () => 'v1:' + pack(Float32Array.from({ length: 192 }, () => Math.random() - 0.5)); await saveSamples(READ.map(([how]) => ({ kind: 'voice', student_id: t ? null : teach.id, label: t ? 'Teacher 1|' + how : how, data: v() }))); teach.log = [[true, 'Demo: the voice is learned. In the real app the student reads for half a minute.']]; paintTeach(); return draw(); }
  const { kind, id, who: w, what } = teach, n = 3, noise = k => pack(Float32Array.from({ length: k }, () => Math.random() - 0.5));
  await saveSamples(Array.from({ length: n }, () => kind === 'face' ? { kind, student_id: id, label: null, data: 'g1:' + noise(512) } : { kind, student_id: null, label: w + '|' + what, data: `w1:${noise(256)}.${noise(256)}.${noise(256)}:${what === NO_TIE ? '-3.60' : '3.10'},${what === NO_CARD ? '-4.20' : '4.30'}` }));
  teach.log = [[true, `Demo: ${n} photos added. In the real app you choose the photos, or the camera takes them.`]]; paintTeach(); draw();
}
async function teachFiles(files) {
  if (DEMO) return teachDemo();
  files = files || await pickFiles('image/*', true); if (!files.length || teach.busy) return;
  const run = ++teach.run, { kind, id, who: w, what } = teach, got = []; teach.log = []; teach.busy = 'Loading the networks… The first time takes about a minute.'; paintTeach();
  try {
    if (kind === 'face') await needFaces(); else await needWear();
    for (let i = 0; i < files.length; i++) {
      if (teach.run !== run) return; teach.busy = `Photo ${i + 1} of ${files.length}…`; paintTeach(); await pause(20);
      let r = null; try { const c = await photoCanvas(files[i]); r = kind === 'face' ? await faceIn(c) : await wearPhoto(c); } catch (e) { console.warn('photo', e); teach.log.push([false, `${files[i].name}: this file could not be opened. Save it as a JPG photo first.`]); continue; }
      const no = !r ? (kind === 'face' ? 'no face was found' : 'no person was found') : r.no || (kind === 'face' && r.many ? 'more than one face' : kind === 'face' && r.wide < 24 ? 'the face is too small' : '');
      if (no) teach.log.push([false, `${files[i].name}: ${no}. Left out.`]); else got.push({ ...r, from: files[i].name });
    }
    if (teach.run === run) await teachKeep(kind, id, w, what, got);
  } catch (e) { console.warn('teach', e); teach.log.push([false, teachError(e)]); }
  if (teach.run === run) { teach.busy = ''; paintTeach(); draw(); }
}
const teachError = e => taught.ok === false ? 'The database is not ready for this yet. Run supabase-update.sql once in Supabase (SQL Editor), then reload this page.' : offline(e) ? 'No internet. Try again when it is back.' : 'That did not work: ' + e.message;
async function teachKeep(kind, id, w, what, got) {   // the numbers go into the database, the photos do not
  if (!got.length) return;
  if (kind === 'face') {
    const { ok, bad } = goodFaces(id, got); bad.forEach(([g, t]) => teach.log.push([false, `${g.from || 'One picture'}: ${t}. Left out.`]));
    if (ok.length) { await saveSamples(ok.map(g => ({ kind: 'face', student_id: id, label: null, data: 'g1:' + pack(g.v) }))); teach.log.unshift([true, `${plural(ok.length, 'photo')} of ${nm(id)} learned.`]); }
    const me = taught.faces.get(id), near = me && [...taught.faces].filter(([k]) => k !== id).map(([k, f]) => [k, dot(f.mean, me.mean)]).sort((a, b) => b[1] - a[1])[0];
    if (near && near[1] > 0.45) teach.log.push([false, `${first(id)} and ${first(near[0])} look very alike to the app. Add more photos of both, and check their attendance.`]);
  } else { await saveSamples(got.map(g => ({ kind: 'uniform', student_id: null, label: w + '|' + what, data: g.data }))); teach.log.unshift([true, `${plural(got.length, 'photo')} learned: ${wears(w).toLowerCase()}, ${what.toLowerCase()}.`]); }
}
async function teachDelete(which) {   // which: "Boy|Tie missing" for the uniform, nothing for the face photos of this student
  const ids = taught.rows.filter(x => teach.kind === 'face' ? x.kind === 'face' && x.student_id === teach.id : teach.kind === 'voice' ? x.kind === 'voice' && (typeof teach.id === 'string' ? !x.student_id : x.student_id === teach.id) : x.kind === 'uniform' && x.label === which).map(x => x.id); if (!ids.length || teach.busy) return;
  const r = await db.from('samples').delete().in('id', ids); if (r.error) { teach.log = [[false, teachError(r.error)]]; return paintTeach(); }
  taught.rows = taught.rows.filter(x => !ids.includes(x.id)); sortSamples(); teach.log = [[true, teach.kind === 'voice' ? 'Voice deleted.' : `${plural(ids.length, 'photo')} deleted.`]]; paintTeach(); draw();
}
async function teachCamera() {   // the camera looks for a few seconds and picks the pictures by itself
  if (teach.busy) return; if (DEMO) return teachDemo();
  const run = ++teach.run, { kind, id, who: w, what } = teach, going = () => teach.run === run && modal === 'clip', got = [], steps = kind === 'face' ? TEACH_FACE : TEACH_WEAR; teach.log = []; teach.busy = 'Loading the networks… The first time takes about a minute.'; paintTeach();
  try {
    if (kind === 'face') await needFaces(); else await needWear(); if (!going()) return;
    let s = stream; if (!s) { try { s = teach.own = await navigator.mediaDevices.getUserMedia({ video: camSize() }); } catch (e) { teach.busy = ''; teach.log = [[false, camError(e)]]; return paintTeach(); } }
    if (!going()) return teachStop();
    $('#clipBody').innerHTML = '<div class="teachcam"><video id="teachV" muted playsinline autoplay></video><div class="lookon"><small id="tn"></small><b id="ts"></b><span id="td"></span></div></div>';
    const v = $('#teachV'), all = steps.reduce((a, q) => a + q[1], 0); v.srcObject = s; await v.play().catch(() => {});
    const put = (a, t) => { const el = document.getElementById(a); if (el && el.textContent !== t) el.textContent = t; }, dots = () => put('td', '●'.repeat(got.length) + '○'.repeat(Math.max(0, all - got.length)));
    for (const [t, n] of steps) {
      put('ts', t); put('tn', ''); dots(); lookSay(t); await pause(kind === 'face' ? 900 : 2200); const t0 = performance.now(); let k = 0, last = 0;
      while (going() && k < n && performance.now() - t0 < (kind === 'face' ? 9000 : 15000)) {
        await pause(90); if (v.readyState < 2) continue; const r = kind === 'face' ? await facePicture(v) : await wearPhoto(v); if (!going()) break;
        const no = !r ? (kind === 'face' ? 'No face in the picture' : 'Nobody is in the picture') : r.no ? capFirst(r.no) : kind === 'face' && r.many ? 'Only one person, please' : kind === 'face' && r.wide < 40 ? 'Come closer' : ''; put('tn', no); if (no || performance.now() - last < 450) continue;
        got.push(r); k++; last = performance.now(); dots();
      }
      if (!going()) return;
    }
    lookSay('Thank you'); if (teach.own) { teach.own.getTracks().forEach(q => q.stop()); teach.own = null; } $('#clipBody').innerHTML = '';
    if (got.length < 3) teach.log.push([false, 'Too few good pictures. Try again in better light, with only one person in front of the camera.']); else await teachKeep(kind, id, w, what, got);
  } catch (e) { console.warn('teach', e); $('#clipBody').innerHTML = ''; teach.log.push([false, teachError(e)]); }
  if (teach.run === run) { teach.busy = ''; paintTeach(); draw(); }
}
async function importSamples() {   // a file made from photos that were checked before: { students: { name: [numbers] }, uniform: [{ label, data }] }
  const [f] = await pickFiles('.json,application/json', false); if (!f) return;
  try {
    const o = JSON.parse(await f.text()), list = [], lost = []; if (!o || (!o.students && !o.uniform)) throw new Error('this is not a file for Third Eye');
    for (const [n, l] of Object.entries(o.students || {})) { const st = byName(n); if (!st) { lost.push(n); continue; } for (const d of l) if (/^g1:[A-Za-z0-9+/=]+$/.test(d)) list.push({ kind: 'face', student_id: st.id, label: null, data: d }); }
    for (const u of o.uniform || []) if (/^w1c?:/.test(u.data)) list.push({ kind: 'uniform', student_id: null, label: String(u.label), data: u.data });
    const have = new Set(taught.rows.map(x => x.data)), fresh = list.filter(x => !have.has(x.data)); if (fresh.length) await saveSamples(fresh);
    say(`${plural(fresh.length, 'photo')} added from the file.${lost.length ? ` Not in the student list: ${lost.join(', ')}. Add them with exactly this name, then import again.` : ''}`, lost.length ? 'e' : ''); draw();
  } catch (e) { say('Import: ' + teachError(e), 'e'); }
}

/* ---------------- Uniform: compared with photos of the full uniform ---------------- */
// A picture network (models/uniform-check) looks at the chest, closer at the collar, and at the legs of a student who stands about 3 metres away. It says whether there is a tie and an ID card,
// and how alike the clothes are to the photos of the full uniform. What belongs to the uniform, and where the line is, comes from the photos that the class teacher has given.
const TEACH_WEAR = [['Stand 3 metres away and look at the camera', 3], ['Turn a little to the left', 1], ['Turn a little to the right', 1], ['Look at the camera again', 2]];
const NO_CARD = UNI_MISSES[0], NO_TIE = UNI_MISSES[1], NOT_UNIFORM = UNI_MISSES[2];
async function needWear() {   // everything that is needed to look at clothes, loaded the first time
  if (!M.finder?.detect) { M.finder = await loadFinder(C.MODELS.finder); MS.finder = 'ready'; }
  if (!M.body?.place) { try { M.body = await loadBody(C.MODELS.body); MS.body = 'ready'; } catch (e) { console.warn('body', e); } }
  if (!M.wear?.see) { M.wear = await loadLook(C.MODELS.wear); MS.uniform = 'ready'; }
}
function wearCuts(src) {   // the three pictures of the nearest person, and how much of the legs can be seen
  look.pic = src === video ? null : src;
  try {
    const p = lookPerson(); if (!p) return null; const h = lookPlace(p), H = picH(), W = picW(), x = (h.x + p.x + p.w / 2) / 2, low = (Math.min(H, p.y + p.h) - h.y) / h.s;
    if (h.s < C.LOOK_NEAR * (src === video ? 1 : 0.7)) return { no: 'too far away' }; if (low < 2.3) return { no: 'the whole body has to be in the picture' };
    return { h, p, low, chest: lookCut(x, h.y + 1.65 * h.s, 2.6 * h.s, 224), collar: lookCut(x, h.y + 1.098 * h.s, 1.544 * h.s, 224), legs: low > 5.2 ? lookCut(x, h.y + 4.4 * h.s, 4 * h.s, 224) : null, shot: lookCut(p.x + p.w / 2, p.y + p.h / 2, 1.12 * Math.max(p.w, p.h)) };
  } finally { look.pic = null; }
}
async function wearSee(c) {   // the numbers for the three pictures: chest and collar (z), legs (l), and how clearly there is a tie and an ID card (both from the chest and the collar)
  const a = await M.wear.see(c.chest.data().buffer), b = await M.wear.see(c.collar.data().buffer), l = c.legs && await M.wear.see(c.legs.data().buffer);
  return { chest: a.chest, collar: b.collar, legs: l && l.legs, tie: a.tie + b.tieNear, card: a.card + b.cardNear };
}
const wearText = (r, cam) => (cam ? 'w1c:' : 'w1:') + [r.chest, r.collar, r.legs].map(v => v ? pack(v) : '-').join('.') + ':' + r.tie.toFixed(2) + ',' + r.card.toFixed(2);   // what is kept of one photo
function wearRead(t) { const [, v, n] = t.split(':'), [chest, collar, legs] = v.split('.').map(q => q === '-' ? null : unpack(q)), [tie, card] = n.split(',').map(Number); return { chest, collar, legs, tie, card, cam: t.startsWith('w1c') }; }
async function wearPhoto(src) {   // one photo, or one moment of the camera, for learning
  const c = wearCuts(src); if (!c || c.no) return c; const r = await wearSee(c); return { ...r, data: wearText(r, !src.getContext && !matchMedia('(pointer: coarse)').matches), low: c.low };   // a canvas is a photo, a video the camera (a phone's camera counts like photos: it sees colours differently from the computer in the classroom)
}
// What was learned, for each group of students: from the photos of the full uniform it follows whether a tie and an ID card belong to it, and how alike two students in full uniform are
taught.wear = new Map();
function sortWear() {
  taught.wear = new Map();
  for (const x of taught.rows) if (x.kind === 'uniform' && /^w1c?:/.test(x.data)) { const [w, t] = String(x.label).split('|'), g = taught.wear.get(w) || taught.wear.set(w, { full: [], miss: {} }).get(w); let r = null; try { r = wearRead(x.data); } catch (e) { continue; } if (t === C.FULL_UNIFORM_CLASS) g.full.push(r); else (g.miss[t] = g.miss[t] || []).push(r); }
  for (const g of taught.wear.values()) if (g.full.length) wearRule(g);
}
const uniformSets = () => [...taught.wear].filter(([, g]) => g.full.length >= 3).map(([w]) => w);
const uniformFor = st => { const l = uniformSets(); return st.rule && l.includes(st.rule) ? [st.rule] : l.includes('') ? [''] : st.rule ? [] : l; };   // the photos that count for this student. Without a haircut rule: the group that fits best
function uniformCounts() { const o = []; for (const [w, g] of taught.wear) { if (g.full.length) o.push({ who: w, what: C.FULL_UNIFORM_CLASS, n: g.full.length }); for (const [t, l] of Object.entries(g.miss)) o.push({ who: w, what: t, n: l.length }); } return o; }
const uniformLine = () => { const l = uniformSets(); return l.length ? `Learned from photos: ${l.map(w => wears(w).toLowerCase()).join(', ')}.` : 'No photos of the full uniform yet. Without them, the uniform is not checked.'; };
function uniformFound() { const l = [...taught.wear].filter(([, g]) => g.full.length); return l.length ? `<p class="mut">${l.map(([w, g]) => `${esc(wears(w))}: ${g.full.length < 3 ? 'at least 3 photos of the full uniform are needed' : `the uniform has ${[g.tie.is ? 'a tie' : 'no tie', g.card.is ? 'an ID card' : 'no ID card'].join(' and ')}`}`).join('. ')}.</p>` : ''; }
const wearReady = st => look.wear && (DEMO || (!!M.wear?.see && uniformFor(st).length > 0));
function startWear() {   // loaded beside the rest, and only when there are photos of the uniform
  if (DEMO || !look.wear || test.on || !uniformSets().length) { if (!look.st && M.wear?.close) { M.wear.close(); M.wear = null; MS.uniform = null; draw(); } return; }
  if (M.wear?.see) { if (MS.uniform !== 'ready') { MS.uniform = 'ready'; draw(); } return; }   // already here, for example from learning the photos
  if (MS.uniform === 'loading') return;
  MS.uniform = 'loading'; draw();
  needWear().then(() => { if (!look.wear || test.on) startWear(); }, e => { MS.uniform = 'not found'; console.warn('uniform', e); }).then(() => draw());
}
async function loadFaces(P_) {   // the learned faces
  if (!taught.faces.size) throw new Error('no photos yet');
  if (!M.who) M.who = await loadWho(P_.who);
  return { taught: true, predict: async src => { const r = await facePicture(src), n = r?.name; return n ? [{ className: nm(n.id), probability: n.p }, { className: C.NO_ONE_CLASS, probability: 1 - n.p }] : [{ className: C.NO_ONE_CLASS, probability: 1 }]; } };
}
function namesOver(now) {   // during attendance, every face near the camera gets its name
  return fc.boxes.filter(b => now - b.t < 1500).map(b => { const n = b.name && now - b.name.t < 2500 && b.name.p >= C.FACE_MIN ? b.name : null; return { b: { state: n ? first(n.id) + (att.seen.has(n.id) ? ' ✓' : '') : 'Looking…', hot: false }, x: b.x - 0.15 * b.w, y: b.y - 0.15 * b.h, w: 1.3 * b.w, h: 1.3 * b.h }; });
}
// The lines. tie, card: what the network says about people without one (average of public photos).
// alike: from how alike to the full uniform the clothes count as the same. Photos from another place and camera look a little different, so with them the line is low and only clearly other clothes are noticed.
// With photos that this app's camera took in the classroom, the line follows from how alike those photos are to each other
const WEAR_USUAL = { tie: -3.1, card: -3.5 }, WEAR_ALIKE = { files: 0.18, camera: [0.2, 0.36], part: 0.5, soft: 0.035, legs: -0.01, legsSoft: 0.03, near: 0.45, photos: 0.18 };
const wearLike = (r, g) => { const w = [['chest', 0.4], ['collar', 0.4], ['legs', 0.2]].filter(([k]) => r[k] && g[k]); return w.reduce((a, [k, v]) => a + v * dot(r[k], g[k]), 0) / w.reduce((a, [, v]) => a + v, 0); };
function wearRule(g) {
  const avg = l => l.reduce((a, b) => a + b, 0) / l.length, dirs = l => Object.fromEntries(['chest', 'collar', 'legs'].map(k => { const q = l.map(r => r[k]).filter(Boolean); return [k, q.length ? meanFace(q) : null]; }));
  for (const [k, t] of [['tie', NO_TIE], ['card', NO_CARD]]) {   // does it belong to the uniform, and where is the line between "there" and "missing"?
    const yes = avg(g.full.map(r => r[k])), l = (g.miss[t] || []).map(r => r[k]), no = (l.reduce((a, b) => a + b, 0) + WEAR_USUAL[k]) / (l.length + 1), is = yes - no > 2.4 && g.full.filter(r => r[k] > (yes + no) / 2).length >= 0.6 * g.full.length;
    g[k] = { is, line: (yes + no) / 2, soft: (yes - no) / 6 };
  }
  const cam = g.full.filter(r => r.cam), use = cam.length >= (g.room ? 2 : 3) ? cam : g.full; Object.assign(g, dirs(use), { byCamera: use === cam });
  g.line = use === cam ? Math.min(WEAR_ALIKE.camera[1], Math.max(WEAR_ALIKE.camera[0], WEAR_ALIKE.part * median(cam.map(r => wearLike(r, dirs(cam.filter(q => q !== r))))))) : WEAR_ALIKE.files;
  const other = (g.miss[NOT_UNIFORM] || []).map(r => wearLike(r, g)); if (other.length >= 2) g.line = Math.min(0.5, Math.max(g.line, (avg(other) + avg(use.map(r => wearLike(r, dirs(use.length > 2 ? use.filter(q => q !== r) : use))))) / 2));   // the class teacher has shown what other clothes look like
}
function wearAnswer(g, looks) {   // looks: what was seen of this student. How sure is it that something is missing? 0.5 and more: missing
  const avg = k => mean(looks.map(r => r[k])), one = Object.fromEntries(['chest', 'collar', 'legs'].map(k => { const l = looks.map(r => r[k]).filter(Boolean); return [k, l.length ? meanFace(l) : null]; })), up = (line, soft, x) => sigmoid((line - x) / soft);
  const top = wearLike(one, g), legs = one.legs && g.legs ? dot(one.legs, g.legs) : null, p = {};
  if (g.tie.is) p[NO_TIE] = up(g.tie.line, g.tie.soft, avg('tie')); if (g.card.is) p[NO_CARD] = up(g.card.line, g.card.soft, avg('card'));
  p[NOT_UNIFORM] = Math.max(up(g.line, WEAR_ALIKE.soft, top), legs === null ? 0 : up(WEAR_ALIKE.legs, WEAR_ALIKE.legsSoft, legs));
  return { p, top, legs };
}
function wearBest(a) {   // the one answer that is saved. Other clothes count more than a missing tie, because then nearly everything is missing
  const l = Object.entries(a.p).sort((x, y) => y[1] - x[1]), other = a.p[NOT_UNIFORM]; if (other >= 0.5) return { result: NOT_UNIFORM, p: other, also: [] };
  const miss = l.filter(q => q[1] >= 0.5); return miss.length ? { result: miss[0][0], p: miss[0][1], also: miss.slice(1).map(q => q[0]) } : { result: C.FULL_UNIFORM_CLASS, p: 1 - l[0][1], also: [] };
}
// Photos from another place look a little different from what this camera sees. So the app gets to know the classroom by itself. While the camera is on, it remembers what the students who were checked look like (their numbers
// only, nothing is saved). In the same room and light, students in full uniform look very much alike, and other clothes don't. The group of students who look alike, and who are also rather like the photos, shows what the
// uniform looks like here. Everybody is compared with this group (together with the photos, when this camera took them), and those who came earlier are judged once more.
const room = { list: [] };
const wearOne = seen => ({ ...Object.fromEntries(['chest', 'collar', 'legs'].map(k => { const l = seen.map(r => r[k]).filter(Boolean); return [k, l.length ? meanFace(l) : null]; })), tie: mean(seen.map(r => r.tie)), card: mean(seen.map(r => r.card)), cam: true });
function wearRoom(w, st, one) {   // what the uniform looks like in this room: from the other students of the group. two: only one other student, but they look alike
  const g = taught.wear.get(w), L = room.list.filter(e => e.st.id !== st.id && e.sets.includes(w) && (e.st.rule || '') === (st.rule || '')).concat({ st, one }), near = (a, b) => a === b || wearLike(a.one, b.one) >= WEAR_ALIKE.near; let best = null, top = 0;
  for (const e of L) { const m = L.filter(o => near(o, e)), like = mean(m.map(o => wearLike(o.one, g))), v = like + 0.03 * Math.min(m.length, 6); if (m.length >= 2 && like >= WEAR_ALIKE.photos && v > top) { best = m; top = v; } }
  const o = (best || []).filter(e => e.st.id !== st.id); if (!o.length) return null; if (o.length === 1) return { two: best.length === 2 };
  const q = { full: (g.byCamera ? g.full.filter(r => r.cam) : []).concat(o.map(e => e.one)), miss: g.miss, room: true }; wearRule(q);
  for (const k of ['tie', 'card']) {   // a tie and an ID card may look fainter from here than in the photos: the line moves with those who clearly have one
    const l = q.full.map(r => r[k]).filter(v => v > g[k].line), no = g[k].line - 3 * g[k].soft; q[k] = l.length < 2 ? g[k] : { is: g[k].is, line: (mean(l) + no) / 2, soft: (mean(l) - no) / 6 };
  }
  return q;
}
const wearJudge = (st, seen) => uniformFor(st).map(w => {
  const g = taught.wear.get(w), a = wearAnswer(g, seen), r = wearRoom(w, st, wearOne(seen));
  if (r?.two) a.p[NOT_UNIFORM] = Math.min(a.p[NOT_UNIFORM], 0.05);
  else if (r?.full) { const b = wearAnswer(r, seen); if (!w && !st.rule) b.p[NOT_UNIFORM] = (a.p[NOT_UNIFORM] + b.p[NOT_UNIFORM]) / 2; a.p = b.p; }   // boys and girls may wear different things. When it is not known who is who, both answers count
  return { w, ...wearBest(a) };
}).sort((a, b) => (b.result === C.FULL_UNIFORM_CLASS) - (a.result === C.FULL_UNIFORM_CLASS) || a.p - b.p)[0];
const wearSaved = r => r && r.p >= C.UNIFORM_MIN ? r.result : 'Not sure', wearNote = r => r?.also.length && wearSaved(r) !== 'Not sure' ? 'Also: ' + r.also.join(', ') + '.' : null;
async function wearAgain(st, r, rec) {   // after a student was checked: the others are judged once more. Only a clear new answer changes what was saved
  if (!r?.seen) return;
  room.list = room.list.filter(e => e.st.id !== st.id).concat({ st, seen: r.seen, one: wearOne(r.seen), sets: uniformFor(st), rec, was: wearSaved(r) }).slice(-80);
  for (const e of room.list) {
    if (e.st.id === st.id || !e.rec) continue; const n = wearJudge(e.st, e.seen), now = wearSaved(n); if (now === e.was || now === 'Not sure') continue;
    const c = { result: now, confidence: Math.round(100 * n.p), note: wearNote(n) }; if (!e.rec.wait) { const q = await db.from('records').update(c).eq('id', e.rec.id).select().single(); if (q.error) { if (!offline(q.error)) e.rec = null; continue; } } Object.assign(e.rec, c);   // only the class teacher may correct what was saved
    e.was = now; S.msgs.push({ t: `${first(e.st.id)}: ${lower(now)}. Judged once more, now that more of the class has been seen.`, f: now !== C.FULL_UNIFORM_CLASS }); if (S.msgs.length > 30) S.msgs.shift(); toast(`${first(e.st.id)}: ${lower(now)}`, now !== C.FULL_UNIFORM_CLASS ? 'f' : ''); draw();
  }
}
async function frontToo(h) {   // the student is looking at the camera anyway: the front of the head is looked at in the same moment, for the haircut
  if (!M.look?.see || !look.steps.includes('front')) return;
  const net = lookCut(h.x, h.y - 0.052 * h.s, 1.656 * h.s, 224), shot = lookCut(h.x, h.y + 0.12 * h.s, 2 * h.s); if (!net || !shot) return;
  const n = look.front.length, close = closeCut('front', h, n), r = await M.look.see(net.data().buffer); if (r.head >= M.look.limits.headSeen && lookShown('front', r.view, h)) look.front.push({ r, shot: shot.canvas, net, close, n });
}
const frontReady = () => look.front.length > 0 && lookEnough(look.front.map(x => headAnswer('front', [x]).p));   // enough looks for the haircut from the front
async function showWear(st, going) {   // waits until the whole student is in the picture, facing the camera, and looks two to four times
  const t0 = performance.now(), seen = [], judge = () => wearJudge(st, seen); let shot = null, far = 0; await pause(1200);
  while (going() && performance.now() - t0 < 1000 * C.LOOK_STEP_SECONDS + 1500) {
    await pause(60); if (!going()) return null;
    const c = wearCuts(video); if (!c) { lookNote('Nobody is in the picture'); continue; }
    if (c.no) { lookNote(c.no.startsWith('too far') ? 'Come a little closer' : 'The whole body has to be in the picture', true); continue; }
    if (c.h.away > 0.1 || Math.abs(c.h.to) > 0.6) { lookNote('Look at the camera', true); continue; }
    if (!c.legs && far++ < 12 && performance.now() - t0 < 6000) { lookNote('Go back a little, until your shoes can be seen', true); continue; }
    lookNote('Stand still for a moment'); const [w] = await Promise.all([wearSee(c), frontToo(c.h)]); if (!going()) return null; seen.push(w); shot = c.shot?.canvas || shot; const n = seen.length, sure = judge().p; if (n >= C.LOOK_TIMES + 2 || (n >= C.LOOK_TIMES && sure >= 0.8) || sure >= 0.93) break;   // one look is enough when it is that clear
  }
  for (let i = 0; i < 2 && going() && look.front.length && !frontReady(); i++) { const q = lookPerson(); if (q) await frontToo(lookPlace(q)); }
  return seen.length ? { ...judge(), shot, seen } : null;
}
async function wearResult(st, r) {   // saved like every uniform check. Less sure than UNIFORM_MIN: "Not sure"
  const res = wearSaved(r), session = att.session || (nowHM() < C.AFTERNOON_FROM ? 'Morning' : 'Afternoon'), t = nowHM();
  const rec = await addRec({ day: today(), time: t, session, period: S.period, student_id: st.id, type: 'uniform', result: res, confidence: r ? Math.round(r.p * 100) : 0, note: wearNote(r) });
  hud.uni = r ? { label: res, p: r.p } : { label: 'Not seen', p: 0 }; paintHUD();
  if (res !== C.FULL_UNIFORM_CLASS) { const what = !r ? 'the uniform could not be seen' : res === 'Not sure' ? `uniform not sure (${r.result === C.FULL_UNIFORM_CLASS ? 'probably full uniform' : 'perhaps ' + lower(r.result)})` : lower(res) + r.also.map(q => ' and ' + lower(q)).join(''); S.msgs.push({ t: `${first(st.id)}: ${what}, ${hm(t)}`, e: res === 'Not sure', f: res !== 'Not sure' }); if (S.msgs.length > 30) S.msgs.shift(); toast(`${first(st.id)}: ${what}`, res === 'Not sure' ? 'e' : 'f'); } else toast(`${first(st.id)}: full uniform`);
  if (!DEMO) await wearAgain(st, r, rec).catch(e => console.warn('uniform again', e));
}
const lower = t => /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;

/* ---------------- Haircut: a second opinion ---------------- */
// When the haircut network is not sure about the fringe, hair on the collar or the hair colour, the network of the uniform check looks at the same pictures, and closer at the forehead or the neck. The two make different
// mistakes, so together they are right more often. It happens while the student is already turning to the next side, so nobody waits for it.
// w: how much the answer of the haircut network, the answer of the uniform network and a fixed part count. The limits are for both together, one pair for each side of the head.
const TWO = { fringe: { w: [0.467, 1.169, 0.539], front: [0.31, 0.78] }, colour: { w: [1.268, 0.73, -0.106], front: [0.52, 0.91], side: [0.4, 0.87], back: [0.4, 0.87] }, collar: { w: [0.278, 0.9, 0.376], back: [0.49, 0.72] } }, UNSURE = [0.08, 0.92];
const TWO_AT = ['fringe', 'colour', 'collar'], CLOSE = { front: ['fringe', 3, [-0.2645, 0.8], [-0.202, 1.1]], back: ['collar', 5, [0.523, 0.9375], [0.398, 1.3125]] };   // CLOSE: for which question, where its answers are, and the two closer pictures (how far below the middle of the head, and how wide, in heads)
const closeCut = (kind, h, n) => { const q = CLOSE[kind]; if (!q || !M.wear?.see) return null; const [y, s] = q[2 + n % 2]; return lookCut(h.x, h.y + y * h.s, s * h.s, 224); };   // n: the first look, the second look... they take turns
async function askSecond(kind, st, a) {   // a: the answer of the haircut network. It is changed when the second network has looked too
  const side = kind === 'other' ? 'side' : kind, l = (a?.looks || []).slice(-2), m = a?.looks && lookMean(a.looks.map(x => x.r)); if (!l.length || !M.wear?.see) return;
  const ask = HEAD_ASKS[kind].filter(q => TWO[q]?.[side] && m[q] >= UNSURE[0] && m[q] <= UNSURE[1] && (q === 'colour' || st.rule === 'Boy')); if (!ask.length) return;
  try {
    const c = CLOSE[side], near = c && ask.includes(c[0]), all = [], extra = [[], []];
    for (const x of l) { if (!x.net) return; all.push((await M.wear.see(x.net.data().buffer)).hair); if (near && x.close) extra[x.n % 2].push((await M.wear.see(x.close.data().buffer)).hair[c[1] + x.n % 2]); }
    if (all.some(h => h?.length !== 7)) return;
    for (const q of ask) {
      let v = mean(all.map(h => h[TWO_AT.indexOf(q)])); if (q !== 'colour') { if (extra.some(e => !e.length)) continue; v += mean(extra[0]) + mean(extra[1]); }
      const p = Math.min(0.9999, Math.max(0.0001, m[q])), [w0, w1, w2] = TWO[q].w; a.p[q] = lookGrade(sigmoid(w0 * Math.log(p / (1 - p)) + w1 * v + w2), TWO[q][side]);
    }
  } catch (e) { console.warn('second opinion', e); }
}

/* ---------------- Voices: learned from half a minute of reading ---------------- */
// A ready-made network (models/known-voices) turns a few seconds of speech into 192 numbers. The same voice gives nearly the same numbers. Each student reads a short text aloud and then whispers another one,
// because whispering sounds quite different and is what is mostly heard during a test. Only the numbers are kept, never the recording. A teacher can be learned too: a teacher who talks during a test is not flagged.
const HZ = 16000, PIECE = 3 * HZ, READ = [
  ['aloud', 'Read this aloud in your normal voice', 'Every morning the school bell rings at half past eight. We walk to our class, open our books and greet the teacher. Today we learn how a computer can see, hear and think. A small camera watches the room, and a small microphone listens to it.', 17],
  ['whisper', 'Now whisper this', 'Whisper this as if you were telling a friend a secret. The answer to the first question is seven, and the second one is on page twenty. Do not talk too loudly, because somebody may be listening to us right now.', 15]];
taught.voices = new Map();   // for each student (id) and each teacher (name): the voice reading aloud and whispering
const heard = { ring: null, at: 0, n: 0 };   // the last seconds of sound, 32,000 numbers a second
function sortVoices() {
  taught.voices = new Map();
  for (const x of taught.rows) {
    if (x.kind !== 'voice' || !x.data.startsWith('v1:') || (x.student_id && !S.students.some(s => s.id === x.student_id))) continue;
    const v = unpack(x.data.slice(3)), [t, w] = String(x.label).split('|'), k = x.student_id || t, g = taught.voices.get(k) || {}; if (v.length === 192) { g[x.student_id ? t : w] = v; taught.voices.set(k, g); }   // the newest recording counts
  }
}
const hasVoice = id => taught.voices.has(id), teachersHeard = () => [...taught.voices.keys()].filter(k => typeof k === 'string');
async function loadVoices(p) { const w = await helper(p, 'voice network'); return { ms: w.ms, hear: x => { const d = Float32Array.from(x).buffer; return w.ask({ data: d }, [d], 20000).then(a => a.found); } }; }
async function needVoices() { if (!M.voices?.hear) { M.voices = await loadVoices(C.MODELS.voices); MS.voices = 'ready'; } }
function keepSound(x) {   // from the microphone, for the voices
  const N = 10 * EAR.rate, r = heard.ring || (heard.ring = new Float32Array(N)); for (let i = 0; i < x.length; i++) { r[heard.at] = x[i]; heard.at = (heard.at + 1) % N; } heard.n = Math.min(N, heard.n + x.length);
}
const loudness = x => { const o = []; for (let i = 0; i + 320 <= x.length; i += 320) { let e = 0; for (let k = 0; k < 320; k++) e += x[i + k] ** 2; o.push(e / 320); } return o; };
function spokenPieces(x, step, need) {   // the pieces of 3 seconds in which somebody speaks for most of the time
  const e = loudness(x), floor = Math.max(1e-9, part(e, 0.1)), out = []; for (let a = (x.length - PIECE) % step; a >= 0 && a + PIECE <= x.length; a += step) { const i = Math.floor(a / 320), w = e.slice(i, i + PIECE / 320), s = w.filter(q => q > 2.5 * floor).length / w.length; if (s >= need && Math.sqrt(mean(w)) > 2e-4) out.push(x.slice(a, a + PIECE)); } return out;
}
function nameVoice(v) {   // whose voice is it? The same sum as for the faces: how alike, and how much more than to anybody else's
  let id = null, s = -1, other = 0.15; for (const [k, g] of taught.voices) { const q = Math.max(...Object.values(g).map(m => dot(v, m))); if (q > s) { other = Math.max(other, s); s = q; id = k; } else other = Math.max(other, q); }
  return id === null ? null : { id, s, p: Math.min(0.99, sigmoid(9.21 * s + 9.97 * (s - other) - 4.8)) };
}
async function guessVoice() {   // whose voice was that? From the last 10 seconds of sound
  if (DEMO) { const v = demo.voice; demo.voice = null; return v ? { id: v.id, conf: 72 + Math.floor(Math.random() * 18) } : null; }
  if (!M.voices?.hear || heard.n < 3.2 * EAR.rate) return null;
  try {
    const N = heard.ring.length, x = new Float32Array(heard.n + 1600); for (let i = 0; i < heard.n; i++) x[i] = heard.ring[(heard.at - heard.n + i + N) % N];
    const y = toRate(EAR.rate, HZ)(x), l = spokenPieces(y, PIECE / 2, 0.4), vs = []; for (const q of l) vs.push(await M.voices.hear(q));
    const n = vs.length ? nameVoice(meanFace(vs)) : null; return n && n.p >= C.VOICE_MIN ? { id: n.id, conf: Math.round(100 * n.p), teacher: typeof n.id === 'string' } : null;
  } catch (e) { console.warn('voice', e); return null; }
}
function teacherTalks(key) {   // no flag, and it listens again soon
  const now = Date.now(); lastFlag[key] = now - 1000 * Math.max(0, C.FLAG_COOLDOWN_SECONDS - 5); if (now - (heard.told || 0) > 120000) { heard.told = now; say('The voice of a teacher was heard, so nobody was flagged for talking.'); } draw();
}
async function tapSound(ms, cb) {   // the sound of a microphone, 16,000 numbers a second, for as long as it is needed
  const Ctx = window.AudioContext || window.webkitAudioContext; let ctx, src, fit = null, tap;
  try { ctx = new Ctx({ sampleRate: HZ }); src = ctx.createMediaStreamSource(ms); } catch (e) { try { await ctx?.close(); } catch (x) {} ctx = new Ctx(); src = ctx.createMediaStreamSource(ms); fit = toRate(ctx.sampleRate, HZ); }
  const got = x => cb(fit ? fit(x) : x);
  try { const url = URL.createObjectURL(new Blob([EAR_TAP], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url); tap = new AudioWorkletNode(ctx, 'ear', { numberOfOutputs: 1 }); tap.port.onmessage = e => got(e.data.x); }
  catch (e) { tap = ctx.createScriptProcessor(2048, 1, 1); tap.onaudioprocess = e => got(e.inputBuffer.getChannelData(0).slice()); }
  src.connect(tap); tap.connect(ctx.destination); if (ctx.state === 'suspended') await ctx.resume();
  return () => { try { tap.disconnect(); ctx.close(); } catch (e) {} };
}
async function teachVoice() {   // the student reads for 17 seconds and whispers for 15
  if (teach.busy) return; if (DEMO) return teachDemo();
  const run = ++teach.run, id = teach.id, going = () => teach.run === run && modal === 'clip', rows = []; let stop = null, ms = null; teach.log = []; teach.busy = 'Loading the network…'; paintTeach();
  try {
    await needVoices(); if (!going()) return;
    try { ms = teach.own = await navigator.mediaDevices.getUserMedia({ audio: MIC }); } catch (e) { teach.busy = ''; teach.log = [[false, camError(e)]]; return paintTeach(); }
    if (!going()) return teachStop();
    let bits = []; stop = await tapSound(ms, x => bits.push(x));
    const key = typeof id === 'string' ? `Teacher ${1 + Math.max(0, ...teachersHeard().map(k => +k.split(' ')[1] || 0))}` : null;
    for (const [how, ask, text, secs] of READ) {
      $('#clipBody').innerHTML = `<div class="readit"><b>${ask}</b><p>${text}</p><div class="bar"><i id="rb"></i></div><small id="rs">Get ready…</small></div>`; await pause(2600); bits = []; const t0 = performance.now();
      while (going() && performance.now() - t0 < 1000 * secs) {
        await pause(120); const b = document.getElementById('rb'), s = document.getElementById('rs'), last = bits.slice(-10), a = Math.sqrt(mean(last.map(q => mean(loudness(q))))); if (b) b.style.width = Math.min(100, (performance.now() - t0) / 10 / secs) + '%';
        if (s) s.textContent = a < 4e-4 ? 'Come closer to the microphone' : `${Math.ceil(secs - (performance.now() - t0) / 1000)} seconds. Read it again if you are finished.`;
      }
      if (!going()) return; const all = new Float32Array(bits.reduce((n, q) => n + q.length, 0)); let at = 0; for (const q of bits) { all.set(q, at); at += q.length; }
      const s = document.getElementById('rs'); if (s) s.textContent = 'One moment…'; const vs = []; for (const q of spokenPieces(all, PIECE / 2, 0.5)) vs.push(await M.voices.hear(q)); if (!going()) return;
      if (vs.length < 4) { teach.log.push([false, `${how === 'aloud' ? 'Reading' : 'Whispering'}: too little was heard. Try again in a quiet room, close to the microphone.`]); break; }
      rows.push({ kind: 'voice', student_id: key ? null : id, label: key ? key + '|' + how : how, data: 'v1:' + pack(meanFace(vs)) });
    }
    if (rows.length === READ.length) {
      const old = key ? [] : taught.rows.filter(x => x.kind === 'voice' && x.student_id === id).map(x => x.id); await saveSamples(rows);
      if (old.length) { const r = await db.from('samples').delete().in('id', old); if (!r.error) { taught.rows = taught.rows.filter(x => !old.includes(x.id)); sortSamples(); } }
      teach.log = [[true, key ? 'The voice of this teacher is learned.' : `The voice of ${nm(id)} is learned.`]];
    }
  } catch (e) { console.warn('voice', e); teach.log.push([false, teachError(e)]); }
  finally { stop?.(); ms?.getTracks().forEach(t => t.stop()); if (teach.own === ms) teach.own = null; }
  if (teach.run === run) { $('#clipBody').innerHTML = ''; teach.busy = ''; paintTeach(); draw(); }
}
function voicesLine() { const n = S.students.filter(s => hasVoice(s.id)).length, t = teachersHeard().length; return `${n ? `${n} of ${S.students.length} voices learned. ` : 'Not needed, but helpful: with half a minute of reading from each student, the app can say who probably talked during a test. '}${t ? `${plural(t, 'teacher')} learned: a teacher who talks is not flagged.` : 'A teacher whose voice is learned is not flagged for talking.'}`; }
function paintVoice(body) {
  const t = typeof teach.id === 'string', n = t ? teachersHeard().length : +hasVoice(teach.id), off = teach.busy ? 'disabled' : '', no = off || (taught.ok === false ? 'disabled' : '');
  body.innerHTML = `<div class="teach">
    ${taught.ok === false ? `<div class="alert w">${ic('alert')}<div>The database is not ready for this yet. Run supabase-update.sql once in Supabase (SQL Editor), then reload this page.</div></div>` : ''}
    <p>${t ? (n ? `<b>${plural(n, 'teacher')} learned.</b> A teacher who talks during a test is not flagged.` : 'A teacher whose voice is learned is not flagged for talking during a test.') : n ? '<b>Voice learned.</b> Record again if the voice has changed.' : 'No voice yet.'}</p>
    <p class="mut">A quiet room, half a metre from the microphone. ${t ? 'The teacher' : 'The student'} reads a short text aloud and then whispers another one: about 35 seconds.</p>
    <div class="row"><button class="b1" data-a="tvoice" ${no}>${ic('mic')}${t && n ? 'Record another teacher' : n ? 'Record again' : 'Record the voice'}</button>${n ? `<button data-a="tdel" ${off}>${ic('trash')}Delete</button>` : ''}</div>
    ${teach.busy ? `<p class="busy"><b>${esc(teach.busy)}</b></p>` : ''}
    ${teach.log.length ? `<ul class="list tlog">${teach.log.map(([ok, x]) => `<li><span class="ic ${ok ? 'c' : 'w'}">${ic(ok ? 'check' : 'alert')}</span><div class="t">${esc(x)}</div></li>`).join('')}</ul>` : ''}
    <p class="mut">Only numbers are kept, in your own database. The recording itself is not saved.</p></div>`;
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
  if (kind === 'hair' || kind === 'shoe') {
    if (look.st) return;
    const st = rnd(pool); demo.person = st.name; demo.look = kind; lookAt(st);
    clearTimeout(demo.t1); demo.t1 = setTimeout(() => { demo.person = null; }, 5200);
    return;
  }
  const act = { pose: SIDE, eyes: EYES, facing: FACING, phone: PHONE }[kind];
  if (act) {
    demo.person = rnd(pool).name; demo.pose = act; test.since = 0;
    clearTimeout(demo.t2); demo.t2 = setTimeout(() => { demo.pose = 'Writing'; demo.person = null; }, 3800);
  }
  if (kind === 'mutter') {
    if (Date.now() - (lastFlag.mutter || 0) < C.FLAG_COOLDOWN_SECONDS * 1000) return say('One sound flag at a time. Try again in a few seconds.', 'e');
    demo.voice = Math.random() < 0.8 ? rnd(pool) : null; demo.mutter = true;
    hud.mut = { label: MUTTER, p: 0.94 }; paintHUD();
    raiseFlag(MUTTER, 0.94, 'mutter', 'heard and seen');
    setTimeout(() => { demo.mutter = false; }, 2500);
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
  const phone = innerWidth < 640, W = phone ? 340 : o.w || 640, H = phone ? 190 : o.w ? 210 : 230, L = 44, R = 16, T = 16, B = 30, min = o.min ?? 0, max = o.max ?? 100, id = 'ga' + (++gid);
  const x = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1));
  const y = v => T + (H - T - B) * (1 - (v - min) / ((max - min) || 1));
  const f = v => v.toFixed(1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Line chart')}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${series[0].color}" stop-opacity=".32"/><stop offset="1" stop-color="${series[0].color}" stop-opacity="0"/></linearGradient></defs>`;
  for (let k = 0; k <= 4; k++) { const v = min + (max - min) * k / 4; s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L - 8}" y="${f(y(v) + 4)}" text-anchor="end">${Math.round(v)}${o.unit || ''}</text>`; }
  if (o.threshold != null && o.threshold >= min && o.threshold <= max) s += `<line x1="${L}" x2="${W - R}" y1="${f(y(o.threshold))}" y2="${f(y(o.threshold))}" stroke="#E5484D" stroke-width="1.5" stroke-dasharray="5 5" opacity=".8"/>`;
  const step = Math.ceil(n / Math.min(7, Math.floor(W / 80)));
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
const hbars = (rows, max, unit = '') => rows.length ? `<div class="hbars">${rows.map(([l, v, col]) => `<div class="hbar"><span>${esc(l)}</span><div class="tr"><i style="width:${v && max ? Math.max(2, 100 * v / max) : 0}%;${col ? 'background:' + col : ''}"></i></div><em>${v}${unit}</em></div>`).join('')}</div>` : '<div class="empty">Nothing to show in this range.</div>';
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
  return [isLook(x) ? (x.result.startsWith(HAIRCUT) ? 'cut' : 'shoe') : isSound(x) ? 'mic' : 'eye', x.status === 'Wrong' ? '' : 'f'];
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
    if (m.filter(x => x.type === 'attendance').length >= (C.ALERT_MIN_SESSIONS || 6)) { const p = pct(m); if (p < C.ALERT_ATTENDANCE_BELOW) A.push({ s, sev: 'f', icon: 'clock', t: `attendance ${p}% this term`, d: `Below the ${C.ALERT_ATTENDANCE_BELOW}% limit.` }); }
    const u = week.filter(x => x.student_id === s.id && isMiss(x)).length;
    if (u >= C.ALERT_UNIFORM_PER_WEEK) A.push({ s, sev: 'w', icon: 'shirt', t: `${plural(u, 'uniform miss', 'uniform misses')} this week`, d: `The limit is ${C.ALERT_UNIFORM_PER_WEEK} a week.` });
    const f = two.filter(x => x.student_id === s.id && isFlag(x) && x.status === 'Correct').length;
    if (f >= C.ALERT_FLAGS_IN_14_DAYS) A.push({ s, sev: 'f', icon: 'flag', t: `${plural(f, 'confirmed flag')} in two weeks`, d: 'Flags that a teacher marked correct.' });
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
  const inTerm = S.recs.filter(x => x.day >= C.TERM_START), tp = hasAtt(inTerm) ? pct(inTerm) + '%' : '–';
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
  const heroT = !n ? (S.me.role === 'class_teacher' ? 'Add your students to begin' : 'No students yet') : cur.length ? `${present} of ${n} present` : 'Attendance not taken yet';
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
        : `<p class="sub" style="margin:0">${n ? 'Turn on the camera in Classroom and start attendance.' : S.me.role === 'class_teacher' ? 'Add their names first. Then attendance and tests can start.' : 'The class teacher adds them in Students.'}</p>`}
      <div class="acts">${first_}<button data-go="review">${ic('flag')}Review flags${pend ? ` (${pend})` : ''}</button></div>
    </div>
    <div class="tstats">
      <div><small>Attendance</small><b>${tp}</b><em class="${trend.length > 10 ? (delta < 0 ? 'dn' : 'up') : ''}">${trend.length > 10 ? `This term · ${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% on the 10 days before` : 'This term, since ' + nice(C.TERM_START)}</em></div>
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
    <div class="card"><div class="hd"><div><h2>${ic('chart')}Class attendance</h2><p class="sub">${days.length ? `Last ${plural(days.length, 'school day')} · the dashed line is the ${C.ALERT_ATTENDANCE_BELOW}% limit` : 'Starts after the first attendance'}</p></div><span class="chip c">${tp === '–' ? 'No attendance yet' : tp + ' this term'}</span></div>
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
  const inTerm = S.recs.filter(x => x.day >= C.TERM_START), tp = hasAtt(inTerm) ? pct(inTerm) + '%' : '–';
  if (id === 'class') {
    const n = S.students.length, k = dayCounts(dayK);
    const pend = S.recs.filter(x => x.type === 'flag' && x.status === 'Pending').length;
    return { id: 'class', name: C.CLASS_NAME || 'Class', when, slides: [
      { bg: 'g1', icon: 'users', tag: 'Attendance', big: k.cur.length ? `${k.present} of ${n}` : 'Not taken', txt: k.cur.length ? `present · ${k.late} late · ${k.absent} absent` : 'Attendance has not been taken yet.' },
      { bg: 'g2', icon: 'shirt', tag: 'Uniform', big: k.uPct == null ? 'No checks' : k.uPct + '%', txt: k.uPct == null ? 'Uniform is checked during attendance.' : `${k.uOk} of ${k.dUni.length} checks in full uniform` },
      { bg: pend ? 'g4' : 'g3', icon: 'flag', tag: 'Flags', big: pend ? String(pend) : 'None', txt: pend ? `flag${pend > 1 ? 's' : ''} waiting for a teacher to review` : 'No flags waiting for review.', go: pend ? ['review', 'Review now'] : null },
      { bg: 'g5', icon: 'chart', tag: 'This term', big: tp, txt: 'class attendance since ' + nice(C.TERM_START) }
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
    { bg: 'g5', icon: 'chart', tag: 'This term', big: sp == null ? '–' : sp + '%', txt: `attendance · class average ${tp}`, go: ['history', 'See full history', s.id] }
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
  const names = { faces: 'Faces', uniform: 'Uniform', pose: 'Head direction', eyes: 'Eyes', body: 'Head and shoulders', finder: 'People', phones: 'Phones', look: 'Haircut and shoes', sounds: 'Laughing and muttering', voices: 'Voices', facecheck: 'Face check' };
  const mcls = s => s === 'ready' ? 'ready' : s === 'loading' ? 'loading' : s === 'not found' || s === 'no photos yet' || s === 'computer too slow' ? 'missing' : '';
  const meter = (id, t) => `<div class="meter" id="m-${id}"><small><span>${t}</span><span class="pc">—</span></small><b>Waiting…</b><div class="tr"><i style="width:0"></i></div></div>`;
  const meters = [M.faces && meter('face', 'FACE'), (M.uniform || (M.wear && look.wear)) && meter('uni', 'UNIFORM'), M.pose && test.on && meter('pose', 'TEST'), M.sounds && test.on && meter('mut', 'MUTTERING'), M.sounds && meter('snd', 'SOUND'), M.facecheck && meter('smile', 'FACE CHECK')].filter(Boolean).join('');
  const tags = `<span class="live">LIVE</span>${att.on ? `<span>${att.session.toUpperCase()} ATTENDANCE ${att.seen.size}/${S.students.length}</span>` : ''}${test.on ? '<span>TEST MODE</span>' : ''}${live.rec ? '<span class="rec">REC 20 s</span>' : ''}`;
  const feed = S.msgs.slice(-4).reverse();
  return `<div class="g g21">
    <div class="card"><div class="hd"><div><h2>${ic('cam')}Live classroom</h2><p class="sub">${esc(live.on ? live.status || 'Running' : live.status || 'Camera is off')}</p></div>
      <label class="mut" style="display:flex;gap:8px;align-items:center;font-size:13px">Period<select id="period">${C.SUBJECTS.map(s => `<option ${s === S.period ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label></div>
      <div class="camouter${look.st ? ' looking' : ''}"><div class="camwrap" id="camwrap">${live.on
        ? (DEMO ? '<div class="demo-feed"><div class="desk"></div><div class="pers" id="dpers"></div></div>' : '') + `<div class="hud"><div class="fboxes" id="fboxes"></div><div class="scan"></div><div class="br tl"></div><div class="br tr2"></div><div class="br bl"></div><div class="br br2"></div><div class="tag">${tags}</div><div class="mem">MEMORY 10 s<div class="segs">${Array.from({ length: 10 }, (_, i) => `<i style="animation-delay:${i}s"></i>`).join('')}</div>NOTHING SAVED</div>${look.st ? `<div class="lookon"><small>${esc(first(look.st.id))}</small><b>${lookText() || 'Thank you'}</b><span id="looknote">${esc(look.note)}</span><div class="lookdots">${look.steps.map((_, i) => `<i class="${i < look.i ? 'done' : i === look.i ? 'now' : ''}"></i>`).join('')}</div></div>` : ''}</div>`
        : `<div class="off"><div>${ic('cam')}<p>Turn on the camera to start.<br><small>${DEMO ? 'Demo mode acts out the camera with buttons.' : 'Allow the camera and microphone when the browser asks.'}</small></p></div></div>`}</div>${live.on && meters ? `<div class="meters" id="meters">${meters}</div>` : ''}</div>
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
          <button class="mode ${test.on ? 'on t' : ''}" data-a="test" ${!live.on || !((M.pose && M.facecheck) || M.sounds) ? 'disabled' : ''}>${ic('eye')}<span>${test.on ? 'End test' : 'Start test'}</span></button>
        </div>
        ${att.on && att.ask && notSeen().length ? `<div class="alert" style="margin:12px 0 0">${ic('alert')}<div>${plural(notSeen().length, 'student')} not seen yet: ${esc(notSeen().slice(0, 6).map(st => first(st.id)).join(', '))}${notSeen().length > 6 ? ` and ${notSeen().length - 6} more` : ''}. Mark ${notSeen().length === 1 ? 'this student' : 'them all'} absent?<div class="row"><button class="sm b3" data-a="attend">Mark absent and end</button><button class="sm" data-a="attkeep">Keep going</button></div></div></div>` : ''}
        <h3 style="font-size:14px;margin:18px 0 10px">Uniform, haircut, shoes and socks</h3>
        <div class="modes">
          <button class="mode ${look.wear ? 'on' : ''}" data-look="wear" aria-pressed="${look.wear}">${ic('shirt')}<span>Uniform</span><em>${look.wear ? 'On' : 'Off'}</em></button>
          <button class="mode ${look.hair ? 'on' : ''}" data-look="hair" aria-pressed="${look.hair}">${ic('cut')}<span>Haircut</span><em>${look.hair ? 'On' : 'Off'}</em></button>
          <button class="mode ${look.feet ? 'on' : ''}" data-look="feet" aria-pressed="${look.feet}">${ic('shoe')}<span>Shoes and socks</span><em>${look.feet ? 'On' : 'Off'}</em></button>
        </div>
        ${look.st ? `<div class="alert w" style="margin:12px 0 0">${ic('scan')}<div style="flex:1"><b>${esc(nm(look.st.id))}</b>: step ${Math.min(look.i + 1, look.steps.length)} of ${look.steps.length}<div class="row"><button class="sm" data-a="lookskip">Skip this step</button><button class="sm" data-a="lookstop">Stop the check</button></div></div></div>`
          : `<div class="row" style="margin:12px 0 0"><select id="lookwho" aria-label="Student to check" style="flex:1;min-width:0">${S.students.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><button data-a="lookgo" ${!live.on || test.on || !(DEMO || M.look || M.wear) || !(look.hair || look.feet || look.wear) || !S.students.length ? 'disabled' : ''}>${ic('scan')}Check</button></div>`}
        <p class="sub" style="margin-top:10px">Every student is checked right after attendance. To check one student again, pick the name. Turn off “Uniform” and “Shoes and socks” on PT days.</p>
        ${DEMO && live.on ? `<div class="sim" style="margin-top:14px"><p>Demo: these buttons act out what the camera and microphone would notice.</p>
          <button class="sm" data-sim="face" ${!att.on ? 'disabled' : ''}>${ic('scan')}A student walks up to the camera</button>
          <button class="sm" data-sim="hair" ${look.st || test.on || !look.hair ? 'disabled' : ''}>${ic('cut')}A student with a wrong haircut</button>
          <button class="sm" data-sim="shoe" ${look.st || test.on || !look.feet ? 'disabled' : ''}>${ic('shoe')}A student with white shoes</button>
          <button class="sm" data-sim="pose" ${!test.on ? 'disabled' : ''}>${ic('eye')}A student looks sideways</button>
          <button class="sm" data-sim="eyes" ${!test.on ? 'disabled' : ''}>${ic('eye')}A student peeks with the eyes only</button>
          <button class="sm" data-sim="facing" ${!test.on ? 'disabled' : ''}>${ic('eye')}Two students face each other</button>
          <button class="sm" data-sim="phone" ${!test.on ? 'disabled' : ''}>${ic('eye')}A student takes out a phone</button>
          <button class="sm" data-sim="mutter" ${!test.on ? 'disabled' : ''}>${ic('mic')}A student mutters</button>
          <button class="sm" data-sim="laugh">${ic('mic')}Someone laughs loudly</button></div>` : ''}
        <h3 style="font-size:14px;margin:18px 0 10px">Models</h3>
        <div class="models">${Object.keys(names).map(k => `<div class="model ${mcls(MS[k])}"><i></i>${names[k]}<span class="mut" style="margin-left:auto;font-size:11px">${esc(MS[k] || 'off')}</span></div>`).join('')}</div>
        <p class="sub" style="margin-top:12px">Laughing and giggling are listened for whenever the camera is on, and checked against smiling faces near the camera. During a test, it also watches each student's head and eyes, phones, students leaning over or leaving their seat, and listens for muttering. Every flag is only a “please check”: a teacher always decides.</p>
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
  set('pose', hud.pose, hud.pose && hud.pose.hot);
  set('mut', hud.mut, hud.mut && hud.mut.label === MUTTER);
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
    const snd = isSound(x), name = whoFull(x), can = canReview(x), lk = isLook(x);
    const src = lk ? (isPicture(x) ? `The picture is deleted when a teacher marks the flag.${can ? ' Look at it, then decide.' : ''}` : 'No picture was saved.') : x.student_id ? (snd ? 'Named by a teacher.' : 'Face recognised at the moment of the flag.') : x.voice_guess ? `${snd ? 'Likely name, from the voice or the face' : 'Likely name, from the face nearest to it'} (${x.voice_conf}%).${can ? ` ${snd ? 'Listen' : 'Watch'}, then confirm or change the name.` : ''}` : (snd ? 'Several voices or an unknown voice.' : 'Face not recognised.') + (can ? ` Pick the name after ${snd ? 'listening' : 'watching'}.` : '');
    return `<article class="post">
      <header><span class="rg">${whoAv(x)}</span><div><b>${esc(name)}</b><small>${esc(x.period || '')} · ${nice(x.day)}, ${hm(x.time)}</small></div><span class="chip w">Pending</span></header>
      <div class="media ${snd ? 'snd' : 'eye'}${isPicture(x) ? ' pic' : ''}">${isPicture(x) ? `<img data-pic="${x.id}" alt="Picture of ${esc(name)}, taken at the check">` : x.clip_path ? `<button class="playbig" data-clip="${x.id}" aria-label="Play the 20-second clip">${ic('play')}</button>` : `<span class="noclip">No ${lk ? 'picture' : 'clip'} saved</span>`}<span class="cf">AI ${x.confidence}% sure</span><span class="lab">${ic(lk ? recMeta(x)[0] : snd ? 'mic' : 'eye')}${esc(lk ? missName(x) : x.result)}</span>${lk ? '' : '<span class="len">20 s</span>'}</div>
      ${can ? `<div class="pacts"><button class="ok" data-rv="${x.id}" data-v="Correct">${ic('check')}Correct</button><button data-rv="${x.id}" data-v="Wrong">${ic('x')}Wrong</button></div>` : ''}
      <p class="cap"><b>${esc(x.result)}.</b> ${esc(src)}</p>
      ${can ? `<div class="cmts">${x.student_id ? '' : `<select id="who${x.id}" aria-label="Who was it"><option value="">Who was it?</option>${S.students.map(s => `<option value="${s.id}" ${s.id === x.voice_guess ? 'selected' : ''}>${esc(s.name)}${s.id === x.voice_guess ? ' (AI guess)' : ''}</option>`).join('')}</select>`}<input class="cmt" id="note${x.id}" placeholder="Add a teacher's note…" aria-label="Teacher's note"></div>`
        : `<p class="cap mut">Waiting for the ${esc(x.period)} teacher to review.</p>`}
    </article>`;
  };
  return `<div class="feedwrap">
    <div class="feed">${P_.length ? P_.map(post).join('') : `<div class="card allclear">${ic('check')}<b>All caught up</b><span>No flags waiting for review.</span></div>`}</div>
    <aside class="g" style="align-content:start">
      <div class="g" style="grid-template-columns:1fr 1fr">${kpi('check', 'Reviewed', num(done.length), 'Last 7 days')}${kpi('eye', 'AI was right', num(acc, '%'), allDone.length + ' flags reviewed')}</div>
      <div class="card"><div class="hd"><h2>${ic('clock')}Reviewed in the last 7 days</h2></div><ul class="list scrolly">${done.map(x => `<li>${whoAv(x, 's')}<div class="t"><b>${esc(whoFull(x))}: ${esc(x.result)}</b><small>${esc(x.status)}${x.reviewed_by ? ' by ' + esc(x.reviewed_by) : ''}${x.note ? ' · “' + esc(x.note) + '”' : ''}</small></div><span class="chip ${x.status === 'Correct' ? 'f' : ''}">${esc(x.status)}</span></li>`).join('') || '<li class="empty">None yet.</li>'}</ul></div>
      <p class="sub">The AI only flags. Nothing happens to a student until a teacher marks a flag correct.</p>
    </aside></div>`;
}
async function review(id, v) {
  const x = S.recs.find(y => y.id === id), w = $('#who' + id);
  if (x?.wait) return say('This flag is still waiting to be saved. Try again when the internet is back.', 'e');
  if (v === 'Correct' && w && !w.value) { w.focus(); return say('Pick who it was first.', 'e'); }
  const ch = { status: v, reviewed_by: S.me.name, note: $('#note' + id)?.value.trim() || null };
  if (w && w.value) ch.student_id = +w.value;
  const r = await db.from('records').update(ch).eq('id', id).select().single();
  if (r.error) return say('Could not save review: ' + r.error.message, 'e');
  Object.assign(x, r.data);
  toast(`Marked ${v.toLowerCase()}.`);
  if (isLook(x)) await dropPicture(x);
  draw();
}

/* ---------------- History ---------------- */
function vHistory() {
  if (!S.students.length) return '<div class="card"><div class="empty">No students yet. The class teacher adds them in Students.</div></div>';
  const START = { week: monday(today()), month: today().slice(0, 8) + '01', term: C.TERM_START, year: C.YEAR_START };
  const from = START[S.range], t = today();
  const all = S.recs.filter(x => x.day >= from), mine = all.filter(x => x.student_id === S.sid);
  const att_ = mine.filter(x => x.type === 'attendance'), uni = mine.filter(isMiss), fl = mine.filter(x => isFlag(x) && x.status === 'Correct');
  const ap = pct(mine), late = att_.filter(x => x.result === 'Late').length, n = S.students.length || 1, cA = hasAtt(all) ? pct(all) + '%' : '–';
  const st = S.students.find(s => s.id === S.sid) || S.students[0];
  const byDay = S.range === 'week' || S.range === 'month';
  const keyOf = d => byDay ? d : monday(d);
  const buckets = [...new Set(all.filter(x => x.type === 'attendance').map(x => keyOf(x.day)))].sort().slice(-24);
  const sv = buckets.map(b => { const r = att_.filter(x => keyOf(x.day) === b); return r.length ? pct(r) : null; });
  const cv = buckets.map(b => pct(all.filter(x => x.type === 'attendance' && keyOf(x.day) === b)));
  const COLS = ['#1F5FE0', '#14B8A6', '#F5A524', '#E5484D', '#8B5CF6'];
  const items = [...new Set(S.recs.filter(isMiss).map(missName))].sort();
  const parts = items.map((u, i) => ({ label: u, v: uni.filter(x => missName(x) === u).length, color: COLS[i % COLS.length] })).filter(p => p.v);
  const weeks = [...new Set(all.filter(x => x.type === 'attendance').map(x => monday(x.day)))].sort().slice(-8);
  const fRows = weeks.map(w => ['Week of ' + nice(w), fl.filter(x => monday(x.day) === w).length]);
  const cU = +(all.filter(isMiss).length / n).toFixed(1), cF = +(all.filter(x => isFlag(x) && x.status === 'Correct' && x.student_id).length / n).toFixed(1);
  const statusOf = d => { const r = att_.filter(x => x.day === d); if (!r.length) return ''; const ab = r.filter(x => x.result === 'Absent').length; if (ab === r.length) return 'a'; if (ab) return 'h'; return r.some(x => x.result === 'Late') ? 'l' : 'p'; };
  const firstAtt = S.recs.find(x => x.type === 'attendance')?.day, hFrom = firstAtt && firstAtt > from ? firstAtt : from;
  const tl = mine.slice().sort(order), shown = S.more ? tl : tl.slice(0, 30);
  const sug = S.q ? S.students.filter(s => s.name.toLowerCase().includes(S.q.toLowerCase())) : S.students;
  const opts = x => x.type === 'attendance' ? ['Present', 'Late', 'Absent'] : x.type === 'uniform' ? [...new Set([C.FULL_UNIFORM_CLASS, ...UNI_MISSES, ...items.filter(u => u !== HAIRCUT && u !== FEET), x.result])] : isLook(x) ? [x.result, HAIRCUT + ': not in order', FEET + ': not in order'] : [...C.POSE_FLAG_CLASSES, MUTTER, ...C.SOUND_FLAG_CLASSES];
  const tli = x => {
    const [i, k] = recMeta(x), editing = S.edit === x.id;
    const extra = `${x.clip_path ? `<button class="sm" data-clip="${x.id}" aria-label="${isPicture(x) ? 'Show picture' : 'Play clip'}">${ic(isPicture(x) ? 'eye' : 'play')}</button>` : ''}${S.me.role === 'class_teacher' ? `<button class="sm" data-ed="${x.id}" aria-label="Correct this record">${ic('edit')}</button>` : ''}`;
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
          <div><b class="${low ? 'bad' : ''}">${att_.length ? ap + '%' : '–'}</b><small>present</small></div>
          <div><b>${late}</b><small>days late</small></div>
          <div><b>${uni.length}</b><small>uniform misses</small></div>
          <div><b>${fl.length}</b><small>flags confirmed</small></div>
        </div>
        <p class="bio">Roll ${esc(st.roll_no || '–')} · ${esc(st.class || C.CLASS_NAME || '')}${st.parent_contact ? ' · Parent ' + esc(st.parent_contact) : ''}<br><span>Class average: ${cA} attendance · ${cU} uniform misses · ${cF} flags</span></p>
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
    <div class="card"><h2>${ic('chart')}Attendance ${byDay ? 'by day' : 'by week'}</h2><p class="sub">${esc(first(st.id))} against the class</p><div style="margin-top:10px">${lineChart([{ name: first(st.id), vals: sv, color: '#1F5FE0' }, { name: 'Class', vals: cv, color: '#98A2B3', dash: true }], buckets.map(nice), { w: 500, threshold: C.ALERT_ATTENDANCE_BELOW, unit: '%', label: 'Attendance compared with the class' })}</div></div>
    <div class="card"><h2>${ic('shirt')}Uniform misses by item</h2><div style="margin-top:14px">${donut(parts, 'misses')}</div></div>
    <div class="card"><h2>${ic('flag')}Confirmed flags by week</h2><div style="margin-top:14px">${hbars(fRows, Math.max(1, ...fRows.map(r => r[1])))}</div></div>
  </div>
  <div class="card" style="margin-top:18px"><div class="hd"><div><h2>${ic('clock')}Timeline</h2><p class="sub">${tl.length} records · newest first${S.me.role === 'class_teacher' ? ' · the pencil corrects a record' : ''}</p></div></div>
    <ul class="list tl">${shown.map(tli).join('') || '<li class="empty">No records in this range.</li>'}</ul>
    ${tl.length > 30 && !S.more ? '<div class="row"><button data-a="more">Show all records</button></div>' : ''}</div>`;
}
async function saveCorrection(id) {
  const x = S.recs.find(y => y.id === id), nv = $('#ed' + id).value;
  S.edit = null;
  if (x.wait) { draw(); return say('This record is still waiting to be saved. Try again when the internet is back.', 'e'); }
  if (nv === x.result) return draw();
  const ch = { result: nv, note: (x.note ? x.note + ' ' : '') + `Corrected by ${S.me.name} (was ${x.result}).` };
  if (x.type === 'flag' && x.status === 'Pending') ch.status = 'Correct';
  const r = await db.from('records').update(ch).eq('id', id).select().single();
  if (r.error) return say('Could not save correction: ' + r.error.message, 'e');
  Object.assign(x, r.data);
  toast('Record corrected.');
  if (isLook(x)) await dropPicture(x);
  draw();
}

/* ---------------- Alerts: chats ---------------- */
function weekSummary(s) {
  const wk = monday(today()), m = S.recs.filter(x => x.day >= wk && x.student_id === s.id), a = m.filter(x => x.type === 'attendance');
  const here = a.filter(x => x.result !== 'Absent').length, late = a.filter(x => x.result === 'Late').length, uni = m.filter(x => x.type === 'uniform' && x.result !== 'Not sure'), miss = uni.filter(isMiss).length, fl = m.filter(x => isFlag(x) && x.status === 'Correct').length, days = k => new Set(m.filter(x => isMiss(x) && isLook(x) && missName(x) === k).map(x => x.day)).size, hair = days(HAIRCUT), feet = days(FEET);
  const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
  return `${s.name}, week of ${nice(wk)}: ` + (!a.length ? 'no attendance taken yet.' : here ? `present for ${here} of ${plural(a.length, 'session')}, ${late ? 'late ' + times(late) : 'never late'}.` : `absent for ${a.length === 1 ? 'the only session so far' : `all ${a.length} sessions`}.`)
    + (!uni.length ? '' : miss ? ` Uniform incomplete ${times(miss)}.` : ' Full uniform at every check.') + (hair ? ` Haircut not as the school asks (${plural(hair, 'day')}).` : '') + (feet ? ` Shoes or socks not black (${plural(feet, 'day')}).` : '') + (fl ? ` ${plural(fl, 'classroom flag')} confirmed by a teacher.` : ' No classroom flags.');
}
function vAlerts() {
  const A = computeAlerts(), wk = monday(today()), term = S.recs.filter(x => x.day >= C.TERM_START);
  const rank = S.students.map(s => { const m = term.filter(x => x.student_id === s.id); return { s, p: hasAtt(m) ? pct(m) : null, u: m.filter(isMiss).length, f: m.filter(x => isFlag(x) && x.status === 'Correct').length }; })
    .sort((a, b) => (b.p ?? -1) - (a.p ?? -1) || a.u - b.u || a.f - b.f);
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
        <div class="msg in"><b class="from">Third Eye</b>Alerts appear when attendance is below ${C.ALERT_ATTENDANCE_BELOW}%, when there are ${C.ALERT_UNIFORM_PER_WEEK} or more uniform misses in a week, or ${C.ALERT_FLAGS_IN_14_DAYS} or more confirmed flags in two weeks.<time>${esc(nice(today()))}</time></div>
        <div class="msg in wide"><b class="from">Class ranking this term</b>
          <div class="rk2">${rank.map((x, i) => `<div><span class="mono">${i + 1}</span>${av(x.s.name, x.s.id, 's')}<span class="nm">${esc(x.s.name)}</span><span class="bar"><i style="width:${x.p ?? 0}%;${x.p < C.ALERT_ATTENDANCE_BELOW ? 'background:#E5484D' : ''}"></i></span><span class="mono">${x.p == null ? '–' : x.p + '%'}</span></div>`).join('') || '<span class="mut">No students yet.</span>'}</div>
          <small class="mut">Order: attendance, then fewer uniform misses, then fewer confirmed flags.</small><time>${esc(nice(today()))}</time></div>
        <div class="msg in"><b class="from">Third Eye</b>Parents don't open the app. Open a student's chat, copy the message and send it to the parent.<time>${esc(nice(today()))}</time></div>
      </div></div>`;
  } else {
    const s = cur.s, txt = weekSummary(s), copied = S.copied.has(s.id + '|' + wk);
    conv = `<div class="conv">
      <header class="chead"><button class="back" data-a="chatback" aria-label="Back to chats">${ic('chevL')}</button>${av(s.name, s.id)}<div><b>${esc(s.name)}</b><small>${s.parent_contact ? 'Parent: ' + esc(s.parent_contact) : 'No parent contact saved'}</small></div><button class="sm" data-sid="${s.id}" data-go="history" aria-label="History">${ic('chart')}<span>History</span></button></header>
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
        ${S.rules ? `<small class="mut">Haircut rule: ${s.hair_ok ? 'excused' : s.rule ? (s.rule === 'Girl' ? 'girls' : 'boys') : 'not set'}</small>` : ''}
        <small class="${faceCount(s.id) ? 'mut' : 'need'}">${faceCount(s.id) ? `Face: ${plural(faceCount(s.id), 'photo')} learned` : 'No face photos yet'}</small>
        <small class="mut">${hasVoice(s.id) ? 'Voice learned' : 'No voice yet'} · ${s.parent_contact ? 'Parent: ' + esc(s.parent_contact) : 'No parent contact'}</small>
        ${S.leaving === s.id
          ? `<div class="alert" style="margin:6px 0 0;text-align:left">${ic('alert')}<div>Delete all of ${esc(s.name)}'s records and clips? This can't be undone.<div class="row"><button class="sm b3" data-del="${s.id}">${ic('trash')}Delete</button><button class="sm" data-a="cancel">Cancel</button></div></div></div>`
          : S.editSt === s.id
          ? `<form class="edst" data-id="${s.id}" style="display:grid;gap:8px;width:100%;margin-top:6px"><input id="en" value="${esc(s.name)}" required aria-label="Full name"><div class="row" style="margin:0"><input id="er" value="${esc(s.roll_no || '')}" placeholder="Roll number" aria-label="Roll number"><input id="ec" value="${esc(s.class || '')}" placeholder="Class" aria-label="Class"></div>${ruleFields('e', s)}<input id="ep" value="${esc(s.parent_contact || '')}" placeholder="Parent contact" aria-label="Parent contact"><div class="row" style="margin:0;justify-content:center"><button class="sm ok">${ic('check')}Save</button><button type="button" class="sm" data-a="noedst">Cancel</button></div></form>`
          : `<div class="cbtns"><button class="sm ${faceCount(s.id) ? '' : 'b1'}" data-teach="${s.id}">${ic('scan')}Face photos</button><button class="sm" data-voice="${s.id}">${ic('mic')}Voice</button><button class="sm" data-sid="${s.id}" data-go="history">${ic('chart')}History</button><button class="sm" data-edst="${s.id}">${ic('edit')}Edit</button><button class="sm left" data-left="${s.id}">${ic('trash')}Student has left</button></div>`}</div>`;
    }).join('') || '<div class="empty">No students yet. Add the first one.</div>'}</div>
    <div class="g" style="align-content:start"><div class="card"><h2>${ic('shirt')}Uniform</h2><p class="sub">${uniformLine()}</p><div class="row"><button class="b1" data-teach="uniform">${ic('shirt')}Uniform photos</button><button data-a="timport">${ic('download')}Import a file</button></div></div>
    <div class="card"><h2>${ic('mic')}Voices</h2><p class="sub">${voicesLine()}</p><div class="row"><button data-voice="Teacher">${ic('mic')}Voice of a teacher</button></div></div>
    <div class="card"><h2>${ic('plus')}Add a student</h2><p class="sub">Then add 5 to 10 photos of the face.</p>
      <form id="addst" style="display:grid;gap:10px;margin-top:14px">
        <input id="sn" placeholder="Full name" required aria-label="Full name">
        <div class="row" style="margin:0"><input id="sr" placeholder="Roll number" aria-label="Roll number"><input id="sc" placeholder="Class" value="${esc(C.CLASS_NAME || '')}" aria-label="Class"></div>
        ${ruleFields('s', {})}
        <input id="sp" placeholder="Parent contact" aria-label="Parent contact">
        <button class="b1">${ic('plus')}Add student</button></form>${S.rules ? '' : '<p class="sub" style="margin-top:14px">To choose the haircut rule for each student, run supabase-update.sql once in Supabase (SQL Editor).</p>'}</div></div></div>`;
}
const ruleFields = (k, s) => !S.rules ? '' : `<select id="${k}b" aria-label="Haircut rule"><option value="none">Haircut rule: not set</option>${['Boy', 'Girl'].map(r => `<option value="${r}" ${s.rule === r ? 'selected' : ''}>Haircut rule: ${r.toLowerCase()}s</option>`).join('')}</select><select id="${k}h" aria-label="Haircut check"><option value="yes">Haircut is checked</option><option value="ok" ${s.hair_ok ? 'selected' : ''}>Excused from the haircut check</option></select>`;
const ruleValues = k => !S.rules ? {} : { rule: $('#' + k + 'b').value === 'none' ? null : $('#' + k + 'b').value, hair_ok: $('#' + k + 'h').value === 'ok' };
const sameName = e => /duplicate|already exists/i.test(e.message) ? 'A student with this name is already in the list.' : null;
async function saveStudent(id) {
  const x = S.students.find(y => y.id === id), o = { name: $('#en').value.trim(), roll_no: $('#er').value.trim() || null, class: $('#ec').value.trim() || null, parent_contact: $('#ep').value.trim() || null, ...ruleValues('e') };
  if (!x || !o.name) return;
  const r = await db.from('students').update(o).eq('id', id).select().single();
  if (r.error) return say(sameName(r.error) || 'Could not save: ' + r.error.message, 'e');
  const renamed = x.name !== r.data.name;
  Object.assign(x, r.data); S.students.sort(byRoll); S.editSt = null;
  toast('Saved.');
  draw();
}
async function addStudent() {
  const o = { name: $('#sn').value.trim(), roll_no: $('#sr').value.trim() || null, class: $('#sc').value.trim() || null, parent_contact: $('#sp').value.trim() || null, ...ruleValues('s') };
  if (!o.name) return;
  const r = await db.from('students').insert(o).select().single();
  if (r.error) return say(sameName(r.error) || 'Could not add student: ' + r.error.message, 'e');
  S.students.push(r.data); S.students.sort(byRoll);
  if (!S.sid) S.sid = r.data.id;
  $('#sn').value = ''; $('#sr').value = ''; $('#sp').value = ''; if (S.rules) { $('#sb').value = 'none'; $('#sh').value = 'yes'; }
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
  students: ['Students', () => 'Add students, their face photos, voices and the uniform']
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
  const bad = S.err || queue.length, st = DEMO ? 'demo' : bad ? 'bad' : 'ok';
  $('#hdacts').innerHTML = `<button class="hdbtn" data-t="alerts" aria-label="Alerts${nA ? ', ' + nA : ''}" ${S.tab === 'alerts' ? 'aria-current="page"' : ''}>${ic('bell')}${nA ? `<span class="badge">${nA}</span>` : ''}</button><button class="hdbtn avbtn" data-sheet="1" aria-label="Account and sign out">${av(S.me.name, S.me.id)}<i class="st ${st}"></i></button>`;
  $('#cls').textContent = C.CLASS_NAME || '';
  $('#title').textContent = TITLES[S.tab][0];
  $('#subtitle').textContent = TITLES[S.tab][1]();
  $('#dbdot').style.cssText = DEMO ? 'background:#8B5CF6' : bad ? 'background:#F04438' : '';
  $('#dbtxt').textContent = DEMO ? 'Demo data' : bad ? 'Connection problem' : 'Connected';
  const v = $('#view'), y = scrollY, f = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  const keep = {};
  v.querySelectorAll('input[id],select[id],textarea[id]').forEach(e => { if (/^(note|who|draft|lookwho|[se][nrcpbh]$)/.test(e.id)) keep[e.id] = e.value; });
  v.innerHTML = (S.err ? `<p class="err">${esc(S.err)}</p>` : '') + VIEWS[S.tab]();
  for (const [k, val] of Object.entries(keep)) { const e = document.getElementById(k); if (e && val) e.value = val; }
  v.classList.toggle('anim', S.anim && !reduced);
  if (S.anim) { countUp(); S.anim = false; }
  if (S.tab === 'class' && live.on && !DEMO) { const w = $('#camwrap'); if (w) { w.style.aspectRatio = (video.videoWidth || 16) + '/' + (video.videoHeight || 9); w.prepend(video); if (video.paused) video.play().catch(() => {}); } }
  paintHUD(); fillPictures();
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
    if (queue.length) await sendAgain();
    if (queue.length) { if (modal) closeModal(); return say(`${plural(queue.length, 'record')} not saved yet. Wait for the internet before signing out.`, 'e'); }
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
  if (d.a === 'attend') return endAtt(true);
  if (d.a === 'attkeep') { att.ask = false; return draw(); }
  if (d.a === 'test') return startTest();
  if (d.look) { look[d.look] = !look[d.look]; if (live.on) { startLook(); startWear(); } return draw(); }
  if (d.a === 'lookgo') { const st = S.students.find(x => x.id === +$('#lookwho').value); return st && lookAt(st); }
  if (d.a === 'lookskip') { look.skip = look.i + 1; return; }
  if (d.a === 'lookstop') return lookStop();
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
  if (d.left) { S.leaving = +d.left; S.editSt = null; return draw(); }
  if (d.voice) return openTeach('voice', d.voice === 'Teacher' ? 'Teacher' : +d.voice); if (d.a === 'tvoice') return teachVoice();
  if (d.teach) return openTeach(d.teach === 'uniform' ? 'uniform' : 'face', d.teach === 'uniform' ? null : +d.teach);
  if (d.a === 'tfiles') return teachFiles(); if (d.a === 'tcam') return teachCamera(); if (d.a === 'tdel') return teachDelete(); if (d.tdel) return teachDelete(d.tdel); if (d.a === 'timport') return importSamples();
  if (d.edst) { document.querySelector('.edst')?.remove(); S.editSt = +d.edst; S.leaving = null; draw(); $('#en')?.focus(); return; }
  if (d.a === 'noedst') { S.editSt = null; return draw(); }
  if (d.del) return removeStudent(+d.del);
  if (d.copy) { try { await navigator.clipboard.writeText(d.copy); toast('Copied. Paste it into a message to the parent.'); } catch (x) { toast('Copying is not allowed here. Select the text and copy it.', 'e'); } }
});
document.addEventListener('change', e => { if (e.target.id === 'period') S.period = e.target.value; if (e.target.id === 'tw') teach.who = e.target.value; if (e.target.id === 'tm') teach.what = e.target.value; });
document.addEventListener('input', e => {
  if (e.target.id === 'cq') { S.chatQ = e.target.value; return draw(); }
  if (e.target.id !== 'q') return;
  S.q = e.target.value;
  const m = S.students.filter(s => s.name.toLowerCase().includes(S.q.toLowerCase()));
  if (m.length === 1) S.sid = m[0].id;
  draw();
});
document.addEventListener('submit', e => { if (e.target.id === 'addst') { e.preventDefault(); addStudent(); } if (e.target.classList.contains('edst')) { e.preventDefault(); saveStudent(+e.target.dataset.id); } });

async function openClip(id) {
  const x = S.recs.find(y => y.id === id); if (!x) return;
  $('#clipT').textContent = `${x.result} · ${whoFull(x)}`;
  $('#clipS').textContent = `${nice(x.day)}, ${hm(x.time)} · ${x.period || ''} · AI ${x.confidence}% sure`;
  if (x.wait) return say('This clip is still waiting to be saved. Try again when the internet is back.', 'e');
  if (isPicture(x)) { $('#clipBody').innerHTML = `<img class="lookbig" data-pic="${x.id}" alt="Picture taken at the check">`; fillPictures(); }
  else if (DEMO || x.clip_path === 'demo') {
    $('#clipBody').innerHTML = `<div class="ph"><div>${ic('play')}<p>Sample flag in demo mode.<br><small>In the real app, the 20-second clip with sound plays here: 10 seconds before the flag and 10 after.</small></p></div></div>`;
  } else {
    const r = await db.storage.from('clips').createSignedUrl(x.clip_path, 600);
    if (r.error) return say('Could not open clip: ' + r.error.message, 'e');
    $('#clipBody').innerHTML = '<video id="clipV" controls playsinline autoplay></video>';
    $('#clipV').onerror = () => { if ($('#clipV')) $('#clipBody').innerHTML = `<div class="ph"><div>${ic('alert')}<p>This clip can't be played here.<br><small>Check the internet connection, or open the app in Chrome or Edge.</small></p></div></div>`; };
    $('#clipV').src = r.data.signedUrl;
  }
  if (!$('#clip').classList.contains('on')) { $('#clip').classList.add('on'); pushModal('clip'); }
  $('#clipX').focus();
}
function closeClipNow() { teachStop(); const v = $('#clipV'); if (v) { v.pause(); v.removeAttribute('src'); } $('#clipBody').innerHTML = ''; $('#clip').classList.remove('on'); }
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
