# 漁電共生社團審核：正式版（fish12_formal_v1，只有一輪審核）

舊版（兩輪、A/B 清單）已封存：tag `v1-archive`、分支 `archive/v1`；開發版在分支 `v2-redesign`。

流程：開始 → 情境 → 審核前練習（鷹架組＝預防接種、對照組＝版規）→ 審核（一輪，不限時，每則至少寫 1 條理由）→ 事後說明 → 完成並自動上傳

## 網址參數

| 參數 | 作用 | 例 |
|---|---|---|
| `sid` | 預先填好管理員編號 | `?sid=S001` |
| `group` | **只在 `?dev=1` 有效**（研究者測試用）。受試者的組別由管理員編號第 1 碼決定：S＝鷹架組、C＝對照組；第 2 碼之後任意，至少 3 碼 | `?dev=1&group=control` |
| `dev` | 研究者模式（可跳關、看正確性標記）；上傳的資料 `dev` 欄為 TRUE | `?dev=1` |
| `setup` | 研究者設定頁（產生帶編號的網址） | `?setup=1` |

研究者後台：`admin.html?key=讀取金鑰`（可加 `&sid=編號`；`?demo=1` 假資料預覽）。金鑰設在 Apps Script 的「專案設定 → 指令碼屬性」`READ_KEY`，修改 `Code_formal.gs` 後要重新部署新版本。

貼文版本（人類文／AI 文）、圖片（真實／AI）與呈現順序由管理員編號當亂數種子分配，欄位說明見 `DATA_DICTIONARY_formal.md`。

正式網址（Vercel，push 到 main 會自動更新）：`https://ssiplatform.vercel.app/`

## 一、設定 Google 試算表（Apps Script）

1. 新建一份 Google 試算表 → 擴充功能 → Apps Script
2. 把 `apps-script/Code.gs` 的內容整份貼上，存檔
3. 部署 → 新增部署作業 → 類型選「網頁應用程式」
   - 執行身分：**我**
   - 誰可以存取：**所有人**
4. 授權後複製「網頁應用程式網址」（`https://script.google.com/macros/s/.../exec`）
5. 貼到 `index.html` 的 `const GAS_URL = '...'`
6. 用瀏覽器打開那個網址，看到 `{"ok":true,...}` 就代表部署成功

之後如果改了 `Code.gs`，要「管理部署作業 → 鉛筆（編輯）→ 版本選『新版本』→ 部署」，網址才會沿用。新增的欄位都接在最後面，舊資料不會錯位。

試算表會自動建立兩個工作表：

- **participants**：一人一列。第一輪結束先寫一次（`stage = fast_done`），完成時覆寫成 `complete`。`stage` 停在 `fast_done` 的就是中途離開的人。`raw_json` 是完整原始紀錄。
- **trials**：一人 12 列（每則貼文一列，含第一輪處置／秒數／信心、第二輪處置／理由／SSR 面向、`changed`、`shift`），可以直接拿去分析。

## 二、放上 GitHub Pages

1. 在 GitHub 建一個新的 **Public** 儲存庫（本專案：`sufutree/SSI-Post-Moderation-Platform`），不要勾選建立 README
2. 在這個資料夾執行：
   ```
   git remote add origin https://github.com/sufutree/SSI-Post-Moderation-Platform.git
   git push -u origin main
   ```
3. 儲存庫 → Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main`／`/(root)` → Save
4. 約一分鐘後網址會出現在同一頁

## 注意

- 修改提醒／退回理由：在原專案用「理由編輯器.html」改好後，把產生的 `理由設定.js` 複製過來，改名成 `reasons.js`。
- 受試者若重新整理頁面會從頭開始（離開前瀏覽器會跳出提醒）；同一台電腦的作答也會備份在 localStorage。
- 上傳失敗時，完成頁會出現「重新送出／下載作答紀錄」按鈕當備援。
- 公開的 GitHub Pages 原始碼看得到每則貼文的正確答案，施測時不要讓受試者打開開發者工具。

## 體驗模式
管理員編號輸入 `tests`（鷹架組）或 `testc`（對照組）即可體驗完整流程；不存檔、不送出資料、可重複使用。
