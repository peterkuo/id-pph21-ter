'use strict';

// Indonesia PPh 21 TER (PP 58/2023 & PMK 168/2023) + Pasal 17 UU HPP + PER-11/PJ/2025.
// Single source of truth: CalculatorDescriptor compiled by calculator-kit (zero duplicated tax formulas).

const _kit = typeof CalculatorKit !== 'undefined' ? CalculatorKit : require('./calc-kit.js');
const _desc = typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : require('./calc-descriptor.js');
const _engine = _kit.createCalculatorEngine(_desc);
const _params = _desc.params[_desc.ruleSets[0].paramsRef];

const LAW_META = Object.freeze({
  region: _desc.LAW_META.region,
  jurisdiction: _desc.LAW_META.jurisdiction,
  taxYear: _desc.LAW_META.taxYear,
  effectiveFrom: _desc.LAW_META.effectiveFrom,
  effectiveTo: _desc.LAW_META.effectiveTo,
  reviewDue: _desc.LAW_META.reviewDue,
  authority: _desc.LAW_META.authority,
  officialUrl: _desc.LAW_META.officialUrl,
  timeZone: _desc.LAW_META.timeZone
});

const PTKP_DATA = Object.freeze(
  Object.fromEntries(
    Object.entries(_params.ptkpMap).map(([status, entry]) => [
      status,
      Object.freeze({ ptkp: Number(entry.ptkp), category: entry.category })
    ])
  )
);

function _tiersToLegacyPairs(tiers) {
  return Object.freeze(
    tiers.map(t => Object.freeze([
      t.upTo === null ? Infinity : Number(t.upTo),
      Number(t.rateNum) / 100
    ]))
  );
}

const TER_TABLES = Object.freeze({
  A: _tiersToLegacyPairs(_params.terTiersA),
  B: _tiersToLegacyPairs(_params.terTiersB),
  C: _tiersToLegacyPairs(_params.terTiersC)
});

const PASAL_17_BRACKETS = Object.freeze(
  _params.pasal17Tiers.map(t => Object.freeze([
    t.upTo === null ? Infinity : Number(t.upTo),
    Number(t.rateNum)
  ]))
);

const MAX_GROSS_IDR = Number(_params.maxGrossIdr);
const MAX_THR_IDR = Number(_params.maxThrIdr);
const MAX_PENSION_IDR = Number(_params.maxPensionIdr);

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
  const monthlyGross = clampInt(input.monthlyGross, 0, MAX_GROSS_IDR, 10000000);
  const thrBonus = clampInt(input.thrBonus, 0, MAX_THR_IDR, 0);
  const pensionMonthly = clampInt(input.pensionMonthly, 0, MAX_PENSION_IDR, 0);
  return { ptkpStatus, monthlyGross, thrBonus, pensionMonthly };
}

function checkLawReview(now = new Date()) {
  if (LAW_META && LAW_META.reviewDue && typeof _kit.checkLawReviewDue === 'function') {
    return _kit.checkLawReviewDue(LAW_META, now);
  }
  return { due: false, localDate: null };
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

function _evaluateKit(config) {
  const res = _engine.evaluate({
    ptkpStatus: config.ptkpStatus,
    grossMonthlyIdr: String(config.monthlyGross),
    thrBonusIdr: String(config.thrBonus),
    pensionMonthlyIdr: String(config.pensionMonthly)
  });
  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error('calculator-kit evaluation rejected input: ' + (res.reason || res.status));
  }
  return res;
}

function computeMonthlyTer(grossMonthly, ptkpStatus = 'TK/0') {
  const gross = clampInt(grossMonthly, 0, MAX_GROSS_IDR, 0);
  const canonical = normalizeStatus(ptkpStatus);
  const res = _evaluateKit({
    ptkpStatus: canonical,
    monthlyGross: gross,
    thrBonus: 0,
    pensionMonthly: 0
  });
  const out = res.snapshot.outputs;
  const category = out.category;
  const ratePercent = Number(out.regularTerBps) / 100;
  const tax = _kit.toSafeIntegerOrThrow(out.pph21MonthlyIdr);
  const netMonthly = _kit.toSafeIntegerOrThrow(out.regularNetMonthlyIdr);
  const bracket = lookupTerBracket(gross, category);
  return {
    grossMonthly: gross,
    ptkpStatus: canonical,
    ptkpAnnual: _kit.toSafeIntegerOrThrow(out.ptkpAnnualIdr),
    category,
    ratePercent,
    tax,
    netMonthly,
    bracket
  };
}

