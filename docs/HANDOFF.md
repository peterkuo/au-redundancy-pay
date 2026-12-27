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
