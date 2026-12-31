'use strict';

(function (root) {
  function resolveDeps() {
    if (typeof module !== 'undefined' && module.exports) {
      return {
        kit: require('./calc-kit.js'),
        descriptor: require('./calc-descriptor.js')
      };
    }
    return {
      kit: root.CalculatorKit,
      descriptor: root.CalculatorDescriptor
    };
  }

  const { kit, descriptor } = resolveDeps();
  if (!kit || !descriptor) {
    throw new Error('au-redundancy-pay requires calc-kit.js and calc-descriptor.js before calc.js');
  }

  const engine = kit.createCalculatorEngine(descriptor);

  const LAW_META = Object.freeze({
    region: descriptor.LAW_META.region,
    taxYear: descriptor.LAW_META.taxYear,
    effectiveFrom: descriptor.LAW_META.effectiveFrom,
    effectiveTo: descriptor.LAW_META.effectiveTo,
    reviewDue: descriptor.LAW_META.reviewDue,
    authority: descriptor.LAW_META.authority,
    officialUrl: descriptor.LAW_META.officialUrl,
    timeZone: descriptor.LAW_META.timeZone
  });

  const TAX_YEAR_DATES = Object.freeze({
    '2025-26': '2026-06-30',
    '2026-27': '2026-07-01'
  });

  function isLawReviewDue(now = new Date()) {
    return kit.checkLawReviewDue(LAW_META, now).due;
  }

  function buildParamsView(paramSet) {
    return Object.freeze({
      baseAmount: Number(paramSet.taxFreeBaseCents) / 100,
      perYearAmount: Number(paramSet.taxFreePerYearCents) / 100,
      etpCap: Number(paramSet.etpCapCents) / 100,
      etpRateUnder60: Number(paramSet.etpRateUnder60Bps) / 10000,
      etpRate60Plus: Number(paramSet.etpRate60PlusBps) / 10000,
      etpRateOverCap: Number(paramSet.etpRateOverCapBps) / 10000
    });
  }

  const ATO_FY2526 = buildParamsView(descriptor.params.auFy2526);
  const ATO_FY2627 = buildParamsView(descriptor.params.auFy2627);

  const NES_SCHEDULE = Object.freeze(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(y => Object.freeze({
      minYears: y,
      label: y === 10 ? '10+' : y + 'y',
      weeks: Number(descriptor.params.auFy2627.nesWeeksByYear[String(y)].weeks)
    }))
  );

  function clampNumber(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeTaxYear(rawYear) {
    return rawYear === '2025-26' ? '2025-26' : '2026-27';
  }

  function normalizeConfig(raw = {}) {
    const years = Math.floor(clampNumber(raw.years, 0, 40, 5));
    const payMode = raw.payMode === 'weekly' ? 'weekly' : 'annual';
    const annualPay = Math.round(clampNumber(raw.annualPay, 10000, 1000000, 95000) * 100) / 100;
    const weeklyPay = Math.round(clampNumber(raw.weeklyPay, 200, 20000, Math.round(annualPay / 52)) * 100) / 100;
    const extraSeverance = Math.round(clampNumber(raw.extraSeverance, 0, 1000000, 0) * 100) / 100;
    const smallBusiness = Boolean(raw.smallBusiness);
    const ageBand = raw.ageBand === '60plus' ? '60plus' : 'under60';
    const taxYear = normalizeTaxYear(raw.taxYear);
    return {
      schemaVersion: 1,
      taxYear,
      years,
      payMode,
      annualPay,
      weeklyPay,
      extraSeverance,
      smallBusiness,
      ageBand
    };
  }

  function evalRaw(rawInputs = {}, evaluationDate) {
    return engine.evaluate(rawInputs, evaluationDate ? { evaluationDate } : {});
  }

  function numOrZero(minor) {
    return Number(minor) / 100;
  }

  function calculateRedundancy(rawConfig = {}, options = {}) {
    const taxYear = normalizeTaxYear(rawConfig.taxYear);
    const evaluationDate = options.evaluationDate || rawConfig.evaluationDate || TAX_YEAR_DATES[taxYear];
    const strict = Boolean(options.strict);

    const payload = strict
      ? {
          smallBusiness: Boolean(rawConfig.smallBusiness),
          years: rawConfig.years === undefined ? '5' : String(rawConfig.years),
          payMode: rawConfig.payMode === 'weekly' ? 'weekly' : 'annual',
          annualPay: rawConfig.annualPay === undefined ? '95000' : String(rawConfig.annualPay),
          weeklyPay: rawConfig.weeklyPay === undefined ? '1827' : String(rawConfig.weeklyPay),
          extraSeverance: rawConfig.extraSeverance === undefined ? '0' : String(rawConfig.extraSeverance),
          ageBand: rawConfig.ageBand === '60plus' ? '60plus' : 'under60'
        }
      : (() => {
          const cfg = normalizeConfig(rawConfig);
          return {
            smallBusiness: cfg.smallBusiness,
            years: String(cfg.years),
            payMode: cfg.payMode,
            annualPay: String(cfg.annualPay),
            weeklyPay: String(cfg.weeklyPay),
            extraSeverance: String(cfg.extraSeverance),
            ageBand: cfg.ageBand
          };
        })();

    const evalRes = evalRaw(payload, evaluationDate);
    const resolvedTaxYear = evalRes.ruleSetId === 'au-fy2025-26' ? '2025-26' : '2026-27';

    if (!evalRes.actionsAllowed || !evalRes.snapshot) {
      return {
        valid: false,
        errorField: evalRes.errorField,
        reason: evalRes.reason,
        taxYear: resolvedTaxYear,
        ruleSetId: evalRes.ruleSetId,
        evaluationDate: evalRes.evaluationDate,
        config: strict ? null : normalizeConfig(rawConfig),
        snapshot: null
      };
    }

    const out = evalRes.snapshot.outputs;
    const config = strict ? {
      schemaVersion: 1,
      taxYear: resolvedTaxYear,
      years: Number(out.completedYears),
      payMode: payload.payMode,
      annualPay: numOrZero(kit.parseFieldInput(descriptor.inputs[3], payload.annualPay, descriptor.format).value),
      weeklyPay: numOrZero(kit.parseFieldInput(descriptor.inputs[4], payload.weeklyPay, descriptor.format).value),
      extraSeverance: numOrZero(kit.parseFieldInput(descriptor.inputs[5], payload.extraSeverance, descriptor.format).value),
      smallBusiness: payload.smallBusiness,
      ageBand: payload.ageBand
    } : normalizeConfig({ ...rawConfig, taxYear: resolvedTaxYear });

    return {
      valid: true,
      errorField: null,
      reason: null,
      taxYear: resolvedTaxYear,
      ruleSetId: evalRes.ruleSetId,
      evaluationDate: evalRes.evaluationDate,
      config,
      completeYears: Number(out.completedYears),
      nesWeeks: Number(out.nesWeeks),
      effectiveWeeklyPay: numOrZero(out.effectiveWeeklyPay),
      effectiveAnnualPay: numOrZero(out.effectiveAnnualPay),
      nesGross: numOrZero(out.nesGross),
      grossPayout: numOrZero(out.grossPayout),
      taxFreeLimit: numOrZero(out.taxFreeLimit),
      taxFreePortion: numOrZero(out.taxFreePortion),
      etpTaxable: numOrZero(out.etpTaxable),
      etpUnderCap: numOrZero(out.etpUnderCap),
      etpOverCap: numOrZero(out.etpOverCap),
      etpCap: numOrZero(out.etpCap),
      concessionalRate: Number(out.concessionalRateBps) / 10000,
      etpTax: numOrZero(out.etpTax),
      netPayout: numOrZero(out.netPayout),
      status: out.statusCode,
      outputsMinor: Object.freeze({
        grossPayout: out.grossPayout.toString(),
        taxFreeLimit: out.taxFreeLimit.toString(),
        taxFreePortion: out.taxFreePortion.toString(),
        etpTaxable: out.etpTaxable.toString(),
        etpUnderCap: out.etpUnderCap.toString(),
        etpOverCap: out.etpOverCap.toString(),
        etpCap: out.etpCap.toString(),
        etpTax: out.etpTax.toString(),
        netPayout: out.netPayout.toString()
      }),
      snapshot: evalRes.snapshot
    };
  }

  function nesRedundancyWeeks(years, smallBusiness = false) {
    return calculateRedundancy({ years, smallBusiness }).nesWeeks;
  }

  function genuineRedundancyTaxFreeLimit(years, taxYear = '2026-27') {
    return calculateRedundancy({ years, taxYear }).taxFreeLimit;
  }

  const api = {
    LAW_META,
    TAX_YEAR_DATES,
    isLawReviewDue,
    NES_SCHEDULE,
    ATO_FY2526,
    ATO_FY2627,
    normalizeConfig,
    nesRedundancyWeeks,
    genuineRedundancyTaxFreeLimit,
    calculateRedundancy
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
