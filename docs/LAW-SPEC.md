# LAW-SPEC — `au-redundancy-pay` (`Australia` `FY 2026–27` active + `FY 2025–26` historical)

> **Truth-First Constitution (R274 r3 #3431)**:
> 1. Do not write `descriptor.json`, application calculation code, or Oracle expectations until this specification passes independent R0 dual-verification and `node tools/check-law-spec.mjs au-redundancy-pay --require-r0-verified`.
> 2. Verify every parameter directly against official primary sources (Fair Work Ombudsman & Australian Taxation Office). Never derive expected answers from existing runtime code.

---

## 1. Metadata & Effective Window

- **App Slug**: `au-redundancy-pay`
- **Primary Model / Region**: `A+C+D` (R254 L1) · `AU` (`timeZone`: `Australia/Sydney`)
- **Active Law Window**: `2026-07-01` to `2027-06-30` (`reviewDue`: `2027-06-01`)
- **Historical RuleSet Window**: `2025-07-01` to `2026-06-30` (`au-fy2025-26`, selectable for backdated termination payments)
- **Currency & Precision**: AUD (`A$`), 2 decimal places (`moneyDigits: 2`), `HALF_UP` rounding (`r2`) for internal cent conservation (`grossPayout - etpTax === netPayout`); see §3.2 note on ATO Schedule 11 withholding rounding.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-31`
- **Rule pin**:
  - `AU.FWA2009.s119.nesWeeks@2009-07-01` (Fair Work Act 2009 s 119(2) NES redundancy pay weeks table, 1–10+ completed years, partial years floored; source S1)
  - `AU.FWA2009.s121.smallBusinessExempt@2009-07-01` (Fair Work Act 2009 s 121(1)(a)–(b) & s 23(1)–(4) `<12` months and small business employer `<15` employees exemption, incl. employee being dismissed, associated entities & regular/systematic casuals; source S1)
  - `AU.ATO.GenuineRedundancy.TaxFree@2026-07-01` (`au-fy2026-27`: `A$13,598 + A$6,801 × completedYears`, Life-benefit ETP cap `A$270,000`, ITAA 1997 s 83-170(3); source S2)
  - `AU.ATO.GenuineRedundancy.TaxFree@2025-07-01` (`au-fy2025-26`: `A$13,100 + A$6,552 × completedYears`, Life-benefit ETP cap `A$260,000`, ITAA 1997 s 83-170(3); source S2)
  - `AU.ATO.Schedule11.ETPWithholding@2026-07-01` (`32%` under preservation age 60, `17%` preservation age 60+ reached by end of income year, `47%` over ETP cap, all incl. 2% Medicare levy for Australian tax residents with TFN; excluded genuine redundancy excess exempt from `A$180,000` whole-of-income cap; Schedule 11 NAT 70980 1 July 2026 edition replacing 1 July 2024–30 June 2026 edition; source S3)
  - **Product differences / scope boundaries**: UI uses `15+` / `<15` toggle (`smallBusiness` boolean) rather than raw headcount integer; optional `extraSeverance` represents genuine-redundancy employer above-NES or ex-gratia genuine-redundancy amounts that would not have been paid on voluntary exit (ITAA 1997 s 83-175(1)); internal math preserves exact cents (`r2`) whereas ATO Schedule 11 rounds final PAYG withholding to whole dollars (`50c` up) and UI main readout displays rounded whole dollars.
- **Review**: Independently dual-verified on `2026-12-31` by Author and separate read-only R0 Statutory Reviewer against FWO (`fairwork.gov.au`), ATO (`ato.gov.au`), and `Fair Work Act 2009` / `ITAA 1997`. Verdict: `PASS` (0 P0, 0 P1; P2 scope/edition refinements applied).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Fair Work Ombudsman — Redundancy Pay & Entitlements (`Fair Work Act 2009` s 119 NES scale & s 121 small business `<15` exemption) | `2009-07-01` – open | `in-force` | https://www.fairwork.gov.au/ending-employment/redundancy/redundancy-pay-and-entitlements |
| S2 | Australian Taxation Office — Employment Termination Payments & Key Superannuation Rates and Thresholds (FY 2025–26 & FY 2026–27 genuine redundancy tax-free limits and life-benefit ETP caps) | `2025-07-01` – `2027-06-30` | `in-force` | https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/employment-termination-payments |
| S3 | Australian Taxation Office — Schedule 11 (NAT 70980): Tax table for employment termination payments (32% / 17% / 47% incl. 2% Medicare levy for AU residents with TFN, excluded payment ETP cap, whole-dollar rounding & Age Pension age rule; 1 July 2024–30 June 2026 and 1 July 2026 editions) | `2024-07-01` – `2027-06-30` | `in-force` | https://www.ato.gov.au/rates/schedule-11-tax-table-for-employment-termination-payments/ |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

- **Inputs**:
  - `taxPeriod` (`au-fy2026-27` default, or `au-fy2025-26` historical; mapped to `evaluationDate` inside `[2026-07-01, 2027-07-01)` or `[2025-07-01, 2026-07-01)`)
  - `smallBusiness` (`boolean`, default `false`; `true` maps to `employerHeadcount < 15` including associated entities and regular/systematic casuals, `false` maps to `>= 15`)
  - `years` (`decimal` ≥ 0, max 40; floored to integer `completedYears` — partial years `0.5`, `1.5`, `9.99` NEVER round up, addressing `AU-REDUNDANCY-PAY-P0-001`)
  - `payMode` (`annual` | `weekly`, default `annual`)
  - `annualPay` (`money`, AUD, valid `[10000.00, 1000000.00]`, default `95000.00`)
  - `weeklyPay` (`money`, AUD, valid `[200.00, 20000.00]`, default `1827.00`)
  - `extraSeverance` (`money`, AUD, valid `[0.00, 1000000.00]`, default `0.00`)
  - `ageBand` (`under60` | `60plus`, default `under60`; preservation age is `60` for everyone born on/after `1964-07-01`)

- **NES Redundancy Pay Weeks (`Fair Work Act 2009 s 119`, S1)**:
  - `< 1` completed year: `0` weeks
  - `1` to `< 2` years: `4` weeks
  - `2` to `< 3` years: `6` weeks
  - `3` to `< 4` years: `7` weeks
  - `4` to `< 5` years: `8` weeks
  - `5` to `< 6` years: `10` weeks
  - `6` to `< 7` years: `11` weeks
  - `7` to `< 8` years: `13` weeks
  - `8` to `< 9` years: `14` weeks
  - `9` to `< 10` years: `16` weeks
  - `10+` completed years: **`12` weeks** (statutory drop because Long Service Leave typically applies at 10 years)

- **ATO Genuine Redundancy Tax-Free Limit & Life-Benefit ETP Cap (S2)**:
  - **FY 2026–27** (`2026-07-01` to `2027-06-30`, active): `taxFreeBase = A$13,598.00`, `taxFreePerYear = A$6,801.00`, `etpCap = A$270,000.00`
  - **FY 2025–26** (`2025-07-01` to `2026-06-30`, historical): `taxFreeBase = A$13,100.00`, `taxFreePerYear = A$6,552.00`, `etpCap = A$260,000.00`

- **ATO ETP Tax Rates (S3, all inclusive of 2% Medicare levy)**:
  - Up to `etpCap`, under preservation age (`< 60`): `32%` (`30% + 2%`)
  - Up to `etpCap`, at/above preservation age (`60+`): `17%` (`15% + 2%`)
  - Amount exceeding `etpCap`: `47%` (`45% + 2%`)

### 3.2 Formula, Calculation Order & Statutory Rounding

```text
completedYears     = floor(years)                                    // strictly FLOOR, never ROUND
nesWeeks           = smallBusiness ? 0 : nesWeeksTable[min(completedYears, 10)]
nesGrossCents      = (payMode === 'annual')
                       ? round_half_up(annualPayCents * nesWeeks / 52)
                       : (weeklyPayCents * nesWeeks)
grossPayoutCents   = nesGrossCents + extraSeveranceCents
taxFreeLimitCents  = taxFreeBaseCents + taxFreePerYearCents * completedYears
taxFreePortionCents= min(grossPayoutCents, taxFreeLimitCents)
etpTaxableCents    = max(0, grossPayoutCents - taxFreeLimitCents)
etpUnderCapCents   = min(etpTaxableCents, etpCapCents)
etpOverCapCents    = max(0, etpTaxableCents - etpCapCents)
rateBps            = (ageBand === '60plus') ? 1700 : 3200
etpTaxUnderCap     = round_half_up(etpUnderCapCents * rateBps / 10000)
etpTaxOverCap      = round_half_up(etpOverCapCents * 4700 / 10000)
etpTaxCents        = etpTaxUnderCap + etpTaxOverCap
netPayoutCents     = grossPayoutCents - etpTaxCents
```

- **Statutory Rules vs Conventions / Assumptions**:
  - *Hard law*: NES weeks scale (incl. 10+ year drop to 12 wks), `<15` small business exemption, floor completed years, ATO tax-free formula (`base + perYear × completedYears`), Life-benefit ETP cap, and `32% / 17% / 47%` ETP rates.
  - *Excluded payment rule (S2, S3)*: Genuine redundancy excess over the tax-free limit is an **excluded payment** under ATO rules, so it uses the indexed ETP cap (`A$270,000` FY 2026–27 / `A$260,000` FY 2025–26) and is **not** subject to the unindexed `A$180,000` whole-of-income cap.
  - *Rounding convention*: Internal calculation keeps exact AUD cents (`HALF_UP`, `r2`) so `taxFreePortion + etpTaxable === grossPayout` and `grossPayout - etpTax === netPayout` hold to the cent. Under ATO Schedule 11 (S3), actual PAYG withholding on ETPs (when TFN is supplied) is rounded to the nearest whole dollar (`50c` rounded up). The main UI display shows whole AUD rounded `HALF_UP`; non-TFN withholding (`47%` ignoring cents) is excluded.
  - *Weekly conversion assumption*: `annualPay / 52` is a standard estimation proxy for ordinary weekly base pay without loading/overtime/allowances; exact payroll calculations use the employee's contract base rate for ordinary hours.

### 3.3 Eligibility, Exceptions & Exclusions

- Small business employers (`< 15` employees under `Fair Work Act 2009 s 23(1)–(4)`, counting the employee(s) being dismissed, associated entities, and regular/systematic casuals) are exempt from statutory NES redundancy pay under s 121(1)(b), unless overridden by a modern award, enterprise agreement, or contract.
- Casual employees, fixed-term/task/season contracts ending at term, trainees/apprentices completing training, and dismissals for serious misconduct are excluded from NES redundancy pay (s 123, S1).
- Genuine redundancy tax-free treatment requires the employee to be **under Age Pension age (`67`)** at dismissal (ITAA 1997 s 83-175(2)(a)(ii), S2, S3); employees aged 67+ receive non-genuine redundancy / standard ETP treatment (no tax-free limit).
- Tax rates `32% / 17% / 47%` assume an **Australian resident for tax purposes** who has provided a TFN (foreign residents exclude the 2% Medicare levy: `30% / 15% / 45%`; missing TFN withholds `47%` resident / `45%` foreign resident ignoring cents). Preservation age (`60`) is assessed **by the end of the income year in which the payment is made**, not solely at dismissal date (S3).
- `extraSeverance` qualifies for genuine redundancy tax-free + excluded-payment treatment only to the extent it would **not** reasonably have been paid on voluntary resignation or retirement (ITAA 1997 s 83-175(1), TR 2009/2); voluntary/contractual amounts are non-excluded ETPs subject to the unindexed `A$180,000` whole-of-income cap.
- Out of scope: unused annual leave / long service leave lump sums, payment in lieu of notice, multiple ETPs in the same income year (which share the ETP cap), delayed termination payments (`> 12` months), FWC s 120 reduction orders (acceptable alternative employment / incapacity to pay), HELP/STSL debts (not withheld from lump-sum ETPs), non-excluded golden handshakes, and specific award/EA enhancements.

---

## 4. Independent Ground-Truth Spot Checks（5 筆獨立手算官方算例）

> Derived directly from Sections 2–3 primary statutory text independently of runtime code:

1. **Case 1 (Default FY 2026–27, 5 yrs, A$1,500.00/wk, 15+ staff)**: `years=5`, `smallBusiness=false`, `payMode=weekly`, `weeklyPay=1500.00`, `extraSeverance=0`, `taxPeriod=2026-07-01` → `completedYears=5`, NES s 119 = `10 wks` → `gross=1500×10=15000.00`; FY 2026–27 `taxFreeLimit=13598+5×6801=47603.00`; `etpTaxable=max(0,15000-47603)=0.00`, `etpTax=0.00` = **`netPayout A$15,000.00` (`gross A$15,000.00`, `limit A$47,603.00`, `etpTaxable A$0.00`)** (S1, S2).
2. **Case 2 (Peak 9 wks & Partial-Year Floor `AU-REDUNDANCY-PAY-P0-001`, 9.99 yrs, A$2,000.00/wk, FY 2026–27)**: `years=9.99`, `smallBusiness=false`, `weeklyPay=2000.00`, `taxPeriod=2026-10-15` → `completedYears=floor(9.99)=9` (must NOT round up to 10), NES s 119 = `16 wks` → `gross=2000×16=32000.00`; FY 2026–27 `taxFreeLimit=13598+9×6801=74807.00`; `etpTaxable=0.00`, `etpTax=0.00` = **`netPayout A$32,000.00` (`nesWeeks=16`, `limit A$74,807.00`)** (S1, S2).
3. **Case 3 (10-Year Cliff Drop, 10 yrs, A$2,000.00/wk, FY 2026–27)**: `years=10`, `smallBusiness=false`, `weeklyPay=2000.00`, `taxPeriod=2026-10-15` → `completedYears=10`, NES s 119 drops from 16 to `12 wks` → `gross=2000×12=24000.00`; FY 2026–27 `taxFreeLimit=13598+10×6801=81608.00`; `etpTaxable=0.00`, `etpTax=0.00` = **`netPayout A$24,000.00` (`nesWeeks=12`, `limit A$81,608.00`)** (S1, S2).
4. **Case 4 (Small Business `<15` + Partial-Year Floor `0.5` + Over A$270,000 ETP Cap, FY 2026–27)**: `years=0.5`, `smallBusiness=true`, `weeklyPay=1500.00`, `extraSeverance=293598.00`, `taxPeriod=2026-12-31` → `completedYears=floor(0.5)=0`, `nesWeeks=0`, `gross=293598.00`; FY 2026–27 `taxFreeLimit=13598+0=13598.00`; `etpTaxable=293598-13598=280000.00` (`underCap=270000.00`, `overCap=10000.00`). For `ageBand=under60` (`32%`/`47%`): `etpTax=86400.00+4700.00=91100.00` = **`netPayout A$202,498.00`**; for `ageBand=60plus` (`17%`/`47%`): `etpTax=45900.00+4700.00=50600.00` = **`netPayout A$242,998.00`** (S1, S2, S3).
5. **Case 5 (Historical FY 2025–26 vs FY 2026–27 Date Boundary + Partial-Year Floor `1.5`, A$2,000.00/wk, extra A$31,652.00)**: `years=1.5`, `smallBusiness=false`, `weeklyPay=2000.00`, `extraSeverance=31652.00`, `ageBand=under60` → `completedYears=floor(1.5)=1`, NES s 119 = `4 wks`, `gross=8000+31652=39652.00`. On `2026-06-30` (FY 2025–26): `limit=13100+6552=19652.00`, `etpTaxable=20000.00`, `etpTax=6400.00` = **`netPayout A$33,252.00`**. On `2026-07-01` (FY 2026–27): `limit=13598+6801=20399.00`, `etpTaxable=19253.00`, `etpTax=round2(19253×0.32)=6160.96` = **`netPayout A$33,491.04`** *(note: ATO Schedule 11 whole-dollar PAYG withholding rounds `A$6,160.96` to `A$6,161`, a `A$0.04` rounding convention difference per §3.2)* (S1, S2, S3).
6. **Case 6 (Isolated s 121(1)(b) Small Business `<15` Exemption with `years >= 1`, 5 yrs, A$1,500.00/wk, extra A$0.00, FY 2026–27)**: `years=5`, `smallBusiness=true`, `weeklyPay=1500.00`, `extraSeverance=0.00`, `taxPeriod=2026-12-31` → `completedYears=5` (`>=1`), small business exempt under s 121(1)(b) → `nesWeeks=0`, `gross=0.00`, FY 2026–27 `taxFreeLimit=13598+5×6801=47603.00`, `etpTaxable=0.00`, `etpTax=0.00` = **`netPayout A$0.00`** (S1, S2).

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Backfill 2026 LAW-SPEC draft (codex-law-backfill) | `verified-enacted-in-force` | S1, S2 | Drafted NES scale and FY 2026–27 ATO limits across 5 spot checks |
| 2026-12-31 | Runtime audit found FY 2025–26 constants hardcoded (R0 Auditor P2-T2-B2) | `implementation-bug` | S1, S2 | Kept DRAFT; queued FY 2026–27 upgrade alongside FY 2025–26 historical ruleSet |
| 2026-12-31 | Author expanded LAW-SPEC with S3 Schedule 11 rates, rounding distinction, Age Pension age exclusion, and dual FY 2025–26/2026–27 spot checks | `verified-enacted-in-force` | S1, S2, S3 | Submitted for independent R0 second-party verification |
| 2026-12-31 | Independent R0 second-party review passed (0 P0, 0 P1; P2 clarifications applied incl. Case 6, residency, preservation-age timing & s 83-175(1) wording) | `verified-enacted-in-force` | S1, S2, S3 | Marked `R0-VERIFIED`; cleared for calculator-kit descriptor, Oracle, and implementation |
