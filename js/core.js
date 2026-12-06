/* State in localStorage (load/save/normalize) and question tagging. Loaded first: defines D (= window.CLF) and S. */
'use strict';

const D = window.CLF;

/* ───────── Task statements (Exam Guide SAA-C03) + gắn nhãn câu hỏi ─────────
   Tên task nằm trong i18n/<lang>/ui.js (khóa 'task.<id>'). */
const TASKS = Object.fromEntries(['1.1', '1.2', '1.3', '2.1', '2.2', '3.1', '3.2', '3.3', '3.4', '3.5',
  '4.1', '4.2', '4.3', '4.4'].map(k => [k, true]));
(() => {
  const tags = window.CLF_TAGS || {};
  const lessons = new Map((D.course || []).map(l => [l.id, l]));
  [...D.questions, ...(D.examPool || [])].forEach(q => {
    const tg = tags[q.id]; if (!tg) return;
    if (TASKS[tg[0]]) q.t = tg[0];
    const l = !String(q.id).startsWith('x') && tg[1] && lessons.get(tg[1]);
    if (l) { l.qids = l.qids || []; if (!l.qids.includes(q.id)) l.qids.push(q.id); }
  });
})();
const KEY = 'saa-c03-study-v1';
const LOG_KEY = KEY + '-log';   // nhật ký ôn lưu riêng: không phải ghi lại mỗi lần lưu tiến độ
const LOG_MAX = 5000;          // số dòng nhật ký ôn giữ lại
const RECENT = 3;              // số lần trả lời gần nhất dùng để đánh giá câu yếu / task
const MIN = 60e3, DAY = 864e5;
const $app = document.getElementById('app');
const tip = document.getElementById('tip');

