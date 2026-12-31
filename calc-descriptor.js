'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "au-redundancy-pay",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AU",
    "jurisdiction": "AU-Federal",
    "taxYear": "2026-27",
    "effectiveFrom": "2026-07-01",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-06-01",
    "authority": "Fair Work Ombudsman & Australian Taxation Office",
    "officialUrl": "https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/employment-termination-payments",
    "checkedAt": "2026-12-31",
    "timeZone": "Australia/Sydney",
    "sources": [
      "Fair Work Ombudsman — Fair Work Act 2009 s 119(2) NES redundancy scale & s 121(1)(a)-(b) / s 23 small business (<15 employees) exemption",
      "ATO — Genuine redundancy tax-free limits & life-benefit ETP caps (FY 2026-27: A$13,598 + A$6,801/yr, cap A$270,000; FY 2025-26: A$13,100 + A$6,552/yr, cap A$260,000)",
      "ATO — Schedule 11 (NAT 70980): ETP tax rates (32% under preservation age 60, 17% 60+, 47% over cap incl. 2% Medicare levy; excluded payment exempt from A$180,000 whole-of-income cap)"
    ],
    "exclusions": [
      "Small business (<15 staff incl. dismissed employee, associated entities, regular/systematic casuals) exempt from NES statutory weeks unless award/EA applies",
      "Casuals, fixed-term/task/season completions, trainees/apprentices at end of term, and serious misconduct excluded from NES",
      "Genuine redundancy tax-free limit requires employee under Age Pension age (67) on dismissal",
      "Excludes unused annual/LSL leave, payment in lieu of notice, non-excluded golden handshakes, multiple ETPs sharing cap, delayed payments (>12m), FWC s 120 reductions, non-resident Medicare levy exclusion, and missing-TFN withholding"
    ],
    "assumptions": [
      "Australian tax resident with TFN supplied; preservation age 60 assessed by end of income year of payment",
      "Optional extraSeverance is treated as genuine redundancy amount not payable on voluntary resignation (ITAA 1997 s 83-175(1))",
      "Internal arithmetic preserves AUD cents (HALF_UP) for cent conservation; ATO Schedule 11 rounds final PAYG withholding to whole dollars (50c up); UI displays rounded whole AUD",
      "Annual ordinary pay converts via annualPay / 52 estimation proxy"
    ]
  },
  "ruleSets": [
    {
      "id": "au-fy2025-26",
      "from": "2025-07-01",
      "toExclusive": "2026-07-01",
      "paramsRef": "auFy2526"
    },
    {
      "id": "au-fy2026-27",
      "from": "2026-07-01",
      "toExclusive": "2027-07-01",
      "paramsRef": "auFy2627"
    }
  ],
  "format": {
    "currency": "AUD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "smallBusiness",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "years",
      "type": "decimal",
      "scale": 4,
      "min": "0",
      "max": "400000",
      "default": "5",
      "slider": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "payMode",
      "type": "enum",
      "options": [
        "annual",
        "weekly"
      ],
      "default": "annual",
      "privacy": "public",
      "required": true
    },
    {
      "id": "annualPay",
      "type": "money",
      "min": "1000000",
      "max": "100000000",
      "default": "95000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeklyPay",
      "type": "money",
      "min": "20000",
      "max": "2000000",
      "default": "1827",
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraSeverance",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageBand",
      "type": "enum",
      "options": [
        "under60",
        "60plus"
      ],
      "default": "under60",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-5y-95k-annual",
      "kind": "synthetic",
      "values": {
        "smallBusiness": false,
        "years": "5",
        "payMode": "annual",
        "annualPay": "95000",
        "weeklyPay": "1827",
        "extraSeverance": "0",
        "ageBand": "under60"
      }
    },
    {
      "id": "peak-9y-cliff-check",
      "kind": "official",
      "values": {
        "smallBusiness": false,
        "years": "9",
        "payMode": "weekly",
        "annualPay": "104000",
        "weeklyPay": "2000",
        "extraSeverance": "0",
        "ageBand": "under60"
      }
    }
  ],
  "params": {
    "auFy2526": {
      "nesWeeksByYear": {
        "0": {
          "weeks": "0"
        },
        "1": {
          "weeks": "4"
        },
        "2": {
          "weeks": "6"
        },
        "3": {
          "weeks": "7"
        },
        "4": {
          "weeks": "8"
        },
        "5": {
          "weeks": "10"
        },
        "6": {
          "weeks": "11"
        },
        "7": {
          "weeks": "13"
        },
        "8": {
          "weeks": "14"
        },
        "9": {
          "weeks": "16"
        },
        "10": {
          "weeks": "12"
        }
      },
      "taxFreeBaseCents": "1310000",
      "taxFreePerYearCents": "655200",
      "etpCapCents": "26000000",
      "etpRateUnder60Bps": "3200",
      "etpRate60PlusBps": "1700",
      "etpRateOverCapBps": "4700"
    },
    "auFy2627": {
      "nesWeeksByYear": {
        "0": {
          "weeks": "0"
        },
        "1": {
          "weeks": "4"
        },
        "2": {
          "weeks": "6"
        },
        "3": {
          "weeks": "7"
        },
        "4": {
          "weeks": "8"
        },
        "5": {
          "weeks": "10"
        },
        "6": {
          "weeks": "11"
        },
        "7": {
          "weeks": "13"
        },
        "8": {
          "weeks": "14"
        },
        "9": {
          "weeks": "16"
        },
        "10": {
          "weeks": "12"
        }
      },
      "taxFreeBaseCents": "1359800",
      "taxFreePerYearCents": "680100",
      "etpCapCents": "27000000",
      "etpRateUnder60Bps": "3200",
      "etpRate60PlusBps": "1700",
      "etpRateOverCapBps": "4700"
    }
  },
  "nodes": [
    {
      "id": "completedYears",
      "op": "math.divRound",
      "args": [
        "$in.years",
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "nesKey",
      "op": "math.min",
      "args": [
        "$n.completedYears",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "nesWeeksRaw",
      "op": "lookup.exact",
      "args": [
        "$p.nesWeeksByYear",
        "$n.nesKey"
      ],
      "field": "weeks"
    },
    {
      "id": "nesWeeksInt",
      "op": "math.add",
      "args": [
        "$n.nesWeeksRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nesWeeks",
      "op": "logic.if",
      "args": [
        "$in.smallBusiness",
        {
          "int": "0"
        },
        "$n.nesWeeksInt"
      ]
    },
    {
      "id": "isAnnualPay",
      "op": "logic.eq",
      "args": [
        "$in.payMode",
        {
          "literal": "annual"
        }
      ]
    },
    {
      "id": "nesGrossFromAnnual",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualPay",
        "$n.nesWeeks",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nesGrossFromWeekly",
      "op": "math.mul",
      "args": [
        "$in.weeklyPay",
        "$n.nesWeeks"
      ]
    },
    {
      "id": "nesGross",
      "op": "logic.if",
      "args": [
        "$n.isAnnualPay",
        "$n.nesGrossFromAnnual",
        "$n.nesGrossFromWeekly"
      ]
    },
    {
      "id": "effectiveWeeklyFromAnnual",
      "op": "math.divRound",
      "args": [
        "$in.annualPay",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveWeeklyPay",
      "op": "logic.if",
      "args": [
        "$n.isAnnualPay",
        "$n.effectiveWeeklyFromAnnual",
        "$in.weeklyPay"
      ]
    },
    {
      "id": "effectiveAnnualFromWeekly",
      "op": "math.mul",
      "args": [
        "$in.weeklyPay",
        {
          "int": "52"
        }
      ]
    },
    {
      "id": "effectiveAnnualPay",
      "op": "logic.if",
      "args": [
        "$n.isAnnualPay",
        "$in.annualPay",
        "$n.effectiveAnnualFromWeekly"
      ]
    },
    {
      "id": "grossPayout",
      "op": "math.add",
      "args": [
        "$n.nesGross",
        "$in.extraSeverance"
      ]
    },
    {
      "id": "taxFreeService",
      "op": "math.mul",
      "args": [
        "$p.taxFreePerYearCents",
        "$n.completedYears"
      ]
    },
    {
      "id": "taxFreeLimit",
      "op": "math.add",
      "args": [
        "$p.taxFreeBaseCents",
        "$n.taxFreeService"
      ]
    },
    {
      "id": "taxFreePortion",
      "op": "math.min",
      "args": [
        "$n.grossPayout",
        "$n.taxFreeLimit"
      ]
    },
    {
      "id": "etpTaxableRaw",
      "op": "math.sub",
      "args": [
        "$n.grossPayout",
        "$n.taxFreeLimit"
      ]
    },
    {
      "id": "etpTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.etpTaxableRaw"
      ]
    },
    {
      "id": "etpUnderCap",
      "op": "math.min",
      "args": [
        "$n.etpTaxable",
        "$p.etpCapCents"
      ]
    },
    {
      "id": "etpOverCapRaw",
      "op": "math.sub",
      "args": [
        "$n.etpTaxable",
        "$p.etpCapCents"
      ]
    },
    {
      "id": "etpOverCap",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.etpOverCapRaw"
      ]
    },
    {
      "id": "is60Plus",
      "op": "logic.eq",
      "args": [
        "$in.ageBand",
        {
          "literal": "60plus"
        }
      ]
    },
    {
      "id": "concessionalRateBps",
      "op": "logic.if",
      "args": [
        "$n.is60Plus",
        "$p.etpRate60PlusBps",
        "$p.etpRateUnder60Bps"
      ]
    },
    {
      "id": "etpTaxUnderCap",
      "op": "math.mulDivRound",
      "args": [
        "$n.etpUnderCap",
        "$n.concessionalRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "etpTaxOverCap",
      "op": "math.mulDivRound",
      "args": [
        "$n.etpOverCap",
        "$p.etpRateOverCapBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "etpTax",
      "op": "math.add",
      "args": [
        "$n.etpTaxUnderCap",
        "$n.etpTaxOverCap"
      ]
    },
    {
      "id": "netPayout",
      "op": "math.sub",
      "args": [
        "$n.grossPayout",
        "$n.etpTax"
      ]
    },
    {
      "id": "etpCapCents",
      "op": "const",
      "value": "$p.etpCapCents"
    },
    {
      "id": "isGrossZero",
      "op": "logic.eq",
      "args": [
        "$n.grossPayout",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isExemptStatus",
      "op": "logic.and",
      "args": [
        "$in.smallBusiness",
        "$n.isGrossZero"
      ]
    },
    {
      "id": "isUnder1Yr",
      "op": "logic.lt",
      "args": [
        "$n.completedYears",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "notSmallBiz",
      "op": "logic.not",
      "args": [
        "$in.smallBusiness"
      ]
    },
    {
      "id": "isNoNesBase",
      "op": "logic.and",
      "args": [
        "$n.notSmallBiz",
        "$n.isUnder1Yr"
      ]
    },
    {
      "id": "isNoNesStatus",
      "op": "logic.and",
      "args": [
        "$n.isNoNesBase",
        "$n.isGrossZero"
      ]
    },
    {
      "id": "hasEtpTaxable",
      "op": "logic.gt",
      "args": [
        "$n.etpTaxable",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "statusAfterEtp",
      "op": "logic.if",
      "args": [
        "$n.hasEtpTaxable",
        {
          "literal": "etp"
        },
        {
          "literal": "tax-free"
        }
      ]
    },
    {
      "id": "statusAfterNoNes",
      "op": "logic.if",
      "args": [
        "$n.isNoNesStatus",
        {
          "literal": "no-nes"
        },
        "$n.statusAfterEtp"
      ]
    },
    {
      "id": "statusCode",
      "op": "logic.if",
      "args": [
        "$n.isExemptStatus",
        {
          "literal": "exempt"
        },
        "$n.statusAfterNoNes"
      ]
    }
  ],
  "outputs": [
    {
      "id": "completedYears",
      "ref": "$n.completedYears",
      "type": "integer",
      "unit": "yrs"
    },
    {
      "id": "nesWeeks",
      "ref": "$n.nesWeeks",
      "type": "integer",
      "unit": "wks"
    },
    {
      "id": "effectiveWeeklyPay",
      "ref": "$n.effectiveWeeklyPay",
      "type": "money"
    },
    {
      "id": "effectiveAnnualPay",
      "ref": "$n.effectiveAnnualPay",
      "type": "money"
    },
    {
      "id": "nesGross",
      "ref": "$n.nesGross",
      "type": "money"
    },
    {
      "id": "grossPayout",
      "ref": "$n.grossPayout",
      "type": "money"
    },
    {
      "id": "taxFreeLimit",
      "ref": "$n.taxFreeLimit",
      "type": "money"
    },
    {
      "id": "taxFreePortion",
      "ref": "$n.taxFreePortion",
      "type": "money"
    },
    {
      "id": "etpTaxable",
      "ref": "$n.etpTaxable",
      "type": "money"
    },
    {
      "id": "etpUnderCap",
      "ref": "$n.etpUnderCap",
      "type": "money"
    },
    {
      "id": "etpOverCap",
      "ref": "$n.etpOverCap",
      "type": "money"
    },
    {
      "id": "concessionalRateBps",
      "ref": "$n.concessionalRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "etpCap",
      "ref": "$n.etpCapCents",
      "type": "money"
    },
    {
      "id": "etpTax",
      "ref": "$n.etpTax",
      "type": "money"
    },
    {
      "id": "netPayout",
      "ref": "$n.netPayout",
      "type": "money"
    },
    {
      "id": "statusCode",
      "ref": "$n.statusCode",
      "type": "text"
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
          "netPayout",
          "taxFreeLimit",
          "grossPayout"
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
      "AU-2627-CASE1-DEFAULT-5Y",
      "AU-2627-CASE2-P0001-9P99Y",
      "AU-2627-CASE3-CLIFF-10Y",
      "AU-2627-CASE4A-OVERCAP-UNDER60",
      "AU-2627-CASE4B-OVERCAP-60PLUS",
      "AU-2526-CASE5A-SWITCH-1P5Y",
      "AU-2627-CASE5B-SWITCH-1P5Y",
      "AU-2627-CASE6-SMALLBIZ-5Y",
      "AU-2627-ANNUAL-DEFAULT-95K",
      "AU-2627-NO-NES-0P49Y",
      "AU-2526-OVERCAP-LEGACY-260K"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Verified via Playwright desktop/mobile interactive smoke & hit-test on #yearsRange."
    },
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
