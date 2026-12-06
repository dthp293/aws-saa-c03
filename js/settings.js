/* Settings page: language, display, schedule, export/import/reset. */
'use strict';

/* ───────── Sao lưu: xuất dữ liệu, lời nhắc sao lưu, xin trình duyệt giữ dữ liệu ───────── */
const BACKUP_DAYS = 14;   // có tiến độ mà chưa xuất dữ liệu từng này ngày → nhắc ở Trang chủ; bấm "Để sau" thì nhắc lại sau từng này ngày
function exportProgress() {
  S.settings.lastExport = Date.now(); save();   // ghi trước khi xuất: file sao lưu mang theo thời điểm của chính nó
  downloadJson(`saa-c03-progress-${today()}.json`, JSON.stringify(S, null, 2));
}
const hasProgress = () => [S.cards, S.free, S.done].some(o => Object.keys(o || {}).length > 0) || (S.exams || []).length > 0;
// Số ngày từ lần xuất gần nhất; chưa xuất lần nào thì tính từ ngày học đầu tiên. null = chưa có gì để sao lưu.
function backupAge(now = Date.now()) {
  if (!hasProgress()) return null;
  const first = Object.keys(S.activity || {}).sort()[0];
  const since = S.settings.lastExport || (first ? new Date(first + 'T00:00').getTime() : now);
  return Math.max(0, Math.floor((now - since) / DAY));
}
// Lời nhắc ở Trang chủ ('' nếu chưa cần): một dòng nhỏ, có nút Xuất và nút Để sau
function backupNudge() {
  const n = backupAge(), st = S.settings;
  if (n === null || n < BACKUP_DAYS || Date.now() - (st.backupSnooze || 0) < BACKUP_DAYS * DAY) return '';
  return `<div class="card row small" id="bkNudge" style="justify-content:space-between">
    <div>💾 ${st.lastExport ? t('backup.ago', { n }) : t('backup.never')}</div>
    <div class="row"><button class="btn" id="bkExp">${t('backup.export')}</button><button class="btn" id="bkLater">${t('backup.later')}</button></div></div>`;
}
function bindBackupNudge(redraw) {
  const ex = document.getElementById('bkExp'), later = document.getElementById('bkLater');
  if (ex) ex.onclick = () => { exportProgress(); redraw(); };
  if (later) later.onclick = () => { S.settings.backupSnooze = Date.now(); save(); redraw(); };
}
// Xin trình duyệt không tự xóa dữ liệu của trang (navigator.storage.persist). Chỉ hỏi một lần trên mỗi thiết bị, sau lượt
// học đầu tiên hoặc khi cài app (Firefox hiện hộp thoại hỏi; trình duyệt khác tự quyết định, không hỏi gì).
const PERSIST_KEY = KEY + '-persist';
function keepStorage() {
  try {
    const st = typeof navigator !== 'undefined' && navigator.storage;
    if (!st || typeof st.persist !== 'function' || localStorage.getItem(PERSIST_KEY)) return;
    localStorage.setItem(PERSIST_KEY, '1');
    Promise.resolve(st.persist()).catch(() => {});
  } catch (e) { /* ignore */ }
}

