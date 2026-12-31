'use strict';

// Indonesia PPh 21 TER (PP 58/2023 & PMK 168/2023) + Pasal 17 UU HPP calculation engine.
// All monetary values are integer Indonesian Rupiah (IDR / Rp).

const PTKP_DATA = Object.freeze({
  'TK/0': Object.freeze({ ptkp: 54000000, category: 'A' }),
  'TK/1': Object.freeze({ ptkp: 58500000, category: 'A' }),
  'K/0':  Object.freeze({ ptkp: 58500000, category: 'A' }),
  'TK/2': Object.freeze({ ptkp: 63000000, category: 'B' }),
  'TK/3': Object.freeze({ ptkp: 67500000, category: 'B' }),
  'K/1':  Object.freeze({ ptkp: 63000000, category: 'B' }),
  'K/2':  Object.freeze({ ptkp: 67500000, category: 'B' }),
  'K/3':  Object.freeze({ ptkp: 72000000, category: 'C' })
});

// [upperInclusive (or Infinity), ratePercent]
// Official Lampiran PP 58/2023 monthly TER brackets.
const TER_TABLES = Object.freeze({
  A: Object.freeze([
    [5400000, 0],
    [5650000, 0.25],
    [5950000, 0.5],
    [6300000, 0.75],
    [6750000, 1],
    [7500000, 1.25],
    [8550000, 1.5],
    [9650000, 1.75],
    [10050000, 2],
    [10350000, 2.25],
    [10700000, 2.5],
    [11050000, 3],
    [11600000, 3.5],
    [12500000, 4],
    [13750000, 5],
    [15100000, 6],
    [16950000, 7],
    [19750000, 8],
    [24150000, 9],
    [26450000, 10],
    [28000000, 11],
    [30050000, 12],
    [32400000, 13],
    [35400000, 14],
    [39100000, 15],
    [43850000, 16],
    [47800000, 17],
    [51400000, 18],
    [56300000, 19],
    [62200000, 20],
    [68600000, 21],
    [77500000, 22],
    [89000000, 23],
    [103000000, 24],
    [125000000, 25],
    [157000000, 26],
    [206000000, 27],
    [337000000, 28],
    [454000000, 29],
    [550000000, 30],
    [695000000, 31],
    [910000000, 32],
    [1400000000, 33],
    [Infinity, 34]
  ]),
  B: Object.freeze([
    [6200000, 0],
    [6500000, 0.25],
    [6850000, 0.5],
    [7300000, 0.75],
    [9200000, 1],
    [10750000, 1.5],
    [11250000, 2],
    [11600000, 2.5],
    [12600000, 3],
    [13600000, 4],
    [14950000, 5],
    [16400000, 6],
    [18450000, 7],
    [21850000, 8],
    [26000000, 9],
    [27700000, 10],
    [29350000, 11],
    [31450000, 12],
    [33950000, 13],
    [37100000, 14],
    [41100000, 15],
    [45800000, 16],
    [49500000, 17],
    [53800000, 18],
    [58500000, 19],
    [64000000, 20],
    [71000000, 21],
    [80000000, 22],
    [93000000, 23],
    [109000000, 24],
    [129000000, 25],
    [163000000, 26],
    [211000000, 27],
    [374000000, 28],
    [459000000, 29],
    [555000000, 30],
    [704000000, 31],
    [957000000, 32],
    [1405000000, 33],
    [Infinity, 34]
  ]),
  C: Object.freeze([
    [6600000, 0],
    [6950000, 0.25],
    [7350000, 0.5],
    [7800000, 0.75],
    [8850000, 1],
    [9800000, 1.25],
    [10950000, 1.5],
    [11200000, 1.75],
    [12050000, 2],
    [12950000, 3],
    [14150000, 4],
    [15550000, 5],
    [17050000, 6],
    [19500000, 7],
    [22700000, 8],
    [26600000, 9],
    [28100000, 10],
    [30100000, 11],
    [32600000, 12],
    [35400000, 13],
    [38900000, 14],
    [43000000, 15],
    [47400000, 16],
    [51200000, 17],
    [55800000, 18],
    [60400000, 19],
    [66700000, 20],
    [74500000, 21],
    [83200000, 22],
    [95600000, 23],
    [110000000, 24],
    [134000000, 25],
    [169000000, 26],
    [221000000, 27],
    [390000000, 28],
    [463000000, 29],
    [561000000, 30],
    [709000000, 31],
    [965000000, 32],
    [1419000000, 33],
    [Infinity, 34]
  ])
});

