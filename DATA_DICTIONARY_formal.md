# DATA_DICTIONARY_formal（fish12_formal_v1，release 分支，只有一輪審核）

資料只在完成時送出一次（`stage=complete`），同一 session 覆寫。試算表兩張表：`participants`（一人一列）、`trials`（一人 12 列）。欄位定義見 `gas/Code_formal.gs`；本版沒有第一輪、信心、前後半、A/B 清單相關欄位，請用新試算表。

## 分組與貼文分配
- 管理員編號第 1 碼：S＝鷹架組（`treatment`）、C＝對照組（`control`）；第 2 碼之後任意字元，至少 3 碼，格式錯誤不能登入。
- 貼文分配：種子＝管理員編號（`mulberry32(hashSeed(編號))`）。每類（accurate／context／false）的 4 個說法依編號洗牌，依序配上 人類文＋真實圖、人類文＋AI 圖、AI 文＋真實圖、AI 文＋AI 圖；呈現順序分前 6／後 6：每類的 4 篇依「對角」分兩組（人類文＋真實圖＋AI 文＋AI 圖；人類文＋AI 圖＋AI 文＋真實圖），各進一半，兩半內部各自隨機。兩半都是三類各 2、人類文 3／AI 文 3、真實圖 3／AI 圖 3，且 4 種組合都出現。每人人類文 6／AI 文 6、真實圖 6／AI 圖 6，每類每種組合各 1。同編號重新整理不變，研究者可重算。
- 鷹架撤除（scaffold_v4_fade_1208 起）：鷹架組只有前 6 則下方有四句問句，後 6 則沒有；對照組 12 則都沒有。兩組在第 6 則後都有一張過場卡。分析時以 rv_position ≤ 6 判斷前半（raw_json 的 review[] 另有 half）。scaffold_version 為 scaffold_v3_1202 的正式版資料是 12 則都有問句、順序不分半。

## participants 表
received_at、stage（complete）、study（fish12_formal_v1）、session、sid、group、mode、dev、started、finished、n_review、screen、ua、raw_json（整包資料）、n_reloads、assign_persisted、assign_source（code／dev_url）、scaffold_version。

## trials 表（一人 12 列）
| 欄位 | 意義 |
|---|---|
| session, sid, group, dev | 受試者層級 |
| post_id, post_code, claim_id, material_code, category, expected, poster_kind | 貼文資訊 |
| text_source | 文字版本：human／ai |
| img_source, img_file | 圖片：real／ai 與檔案 |
| rv_position | 呈現位置 1–12 |
| rv_verdict | 處置 pass／warn／back |
| rv_comments_count, rv_comments | 理由條數（未刪除）；理由陣列（JSON，含 anchor、text_anchor、reason_text、categories、removed、edited） |
| rv_basis_order | 類別選項在該則的顯示順序（`\|` 分隔） |
| rv_first_click_ms, rv_decision_ms, rv_verdict_changes | 首次點處置、決策時間、處置切換次數 |
| rv_prompted | 該則是否顯示四句問句（鷹架組前 6 則 true） |
| rv_aid_open_count, rv_aid_opened_keys, rv_aid_events | 四句問句的點開次數、點開過哪幾句、事件 |
| img_zoom_count, img_zoom_ms | 圖片放大次數、放大檢視累計毫秒 |

三種處置都必須寫至少 1 條理由（≥4 字、至少 1 個類別）才能送出。

## raw_json 主要結構
`R`：study、session、sid、group、assign_source、started、finished、device、stage_times、review_order（post id 的呈現順序）、review[]、prep（審核前練習：video_variant、intro/tool/outro ms、items[] 含 marks_*、aid_events 等；scaffold_v5_pracimg_1230 起另有 img_file、img_zoom_count、img_zoom_ms）、community、reloads；另有 basis_config、prep_truth、truth[]（每則的 claim、category、text_source、img_source、img_file）。

review[] 每則：id、position、shown_at、first_click_ms、verdict_changes[{v,ms}]、verdict、prompted、comments[]、basis_order、decision_ms、aid_kind、aid_events[]、aid_open_count、aid_opened_keys、held、img_source、img_file、img_zoom_count、img_zoom_ms（另有 1202 起固定為 null 的舊欄位 open_reason、basis 等，向下相容）。時間欄位皆為從該則顯示起算的毫秒。

沒有「判斷依據勾選」：1202 起理由改為段落留言，勾選的類別在 rv_comments 的 categories。
