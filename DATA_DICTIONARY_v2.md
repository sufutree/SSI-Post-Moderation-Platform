# DATA_DICTIONARY_v2

資料送出兩次：第一輪結束（`stage=fast_done`）、完成（`stage=complete`），同一 session 覆寫。
試算表兩張表：`participants`（一人一列）、`trials`（一人 12 列，只在 complete 寫入）。欄位定義見 `gas/Code_v2.gs`。

## participants 表
| 欄位 | 型別 | 意義 | 來源步驟 |
|---|---|---|---|
| received_at | 時間 | 伺服器收到時間 | Apps Script |
| stage | 文字 | fast_done／complete | go('mid')、go('end') |
| study | 文字 | 研究代號 fish12_v2_dev | 常數 STUDY |
| session | 文字 | 本次作答唯一碼（覆寫依據） | 載入頁面 |
| sid | 文字 | 管理員編號（完整編號，轉大寫） | 開始頁輸入 |
| group | 文字 | treatment（鷹架）／control | 管理員編號第 1 碼（S／C）；已不再隨機分派 |
| half_version | 數字 | 第二輪前後半版本 1／2：版本 1 前 6 則為說法 {1,3,5,7,9,11}、後 6 則為 {2,4,6,8,10,12}，版本 2 對調 | 管理員編號第 3 碼（1／2；其他不能登入） |
| list | 文字 | A／B（貼文清單） | 管理員編號第 2 碼（A／B）；已不再隨機分派 |
| assign_source | 文字 | 分派來源：code＝由管理員編號決定；dev_url＝研究者模式用網址覆蓋（只會出現在 dev=1 的測試資料） | 按「開始值班」 |
| scaffold_version | 文字 | 鷹架與對照組練習／輔助欄的內容版本，目前為 `scaffold_v3_1202`（1202 鷹架重設計：影片頁、標示練習、精簡回饋；舊版為 scaffold_v2_1124）；也寫在 raw_json | 載入頁面 |
| mode | 文字 | 網址 ?mode=（pilot 或空白） | 網址參數 |
| dev | 布林 | 是否研究者模式 | ?dev=1 |
| started／finished | ISO 時間 | 開始、完成時間 | 開始頁／結束頁 |
| time_limit_s | 整數 | 第一輪預設秒數 | 常數／?t= |
| n_fast | 整數 | 第一輪紀錄數（12） | 第一輪 |
| n_timeout | 整數 | 第一輪逾時則數 | 第一輪 |
| mean_conf | 數字 | 第一輪平均信心（1–5，不含逾時） | 第一輪 |
| n_review | 整數 | 第二輪紀錄數 | 第二輪 |
| n_changed | 整數 | 第二輪改變處置的則數 | 第二輪 |
| screen／ua | 文字 | 螢幕尺寸、瀏覽器 | 載入頁面 |
| time_limits | 文字 | 每則秒數 `id:秒,…` | 第一輪設定 |
| raw_json | JSON 文字 | 整包資料（上限 49000 字），結構見下表 | 全流程 |
| n_reloads | 整數 | 中途重新整理的次數（`raw_json.reloads` 的長度） | 接續時 |
| assign_persisted | 布林 | 進度是否成功存在瀏覽器（false＝儲存功能被擋，無法重新整理後接續；組別與清單不受影響，因為由編號決定） | 按「開始值班」 |

