# AU Redundancy & ETP Calc

Live site (pending GH Publisher): https://peterkuo.github.io/au-redundancy-pay/

Public directory: https://peterkuo.github.io/webApps/

An offline-ready Australian genuine redundancy & Employment Termination Payment (ETP) estimator based on Fair Work National Employment Standards (NES) and ATO FY 2026–27 active (plus FY 2025–26 historical) thresholds (`v003 · Beta`, powered by `calculator-kit` L1 descriptor).

## Features

- **Fair Work NES Statutory Scale**: Maps 1–10+ completed years of continuous service (`4, 6, 7, 8, 10, 11, 13, 14, 16, 12` weeks, including the 10-year drop to 12 weeks; partial years floored) and handles the small business exemption (`< 15` employees).
- **ATO FY 2026–27 & FY 2025–26 Tax-Free Limits**: Computes `$13,598 + $6,801` per completed year (`$270,000` ETP cap) for FY 2026–27 (active default), or `$13,100 + $6,552` per completed year (`$260,000` ETP cap) for FY 2025–26.
- **ETP Excess Tax Estimate**: Estimates tax withheld on excluded amounts above the tax-free limit (`32%` under preservation age 60, `17%` at/above 60, `47%` over cap, inclusive of the 2% Medicare levy).
- **Interactive NES Bar Chart**: Tap or press Enter/Space on any service-year bar (1–10+ yrs) in the pure-SVG chart to compare statutory weeks.
- **Offline & Zero Upload**: All calculations run locally in your browser with zero external CDNs or tracking of inputs. Includes a single-file `offline.html` download (`Ctrl+S` / `⌘S`).

## Applicable Region & Disclaimer

Designed strictly for **Australia (`AU`)**. Figures are local estimates only and do not constitute formal legal, tax, or financial advice. Unused annual/long service leave, payment in lieu of notice, and award/enterprise agreement terms may vary.

## Privacy & Analytics

All user inputs and preferences stay in `localStorage` on your device. Only the hosted GitHub Pages entry sends a single parameter-free GoatCounter page view hit when online (disabled on `localhost`, `file://`, and `offline.html`).

## Development & Verification

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
