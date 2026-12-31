# LAW-SPEC: Australia Fair Work NES Redundancy Pay & FY 2026–27 ATO Tax-Free Limit (`au-redundancy-pay`)

## 1. Metadata & Effective Window
- **App Slug**: `au-redundancy-pay`
- **Jurisdiction**: Australia (AU — Fair Work Ombudsman & ATO)
- **Statute / Scheme**: Fair Work Act 2009 Sec. 119 (NES Redundancy Weeks 4–16 & 12-Week Drop at 10+ Years; Small Business <15 Exemption) & ATO FY 2026–27 Genuine Redundancy Tax-Free Limit (A$13,598 + A$6,801/Year)
- **Active Law Window**: `2026-07-01` to `2027-06-30`
- **Review Due (`reviewDue`)**: `2027-06-01`
- **Currency & Rounding**: AUD (A$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Fair Work Ombudsman (FWO) | Redundancy Pay & Entitlements (NES Scale: 4/6/7/8/10/11/13/14/16/12 Weeks; <15 Employees Small Business Exemption) | https://www.fairwork.gov.au/ending-employment/redundancy/redundancy-pay-and-entitlements |
| S2 | Australian Taxation Office (ATO) | Genuine Redundancy Tax-Free Limits & ETP Caps (FY 2025–26 & FY 2026–27) | https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/employment-termination-payments |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `weeklyBasePayAud` | number | `> 0` | `1500` | Base weekly rate of pay for ordinary hours. |
| `completedYears` | integer | `>= 0` | `5` | Completed years of continuous service. |
| `employerHeadcount` | integer | `>= 1` | `50` | Employers with `< 15` employees are exempt from NES redundancy pay. |

### 3.2 Core Statutory Constants (FY 2026–27, S1, S2)
1. **NES Redundancy Weeks Table (Sec. 119, S1)**:
   - `<1y`: `0`; `1y`: `4`; `2y`: `6`; `3y`: `7`; `4y`: `8`; `5y`: `10`; `6y`: `11`; `7y`: `13`; `8y`: `14`; `9y`: `16`; `>=10y`: **`12` weeks** (reduces from 16 to 12 weeks because long service leave applies).
2. **ATO Genuine Redundancy Tax-Free Limit (FY 2026–27 effective `2026-07-01`, S2)**:
   - `taxFreeLimitAud = 13598 + 6801 * completedYears` (ETP cap `A$270,000`).
   - *(Prior FY 2025–26 reference: `13100 + 6552 * completedYears`, ETP cap `A$260,000`).*

### 3.3 Exact Calculation Algorithm
```text
weeks = (employerHeadcount < 15) ? 0 : lookupNesWeeks(completedYears)
grossRedundancyAud = round2(weeklyBasePayAud * weeks)
taxFreeLimitAud = 13598 + 6801 * completedYears
taxableEtpAud = round2(max(0, grossRedundancyAud - taxFreeLimitAud))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (5 yrs, A$1,500/wk, 50 staff -> 10 wks = A$15,000; FY26-27 tax-free limit 13,598 + 5×6,801 = A$47,603 -> A$0 taxable)**: `weeklyBasePayAud=1500, completedYears=5, employerHeadcount=50, weeks=10, grossRedundancyAud=15000, taxFreeLimitAud=47603, taxableEtpAud=0` (S1, S2).
2. **Case 2 (9 yrs peak -> 16 wks @ A$2,000/wk = A$32,000)**: `weeklyBasePayAud=2000, completedYears=9, employerHeadcount=50, weeks=16, grossRedundancyAud=32000` (S1).
3. **Case 3 (10 yrs cliff drop -> 12 wks @ A$2,000/wk = A$24,000; FY26-27 tax-free limit A$81,608)**: `weeklyBasePayAud=2000, completedYears=10, employerHeadcount=50, weeks=12, grossRedundancyAud=24000, taxFreeLimitAud=81608` (S1, S2).
4. **Case 4 (Small business 10 staff < 15 -> 0 wks = A$0)**: `weeklyBasePayAud=1500, completedYears=5, employerHeadcount=10, weeks=0, grossRedundancyAud=0` (S1).
5. **Case 5 (Under 1 yr service -> 0 wks = A$0)**: `weeklyBasePayAud=1500, completedYears=0, employerHeadcount=50, weeks=0, grossRedundancyAud=0` (S1).

## 5. Uncertainties & Open Questions
- **Runtime OUTDATED_YEAR (HIGH)**: NES weeks and `<15` small business exemption match, but `calc.js:3-11,34-41` (`ATO_FY2526`, `reviewDue: 2026-07-01` expired) hardcodes FY 2025-26 `$13,100+$6,552/yr` and `$260k` ETP cap instead of FY 2026-27 `$13,598+$6,801/yr` and `$270k` cap, failing Case 1 (`$45,860` vs `$47,603`) and Case 3 (`$78,620` vs `$81,608`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Australia Fair Work NES redundancy table (4–16/12 wks, <15 small business exemption) and ATO FY 2026-27 tax-free limit ($13,598 + $6,801/yr) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B2 | `implementation-bug` | Runtime `calc.js` hardcodes FY 2025-26 ATO tax-free limit ($13,100+$6,552/yr) instead of FY 2026-27 ($13,598+$6,801/yr), failing Cases 1 and 3; kept as DRAFT (HIGH priority). | S1, S2 |