function computePasal17Tax(taxableIncomePkp) {
  let remaining = BigInt(Math.max(0, Math.floor(Number(taxableIncomePkp) || 0)));
  let lower = 0n;
  let totalNum = 0n;
  for (const tier of _params.pasal17Tiers) {
    if (remaining <= 0n) break;
    const upper = tier.upTo === null ? null : BigInt(tier.upTo);
    const rate = BigInt(tier.rateNum);
    const width = upper !== null ? (remaining < upper - lower ? remaining : upper - lower) : remaining;
    totalNum += width * rate;
    remaining -= width;
    if (upper !== null) lower = upper;
  }
  return _kit.toSafeIntegerOrThrow(_kit.divRoundBigInt(totalNum, 100n, 'HALF_UP'));
}

function estimateStandardBpjsPension(monthlyGross) {
  const gross = clampInt(monthlyGross, 0, MAX_GROSS_IDR, 0);
  const res = _evaluateKit({
    ptkpStatus: 'TK/0',
    monthlyGross: gross,
    thrBonus: 0,
    pensionMonthly: 0
  });
  return _kit.toSafeIntegerOrThrow(res.snapshot.outputs.bpjsPensionEstIdr);
}

function computeAnnualReconciliation(input = {}) {
  const config = normalizeConfig(input);
  const { ptkpStatus, monthlyGross, thrBonus } = config;
  const res = _evaluateKit(config);
  const out = res.snapshot.outputs;
  const category = out.category;
  const ptkp = _kit.toSafeIntegerOrThrow(out.ptkpAnnualIdr);

  const regularTax = _kit.toSafeIntegerOrThrow(out.pph21MonthlyIdr);
  const regularRate = Number(out.regularTerBps) / 100;
  const regularMonth = {
    grossMonthly: monthlyGross,
    ptkpStatus,
    ptkpAnnual: ptkp,
    category,
    ratePercent: regularRate,
    tax: regularTax,
    netMonthly: _kit.toSafeIntegerOrThrow(out.regularNetMonthlyIdr),
    bracket: lookupTerBracket(monthlyGross, category)
  };

  const hasThr = Boolean(out.hasThr);
  const thrMonthGross = _kit.toSafeIntegerOrThrow(out.thrMonthGrossIdr);
  const thrTax = _kit.toSafeIntegerOrThrow(out.thrMonthTaxIdr);
  const thrMonth = hasThr
    ? {
        grossMonthly: thrMonthGross,
        ptkpStatus,
        ptkpAnnual: ptkp,
        category,
        ratePercent: Number(out.thrTerBps) / 100,
        tax: thrTax,
        netMonthly: Math.max(0, thrMonthGross - thrTax),
        bracket: lookupTerBracket(thrMonthGross, category)
      }
    : regularMonth;

  const annualGross = _kit.toSafeIntegerOrThrow(out.annualGrossIdr);
  const annualTaxPasal17 = _kit.toSafeIntegerOrThrow(out.annualTaxPasal17Idr);
  const decemberTax = _kit.toSafeIntegerOrThrow(out.decemberTaxIdr);
  const effectiveAnnualRate = annualGross > 0 ? (annualTaxPasal17 / annualGross) * 100 : 0;

  return {
    config,
    category,
    ptkp,
    regularMonth,
    thrMonth,
    hasThr,
    janNovWithheld: _kit.toSafeIntegerOrThrow(out.janNovWithheldIdr),
    annualGross,
    biayaJabatan: _kit.toSafeIntegerOrThrow(out.biayaJabatanIdr),
    annualPension: _kit.toSafeIntegerOrThrow(out.annualPensionIdr),
    annualNet: _kit.toSafeIntegerOrThrow(out.annualNetIdr),
    pkp: _kit.toSafeIntegerOrThrow(out.pkpIdr),
    annualTaxPasal17,
    decemberTax,
    overWithheld: Boolean(out.overWithheld),
    decemberAbs: Math.abs(decemberTax),
    effectiveAnnualRate,
    ruleSetId: res.ruleSetId,
    engineVersion: _kit.ENGINE_VERSION,
    reviewNotice: res.reviewNotice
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
    LAW_META,
    PTKP_DATA,
    TER_TABLES,
    PASAL_17_BRACKETS,
    normalizeStatus,
    normalizeConfig,
    checkLawReview,
    lookupTerBracket,
    computeMonthlyTer,
    computePasal17Tax,
    estimateStandardBpjsPension,
    computeAnnualReconciliation,
    getTerChartSegments
  };
}
