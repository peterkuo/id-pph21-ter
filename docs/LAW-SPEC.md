# LAW-SPEC: Indonesia PPh 21 Monthly TER Withholding (`id-pph21-ter`)

## 1. Metadata & Effective Window
- **App Slug**: `id-pph21-ter`
- **Jurisdiction**: Indonesia (ID)
- **Statute / Scheme**: PP No. 58 Tahun 2023 & PMK No. 168 Tahun 2023 — PPh Pasal 21 Tarif Efektif Rata-Rata (TER Categories A, B, C for Jan–Nov; UU PPh Art. 17 Annual Reconciliation in Dec)
- **Active Law Window**: `2024-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: IDR (Rp); monthly PPh 21 rounded to nearest integer rupiah.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Direktorat Jenderal Pajak (DJP) | PP 58/2023 & PMK 168/2023 — Tabel Tarif Efektif Bulanan PPh 21 (Kategori A, B, C) | https://www.pajak.go.id/id/pph-pasal-2126 |
| S2 | JDIH BPK RI | Peraturan Pemerintah Nomor 58 Tahun 2023 tentang Tarif Pemotongan PPh Pasal 21 | https://peraturan.bpk.go.id/Details/273623/pp-no-58-tahun-2023 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `ptkpStatus` | enum | `TK/0` \| `TK/1` \| `K/0` \| `TK/2` \| `TK/3` \| `K/1` \| `K/2` \| `K/3` | `TK/0` | Maps to TER Category A (`TK/0, TK/1, K/0`), Category B (`TK/2, TK/3, K/1, K/2`), or Category C (`K/3`). |
| `grossMonthlyIdr` | number | `>= 0` | `6000000` | Monthly gross employment income (Jan–Nov TER base; no monthly deduction of *biaya jabatan* or pension during Jan–Nov). |

### 3.2 Core Statutory Constants (PP 58/2023 & PMK 168/2023)
1. **PTKP → TER Category Mapping** (S1, S2):
   - **Category A**: `TK/0` (Rp 54M), `TK/1` (Rp 58.5M), `K/0` (Rp 58.5M) — `0%` up to **`Rp 5,400,000`**, `0.25%` (`5.4M–5.65M`), `0.50%` (`5.65M–5.95M`), `0.75%` (`5.95M–6.3M`), `1.00%` (`6.3M–6.75M`), etc.
   - **Category B**: `TK/2`, `K/1` (Rp 63M), `TK/3`, `K/2` (Rp 67.5M) — `0%` up to **`Rp 6,200,000`**.
   - **Category C**: `K/3` (Rp 72M) — `0%` up to **`Rp 6,600,000`**.
2. **Monthly Formula (Jan–Nov)**: `PPh21_monthly = grossMonthlyIdr × TER_rate(category, grossMonthlyIdr)`.
3. **December Reconciliation**: Full-year UU PPh Art. 17 progressive rates (5% / 15% / 25% / 30% / 35%) on annual net taxable income minus PTKP, less Jan–Nov TER withheld.

### 3.3 Exact Calculation Algorithm
```text
ratePct = lookupTerTable(category, grossMonthlyIdr)
pph21MonthlyIdr = round0(grossMonthlyIdr * (ratePct / 100))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Cat A Rp 5,400,000 exact -> 0% = Rp 0)**: `ptkpStatus=TK/0, grossMonthlyIdr=5400000, ratePct=0, pph21MonthlyIdr=0` (S1).
2. **Case 2 (Cat A Rp 5,500,000 -> 0.25% = Rp 13,750)**: `ptkpStatus=TK/0, grossMonthlyIdr=5500000, ratePct=0.25, pph21MonthlyIdr=13750` (S1).
3. **Case 3 (Cat A Rp 5,800,000 -> 0.50% = Rp 29,000)**: `ptkpStatus=TK/0, grossMonthlyIdr=5800000, ratePct=0.5, pph21MonthlyIdr=29000` (S1).
4. **Case 4 (Cat A Rp 6,000,000 -> 0.75% = Rp 45,000)**: `ptkpStatus=TK/0, grossMonthlyIdr=6000000, ratePct=0.75, pph21MonthlyIdr=45000` (S1).
5. **Case 5 (Cat A Rp 6,500,000 -> 1.00% = Rp 65,000)**: `ptkpStatus=TK/0, grossMonthlyIdr=6500000, ratePct=1, pph21MonthlyIdr=65000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified PP 58/2023 & PMK 168/2023 PPh 21 TER Categories A/B/C and Category A lower brackets across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b3 | `verified-enacted-in-force` | Independent read-only audit vs `calc.js`: PP 58/2023 PTKP-to-TER A/B/C mapping, TER bracket tables, and Art. 17 UU HPP annual reconciliation brackets all match. | S1, S2 |
