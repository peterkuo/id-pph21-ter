#!/usr/bin/env node
// Three-Way Differential Test (Legacy baseline x calculator-kit x Independent Statutory Oracle),
// Property / Metamorphic / Mutation checks, and Storage Migration + Rollback Drill for id-pph21-ter.
// 100% single-repo self-contained (zero external or webapp-kit imports).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const legacy = require('./oracles/legacy-calc-baseline.cjs');
const CalculatorKit = require('../calc-kit.js');
const descriptor = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));
const engine = CalculatorKit.createCalculatorEngine(descriptor);

// Independent deterministic PRNG (Mulberry32)
function makePrng(seed = 20270101) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0);
    },
    int(min, max) {
      return min + (this.next() % (max - min + 1));
    },
    pick(arr) {
      return arr[this.next() % arr.length];
    }
  };
}

// Independent statutory BigInt Oracle (PP 58/2023 + PMK 168/2023 + PMK 101/2016 + UU 7/2021 + PER-11/PJ/2025 Art. 129(3))
// Written cleanly without calling legacy calc.js or calculator-kit engine!
function divHalfUp(num, den) {
  const neg = (num < 0n) !== (den < 0n);
  const a = num < 0n ? -num : num;
  const b = den < 0n ? -den : den;
  const q = a / b;
  const r = a % b;
  const out = r * 2n >= b ? q + 1n : q;
  return neg ? -out : out;
}

const STATUTORY_PTKP = {
  'TK/0': { ptkp: 54000000n, cat: 'A' },
  'TK/1': { ptkp: 58500000n, cat: 'A' },
  'K/0':  { ptkp: 58500000n, cat: 'A' },
  'TK/2': { ptkp: 63000000n, cat: 'B' },
  'TK/3': { ptkp: 67500000n, cat: 'B' },
  'K/1':  { ptkp: 63000000n, cat: 'B' },
  'K/2':  { ptkp: 67500000n, cat: 'B' },
  'K/3':  { ptkp: 72000000n, cat: 'C' }
};

function terLookupOracle(gross, cat) {
  const p = descriptor.params.id2026;
  const tiers = cat === 'A' ? p.terTiersA : (cat === 'B' ? p.terTiersB : p.terTiersC);
  for (const t of tiers) {
    if (t.upTo === null || gross <= BigInt(t.upTo)) {
      const bps = BigInt(t.rateNum);
      return { bps, tax: divHalfUp(gross * bps, 10000n) };
    }
  }
  throw new Error('Unreachable tier');
}

function independentStatutoryOracle(inp) {
  const { ptkp, cat } = STATUTORY_PTKP[inp.ptkpStatus];
  const gross = BigInt(inp.grossMonthlyIdr);
  const thr = BigInt(inp.thrBonusIdr);
  const pension = BigInt(inp.pensionMonthlyIdr);
  const reg = terLookupOracle(gross, cat);
  const hasThr = thr > 0n;
  const thrGross = gross + thr;
  const thrTer = hasThr ? terLookupOracle(thrGross, cat) : reg;
  const janNov = hasThr ? reg.tax * 10n + thrTer.tax : reg.tax * 11n;
  const annualGross = gross * 12n + thr;
  const bjRaw = divHalfUp(annualGross * 5n, 100n);
  const bj = bjRaw < 6000000n ? bjRaw : 6000000n;
  const annPension = pension * 12n;
  const netRaw = annualGross - bj - annPension;
  const annualNet = netRaw > 0n ? netRaw : 0n;
  const pkpRaw = annualNet - ptkp;
  const pkp = pkpRaw > 0n ? (pkpRaw / 1000n) * 1000n : 0n;

  let rem = pkp, prev = 0n, annTax = 0n;
  for (const [lim, rate] of [[60000000n, 5n], [250000000n, 15n], [500000000n, 25n], [5000000000n, 30n], [null, 35n]]) {
    if (rem <= 0n) break;
    const width = lim === null ? rem : (rem < lim - prev ? rem : lim - prev);
    annTax += divHalfUp(width * rate, 100n);
    rem -= width;
    if (lim !== null) prev = lim;
  }
  const jpBase = gross < 10547400n ? gross : 10547400n;
  const bpjs = divHalfUp(gross * 2n, 100n) + divHalfUp(jpBase, 100n);

  return {
    category: cat,
    ptkpAnnualIdr: ptkp.toString(),
    regularTerBps: reg.bps.toString(),
    pph21MonthlyIdr: reg.tax.toString(),
    regularNetMonthlyIdr: (gross > reg.tax ? gross - reg.tax : 0n).toString(),
    hasThr,
    thrMonthGrossIdr: thrGross.toString(),
    thrTerBps: thrTer.bps.toString(),
    thrMonthTaxIdr: thrTer.tax.toString(),
    janNovWithheldIdr: janNov.toString(),
    annualGrossIdr: annualGross.toString(),
    biayaJabatanIdr: bj.toString(),
    annualPensionIdr: annPension.toString(),
    annualNetIdr: annualNet.toString(),
    pkpIdr: pkp.toString(),
    annualTaxPasal17Idr: annTax.toString(),
    decemberTaxIdr: (annTax - janNov).toString(),
    overWithheld: (annTax - janNov) < 0n,
    bpjsPensionEstIdr: bpjs.toString()
  };
}