/* ───────── State (localStorage) ───────── */
const DEFAULTS = {
  cards: {},          // id → trạng thái SRS (lịch chính: Ôn hôm nay, Luyện tập, quiz bài học)
  free: {},           // id → trạng thái SRS của "Luyện tập tự do" (lịch riêng, tách hẳn khỏi cards)
  stats: {},          // questionId → { a: số lần trả lời, c: số lần đúng }
  // lastExport / backupSnooze: thời điểm xuất dữ liệu gần nhất / bấm "Để sau" ở lời nhắc sao lưu (0 = chưa). Nằm trong
  // settings để một bản app cũ còn trong cache (giữ nguyên các khóa lạ của settings) không làm mất.
  settings: { ui: 'vi', lang: 'en-first', newPerDay: 15, kw: true, examDate: '', esl: false, lastExport: 0, backupSnooze: 0 },
  newLog: { date: '', count: 0 },
  activity: {},       // 'YYYY-MM-DD' → số lượt ôn
  done: {},           // lessonId → thời điểm đánh dấu đã học
  examSeen: {},       // questionId → số lần xuất hiện trong thi thử
  examStats: {},      // questionId (kho thi thử) → { a, c }
  examFirst: {},      // questionId (kho thi thử) → [1 đúng / 0 sai, thời điểm] của lần gặp đầu tiên (dùng ước tính mức sẵn sàng)
  log: [],            // nhật ký ôn: [thời điểm, thẻ, điểm 1–4, 1 nếu là Luyện tập tự do] (giữ tối đa LOG_MAX dòng)
  exam: null,         // bài thi thử đang làm dở
  exams: [],          // lịch sử thi thử (mới nhất trước)
  v: 2                // phiên bản cấu trúc dữ liệu
};
const STATE_V = 2;
const clone = o => JSON.parse(JSON.stringify(o));
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const LANGS = ['bi', 'en-first', 'en-only'];   // chế độ song ngữ (chỉ bản tiếng Việt)
const UI_LANGS = ['vi', 'en', 'ja'];           // ngôn ngữ giao diện + nội dung giải thích
// Lần đầu mở (chưa có dữ liệu lưu): chọn ngôn ngữ giao diện theo danh sách ngôn ngữ của trình duyệt, không khớp thì 'vi'.
// (index.html có một bản rút gọn của luật này để ẩn thanh điều hướng trong lúc nạp en/ja.)
function firstLang(list) {
  for (const l of Array.isArray(list) ? list : []) { const b = String(l).toLowerCase().split('-')[0]; if (UI_LANGS.includes(b)) return b; }
  return 'vi';
}
/* Chuẩn hóa dữ liệu (từ localStorage hoặc file nhập): mỗi khóa đúng kiểu, số là Number, sai thì về mặc định */
function normalize(s) {
  if (!isObj(s)) s = {};
  const out = clone(DEFAULTS);
  // Bỏ qua __proto__ / constructor / prototype: một file nhập cố ý có các khóa này không được đổi prototype của dữ liệu
  const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
  const objMap = (v, f) => { const o = {}; if (isObj(v)) Object.keys(v).forEach(k => { if (UNSAFE.has(k)) return; const x = f(v[k]); if (x !== undefined) o[k] = x; }); return o; };
  const ac = v => {
    if (!isObj(v)) return undefined;
    const o = { a: num(v.a), c: num(v.c) };
    if (Array.isArray(v.r)) o.r = v.r.map(x => (x ? 1 : 0)).slice(-RECENT);
    return o;
  };
  // Câu của kho thi thử không bao giờ được nằm trong lịch SRS (kể cả khi file nhập có chứa)
  const poolKeys = new Set((D.examPool || []).map(q => 'q:' + q.id));
  const cardMap = v => {
    const o = objMap(v, c => {
      if (!isObj(c)) return undefined;
      const o = { ...c, ef: Math.max(1.3, num(c.ef, 2.5)), reps: Math.max(0, num(c.reps)), ivl: Math.max(0, num(c.ivl)), lapses: Math.max(0, num(c.lapses)), due: num(c.due, Date.now()), last: num(c.last) };
      if (num(c.post) > 0) o.post = num(c.post); else delete o.post;
      if (c.early) o.early = 1; else delete o.early;
      return o;
    });
    Object.keys(o).forEach(k => { if (poolKeys.has(k)) delete o[k]; });
    return o;
  };
  out.cards = cardMap(s.cards);
  out.free = cardMap(s.free);   // dữ liệu cũ chưa có khóa này → {}
  out.stats = objMap(s.stats, ac);
  out.examStats = objMap(s.examStats, ac);
  out.activity = objMap(s.activity, v => num(v));
  out.examSeen = objMap(s.examSeen, v => num(v));
  out.done = objMap(s.done, v => num(v, Date.now()));
  const st = isObj(s.settings) ? s.settings : {};
  const npd = parseInt(st.newPerDay, 10);
  out.settings = {
    ...out.settings, ...st,
    ui: UI_LANGS.includes(st.ui) ? st.ui : out.settings.ui,
    lang: LANGS.includes(st.lang) ? st.lang : out.settings.lang,
    newPerDay: Number.isFinite(npd) ? Math.max(0, Math.min(100, npd)) : out.settings.newPerDay,
    kw: st.kw === undefined ? out.settings.kw : !!st.kw,
    esl: !!st.esl,
    lastExport: Math.max(0, num(st.lastExport)), backupSnooze: Math.max(0, num(st.backupSnooze)),
    examDate: typeof st.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(st.examDate) ? st.examDate : ''
  };
  if (isObj(s.newLog) && typeof s.newLog.date === 'string') out.newLog = { date: s.newLog.date, count: num(s.newLog.count) };
  const ids = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  const ansMap = v => objMap(v, a => Array.isArray(a) ? a.map(Number).filter(Number.isInteger) : undefined);
  const ordMap = v => objMap(v, a => Array.isArray(a) ? a.map(Number).filter(Number.isInteger) : undefined);
  out.exams = (Array.isArray(s.exams) ? s.exams : []).filter(isObj).map(r => {
    const n = num(r.n);
    if (!(n > 0)) return null;
    return {
      ...r, date: num(r.date), ids: ids(r.ids), ans: ansMap(r.ans), order: ordMap(r.order), flag: ids(r.flag),
      correct: num(r.correct), n, score: num(r.score), used: num(r.used), auto: !!r.auto,
      fresh: r.fresh == null ? null : num(r.fresh),
      per: objMap(r.per, p => isObj(p) && num(p.t) > 0 ? { c: num(p.c), t: num(p.t) } : undefined)
    };
  }).filter(Boolean).slice(0, 20);
  out.log = (Array.isArray(s.log) ? s.log : []).filter(l => Array.isArray(l) && l.length >= 3 && typeof l[1] === 'string')
    .map(l => [num(l[0]), l[1], num(l[2]), l[3] ? 1 : 0]).slice(-LOG_MAX);
  out.examFirst = isObj(s.examFirst) ? objMap(s.examFirst, v => Array.isArray(v) ? [v[0] ? 1 : 0, num(v[1])] : undefined) : firstFromHistory(out);
  if (isObj(s.exam) && Array.isArray(s.exam.ids)) {
    const E = s.exam;
    out.exam = { ids: ids(E.ids), order: ordMap(E.order), ans: ansMap(E.ans), flag: ids(E.flag),
      cur: Math.max(0, Math.floor(num(E.cur))), start: num(E.start, Date.now()), dur: num(E.dur, 130 * MIN), seen: ids(E.seen) };
  }
  // Dữ liệu do bản app MỚI HƠN ghi (v lớn hơn): giữ các khóa bản này chưa biết, để một bản cũ còn trong cache không
  // xóa mất chúng. Dữ liệu khác (kể cả file nhập) chỉ giữ các khóa đã biết.
  if (num(s.v) > STATE_V) Object.keys(s).forEach(k => { if (!(k in out) && !UNSAFE.has(k)) out[k] = s[k]; });
  out.v = Math.max(STATE_V, num(s.v));
  return out;
}
// Dữ liệu cũ (trước khi có examFirst): lấy kết quả lần gặp đầu từ lịch sử thi thử (cũ nhất trước); câu chỉ làm một lần
// mà đề đã bị cắt khỏi lịch sử thì lấy từ examStats.
function firstFromHistory(st) {
  const first = {}, pool = new Map((D.examPool || []).map(q => [q.id, q]));
  st.exams.slice().reverse().forEach(r => r.ids.forEach(id => {
    const q = pool.get(id); if (!q || first[id]) return;
    const a = r.ans[id] || [];
    first[id] = [a.length === q.ans.length && q.ans.every(i => a.includes(i)) ? 1 : 0, r.date];
  }));
  Object.entries(st.examStats).forEach(([id, x]) => { if (pool.has(id) && !first[id] && x.a === 1) first[id] = [x.c ? 1 : 0, 0]; });
  return first;
}
// Chữ ký của nhật ký (số dòng + dòng cuối): chỉ ghi lại LOG_KEY khi nhật ký thay đổi
let logSig = '';
const sigOf = l => l.length + ':' + JSON.stringify(l[l.length - 1] || null);
let S = load();
function load() {
  let s = null, raw = null;
  try { raw = localStorage.getItem(KEY); s = JSON.parse(raw); } catch (e) { /* ignore */ }
  // nhật ký lưu riêng: vẫn giữ kể cả khi dữ liệu tiến độ chính bị mất / hỏng (để không bị ghi đè)
  try { const l = JSON.parse(localStorage.getItem(LOG_KEY)); if (Array.isArray(l)) s = { ...(isObj(s) ? s : {}), log: l }; } catch (e) { /* ignore */ }
  const out = normalize(s);
  // Chưa từng lưu gì → ngôn ngữ theo trình duyệt; đã có dữ liệu lưu thì lựa chọn đã lưu luôn được giữ
  if (raw === null && typeof navigator !== 'undefined') out.settings.ui = firstLang(navigator.languages || [navigator.language]);
  logSig = sigOf(out.log);
  return out;
}
function save() {
  const { log, ...rest } = S;
  try { localStorage.setItem(KEY, JSON.stringify(rest)); } catch (e) { saveFailed(); }
  const sig = sigOf(log || []);
  if (sig !== logSig) { try { localStorage.setItem(LOG_KEY, JSON.stringify(log || [])); logSig = sig; } catch (e) { saveFailed(); } }
  try { updateBadge(); } catch (e) { /* ignore */ }
}
/* Không ghi được vào localStorage (hết dung lượng, trình duyệt chặn lưu trữ): tiến độ chỉ còn trong bộ nhớ của tab này.
   Hiện MỘT lần (mỗi lần mở trang) thanh cảnh báo có nút xuất file, để người học kịp lưu tiến độ trước khi đóng tab. */
let saveWarned = false;
function saveFailed() {
  if (saveWarned) return;
  saveWarned = true;
  try {
    const bar = document.createElement('div'), text = document.createElement('span'), exp = document.createElement('button'), close = document.createElement('button');
    bar.id = 'savewarn'; bar.setAttribute('role', 'alert');
    text.textContent = t('save.failed');
    exp.textContent = t('save.export'); exp.onclick = () => exportProgress();
    close.textContent = '✕'; close.className = 'x'; close.setAttribute('aria-label', t('save.dismiss')); close.onclick = () => bar.remove();
    [text, exp, close].forEach(c => bar.appendChild(c));
    document.body.appendChild(bar);
  } catch (e) { /* ignore */ }
}
