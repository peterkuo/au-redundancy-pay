# au-redundancy-pay 接手紀錄

## 專案定位與地區標記
- **產品名稱**：AU Redundancy & ETP Calc（澳洲 Fair Work 資遣費試算）
- **Slug / Repo**：`au-redundancy-pay` / `peterkuo/au-redundancy-pay`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`AU`**（Australia，公開清單 `webApps` 標記 `data-region="AU"`）。
- **語系政策**：產品內文 UI 支援 `[en]`（任何未支援首選語系自動回退至 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標明適用澳洲（Australia）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生極簡階梯柱狀圖示（`icons/app-180.png`、`192.png`、`512.png`）。
- 已執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`（含完整 MIT License、`#moreApps` 與 `#feedback` 雙白名單連結）。
- 雙導流配置：`#moreApps`（`https://peterkuo.github.io/webApps/`）僅置於「？」說明彈窗底部、`#feedback` 旁；`#share` 按鈕依 R053 置於「？」說明彈窗頂端，守住主頁極簡。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs au-redundancy-pay --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs au-redundancy-pay
```

## GitHub 儲存庫、Pages 與公開目錄狀態（待 GH 發布員處理）
- **本機狀態**：已完成 `git init -b main` 與乾淨本機提交，工作區乾淨（`git status --porcelain` 為空）。
- **待辦交接**：**待 GH 發布員統一建倉、推送 `origin/main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（`data-region="AU"`、`Beta` 標籤）**。
- **預期正式網址**：`https://peterkuo.github.io/au-redundancy-pay/`
- **Local 測試清單**：已透過 `catalog.mjs --add au-redundancy-pay "AU Redundancy & ETP Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（涵蓋 NES 1–10+ 年週數與 `<15` 人豁免、ATO FY 2025–26 免稅上限 `$13,100 + $6,552 × 年資` 與 ETP 32%/17%/47% 稅率、`[en]` 語系回退、18 語系 `directory-names.json`、雙導流白名單、`offline.html`、SW 一致性與無孤兒控件）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs au-redundancy-pay --strict`：PASS（`0 error(s), 0 warn(s)`）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs au-redundancy-pay --no-slot`（於 `concurrency-gate` 槽位保護下執行）：PASS（`5/5 gates`）
- 無頭 Edge 深度 CDP 檢查（`1280×800` 與 `390×844` 全可見控件 `elementFromPoint` Hit-Test 與手機按鈕 ≥ 44×44px、SVG 年資柱點擊、`<15` 人豁免切換、Reset + Undo、`?` 彈窗 `#share`/`#moreApps`/`#feedback`、`file://offline.html` 離線互動）：PASS（0 錯誤、0 溢位、0 遮擋）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」（英文介面與說明）。
- 官方常數依據：
  - **Fair Work Act 2009 s 119 / s 121**：1–10+ 年連續服務資遣週數（`4, 6, 7, 8, 10, 11, 13, 14, 16, 12` 週，滿 10 年降至 12 週）、`<15` 人小企業豁免。
  - **ATO FY 2025–26**：Genuine Redundancy 免稅上限 `$13,100` 基數 + `$6,552` × 完整年資；Life-benefit ETP 上限 `$260,000`（未達保留年齡 60 歲以下 `32%`、達 60 歲以上 `17%`、超額 `47%`，皆含 2% Medicare levy）。

## 已知限制與下一步
- 本工具僅試算 NES 法定資遣費與超額 ETP 預扣稅；未休年假／長假（LSL）、代通知金（Payment in lieu of notice）及特定 Modern Award / EA 加給需依個人契約另行確認。
- 待 GH 發布員統一建倉上線後，未來轉正（移除 `Beta`）前再補跑 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:34:25.095Z
- **GitHub 儲存庫**：https://github.com/peterkuo/au-redundancy-pay（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/au-redundancy-pay/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs au-redundancy-pay --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 R0 雙核與 `calculator-kit` L1 同位取代完成（2026-12-31）

