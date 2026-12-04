/**
 * 漁電共生 正式版（fish12_formal_v1）：接收平台送出的作答紀錄，寫入這份 Google 試算表。
 * 部署：擴充功能 → Apps Script → 貼上本檔 → 部署 → 管理部署作業 → 編輯 → 新版本（網址不變）
 *       執行身分「我」、存取權「所有人」。
 *
 * participants：一人一列，以 session 覆寫（完成時送出）。raw_json 存整包資料
 *   （含 review、prep、truth、basis_config 等），欄位拆不完的都在裡面。
 * trials：一人 12 列（每則貼文一列），只在 stage=complete 時寫入。
 * 本版欄位與 v1、v2 開發版都不同（沒有第一輪與信心欄位），請用新試算表。
 */
const P_COLS = ['received_at','stage','study','session','sid','group','mode','dev','started','finished',
  'n_review','screen','ua','raw_json','n_reloads','assign_persisted','assign_source','scaffold_version'];
const T_COLS = ['session','sid','group','dev',
  'post_id','post_code','claim_id','material_code','category','expected','text_source','poster_kind',
  'img_source','img_file',
  'rv_position','rv_verdict','rv_basis_order','rv_first_click_ms','rv_decision_ms','rv_verdict_changes',
  'rv_prompted','rv_comments_count','rv_comments','rv_aid_open_count','rv_aid_opened_keys','rv_aid_events',
  'img_zoom_count','img_zoom_ms'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const p = sheet_(ss, 'participants', P_COLS);
    const row = Object.assign({}, d, {received_at: new Date(), raw_json: String(d.raw || '').slice(0, 49000)});
    const vals = P_COLS.map(function (k) { return cell_(row[k]); });
    const sidx = P_COLS.indexOf('session') + 1;
    const ids = p.getLastRow() > 1 ? p.getRange(2, sidx, p.getLastRow() - 1, 1).getValues() : [];
    let at = -1;
    for (let i = 0; i < ids.length; i++) if (ids[i][0] === d.session) { at = i + 2; break; }
    if (at > 0) p.getRange(at, 1, 1, vals.length).setValues([vals]); else p.appendRow(vals);

    if (d.stage === 'complete' && d.trials && !hasTrials_(ss, d.session)) {
      const t = sheet_(ss, 'trials', T_COLS);
      const rows = d.trials.map(function (r) {
        const x = Object.assign({session: d.session, sid: d.sid, group: d.group, dev: d.dev}, r);
        return T_COLS.map(function (k) { return cell_(x[k]); });
      });
      t.getRange(t.getLastRow() + 1, 1, rows.length, T_COLS.length).setValues(rows);
    }
    return json_({ok: true});
  } catch (err) {
    return json_({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

/* 用瀏覽器打開部署網址時顯示，用來確認部署成功。
 * ?action=data&key=讀取金鑰：給研究者後台頁（admin.html）讀資料用，回傳 participants（不含 raw_json）與 trials。
 * 讀取金鑰存在「專案設定 → 指令碼屬性」的 READ_KEY（沒設定就一律拒絕），不要寫進程式碼。 */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== 'data') return json_({ok: true, msg: 'fish12 formal endpoint'});
  const key = PropertiesService.getScriptProperties().getProperty('READ_KEY');
  if (!key || p.key !== key) return json_({ok: false, error: 'unauthorized'});
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return json_({ok: true, generated: new Date().toISOString(), participants: rows_(ss, 'participants', ['raw_json']), trials: rows_(ss, 'trials', [])});
}
function rows_(ss, name, skip) {
  const s = ss.getSheetByName(name);
  if (!s || s.getLastRow() < 2) return [];
  const v = s.getDataRange().getValues(), h = v[0];
  return v.slice(1).map(function (r) {
    const o = {};
    h.forEach(function (k, i) { if (skip.indexOf(k) < 0) o[k] = (r[i] instanceof Date) ? r[i].toISOString() : r[i]; });
    return o;
  });
}

function sheet_(ss, name, cols) {
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.setFrozenRows(1); }
  s.getRange(1, 1, 1, cols.length).setValues([cols]);
  return s;
}
function hasTrials_(ss, session) {
  const t = ss.getSheetByName('trials');
  if (!t || t.getLastRow() < 2) return false;
  return t.getRange(2, 1, t.getLastRow() - 1, 1).getValues().some(function (r) { return r[0] === session; });
}
function cell_(v) { return (v === null || v === undefined) ? '' : (typeof v === 'object' ? JSON.stringify(v) : v); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
