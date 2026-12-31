'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-pph21-ter",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "ID-National",
    "taxYear": "2024–2026",
    "effectiveFrom": "2024-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Direktorat Jenderal Pajak (DJP) — PP 58/2023 & PMK 168/2023",
    "officialUrl": "https://www.pajak.go.id/id/pph-pasal-2126",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "PP No. 58 Tahun 2023 (Lampiran Kategori A, B, C Tarif Efektif Bulanan PPh Pasal 21)",
      "PMK No. 168 Tahun 2023 (Petunjuk Pelaksanaan Pemotongan PPh 21 atas Penghasilan Sehubungan dengan Pekerjaan)",
      "PMK No. 101/PMK.010/2016 (Penyesuaian Besarnya PTKP: TK/0 Rp 54.000.000 s.d. K/3 Rp 72.000.000)",
      "UU No. 7 Tahun 2021 (HPP) — Pasal 17(1)(a) Tarif Progresif 5%/15%/25%/30%/35% & Pasal 17(4) PKP dibulatkan ke bawah ribuan rupiah penuh",
      "PER-11/PJ/2025 Pasal 129(3) — Pembulatan rupiah penuh (desimal >= 0,50 ke atas) pada Bukti Potong & SPT Masa PPh 21/26",
      "BPJS Ketenagakerjaan (Penerima Upah) — Referensi iuran JHT 2% & JP 1% (batas upah JP Rp 10.547.400)"
    ],
    "exclusions": [
      "Pegawai tetap yang mulai bekerja atau berhenti di tengah tahun pajak (bukan 12 bulan penuh)",
      "Bukan pegawai, tenaga ahli, peserta kegiatan, dan status K/I (gabung penghasilan suami-istri)"
    ],
    "assumptions": [
      "Pegawai tetap bekerja penuh 12 bulan: Jan–Nov memakai TER bulanan (bila ada THR/bonus disimulasikan 10 bulan biasa + 1 bulan THR); Des rekonsiliasi Pasal 17 setahun",
      "Pembulatan PPh 21 bulanan, Biaya Jabatan, dan iuran pensiun BPJS memakai HALF_UP ke rupiah penuh sesuai PER-11/PJ/2025 Pasal 129(3); PKP dibulatkan ke bawah kelipatan Rp 1.000 sesuai Pasal 17(4) UU PPh"
    ]
  },
  "ruleSets": [
    {
      "id": "id-pph21-2024-2026",
      "from": "2024-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "id2026"
    }
  ],
  "format": {
    "currency": "IDR",
    "moneyDigits": 0,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "ptkpStatus",
      "type": "enum",
      "options": [
        "TK/0",
        "TK/1",
        "K/0",
        "TK/2",
        "TK/3",
        "K/1",
        "K/2",
        "K/3"
      ],
      "default": "TK/0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "grossMonthlyIdr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "10000000",
      "allowGrouping": true,
      "decimal": ",",
      "group": ".",
      "privacy": "private",
      "required": true
    },
    {
      "id": "thrBonusIdr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "0",
      "allowGrouping": true,
      "decimal": ",",
      "group": ".",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pensionMonthlyIdr",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "allowGrouping": true,
      "decimal": ",",
      "group": ".",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "tk0-10m-no-thr",
      "kind": "synthetic",
      "values": {
        "ptkpStatus": "TK/0",
        "grossMonthlyIdr": "10000000",
        "thrBonusIdr": "0",
        "pensionMonthlyIdr": "0"
      }
    },
    {
      "id": "tk0-10m-1x-thr",
      "kind": "synthetic",
      "values": {
        "ptkpStatus": "TK/0",
        "grossMonthlyIdr": "10000000",
        "thrBonusIdr": "10000000",
        "pensionMonthlyIdr": "0"
      }
    }
  ],
  "params": {
    "id2026": {
      "maxGrossIdr": "5000000000",
      "maxThrIdr": "5000000000",
      "maxPensionIdr": "100000000",
      "biayaJabatanMaxAnnualIdr": "6000000",
      "bpjsJpCapBaseIdr": "10547400",
      "ptkpMap": {
        "TK/0": {
          "ptkp": "54000000",
          "category": "A"
        },
        "TK/1": {
          "ptkp": "58500000",
          "category": "A"
        },
        "K/0": {
          "ptkp": "58500000",
          "category": "A"
        },
        "TK/2": {
          "ptkp": "63000000",
          "category": "B"
        },
        "TK/3": {
          "ptkp": "67500000",
          "category": "B"
        },
        "K/1": {
          "ptkp": "63000000",
          "category": "B"
        },
        "K/2": {
          "ptkp": "67500000",
          "category": "B"
        },
        "K/3": {
          "ptkp": "72000000",
          "category": "C"
        }
      },
      "terTiersA": [
        {
          "upTo": "5400000",
          "rateNum": "0"
        },
        {
          "upTo": "5650000",
          "rateNum": "25"
        },
        {
          "upTo": "5950000",
          "rateNum": "50"
        },
        {
          "upTo": "6300000",
          "rateNum": "75"
        },
        {
          "upTo": "6750000",
          "rateNum": "100"
        },
        {
          "upTo": "7500000",
          "rateNum": "125"
        },
        {
          "upTo": "8550000",
          "rateNum": "150"
        },
        {
          "upTo": "9650000",
          "rateNum": "175"
        },
        {
          "upTo": "10050000",
          "rateNum": "200"
        },
        {
          "upTo": "10350000",
          "rateNum": "225"
        },
        {
          "upTo": "10700000",
          "rateNum": "250"
        },
        {
          "upTo": "11050000",
          "rateNum": "300"
        },
        {
          "upTo": "11600000",
          "rateNum": "350"
        },
        {
          "upTo": "12500000",
          "rateNum": "400"
        },
        {
          "upTo": "13750000",
          "rateNum": "500"
        },
        {
          "upTo": "15100000",
          "rateNum": "600"
        },
        {
          "upTo": "16950000",
          "rateNum": "700"
        },
        {
          "upTo": "19750000",
          "rateNum": "800"
        },
        {
          "upTo": "24150000",
          "rateNum": "900"
        },
        {
          "upTo": "26450000",
          "rateNum": "1000"
        },
        {
          "upTo": "28000000",
          "rateNum": "1100"
        },
        {
          "upTo": "30050000",
          "rateNum": "1200"
        },
        {
          "upTo": "32400000",
          "rateNum": "1300"
        },
        {
          "upTo": "35400000",
          "rateNum": "1400"
        },
        {
          "upTo": "39100000",
          "rateNum": "1500"
        },
        {
          "upTo": "43850000",
          "rateNum": "1600"
        },
        {
          "upTo": "47800000",
          "rateNum": "1700"
        },
        {
          "upTo": "51400000",
          "rateNum": "1800"
        },
        {
          "upTo": "56300000",
          "rateNum": "1900"
        },
        {
          "upTo": "62200000",
          "rateNum": "2000"
        },
        {
          "upTo": "68600000",
          "rateNum": "2100"
        },
        {
          "upTo": "77500000",
          "rateNum": "2200"
        },
        {
          "upTo": "89000000",
          "rateNum": "2300"
        },
        {
          "upTo": "103000000",
          "rateNum": "2400"
        },
        {
          "upTo": "125000000",
          "rateNum": "2500"
        },
        {
          "upTo": "157000000",
          "rateNum": "2600"
        },
        {
          "upTo": "206000000",
          "rateNum": "2700"
        },
        {
          "upTo": "337000000",
          "rateNum": "2800"
        },
        {
          "upTo": "454000000",
          "rateNum": "2900"
        },
        {
          "upTo": "550000000",
          "rateNum": "3000"
        },
        {
          "upTo": "695000000",
          "rateNum": "3100"
        },
        {
          "upTo": "910000000",
          "rateNum": "3200"
        },
        {
          "upTo": "1400000000",
          "rateNum": "3300"
        },
        {
          "upTo": null,
          "rateNum": "3400"
        }
      ],
      "terTiersB": [
        {
          "upTo": "6200000",
          "rateNum": "0"
        },
        {
          "upTo": "6500000",
          "rateNum": "25"
        },
        {
          "upTo": "6850000",
          "rateNum": "50"
        },
        {
          "upTo": "7300000",
          "rateNum": "75"
        },
        {
          "upTo": "9200000",
          "rateNum": "100"
        },
        {
          "upTo": "10750000",
          "rateNum": "150"
        },
        {
          "upTo": "11250000",
          "rateNum": "200"
        },
        {
          "upTo": "11600000",
          "rateNum": "250"
        },
        {
          "upTo": "12600000",
          "rateNum": "300"
        },
        {
          "upTo": "13600000",
          "rateNum": "400"
        },
        {
          "upTo": "14950000",
          "rateNum": "500"
        },
        {
          "upTo": "16400000",
          "rateNum": "600"
        },
        {
          "upTo": "18450000",
          "rateNum": "700"
        },
        {
          "upTo": "21850000",
          "rateNum": "800"
        },
        {
          "upTo": "26000000",
          "rateNum": "900"
        },
        {
          "upTo": "27700000",
          "rateNum": "1000"
        },
        {
          "upTo": "29350000",
          "rateNum": "1100"
        },
        {
          "upTo": "31450000",
          "rateNum": "1200"
        },
        {
          "upTo": "33950000",
          "rateNum": "1300"
        },
        {
          "upTo": "37100000",
          "rateNum": "1400"
        },
        {
          "upTo": "41100000",
          "rateNum": "1500"
        },
        {
          "upTo": "45800000",
          "rateNum": "1600"
        },
        {
          "upTo": "49500000",
          "rateNum": "1700"
        },
        {
          "upTo": "53800000",
          "rateNum": "1800"
        },
        {
          "upTo": "58500000",
          "rateNum": "1900"
        },
        {
          "upTo": "64000000",
          "rateNum": "2000"
        },
        {
          "upTo": "71000000",
          "rateNum": "2100"
        },
        {
          "upTo": "80000000",
          "rateNum": "2200"
        },
        {
          "upTo": "93000000",
          "rateNum": "2300"
        },
        {
          "upTo": "109000000",
          "rateNum": "2400"
        },
        {
          "upTo": "129000000",
          "rateNum": "2500"
        },
        {
          "upTo": "163000000",
          "rateNum": "2600"
        },
        {
          "upTo": "211000000",
          "rateNum": "2700"
        },
        {
          "upTo": "374000000",
          "rateNum": "2800"
        },
        {
          "upTo": "459000000",
          "rateNum": "2900"
        },
        {
          "upTo": "555000000",
          "rateNum": "3000"
        },
        {
          "upTo": "704000000",
          "rateNum": "3100"
        },
        {
          "upTo": "957000000",
          "rateNum": "3200"
        },
        {
          "upTo": "1405000000",
          "rateNum": "3300"
        },
        {
          "upTo": null,
          "rateNum": "3400"
        }
      ],
      "terTiersC": [
        {
          "upTo": "6600000",
          "rateNum": "0"
        },
        {
          "upTo": "6950000",
          "rateNum": "25"
        },
        {
          "upTo": "7350000",
          "rateNum": "50"
        },
        {
          "upTo": "7800000",
          "rateNum": "75"
        },
        {
          "upTo": "8850000",
          "rateNum": "100"
        },
        {
          "upTo": "9800000",
          "rateNum": "125"
        },
        {
          "upTo": "10950000",
          "rateNum": "150"
        },
        {
          "upTo": "11200000",
          "rateNum": "175"
        },
        {
          "upTo": "12050000",
          "rateNum": "200"
        },
        {
          "upTo": "12950000",
          "rateNum": "300"
        },
        {
          "upTo": "14150000",
          "rateNum": "400"
        },
        {
          "upTo": "15550000",
          "rateNum": "500"
        },
        {
          "upTo": "17050000",
          "rateNum": "600"
        },
        {
          "upTo": "19500000",
          "rateNum": "700"
        },
        {
          "upTo": "22700000",
          "rateNum": "800"
        },
        {
          "upTo": "26600000",
          "rateNum": "900"
        },
        {
          "upTo": "28100000",
          "rateNum": "1000"
        },
        {
          "upTo": "30100000",
          "rateNum": "1100"
        },
        {
          "upTo": "32600000",
          "rateNum": "1200"
        },
        {
          "upTo": "35400000",
          "rateNum": "1300"
        },
        {
          "upTo": "38900000",
          "rateNum": "1400"
        },
        {
          "upTo": "43000000",
          "rateNum": "1500"
        },
        {
          "upTo": "47400000",
          "rateNum": "1600"
        },
        {
          "upTo": "51200000",
          "rateNum": "1700"
        },
        {
          "upTo": "55800000",
          "rateNum": "1800"
        },
        {
          "upTo": "60400000",
          "rateNum": "1900"
        },
        {
          "upTo": "66700000",
          "rateNum": "2000"
        },
        {
          "upTo": "74500000",
          "rateNum": "2100"
        },
        {
          "upTo": "83200000",
          "rateNum": "2200"
        },
        {
          "upTo": "95600000",
          "rateNum": "2300"
        },
        {
          "upTo": "110000000",
          "rateNum": "2400"
        },
        {
          "upTo": "134000000",
          "rateNum": "2500"
        },
        {
          "upTo": "169000000",
          "rateNum": "2600"
        },
        {
          "upTo": "221000000",
          "rateNum": "2700"
        },
        {
          "upTo": "390000000",
          "rateNum": "2800"
        },
        {
          "upTo": "463000000",
          "rateNum": "2900"
        },
        {
          "upTo": "561000000",
          "rateNum": "3000"
        },
        {
          "upTo": "709000000",
          "rateNum": "3100"
        },
        {
          "upTo": "965000000",
          "rateNum": "3200"
        },
        {
          "upTo": "1419000000",
          "rateNum": "3300"
        },
        {
          "upTo": null,
          "rateNum": "3400"
        }
      ],
      "pasal17Tiers": [
        {
          "upTo": "60000000",
          "rateNum": "5"
        },
        {
          "upTo": "250000000",
          "rateNum": "15"
        },
        {
          "upTo": "500000000",
          "rateNum": "25"
        },
        {
          "upTo": "5000000000",
          "rateNum": "30"
        },
        {
          "upTo": null,
          "rateNum": "35"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "checkedGross",
      "op": "round.clamp",
      "args": [
        "$in.grossMonthlyIdr"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossIdr"
    },
    {
      "id": "checkedThr",
      "op": "round.clamp",
      "args": [
        "$in.thrBonusIdr"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxThrIdr"
    },
    {
      "id": "checkedPension",
      "op": "round.clamp",
      "args": [
        "$in.pensionMonthlyIdr"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPensionIdr"
    },
    {
      "id": "category",
      "op": "lookup.exact",
      "args": [
        "$p.ptkpMap",
        "$in.ptkpStatus"
      ],
      "field": "category"
    },
    {
      "id": "ptkpAnnualRaw",
      "op": "lookup.exact",
      "args": [
        "$p.ptkpMap",
        "$in.ptkpStatus"
      ],
      "field": "ptkp"
    },
    {
      "id": "ptkpAnnualIdr",
      "op": "math.add",
      "args": [
        "$n.ptkpAnnualRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isCatA",
      "op": "logic.eq",
      "args": [
        "$n.category",
        {
          "literal": "A"
        }
      ]
    },
    {
      "id": "isCatB",
      "op": "logic.eq",
      "args": [
        "$n.category",
        {
          "literal": "B"
        }
      ]
    },
    {
      "id": "regTerA",
      "op": "tier.whole",
      "args": [
        "$n.checkedGross",
        "$p.terTiersA"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "regTerB",
      "op": "tier.whole",
      "args": [
        "$n.checkedGross",
        "$p.terTiersB"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "regTerC",
      "op": "tier.whole",
      "args": [
        "$n.checkedGross",
        "$p.terTiersC"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "regTaxBC",
      "op": "logic.if",
      "args": [
        "$n.isCatB",
        "$n.regTerB",
        "$n.regTerC"
      ]
    },
    {
      "id": "pph21MonthlyIdr",
      "op": "logic.if",
      "args": [
        "$n.isCatA",
        "$n.regTerA",
        "$n.regTaxBC"
      ]
    },
    {
      "id": "regRateBC",
      "op": "logic.if",
      "args": [
        "$n.isCatB",
        "$n.regTerB.marginalRateNum",
        "$n.regTerC.marginalRateNum"
      ]
    },
    {
      "id": "regularTerBps",
      "op": "logic.if",
      "args": [
        "$n.isCatA",
        "$n.regTerA.marginalRateNum",
        "$n.regRateBC"
      ]
    },
    {
      "id": "rawNetMonthly",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.pph21MonthlyIdr"
      ]
    },
    {
      "id": "regularNetMonthlyIdr",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNetMonthly"
      ]
    },
    {
      "id": "hasThr",
      "op": "logic.gt",
      "args": [
        "$n.checkedThr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "thrMonthGrossIdr",
      "op": "math.add",
      "args": [
        "$n.checkedGross",
        "$n.checkedThr"
      ]
    },
    {
      "id": "thrTerA",
      "op": "tier.whole",
      "args": [
        "$n.thrMonthGrossIdr",
        "$p.terTiersA"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "thrTerB",
      "op": "tier.whole",
      "args": [
        "$n.thrMonthGrossIdr",
        "$p.terTiersB"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "thrTerC",
      "op": "tier.whole",
      "args": [
        "$n.thrMonthGrossIdr",
        "$p.terTiersC"
      ],
      "rateDenominator": 10000,
      "rounding": "HALF_UP"
    },
    {
      "id": "thrTaxBC",
      "op": "logic.if",
      "args": [
        "$n.isCatB",
        "$n.thrTerB",
        "$n.thrTerC"
      ]
    },
    {
      "id": "thrTaxSelected",
      "op": "logic.if",
      "args": [
        "$n.isCatA",
        "$n.thrTerA",
        "$n.thrTaxBC"
      ]
    },
    {
      "id": "thrRateBC",
      "op": "logic.if",
      "args": [
        "$n.isCatB",
        "$n.thrTerB.marginalRateNum",
        "$n.thrTerC.marginalRateNum"
      ]
    },
    {
      "id": "thrRateSelected",
      "op": "logic.if",
      "args": [
        "$n.isCatA",
        "$n.thrTerA.marginalRateNum",
        "$n.thrRateBC"
      ]
    },
    {
      "id": "thrMonthTaxIdr",
      "op": "logic.if",
      "args": [
        "$n.hasThr",
        "$n.thrTaxSelected",
        "$n.pph21MonthlyIdr"
      ]
    },
    {
      "id": "thrTerBps",
      "op": "logic.if",
      "args": [
        "$n.hasThr",
        "$n.thrRateSelected",
        "$n.regularTerBps"
      ]
    },
    {
      "id": "regTenMonths",
      "op": "math.mul",
      "args": [
        "$n.pph21MonthlyIdr",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "regElevenMonths",
      "op": "math.mul",
      "args": [
        "$n.pph21MonthlyIdr",
        {
          "int": "11"
        }
      ]
    },
    {
      "id": "janNovWithThr",
      "op": "math.add",
      "args": [
        "$n.regTenMonths",
        "$n.thrMonthTaxIdr"
      ]
    },
    {
      "id": "janNovWithheldIdr",
      "op": "logic.if",
      "args": [
        "$n.hasThr",
        "$n.janNovWithThr",
        "$n.regElevenMonths"
      ]
    },
    {
      "id": "twelveGross",
      "op": "math.mul",
      "args": [
        "$n.checkedGross",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualGrossIdr",
      "op": "math.add",
      "args": [
        "$n.twelveGross",
        "$n.checkedThr"
      ]
    },
    {
      "id": "biayaJabatanRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossIdr",
        {
          "int": "5"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "biayaJabatanIdr",
      "op": "math.min",
      "args": [
        "$n.biayaJabatanRaw",
        "$p.biayaJabatanMaxAnnualIdr"
      ]
    },
    {
      "id": "annualPensionIdr",
      "op": "math.mul",
      "args": [
        "$n.checkedPension",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "totalDeductionsIdr",
      "op": "math.add",
      "args": [
        "$n.biayaJabatanIdr",
        "$n.annualPensionIdr"
      ]
    },
    {
      "id": "annualNetRaw",
      "op": "math.sub",
      "args": [
        "$n.annualGrossIdr",
        "$n.totalDeductionsIdr"
      ]
    },
    {
      "id": "annualNetIdr",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualNetRaw"
      ]
    },
    {
      "id": "pkpBeforeFloor",
      "op": "math.sub",
      "args": [
        "$n.annualNetIdr",
        "$n.ptkpAnnualIdr"
      ]
    },
    {
      "id": "pkpPositive",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.pkpBeforeFloor"
      ]
    },
    {
      "id": "pkpThousands",
      "op": "math.divRound",
      "args": [
        "$n.pkpPositive",
        {
          "int": "1000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "pkpIdr",
      "op": "math.mul",
      "args": [
        "$n.pkpThousands",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "annualTaxPasal17Idr",
      "op": "tier.progressive",
      "args": [
        "$n.pkpIdr",
        "$p.pasal17Tiers"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "decemberTaxIdr",
      "op": "math.sub",
      "args": [
        "$n.annualTaxPasal17Idr",
        "$n.janNovWithheldIdr"
      ]
    },
    {
      "id": "overWithheld",
      "op": "logic.lt",
      "args": [
        "$n.decemberTaxIdr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bpjsJhtIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        {
          "int": "2"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "jpCappedBase",
      "op": "math.min",
      "args": [
        "$n.checkedGross",
        "$p.bpjsJpCapBaseIdr"
      ]
    },
    {
      "id": "bpjsJpIdr",
      "op": "math.mulDivRound",
      "args": [
        "$n.jpCappedBase",
        {
          "int": "1"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bpjsPensionEstIdr",
      "op": "math.add",
      "args": [
        "$n.bpjsJhtIdr",
        "$n.bpjsJpIdr"
      ]
    }
  ],
  "outputs": [
    {
      "id": "category",
      "ref": "$n.category",
      "type": "text"
    },
    {
      "id": "ptkpAnnualIdr",
      "ref": "$n.ptkpAnnualIdr",
      "type": "money"
    },
    {
      "id": "regularTerBps",
      "ref": "$n.regularTerBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "pph21MonthlyIdr",
      "ref": "$n.pph21MonthlyIdr",
      "type": "money"
    },
    {
      "id": "regularNetMonthlyIdr",
      "ref": "$n.regularNetMonthlyIdr",
      "type": "money"
    },
    {
      "id": "hasThr",
      "ref": "$n.hasThr",
      "type": "boolean"
    },
    {
      "id": "thrMonthGrossIdr",
      "ref": "$n.thrMonthGrossIdr",
      "type": "money"
    },
    {
      "id": "thrTerBps",
      "ref": "$n.thrTerBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "thrMonthTaxIdr",
      "ref": "$n.thrMonthTaxIdr",
      "type": "money"
    },
    {
      "id": "janNovWithheldIdr",
      "ref": "$n.janNovWithheldIdr",
      "type": "money"
    },
    {
      "id": "annualGrossIdr",
      "ref": "$n.annualGrossIdr",
      "type": "money"
    },
    {
      "id": "biayaJabatanIdr",
      "ref": "$n.biayaJabatanIdr",
      "type": "money"
    },
    {
      "id": "annualPensionIdr",
      "ref": "$n.annualPensionIdr",
      "type": "money"
    },
    {
      "id": "annualNetIdr",
      "ref": "$n.annualNetIdr",
      "type": "money"
    },
    {
      "id": "pkpIdr",
      "ref": "$n.pkpIdr",
      "type": "money"
    },
    {
      "id": "annualTaxPasal17Idr",
      "ref": "$n.annualTaxPasal17Idr",
      "type": "money"
    },
    {
      "id": "decemberTaxIdr",
      "ref": "$n.decemberTaxIdr",
      "type": "money"
    },
    {
      "id": "overWithheld",
      "ref": "$n.overWithheld",
      "type": "boolean"
    },
    {
      "id": "bpjsPensionEstIdr",
      "ref": "$n.bpjsPensionEstIdr",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "pph21MonthlyIdr",
          "regularTerBps",
          "janNovWithheldIdr",
          "decemberTaxIdr"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ID-PPH21-LAW-SPEC-01-CAT-A-5M4-EXACT",
      "ID-PPH21-LAW-SPEC-02-CAT-A-5M5",
      "ID-PPH21-LAW-SPEC-03-CAT-A-5M8",
      "ID-PPH21-LAW-SPEC-04-CAT-A-6M0",
      "ID-PPH21-LAW-SPEC-05-CAT-A-6M5",
      "ID-PPH21-CAT-A-HALF-UP-5400200",
      "ID-PPH21-CAT-A-STEADY-10M-RECON",
      "ID-PPH21-CAT-A-THR-10M-PLUS-10M",
      "ID-PPH21-CAT-A-OVER-WITHHELD-THR-50M",
      "ID-PPH21-CAT-B-K1-6M2-EXACT",
      "ID-PPH21-CAT-B-K1-6M8",
      "ID-PPH21-CAT-C-K3-6M6-EXACT",
      "ID-PPH21-CAT-C-K3-TOP-BRACKET-1419M001",
      "ID-PPH21-PKP-FLOOR-1000-AND-PENSION",
      "ID-PPH21-CAT-A-TOP-PASAL17-5B-PLUS",
      "ID-PPH21-BIAYA-JABATAN-HALF-UP-CHECK",
      "ID-PPH21-ZERO-GROSS-ZERO-TAX"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
