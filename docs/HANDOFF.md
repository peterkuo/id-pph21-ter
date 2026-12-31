# id-pph21-ter 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ID PPh 21 TER Tax Calc（印尼 PPh 21 TER 新制月稅）
- **Slug / Repo**：`id-pph21-ter` / `peterkuo/id-pph21-ter`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia；公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依規範，Beta 期產品內文 UI 支援 `id` + `en`（首選不支援回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印尼地區標示。
- **目前版本**：`v003 · Beta`（`version.js` 為 `v003`，頁首純文字低調顯示 `v003 · Beta by TaiOne`）。

## A 軌 `calculator-kit` 同位取代紀錄（v003）
- **R0 雙核確認**：`node tools/check-law-spec.mjs id-pph21-ter --require-r0-verified` → `R0-VERIFIED`（`docs/LAW-SPEC.md`）。
- **架構換代**：
  - 新增 `tools/calculator-kit/descriptor.json`（純宣告式 BigInt DAG，涵蓋 PTKP 8 狀態、PP 58/2023 TER A/B/C 共 125 級距、THR 跳級、Biaya Jabatan 5% 上限 Rp 6M、PKP 向下取整至千位 Rp、UU 7/2021 Pasal 17 累進稅率與 BPJS JHT 2%＋JP 1% 預估）。
  - 新增 `tools/oracles/index.json`（17 筆獨立推導 Oracle，含 `LAW-SPEC.md` 5 筆案例與 `PER-11/PJ/2025 Pasal 129(3)` 半元進位邊界）。
  - 編譯產出 16 份單倉自含檔案（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/batch-profile.json`、`tools/batch-probes.mjs`）。
  - `calc.js` 改為薄相容層，單一事實來源為 `CalculatorDescriptor` 與 `CalculatorKit.createCalculatorEngine`；導出 `LAW_META` 與 `checkLawReview()`，主畫面新增 `#reviewBanner`（於 `2027-01-01` 之前保持隱藏，逾 `reviewDue` 顯示低調黃條且維持開放試算）。
  - 舊版計算基線封存於 `tools/oracles/legacy-calc-baseline.cjs` 供三方對拍使用（未載入於瀏覽器或離線單檔）。
- **Parity Matrix 摘要**：
  - `preserved`：PTKP→TER A/B/C 對照、TER 125 級距、THR 10+1 月模擬、Pasal 17 年度結算、PKP 千位無條件捨去、純內聯 SVG 階梯圖、雙語 UI（`id`/`en`）、`#moreApps`／`#shareBtn` 雙導流、既有儲存鍵（`id-pph21-ter.language`、`id-pph21-ter.state.v1`）、`syncAmountRange`（`ID-PPH21-TER-P1-001`）、`copyWithSelection`、`data-region="ID"`、`#language` 收進「？」彈窗。
  - `corrected`：月度 TER 預扣稅、Biaya Jabatan 5% 與 BPJS 退休金預估由舊版 `Math.floor` 修正為 **BigInt `HALF_UP` 四捨五入至整數 Rupiah**（依 `docs/LAW-SPEC.md` `round0`、DJP **PER-11/PJ/2025 Pasal 129(3)** `≥ 0,50` 進位規定，對齊 `id-thr-calc` `5,400,200 → 13,501` 與 `id-bpjs-net` `10,547,399 → JP 105,474`）。
  - `improved`：補齊 `LAW_META` 與 `reviewDue` 黃條（`stability-lint` 2 warn → 0 warn）；桌機 `≥ 960px` 雙欄一屏排版（`1280×800` `scrollHeight: 800` 零捲動）；SVG 率標籤白描邊防重疊；`2025–2026` 文案對齊 `2024–2026` 法規適用區間；`#undoBtn` 手機熱區拉升至 `44px`。

## 驗收結果（v003）
- `node tools/prepare-preview.mjs`：PASS（`v003`，重建零 CDN `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（含 `PER-11/PJ/2025` `HALF_UP`、PKP 千位捨去、`reviewDue`、`R105` `[hidden]`、`ID-PPH21-TER-P1-001` `syncAmountRange`、`sw.js` 含 `calc-kit.js`/`calc-descriptor.js`、離線雙導流白名單）
- `node tools/differential-check.mjs`：PASS（三方對拍 **1,500 組**；`exactAll3: 547`、`legacyFloorToHalfUpFixes: 953` 全數對應 `PER-11/PJ/2025` `HALF_UP`、`regressions: 0`、`bothWrong: 0`、`unresolved: 0`、7 組非法輸入撤回、6/6 突變攔截、儲存遷移與回退演練 PASS）
- `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs id-pph21-ter --require-law-spec --smoke`：PASS（`oracleCount: 17`、`r230Checks: 8`、`stability-lint --strict`: **0 error(s), 0 warn(s)**、`stability-smoke`: **8/8 gates**）
- 實機無頭 Chrome 雙端截圖自評（評審團 2.1）：**94 / 100（0 P0 / 0 P1）**
  - 桌機 `1280×800`：`scrollHeight: 800`（一屏零捲動）、`overflowX: 0`、`headerHeight: 44px`、`#thrLegend` 關閉時 `display: none` / 開啟時 `flex`、`5,400,200 → Rp 13.501`、`100,000,000` 滑桿往返 `99,750,000 ↔ 100,000,000`、`console/page errors: 0`
  - 手機 `390×844`：`overflowX: 0`、`headerHeight: 44px`、`tinyControls: []`、`file://offline.html` `overflowX: 0` 零報錯

## 本機預覽、測試與發布指令
```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/differential-check.mjs
node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs id-pph21-ter --require-law-spec --smoke
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **GitHub 儲存庫**：https://github.com/peterkuo/id-pph21-ter（Public，分支 `main`）
- **正式網址**：https://peterkuo.github.io/id-pph21-ter/
- **歷史封存**：`history/v001.html`（`v002` 由 `tools/publish.mjs` 發布時自動封存）。
- **目前法規視窗**：`2024-01-01` 至 `2026-12-31`（`reviewDue: 2027-01-01`，未擅自順延）。

## 已知限制與下一步
- 僅計算全年任職 12 個月的一般固定員工（Pegawai Tetap）；年中入職／離職或 K/I 夫妻合併申報不在試算範圍。
- 已透過 `audit.mjs submit` 回報 `regional-inventory.json` 狀態更新需求與跨案 `PER-11/PJ/2025` 月稅四捨五入一致化建議。
- 後續若 2027 年印尼發布新版 PTKP／TER／BPJS JP 上限法規，請另行完成 R0 雙核並新增對應 `ruleSets` 區間。