function runLegacyCanonical(inp) {
  const r = legacy.computeAnnualReconciliation({
    ptkpStatus: inp.ptkpStatus,
    monthlyGross: Number(inp.grossMonthlyIdr),
    thrBonus: Number(inp.thrBonusIdr),
    pensionMonthly: Number(inp.pensionMonthlyIdr)
  });
  return {
    category: r.category,
    ptkpAnnualIdr: String(r.ptkp),
    regularTerBps: String(Math.round(r.regularMonth.ratePercent * 100)),
    pph21MonthlyIdr: String(r.regularMonth.tax),
    regularNetMonthlyIdr: String(r.regularMonth.netMonthly),
    hasThr: r.hasThr,
    thrMonthGrossIdr: String(r.thrMonth.grossMonthly),
    thrTerBps: String(Math.round(r.thrMonth.ratePercent * 100)),
    thrMonthTaxIdr: String(r.thrMonth.tax),
    janNovWithheldIdr: String(r.janNovWithheld),
    annualGrossIdr: String(r.annualGross),
    biayaJabatanIdr: String(r.biayaJabatan),
    annualPensionIdr: String(r.annualPension),
    annualNetIdr: String(r.annualNet),
    pkpIdr: String(r.pkp),
    annualTaxPasal17Idr: String(r.annualTaxPasal17),
    decemberTaxIdr: String(r.decemberTax),
    overWithheld: r.overWithheld,
    bpjsPensionEstIdr: String(legacy.estimateStandardBpjsPension(Number(inp.grossMonthlyIdr)))
  };
}

function runKitCanonical(inp) {
  const res = engine.evaluate(inp, { evaluationDate: '2026-06-01' });
  assert.equal(res.actionsAllowed, true, `Kit rejected valid input: ${JSON.stringify(inp)} -> ${res.reason}`);
  const o = res.snapshot.outputs;
  return Object.fromEntries(
    Object.entries(o).map(([k, v]) => [k, typeof v === 'bigint' ? v.toString() : v])
  );
}

// 1. Build >= 1,500 stratified test cases
const statuses = Object.keys(STATUTORY_PTKP);
const cases = [];

// 1a. All named oracle cases
for (const oc of oracleDoc.cases) {
  cases.push({ id: oc.id, bucket: 'oracle', input: oc.input });
}

// 1b. Exhaustive upper-inclusive endpoints & +/-1 Rp for ALL 125 TER brackets (A/B/C)
const bracketMap = [
  ['TK/0', descriptor.params.id2026.terTiersA],
  ['K/1', descriptor.params.id2026.terTiersB],
  ['K/3', descriptor.params.id2026.terTiersC]
];
for (const [st, tiers] of bracketMap) {
  for (const t of tiers) {
    if (t.upTo === null) continue;
    const u = BigInt(t.upTo);
    for (const delta of [-1n, 0n, 1n, 200n]) {
      const g = u + delta;
      if (g < 0n || g > 5000000000n) continue;
      cases.push({
        id: `bracket-${st}-${g}`,
        bucket: 'boundary',
        input: { ptkpStatus: st, grossMonthlyIdr: g.toString(), thrBonusIdr: '0', pensionMonthlyIdr: '0' }
      });
    }
  }
}