## raw_json 結構
| 鍵 | 內容 | 來源 |
|---|---|---|
| study, session, sid, group, list, started, finished, device{w,h,ua} | 同上 | 載入／開始 |
| assigned_at | 分派時間（ISO） | 按「開始值班」 |
| assign_source | 同上 | 按「開始值班」 |
| scaffold_version | 同上（`scaffold_v3_1202`） | 載入頁面 |
| half_version | 同上 | 按「登入」 |
| assign_persisted | 進度是否存進瀏覽器 | 按「開始值班」 |
| reloads[] | 重新整理事件 `{at, step}`（step＝重新整理當時所在步驟） | 接續時 |
| stage_times | 各步驟（brief, fast, mid, review, debrief, end）開始時間 | go() |
| fast_time_limit_ms, fast_time_limits | 第一輪限時（毫秒、每則） | 第一輪 |
| fast_order, review_order | 兩輪貼文呈現順序（post id） | 兩輪 |
| fast[] | 第一輪每則：id, position, shown_at, limit_ms, verdict（pass/warn/back/timeout）, rt_ms, confidence, conf_ms, conf_adjust；重新整理時正在計時的那一則另有 reason:'reload'（verdict=timeout） | 第一輪 |
| prep | 第二輪前練習：kind（inoc/rules）, order（鷹架組 inocA→inocC→inocB；對照組 ruleC→ruleB→ruleA）, items[{key, shown_at, verdict, tier, rt_ms（卡片出現→按下處置）, write_ms（按下處置→送出理由）, comments（練習寫的留言，格式同第二輪，只作操作檢核）, comments_count, marks_opened（鷹架組：送出前有沒有自己點開「安姐圈出來的地方」；對照組 null）, marks_open_phase（before_verdict 按處置前點開／after_verdict 按處置後、寫理由時點開／null 沒點開）, marks_open_ms（卡片出現→第一次點開的毫秒；沒點開 null）, marks_events（鷹架組送出前的操作：[{action:open 點開／next 看下一處／stop 先不看了／close 收合, n（當時已看到第幾處）, phase, ms}]；1203 起標示一次一處；對照組 null）, marks_viewed（送出前最多看到第幾處，0＝沒點開；對照組 null）, notes_dwell_ms（送出後安姐留言逐則彈出，每則從出現到按「下一則」的毫秒數；每則至少 1500 ms 才能按；兩組都有）, aid_events（1203 起：鷹架組練習的四個問句點開／收合 [{key:cx/pt/in/sk, action:open/close, ms（卡片出現起算）}]；對照組 null）, read_ms（回饋出現→按下一則）}], intro_ms（主影片頁停留時間，按「下一段」時記）, tool_ms（1203 起：工具教學影片頁停留時間，按「開始練習」時記；兩組同一支）, video_variant（實際播放的影片版本：portrait 直式／landscape 橫式；進入影片頁時依視窗比例決定，寬≥高用橫式；除此之外不另記錄播放資料）, outro_ms | mid |
| review[] | 第二輪每則，欄位見下方 | 第二輪 |
| community | `{released:[{id}]}` 第一輪放行紀錄（無數字） | 第一輪 |
| basis_config | basis.js 勾選清單（id, label, code） | 常數 |
| prep_truth | 練習正解 `{key, category, expected, best, tiers}`；tiers 為三個按鈕各自的回饋層級（best＝✓ 判得好、ok＝△ 可以但還能更好、wrong＝✗ 再想想），依 scaffold_v3_1202：錯誤訊息類退回 best／加註 wrong／放行 wrong（1202 起加註由 ok 改為 wrong）；需補充脈絡類加註 best／放行與退回 wrong；沒問題類放行 best／加註 ok／退回 wrong | 常數 |
| truth | 該受試者 12 則的 `{id, post_code, claim_id, material_code, source, category, expected, poster_kind, version_picked}`（post_code 如 P01H、material_code 如 A4，只供研究者對照；`version_picked`＝AI 版從 3 個生成版本中選了第幾版，人類版為 null；內容版本 `fish12_v2_content_1124`：human 版沿用 1120 版，AI 版為 2026-11-24 由 Claude Sonnet 5.5 依要點卡生成，模型看不到人類版）；清單見頂層 `list` | posts.js＋list |