// Article 17(1)(a) UU PPh as amended by UU 7/2021 (HPP): [upperInclusive, ratePercent]
const PASAL_17_BRACKETS = Object.freeze([
  [60000000, 5],
  [250000000, 15],
  [500000000, 25],
  [5000000000, 30],
  [Infinity, 35]
]);

const BIAYA_JABATAN_MAX_ANNUAL = 6000000;
const DEFAULT_PENSION_CAP_BASE = 10547400; // Standard BPJS TK JP wage cap reference (2025-2026)

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

function normalizeStatus(status) {
  if (typeof status !== 'string') return 'TK/0';
  let cleaned = status.trim().toUpperCase().replaceAll('-', '/').replaceAll(' ', '');
  if (!cleaned.includes('/')) {
    for (const prefix of ['TK', 'K']) {
      if (cleaned.startsWith(prefix) && /^\d+$/.test(cleaned.slice(prefix.length))) {
        cleaned = prefix + '/' + cleaned.slice(prefix.length);
        break;
      }
    }
  }
  return Object.hasOwn(PTKP_DATA, cleaned) ? cleaned : 'TK/0';
}

function normalizeConfig(input = {}) {
  const ptkpStatus = normalizeStatus(input.ptkpStatus);
  const monthlyGross = clampInt(input.monthlyGross, 0, 5000000000, 10000000);
  const thrBonus = clampInt(input.thrBonus, 0, 5000000000, 0);
  const pensionMonthly = clampInt(input.pensionMonthly, 0, 100000000, 0);
  return { ptkpStatus, monthlyGross, thrBonus, pensionMonthly };
}

function lookupTerBracket(grossMonthly, category) {
  const gross = Math.max(0, Math.floor(Number(grossMonthly) || 0));
  const table = TER_TABLES[category] || TER_TABLES.A;
  let prevUpper = 0;
  for (let i = 0; i < table.length; i++) {
    const [upper, rate] = table[i];
    if (gross <= upper) {
      const next = i + 1 < table.length ? table[i + 1] : null;
      return {
        category,
        ratePercent: rate,
        lowerInclusive: prevUpper === 0 ? 0 : prevUpper + 1,
        upperInclusive: upper,
        nextThreshold: Number.isFinite(upper) ? upper + 1 : null,
        nextRatePercent: next ? next[1] : null,
        headroomToNext: Number.isFinite(upper) ? Math.max(0, upper - gross) : null
      };
    }
    prevUpper = upper;
  }
  const last = table[table.length - 1];
  return {
    category,
    ratePercent: last[1],
    lowerInclusive: prevUpper + 1,
    upperInclusive: Infinity,
    nextThreshold: null,
    nextRatePercent: null,
    headroomToNext: null
  };
}

function computeMonthlyTer(grossMonthly, ptkpStatus = 'TK/0') {
  const gross = Math.max(0, Math.floor(Number(grossMonthly) || 0));
  const canonical = normalizeStatus(ptkpStatus);
  const { category, ptkp } = PTKP_DATA[canonical];
  const bracket = lookupTerBracket(gross, category);
  // Basis points (ratePercent * 100) avoids floating-point drift on Rupiah amounts.
  const bps = Math.round(bracket.ratePercent * 100);
  const tax = Math.floor((gross * bps) / 10000);
  return {
    grossMonthly: gross,
    ptkpStatus: canonical,
    ptkpAnnual: ptkp,
    category,
    ratePercent: bracket.ratePercent,
    tax,
    netMonthly: Math.max(0, gross - tax),
    bracket
  };
}