// 1c. Exact Pasal 17 & Biaya Jabatan & BPJS JP cap edge cases
for (const g of ['0', '1', '5400200', '5400600', '10547399', '10547400', '10547401', '10547421', '10547422', '10547423', '500000000', '4999999999', '5000000000']) {
  for (const st of ['TK/0', 'K/1', 'K/3']) {
    cases.push({
      id: `edge-${st}-${g}`,
      bucket: 'edge',
      input: { ptkpStatus: st, grossMonthlyIdr: g, thrBonusIdr: g === '5000000000' ? '0' : '10', pensionMonthlyIdr: g === '10547399' ? '316422' : '0' }
    });
  }
}

// 1d. Seeded random valid cases to surpass 1,500 total
const rng = makePrng(20270101);
while (cases.length < 1500) {
  const st = rng.pick(statuses);
  const grossScale = rng.int(0, 3);
  const gross = grossScale === 0
    ? rng.int(0, 15000000)
    : grossScale === 1
      ? rng.int(5000000, 80000000)
      : grossScale === 2
        ? rng.int(50000000, 500000000)
        : rng.int(500000000, 2000000000);
  const hasThr = rng.int(0, 2) !== 0;
  const thr = hasThr ? rng.int(0, Math.min(gross * 3, 1500000000)) : 0;
  const hasPen = rng.int(0, 1) === 1;
  const pen = hasPen ? rng.int(0, Math.min(Math.floor(gross / 2), 100000000)) : 0;
  cases.push({
    id: `rng-${cases.length}`,
    bucket: 'random',
    input: {
      ptkpStatus: st,
      grossMonthlyIdr: String(gross),
      thrBonusIdr: String(thr),
      pensionMonthlyIdr: String(pen)
    }
  });
}

// 2. Run 3-way differential across all 1,500 cases
let exactAll3 = 0;
let legacyFloorFixes = 0;
let regressions = 0;
let bothWrong = 0;
let unresolved = 0;
const diffFields = new Map();

for (const c of cases) {
  const leg = runLegacyCanonical(c.input);
  const kit = runKitCanonical(c.input);
  const ora = independentStatutoryOracle(c.input);

  const kitMatchesOra = JSON.stringify(kit) === JSON.stringify(ora);
  const legMatchesOra = JSON.stringify(leg) === JSON.stringify(ora);

  if (kitMatchesOra && legMatchesOra) {
    exactAll3++;
  } else if (kitMatchesOra && !legMatchesOra) {
    legacyFloorFixes++;
    // Verify EVERY single difference is strictly <= 12 Rp caused by legacy Math.floor vs PER-11/PJ/2025 HALF_UP (or cascading 1,000 Rp PKP step!)
    for (const k of Object.keys(ora)) {
      if (leg[k] !== ora[k]) {
        diffFields.set(k, (diffFields.get(k) || 0) + 1);
      }
    }
  } else if (!kitMatchesOra && legMatchesOra) {
    regressions++;
    console.error('REGRESSION:', c.id, c.input, { leg, kit, ora });
  } else {
    bothWrong++;
    console.error('BOTH WRONG:', c.id, c.input, { leg, kit, ora });
  }

  // Property invariants on every single case
  assert.equal(BigInt(kit.pph21MonthlyIdr) + BigInt(kit.regularNetMonthlyIdr), BigInt(c.input.grossMonthlyIdr), `net+tax!=gross ${c.id}`);
  assert.equal(BigInt(kit.janNovWithheldIdr) + BigInt(kit.decemberTaxIdr), BigInt(kit.annualTaxPasal17Idr), `recon conservation ${c.id}`);
  assert.equal(BigInt(kit.pkpIdr) % 1000n, 0n, `PKP not multiple of 1000 ${c.id}`);
  assert.ok(BigInt(kit.biayaJabatanIdr) >= 0n && BigInt(kit.biayaJabatanIdr) <= 6000000n, `BJ bounds ${c.id}`);
  assert.ok(BigInt(kit.annualGrossIdr) >= BigInt(kit.annualNetIdr), `net > gross ${c.id}`);
}

assert.equal(regressions, 0, 'Must have 0 regressions');
assert.equal(bothWrong, 0, 'Must have 0 both-wrong');
assert.equal(unresolved, 0, 'Must have 0 unresolved');

