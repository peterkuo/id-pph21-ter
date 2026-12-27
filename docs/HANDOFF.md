# id-pph21-ter 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ID PPh 21 TER Tax Calc（印尼 PPh 21 TER 新制月稅）
- **Slug / Repo**：`id-pph21-ter` / `peterkuo/id-pph21-ter`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia；公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依規範，Beta 期產品內文 UI 支援 `id` + `en`（首選不支援回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印尼地區標示。
- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，頁首純文字低調顯示 `v002 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩項精確外部白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-pph21-ter --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-pph21-ter
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機實作、全數驗收與乾淨本機 `git commit`（`main` 分支），待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **預期公開網址**：`https://peterkuo.github.io/id-pph21-ter/`（Public Repo `peterkuo/id-pph21-ter`，`main` `/` 根目錄部署）
- **公開清單預設欄位**：`data-region="ID"`、標籤 `Beta`、18 語系名稱取自 `tools/directory-names.json`。
- **Local 測試清單**：已透過 `catalog.mjs --add id-pph21-ter "ID PPh 21 TER Tax Calc"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180 / 192 / 512 px 階梯圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 PMK 168/2023 TER A/B/C 級距邊界、THR 跳級與 12 月 Pasal 17 結算單元測試、`(A)` 類 `id` + `en` 語系回退、18 語系 `directory-names.json`、離線雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-pph21-ter --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-pph21-ter`（於 `concurrency-gate` slot 保護下）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280×800` 與 `390×844`、`id`/`en` 切換、`PTKP K/3`、`THR 1× Gross`、`BPJS ~3%`、`Reset + Undo`、`?` 彈窗 `#moreApps`/`#feedback`、`file://offline.html`）：PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px、0 console/page errors）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 官方常數依據（2025–2026 年度）：PP No. 58/2023 與 PMK No. 168/2023（TER Category A / B / C 完整月稅級距表）、PMK No. 101/PMK.010/2016（PTKP TK/0 Rp 54M 至 K/3 Rp 72M）、UU No. 7/2021 HPP（Pasal 17 累進稅率 5%/15%/25%/30%/35%、Biaya Jabatan 5% 上限 Rp 6M/年、PKP 向下取整至千位 Rp）。

## 已知限制與下一步
- 僅計算全年任職 12 個月的一般固定員工（Pegawai Tetap）；年中入職／離職或非固定領薪／自由業情境請以完整薪資單與 1721-A1 為準。
- 待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`；日後轉正（移除 `Beta`）前再補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:03:19.031Z
- **GitHub 儲存庫**：https://github.com/peterkuo/id-pph21-ter（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/id-pph21-ter/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs id-pph21-ter --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 修繕紀錄（v002）
- 補上全域 `[hidden] { display: none !important; }`（R105），修復 No THR 狀態下 `.leg-item` flex 覆蓋 `[hidden]` 導致 `#thrLegend` 誤顯。
- 補上 `#toast:not(:popover-open):not(.show) { display: none; }`（R154），避免 popover 關閉時仍被 `inline-flex` 顯示。
- 升版至 `v002`、重建 `offline.html`、封存 `history/v001.html`。
