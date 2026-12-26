'use strict';

// Fair Work Act 2009 s 119 NES Redundancy Pay Schedule (weeks by completed years of service)
const NES_SCHEDULE = Object.freeze([
  { minYears: 1, label: '1y', weeks: 4 },
  { minYears: 2, label: '2y', weeks: 6 },
  { minYears: 3, label: '3y', weeks: 7 },
  { minYears: 4, label: '4y', weeks: 8 },
  { minYears: 5, label: '5y', weeks: 10 },
  { minYears: 6, label: '6y', weeks: 11 },
  { minYears: 7, label: '7y', weeks: 13 },
  { minYears: 8, label: '8y', weeks: 14 },
  { minYears: 9, label: '9y', weeks: 16 },
  { minYears: 10, label: '10+', weeks: 12 }
]);

// ATO FY 2025-26 Genuine Redundancy & ETP Statutory Constants (AUD)
const ATO_FY2526 = Object.freeze({
  baseAmount: 13100,
  perYearAmount: 6552,
  etpCap: 260000,
  etpRateUnder60: 0.32, // 30% + 2% Medicare levy
  etpRate60Plus: 0.17,  // 15% + 2% Medicare levy
  etpRateOverCap: 0.47  // 45% + 2% Medicare levy
});

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(raw = {}) {
  const years = Math.round(clampNumber(raw.years, 0, 40, 5));
  const payMode = raw.payMode === 'weekly' ? 'weekly' : 'annual';
  const annualPay = Math.round(clampNumber(raw.annualPay, 10000, 1000000, 95000));
  const weeklyPay = Math.round(clampNumber(raw.weeklyPay, 200, 20000, Math.round(annualPay / 52)));
  const extraSeverance = Math.round(clampNumber(raw.extraSeverance, 0, 1000000, 0));
  const smallBusiness = Boolean(raw.smallBusiness);
  const ageBand = raw.ageBand === '60plus' ? '60plus' : 'under60';
  return {
    schemaVersion: 1,
    years,
    payMode,
    annualPay,
    weeklyPay,
    extraSeverance,
    smallBusiness,
    ageBand
  };
}

/**
 * Returns NES statutory redundancy pay weeks for completed continuous service years.
 * Small business employers (< 15 employees) are exempt under Fair Work Act s 121(1)(b).
 */
function nesRedundancyWeeks(years, smallBusiness = false) {
  if (smallBusiness) return 0;
  const completeYears = Math.max(0, Math.floor(Number(years) || 0));
  if (completeYears < 1) return 0;
  for (let i = NES_SCHEDULE.length - 1; i >= 0; i--) {
    if (completeYears >= NES_SCHEDULE[i].minYears) {
      return NES_SCHEDULE[i].weeks;
    }
  }
  return 0;
}

/**
 * Computes ATO FY 2025-26 genuine redundancy tax-free limit: $13,100 + $6,552 * completeYears.
 */
function genuineRedundancyTaxFreeLimit(years) {
  const completeYears = Math.max(0, Math.floor(Number(years) || 0));
  return ATO_FY2526.baseAmount + ATO_FY2526.perYearAmount * completeYears;
}

/**
 * Calculates full redundancy payout, ATO tax-free portion, ETP taxable excess, and estimated net payout.
 */
function calculateRedundancy(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const completeYears = config.years;
  const nesWeeks = nesRedundancyWeeks(completeYears, config.smallBusiness);
  const effectiveWeeklyPay = config.payMode === 'annual' ? config.annualPay / 52 : config.weeklyPay;
  const effectiveAnnualPay = config.payMode === 'annual' ? config.annualPay : config.weeklyPay * 52;

  const nesGross = nesWeeks * effectiveWeeklyPay;
  const grossPayout = nesGross + config.extraSeverance;
  const taxFreeLimit = genuineRedundancyTaxFreeLimit(completeYears);

  const taxFreePortion = Math.min(grossPayout, taxFreeLimit);
  const etpTaxable = Math.max(0, grossPayout - taxFreeLimit);
  const etpUnderCap = Math.min(etpTaxable, ATO_FY2526.etpCap);
  const etpOverCap = Math.max(0, etpTaxable - ATO_FY2526.etpCap);

  const concessionalRate = config.ageBand === '60plus'
    ? ATO_FY2526.etpRate60Plus
    : ATO_FY2526.etpRateUnder60;
  const etpTax = etpUnderCap * concessionalRate + etpOverCap * ATO_FY2526.etpRateOverCap;
  const netPayout = grossPayout - etpTax;

  let status = 'tax-free';
  if (config.smallBusiness && grossPayout === 0) {
    status = 'exempt';
  } else if (!config.smallBusiness && completeYears < 1 && grossPayout === 0) {
    status = 'no-nes';
  } else if (etpTaxable > 0) {
    status = 'etp';
  }

  return {
    config,
    completeYears,
    nesWeeks,
    effectiveWeeklyPay,
    effectiveAnnualPay,
    nesGross,
    grossPayout,
    taxFreeLimit,
    taxFreePortion,
    etpTaxable,
    etpUnderCap,
    etpOverCap,
    concessionalRate,
    etpTax,
    netPayout,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    NES_SCHEDULE,
    ATO_FY2526,
    normalizeConfig,
    nesRedundancyWeeks,
    genuineRedundancyTaxFreeLimit,
    calculateRedundancy
  };
}