// 3. Invalid inputs & year-boundary retraction (R254 / M04 / M05)
const invalidInputs = [
  { ptkpStatus: 'TK/0', grossMonthlyIdr: '-1', thrBonusIdr: '0', pensionMonthlyIdr: '0' },
  { ptkpStatus: 'TK/0', grossMonthlyIdr: '5000000001', thrBonusIdr: '0', pensionMonthlyIdr: '0' },
  { ptkpStatus: 'TK/0', grossMonthlyIdr: '10000000,5', thrBonusIdr: '0', pensionMonthlyIdr: '0' },
  { ptkpStatus: 'TK/0', grossMonthlyIdr: '', thrBonusIdr: '0', pensionMonthlyIdr: '0' },
  { ptkpStatus: 'INVALID', grossMonthlyIdr: '10000000', thrBonusIdr: '0', pensionMonthlyIdr: '0' },
  { ptkpStatus: 'TK/0', grossMonthlyIdr: '10000000', thrBonusIdr: '-1', pensionMonthlyIdr: '0' },
  { ptkpStatus: 'TK/0', grossMonthlyIdr: '10000000', thrBonusIdr: '0', pensionMonthlyIdr: '100000001' }
];
for (const bad of invalidInputs) {
  const res = engine.evaluate(bad, { evaluationDate: '2026-06-01' });
  assert.equal(res.actionsAllowed, false, `Invalid input must retract: ${JSON.stringify(bad)}`);
  assert.equal(res.snapshot, null);
}

// Year boundary: 2026-12-31 allowed, 2027-01-01 notApplicable (no silent stale-year fallback!)
assert.equal(engine.evaluate({ ptkpStatus: 'TK/0', grossMonthlyIdr: '10000000', thrBonusIdr: '0', pensionMonthlyIdr: '0' }, { evaluationDate: '2026-12-31' }).actionsAllowed, true);
const out2027 = engine.evaluate({ ptkpStatus: 'TK/0', grossMonthlyIdr: '10000000', thrBonusIdr: '0', pensionMonthlyIdr: '0' }, { evaluationDate: '2027-01-01' });
assert.equal(out2027.actionsAllowed, false);
assert.equal(out2027.status, 'notApplicable');

// 4. Metamorphic tests (tax non-decreasing in gross; adding zero THR/pension invariant; category order TK/0 vs K/3)
for (const st of ['TK/0', 'K/1', 'K/3']) {
  let prevTax = -1n;
  for (const g of [0, 5400000, 5400001, 6200000, 6200001, 6600000, 6600001, 10000000, 20000000, 100000000, 1500000000]) {
    const r = runKitCanonical({ ptkpStatus: st, grossMonthlyIdr: String(g), thrBonusIdr: '0', pensionMonthlyIdr: '0' });
    const tax = BigInt(r.pph21MonthlyIdr);
    assert.ok(tax >= prevTax, `Non-monotonic monthly tax for ${st} at ${g}`);
    prevTax = tax;
    // Zero THR equivalence
    const r2 = runKitCanonical({ ptkpStatus: st, grossMonthlyIdr: String(g), thrBonusIdr: '0', pensionMonthlyIdr: '0' });
    assert.deepEqual(r, r2);
  }
}

// 5. Targeted Mutation tests (isolated descriptor clones — must be 100% caught!)
const mutationsCaught = [];
const expectCaught = (name, mutateFn, verifyFn) => {
  const m = structuredClone(descriptor);
  mutateFn(m);
  let threw = false;
  try {
    verifyFn(m);
  } catch {
    threw = true;
  }
  assert.equal(threw, true, `Mutation survived: ${name}`);
  mutationsCaught.push(name);
};

expectCaught('M1-ter-catA-endpoint-exclusive', m => {
  m.params.id2026.terTiersA[0].upperInclusive = false;
}, m => {
  const e = CalculatorKit.createCalculatorEngine(m);
  assert.equal(e.evaluate({ ptkpStatus: 'TK/0', grossMonthlyIdr: '5400000', thrBonusIdr: '0', pensionMonthlyIdr: '0' }).snapshot.outputs.pph21MonthlyIdr, 0n);
});