### review[] 每則欄位
id, position, shown_at, first_click_ms（第一次點處置）, verdict_changes[{v,ms}]（處置切換）, verdict（最終處置）,
half（1＝前 6 則、2＝後 6 則）, prompted（該則是否顯示四句問句：鷹架組前 6 則為 true，其餘 false）,
comments[{anchor:title|body|poster|image|missing, start, end, text_anchor（被標的文字；missing／image 時 start、end、text_anchor 為 null）, reason_text（理由，至少 4 字）, categories（陣列，可複選，至少 1 個；沿用 v2「考慮面向」選項的 key，對照 basis_config）, created_ms（該則貼文出現起算）, edited, removed}]（段落留言式理由，兩組相同；每則至少 1 條、不設上限；start／end 為該欄位原文的字元位置；刪除只把 removed 設 true）, comments_count（未刪除的條數）,
basis_order（類別選項在該則的顯示順序）, decision_ms（從顯示到送出）, aid_kind（ssr_tips＝該則有四句問句；其餘為 null）, aid_events[{key,action,ms}]（四句問句開合；沒有問句的則為空陣列）, aid_open_count, aid_opened_keys,
（1202 起已不再收集，欄位保留、填 null，向下相容）open_reason, open_reason_len, open_first_key_ms, open_done_ms, basis, basis_n, basis_codes, basis_toggles,
stage1_verdict, stage1_confidence, held（最終非放行）, changed（與第一輪不同；第一輪逾時為 null）,
shift（嚴格度變化：放行0／加註1／退回2，第二輪減第一輪）。時間欄位皆為從該則顯示起算的毫秒。

### 貼文圖片欄位（1204 第 14 段）
每則貼文只顯示一張圖（真實圖或 AI 生成圖），兩輪同一張。`fast[]` 與 `review[]` 每則另有：img_source（real／ai）、img_file、img_zoom_count（該輪點開放大的次數）、img_zoom_ms（該輪放大檢視累計毫秒）。`truth[]` 也有 img_source、img_file。
分配規則：三類各自處理，每類裡人類文 2 則隨機 1 真實＋1 AI、AI 文 2 則也一樣；亂數種子＝管理員編號（mulberry32，種子 hashSeed(編號)；先依 claim_id 排序再洗牌），同編號重新整理不變。

## trials 表（一人 12 列）
| 欄位 | 意義 |
|---|---|
| session, sid, group, list, dev, time_limit_s | 同 participants |
| post_id | 貼文 id（claim_id*10+1 人類／+2 AI） |
| post_code | 內容檔編號（P01H、P01A…） |
| claim_id | 說法編號 1–12 |
| material_code | 素材編號（A4、F5…），只供研究者對照 |
| category | accurate／context／false |
| expected | 正解處置 pass／warn／back |
| source | human／ai |
| poster_kind | page／person |
| fast_position, fast_verdict, fast_rt_ms, fast_confidence, fast_conf_ms, fast_conf_adjust, fast_limit_s | 第一輪（逾時時 verdict=timeout、其餘空白） |
| rv_position, rv_verdict | 第二輪順位、最終處置 |
| rv_open_reason, rv_open_len, rv_open_first_key_ms, rv_open_done_ms | （1202 起為空）舊的開放理由與時間 |
| rv_basis, rv_basis_codes, rv_basis_order | rv_basis、rv_basis_codes 1202 起為空；rv_basis_order＝類別選項顯示順序（以 `\|` 分隔） |
| rv_basis_n, rv_basis_toggles | （1202 起為空） |
| rv_half, rv_prompted | 前後半（1／2）、該則是否顯示四句問句 |
| rv_comments_count | 該則留言條數（未刪除） |
| rv_comments | 留言陣列（JSON 字串；含 removed、edited） |
| rv_first_click_ms, rv_decision_ms, rv_verdict_changes | 第二輪首次點擊、決策時間、處置切換次數 |
| img_source, img_file | 該則顯示的圖片類型（real／ai）與檔案 |
| img_zoom_count, img_zoom_ms | 兩輪合計的放大次數、放大檢視毫秒 |
| changed, shift | 與第一輪的差異（見上） |
