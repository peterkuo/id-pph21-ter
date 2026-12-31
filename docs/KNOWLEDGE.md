# id-pph21-ter 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `id-pph21-ter` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- `2027-01-01`｜`ruleSets` 涵蓋 `2024-01-01` 至 `2026-12-31`（`reviewDue: 2027-01-01`）；換代依 SOP 未擅自順延覆核日，待 2027 年度印尼 DJP 與 BPJS JP 上限官方公告核實後再新增新年度 `ruleSet`。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在印尼工作與領薪的使用者／HR／財務，1 秒算出 **PMK 168/2023 月度 TER（Category A/B/C）預扣稅**、看見 **THR 獎金當月的稅率跳級效應**，並即時核對 **12 月底 Pasal 17 年度多退少補結算**。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ID`)**：僅針對印尼（Indonesia / `ID`）PPh 21 稅制設計，公開清單標記 `data-region="ID"`。
- **Beta 期語系原則**：內文 UI 支援 `id` + `en`（不支援語言回退 `en`），`tools/directory-names.json` 填齊全 18 語系。
- **100% 本機試算＋明確免責**：所有薪資與 PTKP 輸入只存本機 `localStorage`，零上傳、零外部 CDN，主畫面與「？」說明頁明示「僅供本機試算參考，非正式法律／稅務／財務意見」及官方常數來源。
- **雙導流按鈕**：`#moreApps` 僅放「？」彈窗底部；`#shareBtn` 依 R053 放主頁結果高動機處。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Indonesia PMK 168/2023 PPh 21 monthly Effective Tax Rate (TER Category A/B/C by PTKP TK/0 to K/3) + December annual Pasal 17 reconciliation」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2027-01-01`｜`PER-11/PJ/2025 Pasal 129(3)` 半元進位（`HALF_UP`）vs `PKP` 千位下取整（`FLOOR`）｜v003 換代查證印尼稅局 CoreTax 報表規定 **PER-11/PJ/2025 Pasal 129(3)**（2025-05-22 發布）：PPh 21/26 扣繳憑單與 SPT Masa 以 **`< 0,50` 捨去、`≥ 0,50` 進位** 至整數 Rupiah。舊版 `calc.js` 採 `Math.floor` 導致 `5,400,200 × 0.25% = 13,500.5` 得出 `13,500`（與 `docs/LAW-SPEC.md` `round0` 及 `id-thr-calc` 的 `13,501` 差 1 Rp，且 BPJS JP `10,547,399 × 1%` 與 `id-bpjs-net` 的 `105,474` 差 1 Rp）。新版 `calculator-kit` 描述檔統一改採 BigInt **`HALF_UP`**（無浮點誤差），唯獨年度 **PKP** 依 UU PPh Pasal 17(4) 維持 **向下取整至千位 Rupiah（`FLOOR`）**。
- `2027-01-01`｜`calculator-kit` 單一事實來源｜稅務常數與計算 DAG 集中於 `tools/calculator-kit/descriptor.json`，編譯產生 `calc-kit.js` / `calc-descriptor.js`；`calc.js` 僅作薄相容轉接並導出 `LAW_META`。跨年 `evaluationDate >= 2027-01-01` 在嚴格引擎會回傳 `notApplicable`，避免靜默沿用舊稅表；UI 在逾 `reviewDue` 時則顯示低調黃條並維持開放試算。
- `2026-12-27`｜THR 發放月與 12 月多退少補｜實務上印尼多數員工在 Jan–Nov 其中一月領取 1 個月 THR，使該月毛收入倍增並跳進高幾階的 TER 級距，年底 12 月再以 Pasal 17 扣除 Biaya Jabatan（5% 上限 Rp 6M/年）與 PTKP 結算，常出現「12 月超扣退稅（Over-withheld）」；預設於 Jan–Nov 模型中以 10 普通月 + 1 THR 月計算，最能直覺還原此現象。
- `2026-12-27`｜離線封存 `localStorage` 隔離｜`tools/history.mjs` 要求不可呼叫 `localStorage.clear()` 或 `Object.keys(localStorage)`，且不可含白名單以外 `href`/`src`；全專案純內聯 SVG 且僅用 `localStorage.getItem/setItem/removeItem` 包 `try/catch`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2027-01-01`｜桌機 `1280×800` 雙欄一屏排版｜左欄集中 PTKP 8 格與金額輸入（THR／退休金全寬堆疊），右欄集中月稅 Hero、純內聯 SVG 階梯圖（率標籤加 `#f5f3ec` 白描邊防重疊）、Pasal 17 結算與分享鍵，`scrollHeight` 精確壓在 `800px` 零捲動。
- `2027-01-01`｜保留 `ID-PPH21-TER-P1-001` 滑桿錨點修正｜`syncAmountRange` 以當前合法輸入值為基準維持 `250000` 步距，避免輸入 `100,000,000` 後按左鍵跳回 `59,750,000`。
- `2027-01-01`｜保留既有儲存鍵與舊版對拍基線｜沿用 `id-pph21-ter.state.v1` 與 `id-pph21-ter.language` 零洗白；舊版 `calc.js` 封存為 `tools/oracles/legacy-calc-baseline.cjs` 供 `tools/differential-check.mjs` 三方對拍（1,500 組，0 未決差異）。

### 🚫 故意不做／已否決方案
- 不納入年中入職／離職按月比例拆分或 K/I 夫妻合併申報（屬於少數邊緣特例，納入會大幅拉高主畫面心智負擔，改於「？」說明中標註適用範圍為全年任職固定員工）。
- `#reviewBanner` 不放入外部官方連結 `<a>`，避免破壞 `offline.html` 精確白名單。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