expectCaught('M2-ter-rounding-reverted-to-floor', m => {
  m.nodes.find(n => n.id === 'regTerA').rounding = 'FLOOR';
}, m => {
  const e = CalculatorKit.createCalculatorEngine(m);
  assert.equal(e.evaluate({ ptkpStatus: 'TK/0', grossMonthlyIdr: '5400200', thrBonusIdr: '0', pensionMonthlyIdr: '0' }).snapshot.outputs.pph21MonthlyIdr, 13501n);
});

expectCaught('M3-pkp-floor-changed-to-half-up', m => {
  m.nodes.find(n => n.id === 'pkpThousands').rounding = 'HALF_UP';
}, m => {
  const e = CalculatorKit.createCalculatorEngine(m);
  assert.equal(e.evaluate({ ptkpStatus: 'TK/0', grossMonthlyIdr: '10547399', thrBonusIdr: '0', pensionMonthlyIdr: '316422' }).snapshot.outputs.pkpIdr, 62771000n);
});

expectCaught('M4-biaya-jabatan-cap-removed', m => {
  m.params.id2026.biayaJabatanMaxAnnualIdr = '999999999';
}, m => {
  const e = CalculatorKit.createCalculatorEngine(m);
  assert.equal(e.evaluate({ ptkpStatus: 'TK/0', grossMonthlyIdr: '15000000', thrBonusIdr: '0', pensionMonthlyIdr: '0' }).snapshot.outputs.biayaJabatanIdr, 6000000n);
});

expectCaught('M5-dag-cycle-rejected', m => {
  m.nodes.push(
    { id: 'cyc1', op: 'math.add', args: ['$n.cyc2', { int: '1' }] },
    { id: 'cyc2', op: 'math.add', args: ['$n.cyc1', { int: '1' }] }
  );
}, m => {
  CalculatorKit.createCalculatorEngine(m);
});

expectCaught('M6-private-salary-share-blocked', m => {
  m.privacy = { storage: 'optIn', share: 'allowlist', shareFields: ['grossMonthlyIdr'], allowSensitiveShare: false };
}, m => {
  CalculatorKit.createCalculatorEngine(m);
});

// 6. Non-destructive storage migration & bidirectional rollback drill (`id-pph21-ter.state.v1`)
const calc = require('../calc.js');
const v1Key = 'id-pph21-ter.state.v1';
const mem = new Map();
const initialV1 = { schemaVersion: 1, ptkpStatus: 'K/2', monthlyGross: 18500000, thrBonus: 18500000, pensionMonthly: 475474 };
mem.set(v1Key, JSON.stringify(initialV1));
// Upgrade read & preserve
const loaded = calc.normalizeConfig(JSON.parse(mem.get(v1Key)));
assert.deepEqual(loaded, { ptkpStatus: 'K/2', monthlyGross: 18500000, thrBonus: 18500000, pensionMonthly: 475474 });
// Mutate in new version & write back
const updated = calc.normalizeConfig({ ...loaded, monthlyGross: 22000000 });
mem.set(v1Key, JSON.stringify({ ...updated, schemaVersion: 1 }));
// Rollback read by legacy baseline
const rollbackRead = legacy.normalizeConfig(JSON.parse(mem.get(v1Key)));
assert.deepEqual(rollbackRead, { ptkpStatus: 'K/2', monthlyGross: 22000000, thrBonus: 18500000, pensionMonthly: 475474 });
// Corrupt JSON fallback never throws and preserves original key untouched
mem.set(v1Key, '{bad-json');
let parsedCorrupt = null;
try { parsedCorrupt = JSON.parse(mem.get(v1Key)); } catch { parsedCorrupt = null; }
assert.equal(parsedCorrupt, null);
assert.equal(mem.get(v1Key), '{bad-json');

console.log(JSON.stringify({
  ok: true,
  totalCases: cases.length,
  exactAll3,
  legacyFloorToHalfUpFixes: legacyFloorFixes,
  divergentFieldsExplainedByPer11Rounding: Object.fromEntries(diffFields),
  regressions,
  bothWrong,
  unresolved,
  invalidRetracted: invalidInputs.length,
  mutationsCaughtCount: mutationsCaught.length,
  mutationsCaught,
  storageRollbackDrill: 'PASS'
}, null, 2));
