# id-pph21-ter 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `id-pph21-ter` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在印尼工作與領薪的使用者／HR／財務，1 秒算出 **PMK 168/2023 月度 TER（Category A/B/C）預扣稅**、看見 **THR 獎金當月的稅率跳級效應**，並即時核對 **12 月底 Pasal 17 年度多退少補結算**。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ID`)**：僅針對印尼（Indonesia / `ID`）PPh 21 稅制設計，公開清單標記 `data-region="ID"`。
- **Beta 期語系原則**：內文 UI 支援 `id` + `en`（不支援語言回退 `en`），`tools/directory-names.json` 填齊全 18 語系。
- **100% 本機試算＋明確免責**：所有薪資與 PTKP 輸入只存本機 `localStorage`，零上傳、零外部 CDN，主畫面與「？」說明頁明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數來源。
- **雙導流按鈕**：`#moreApps` 僅放「？」彈窗底部；`#shareBtn` 依 R053 放主頁結果高動機處。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Indonesia PMK 168/2023 PPh 21 monthly Effective Tax Rate (TER Category A/B/C by PTKP TK/0 to K/3) + December annual Pasal 17 reconciliation」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜印尼 TER 整數基點運算防浮點誤差｜TER 含 `0.25%`、`0.75%`、`1.25%`、`1.75%` 等兩位小數稅率，直接浮點乘除在大額印尼盾（數千萬至數十億 Rp）可能出現 1 Rp 誤差；改採整數基點 `Math.floor((gross * Math.round(ratePercent * 100)) / 10000)` 精確向下取整至整數 Rupiah。
- `2026-12-27`｜THR 發放月與 12 月多退少補｜實務上印尼多數員工在 Jan–Nov 其中一月領取 1 個月 THR，使該月毛收入倍增並跳進高幾階的 TER 級距，年底 12 月再以 Pasal 17 扣除 Biaya Jabatan（5% 上限 Rp 6M/年）與 PTKP 結算，常出現「12 月超扣退稅（Over-withheld）」；預設於 Jan–Nov 模型中以 10 普通月 + 1 THR 月計算，最能直覺還原此現象。
- `2026-12-27`｜離線封存 `localStorage` 隔離｜`tools/history.mjs` 要求不可呼叫 `localStorage.clear()` 或 `Object.keys(localStorage)`，且不可含白名單以外 `href`/`src`；全專案純內聯 SVG 且僅用 `localStorage.getItem/setItem/removeItem` 包 `try/catch`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜純內聯 SVG TER 階梯圖｜隨目前 PTKP 類別（A/B/C）自動繪製階梯線、當月位置點與 THR 跳升點，並即時計算距離下一個 TER 級距還差多少 Rupiah。

### 🚫 故意不做／已否決方案
- 不納入年中入職／離職按月比例拆分或 K/I 夫妻合併申報（屬於少數邊緣特例，納入會大幅拉高主畫面心智負擔，改於「？」說明中標註適用範圍為全年任職固定員工）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