function computePasal17Tax(taxableIncomePkp) {
  let remaining = Math.max(0, Math.floor(Number(taxableIncomePkp) || 0));
  let lower = 0;
  let total = 0;
  for (const [upper, rate] of PASAL_17_BRACKETS) {
    if (remaining <= 0) break;
    const width = Number.isFinite(upper) ? Math.min(remaining, upper - lower) : remaining;
    total += Math.floor((width * rate) / 100);
    remaining -= width;
    if (Number.isFinite(upper)) lower = upper;
  }
  return total;
}

function estimateStandardBpjsPension(monthlyGross) {
  const gross = Math.max(0, Math.floor(Number(monthlyGross) || 0));
  // Employee JHT (2% of gross) + JP (1% capped at BPJS JP wage cap)
  const jht = Math.floor((gross * 2) / 100);
  const jp = Math.floor((Math.min(gross, DEFAULT_PENSION_CAP_BASE) * 1) / 100);
  return jht + jp;
}

function computeAnnualReconciliation(input = {}) {
  const config = normalizeConfig(input);
  const { ptkpStatus, monthlyGross, thrBonus, pensionMonthly } = config;
  const { category, ptkp } = PTKP_DATA[ptkpStatus];

  const regularMonth = computeMonthlyTer(monthlyGross, ptkpStatus);
  const hasThr = thrBonus > 0;
  const thrMonthGross = monthlyGross + thrBonus;
  const thrMonth = hasThr ? computeMonthlyTer(thrMonthGross, ptkpStatus) : regularMonth;

  // Jan-Nov (11 months): 10 regular months + 1 THR month (if THR > 0), or 11 regular months.
  const janNovWithheld = hasThr
    ? regularMonth.tax * 10 + thrMonth.tax
    : regularMonth.tax * 11;

  const annualGross = monthlyGross * 12 + thrBonus;
  const biayaJabatan = Math.min(Math.floor((annualGross * 5) / 100), BIAYA_JABATAN_MAX_ANNUAL);
  const annualPension = pensionMonthly * 12;
  const annualNet = Math.max(0, annualGross - biayaJabatan - annualPension);

  // PKP must be rounded down to the nearest Rp 1,000 per Article 17(4) UU PPh.
  const pkpRaw = Math.max(0, annualNet - ptkp);
  const pkp = Math.floor(pkpRaw / 1000) * 1000;
  const annualTaxPasal17 = computePasal17Tax(pkp);
  const decemberTax = annualTaxPasal17 - janNovWithheld;
  const effectiveAnnualRate = annualGross > 0 ? (annualTaxPasal17 / annualGross) * 100 : 0;

  return {
    config,
    category,
    ptkp,
    regularMonth,
    thrMonth,
    hasThr,
    janNovWithheld,
    annualGross,
    biayaJabatan,
    annualPension,
    annualNet,
    pkp,
    annualTaxPasal17,
    decemberTax,
    overWithheld: decemberTax < 0,
    decemberAbs: Math.abs(decemberTax),
    effectiveAnnualRate
  };
}

function getTerChartSegments(category, maxGross) {
  const table = TER_TABLES[category] || TER_TABLES.A;
  const cap = Math.max(10000000, Math.floor(maxGross));
  const segments = [];
  let prev = 0;
  for (const [upper, rate] of table) {
    if (prev >= cap) break;
    const end = Math.min(cap, upper);
    segments.push({ start: prev, end, rate });
    prev = upper;
  }
  return segments;
}

if (typeof module !== 'undefined') {
  module.exports = {
    PTKP_DATA,
    TER_TABLES,
    PASAL_17_BRACKETS,
    normalizeStatus,
    normalizeConfig,
    lookupTerBracket,
    computeMonthlyTer,
    computePasal17Tax,
    estimateStandardBpjsPension,
    computeAnnualReconciliation,
    getTerChartSegments
  };
}
