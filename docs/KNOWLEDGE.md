# au-redundancy-pay 知識庫

## 🎯 願景、憲法與真人原話
- **定位**：為澳洲（`AU`）受影響勞工與家庭提供極簡、可離線的 Fair Work NES 資遣費週數與 ATO FY 2025–26 真正資遣（Genuine Redundancy）免稅額／ETP 預扣稅試算工具。
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="AU"`。
- **核心設計底線**：遵守 `TASTE.md`（無廉價 emoji、純 SVG 圖表與圖示、數字 `tabular-nums` 不抖動、零 CDN、零上傳、手機按鈕 ≥ 44×44px）；雙導流按鈕（`#moreApps` 置「？」底、`#feedback` 旁；`#share` 置「？」頂端）。

## 💡 給人看的技術真相與決策依據
- **10 年以上年資從 16 週降為 12 週**：澳洲 Fair Work Act 2009 s 119 的法定特性（滿 10 年多數州別已可領取 Long Service Leave），主畫面 SVG 圖表與提示文字特別標明此法定轉折，避免使用者誤以為程式算錯。
- **小企業（<15 人）豁免與額外資遣費**：依 s 121(1)(b)，員工未滿 15 人的雇主原則上免付 NES 法定資遣費（0 週），但若雇主仍依合約或 ex-gratia 發放額外補償，仍適用 ATO `$13,100 + $6,552 × 完整年資` 免稅上限；因此將「Extra severance / top-up」保留為獨立選填欄位。
- **UI 語系採 `[en]`**：依澳洲官方通用語系與 Beta 期策略，產品介面採 `en` 單語（非支援首選語系回退 `en`），`tools/directory-names.json` 則填齊全 18 語系簡短名稱並標註澳洲地區。

## ⭐ 核心決策與踩坑解法
- `offline.html` 與 `tools/history.mjs` 必須同時將 `#moreApps`（精確網址 `https://peterkuo.github.io/webApps/`）與 `#feedback` 列入白名單，且 `#moreApps` 絕不放主頁。
- `#toast` 採 `popover="manual"`（R098）並附 Reset 4.2 秒可點擊 Undo（R099）。

## 📥 近期收件區
- 2026-12-27：依「國家特化 App 發想員（第二期）」產線規格建立 `v001 · Beta` 初版。
- 2026-12-31（`v003`）：完成 R274 `docs/LAW-SPEC.md` 獨立 R0 雙核（`R0-VERIFIED`）並同位取代為 `calculator-kit v1.1.0` L1 純 JSON 引擎（雙規則集 `au-fy2026-27` 現行 `$13,598 + $6,801 × 完整年資` / ETP 上限 `$270,000` + `au-fy2025-26` 歷史 `$13,100 + $6,552` / 上限 `$260,000`）。
  - 踩坑與解方：`years` 採 `type: "decimal", scale: 4` 並於 DAG 使用 `math.divRound` `FLOOR` 除 `10000`，確保 `0.5/1.5/9.99` 永不進位跨門檻（`AU-REDUNDANCY-PAY-P0-001`）；UI 輸入框改 `type="text" inputmode="decimal"` 搭配 `size="1"`，使千分位逗號與非法字串能完整進入 `parseStrictInputNumber` 撤回結果而非被瀏覽器偷清為空值。
  - 保留舊儲存鍵 `au-redundancy-pay.state.v1` 無損讀入（缺少 `taxYear` 時預設 `2026-27`），並完成 2,011 組三方對拍、6/6 突變測試與雙向回退演練；獨立評審團 2.1 盲評 **92 / 100（0 P0 / 0 P1）**，已順手修妥 3 項 P2（`#nesChart` 鍵盤無障礙與放大標籤、`.byline` WCAG AA 對比、`44px` 熱區）。
  - 備忘：ATO Schedule 11（NAT 70980）對實領 PAYG 扣繳採四捨五入至整元（50c 進位），本工具內部採 AUD 分位 `HALF_UP` 以維持 `gross - tax === net` 分毫不差，畫面主數字顯示四捨五入整元；此差異已於 `LAW-SPEC.md`、`descriptor.json` 及「？」說明明示。