- **版本**：`v003 · Beta`（`origin/main` 基準為 `v002`）
- **R274 法規書**：[docs/LAW-SPEC.md](LAW-SPEC.md) 已通過獨立雙核並標記為 **`R0-VERIFIED`**（`check-law-spec.mjs au-redundancy-pay --require-r0-verified`：0 error / 0 warn，3 筆官方來源 S1–S3、6 筆獨立手算算例、4 列核實紀錄）。
- **`calculator-kit` 換代架構（L1 純 JSON 描述檔，零功能閹割）**：
  - 單一真相來源：`tools/calculator-kit/descriptor.json`（雙規則集 `au-fy2026-27` 現行 + `au-fy2025-26` 歷史）與獨立 `tools/oracles/index.json`（11 筆案例＋7 項 R230 探針）。
  - 編譯鎖版產物：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/runtime/*.mjs`、`tools/batch-profile.json`、`tools/batch-probes.mjs`（`engineVersion 1.1.0` / `uiVersion 1.2.0` / `compilerVersion 1.1.0`，零 `webapp-kit` 執行期依賴）。
  - `calc.js` 轉為薄轉接層保留既有匯出 API 與 `LAW_META`；`sw.js` 已納入 `calc-kit.js` 與 `calc-descriptor.js`；`offline.html` 已重建同步。
- **關鍵修正（Parity Matrix）**：
  - **`AU-REDUNDANCY-PAY-P0-001`（corrected vs v002 / preserved）**：`years`（`decimal`, `scale: 4`）於 BigInt DAG 內強制 `FLOOR`，`0.49/0.5/0.99 → 0`、`1.5 → 1`（4 週）、`9.99 → 9`（16 週）、`10 → 10`（12 週），UI 即時顯示「`X yrs entered → Y completed yr(s) used (floor)`」。
  - **`OUTDATED_YEAR`（HIGH, corrected）**：預設切換為 **FY 2026–27**（`$13,598 + $6,801 × 完整年資`、Life-benefit ETP 上限 `$270,000`、`reviewDue: 2027-06-01`），並保留 **FY 2025–26**（`$13,100 + $6,552`、上限 `$260,000`）切換鈕供歷史追溯。
  - **無效輸入撤回（improved）**：空值、負數、非數字、超 precision/範圍改為顯示 `—`、停用 `Copy summary` 並呈現明確錯誤訊息；保留既有儲存鍵 `au-redundancy-pay.state.v1` 無損升級與雙向回退相容。
  - **桌機雙欄一屏＋手機 KPI→控制→圖表順序（improved）**：`1280×800` `scrollHeight: 800`（零捲動）、`390×844` `<header>` 44px、零小於 44px 按鈕。
- **Stage 3 驗收結果（全綠）**：
  - `node tools/check-law-spec.mjs au-redundancy-pay --require-r0-verified`：PASS（`R0-VERIFIED`）
  - `node tools/prepare-preview.mjs`：`Preview v003`
  - `node --test tools/verify.mjs`：**22/22 PASS**
  - `node tools/verify-calc-app.mjs au-redundancy-pay --require-law-spec --smoke`：**PASS**（11/11 Oracles、7/7 R230 checks、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8 gates）
  - 三方對拍（舊版 `origin/main:calc.js` × 新版 `calculator-kit` × 獨立 BigInt Reference）：**2,011/2,011** 雙年度精確一致、2,011/2,011 性質不變量通過、204 筆小數年資精準重現舊版 P0 四捨五入缺陷、1,807 筆整數年資確認舊版 `≤1` 分錢浮點差與 `OUTDATED_YEAR` 修正
  - 突變測試：**6/6 攔截**
  - 儲存遷移與雙向回退演練（`au-redundancy-pay.state.v1`）：**PASS**
  - 獨立評審團 2.1 雙端截圖盲評：**92 / 100（0 P0 / 0 P1，3 P2）**；已加修全數 3 項 P2（`#nesChart` 鍵盤無障礙與放大字級、`.byline` 對比提升至 `5.39:1`、`#undoBtn`/滑桿 `44px`、群組 `aria-label` 與輸入框 `size="1"`），並複跑硬防線與雙端截圖確認通過。
- **未決事項**：無（待未來摘 `Beta` 轉正前再依 `PERSONA-QA.md` 補實機檢查）。
- **發布紀錄**：本輪已完成 `git commit`、`git push origin main` 並執行 `publish-app.mjs au-redundancy-pay --sync --queue` 投遞 `directory-queue`。