function viewSettings() {
  const st = S.settings;
  const modes = ['bi', 'en-first', 'en-only'];
  $app.innerHTML = `<h1>${t('nav.settings')}</h1>
    <div class="card"><h3 style="margin-top:0">${t('set.uiLang')}</h3>
      ${UI_LANGS.map(v => `<label class="radio"><input type="radio" name="ui" value="${v}" lang="${v}" ${UI === v ? 'checked' : ''}> <b>${LANG_NAMES[v]}</b></label>`).join('')}
      <p class="muted small" style="margin-bottom:0">${t('set.uiNote')}</p></div>
    <div class="card"><h3 style="margin-top:0">${VI ? t('set.langMode') : t('set.display')}</h3>
      ${VI ? modes.map(v => `<label class="radio"><input type="radio" name="lang" value="${v}" ${st.lang === v ? 'checked' : ''}> <b>${t('set.mode.' + v)}</b> <span class="muted small">· ${t('set.mode.' + v + '.d')}</span></label>`).join('') : ''}
      <label class="radio"><input type="checkbox" id="kw" ${st.kw ? 'checked' : ''}> ${t('set.kw')}</label></div>
    <div class="card"><h3 style="margin-top:0">${t('set.schedule')}</h3>
      <div class="row"><label>${t('set.newPerDay')} <input type="number" id="npd" min="0" max="100" value="${esc(st.newPerDay)}" style="width:80px"></label></div>
      <div class="row" style="margin-top:10px"><label>${t('set.examDate')} <input type="date" id="exam" value="${esc(st.examDate)}"></label></div></div>
    ${pwaCard()}
    <div class="card"><h3 style="margin-top:0">${t('set.data')}</h3>
      <p class="muted small">${t('set.dataNote')} ${st.lastExport ? t('backup.last', { date: new Date(st.lastExport).toLocaleDateString(LOCALE) }) : hasProgress() ? t('backup.none') : ''}</p>
      <div class="row"><button class="btn" id="exp">${t('set.export')}</button>
        <label class="btn">${t('set.import')}<input type="file" id="imp" accept=".json,application/json" hidden></label>
        <button class="btn" id="reset" style="color:var(--bad)">${t('set.reset')}</button></div>
      <p id="msg" class="small"></p></div>`;
  const msg = text => { document.getElementById('msg').textContent = text; };
  bindPwaCard();
  // Đổi ngôn ngữ: lưu rồi tải lại trang để nạp đúng bộ file i18n/<lang>/ (tiến độ giữ nguyên)
  $app.querySelectorAll('[name=ui]').forEach(r => r.onchange = () => {
    if (!UI_LANGS.includes(r.value) || r.value === UI) return;
    st.ui = r.value; save(); location.reload();
  });
  $app.querySelectorAll('[name=lang]').forEach(r => r.onchange = () => { st.lang = r.value; save(); msg(t('set.saved')); });
  document.getElementById('kw').onchange = e => { st.kw = e.target.checked; save(); msg(t('set.saved')); };
  document.getElementById('npd').onchange = e => {
    const v = parseInt(e.target.value, 10);
    if (!Number.isFinite(v)) { e.target.value = st.newPerDay; msg(t('set.npdKeep', { n: st.newPerDay })); return; }
    st.newPerDay = Math.max(0, Math.min(100, v)); e.target.value = st.newPerDay; save(); msg(t('set.saved'));
  };
  document.getElementById('exam').onchange = e => { st.examDate = e.target.value; save(); msg(t('set.saved')); };
  document.getElementById('exp').onclick = () => { exportProgress(); viewSettings(); const b = document.getElementById('exp'); if (b && b.focus) b.focus(); };
  document.getElementById('imp').onchange = e => {
    const input = e.target, f = input.files[0]; if (!f) return;
    f.text().then(text => {
      const d = JSON.parse(text);
      if (!isObj(d) || !isObj(d.cards)) throw new Error('bad');
      const next = normalize(d);   // chuẩn hóa trước khi ghi, tránh dữ liệu hỏng làm trắng trang
      // File sao lưu cũ (trước khi có i18n) không có settings.ui → giữ ngôn ngữ đang dùng, không tự chuyển về tiếng Việt
      if (!(isObj(d.settings) && UI_LANGS.includes(d.settings.ui))) next.settings.ui = UI;
      // Nhập sẽ thay toàn bộ dữ liệu hiện tại → hỏi lại, kèm tóm tắt file và dữ liệu đang có; hủy thì không đổi gì
      const count = s => ({ cards: Object.keys(s.cards).length, exams: s.exams.length });
      const a = count(next), b = count(S);
      if (!confirm(t('set.importConfirm', { cards: a.cards, exams: a.exams, lang: LANG_NAMES[next.settings.ui], curCards: b.cards, curExams: b.exams }))) { input.value = ''; return; }
      S = next; save();
      if (S.settings.ui !== UI) { location.reload(); return; }   // file nhập dùng ngôn ngữ khác → nạp lại bộ i18n
      viewSettings(); msg(t('set.imported'));
    }).catch(() => { input.value = ''; msg(t('set.badFile')); });
  };
  document.getElementById('reset').onclick = () => {
    if (!confirm(t('set.resetConfirm'))) return;
    const keep = S.settings; S = clone(DEFAULTS); S.settings = keep;
    clearInterval(examTimer); examTimer = null;
    save(); viewSettings(); msg(t('set.resetDone'));
  };
}
