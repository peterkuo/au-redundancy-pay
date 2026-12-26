# AU Redundancy & ETP Calc

Live site (pending GH Publisher): https://peterkuo.github.io/au-redundancy-pay/

Public directory: https://peterkuo.github.io/webApps/

An offline-ready Australian genuine redundancy & Employment Termination Payment (ETP) estimator based on Fair Work National Employment Standards (NES) and ATO FY 2025–26 thresholds (`v001 · Beta`).

## Features

- **Fair Work NES Statutory Scale**: Maps 1–10+ completed years of continuous service (`4, 6, 7, 8, 10, 11, 13, 14, 16, 12` weeks, including the 10-year drop to 12 weeks) and handles the small business exemption (`< 15` employees).
- **ATO FY 2025–26 Tax-Free Genuine Redundancy Limit**: Computes `$13,100` base + `$6,552` per complete year of service.
- **ETP Excess Tax Estimate**: Estimates tax withheld on amounts above the tax-free limit using the `$260,000` life-benefit ETP cap (`32%` under preservation age 60, `17%` at/above 60, `47%` over cap, inclusive of the 2% Medicare levy).
- **Interactive NES Bar Chart**: Tap any service-year bar (1–10+ yrs) in the pure-SVG chart to compare statutory weeks.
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
