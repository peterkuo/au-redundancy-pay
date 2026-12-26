'use strict';

// (A)-class Australia-specific app: UI supports English (en) only.
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "AU Redundancy & ETP Calc",
    "regionBadge": "AU Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "heroLabel": "Estimated net redundancy payout",
    "statusTaxFree": "100% Tax-free",
    "statusEtp": "Partly ETP taxed",
    "statusExempt": "Small business exempt (<15)",
    "statusNoNes": "< 1 yr service (0 NES wks)",
    "weeksSub": "{w} weeks NES statutory pay",
    "weeksSubExempt": "0 weeks NES (small business <15 staff)",
    "weeksSubUnder1": "0 weeks NES (under 1 year service)",
    "taxFreeLimitLabel": "ATO tax-free limit (FY 2025–26)",
    "grossLabel": "Gross payout",
    "employerSizeLabel": "Employer headcount",
    "size15Plus": "15+ employees (NES applies)",
    "sizeUnder15": "<15 employees (Small business exempt)",
    "yearsLabel": "Complete years of service",
    "yearsNoteStandard": "NES redundancy pay applies from 1+ completed year of continuous service.",
    "yearsNote10Plus": "10+ years drops to 12 weeks under NES (Long Service Leave usually applies).",
    "yearsNoteUnder1": "Under 1 year of continuous service has 0 weeks statutory NES redundancy pay.",
    "yearsNoteSmallBiz": "Small business (<15 staff) is generally NES-exempt unless a modern award/EA specifies otherwise.",
    "payLabel": "Base ordinary pay (AUD)",
    "payModeAnnual": "Annual",
    "payModeWeekly": "Weekly",
    "payEquivWeekly": "= {amt} / week (÷ 52)",
    "payEquivAnnual": "= {amt} / year (× 52)",
    "extraLabel": "Extra severance / top-up (AUD)",
    "extraNote": "Optional employer ex-gratia or above-NES redundancy amount.",
    "ageLabel": "ETP tax rate (excess over tax-free limit)",
    "ageUnder60": "Under preservation age (<60) · 32%",
    "age60Plus": "Preservation age 60+ · 17%",
    "chartTitle": "Fair Work NES Weeks by Service Year (tap bar)",
    "chartHint": "10+ yrs steps down to 12w",
    "bdGross": "Gross redundancy",
    "bdTaxFree": "Tax-free portion",
    "bdEtpTaxable": "Taxable ETP excess",
    "bdEtpTax": "Est. ETP tax withheld",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only — not formal legal, tax, or financial advice. AU Fair Work NES & ATO FY 2025–26.",
    "regionHeading": "Applicable Region & Official Constants (AU)",
    "regionNotice": "Built strictly for Australian genuine redundancy rules (AU). NES statutory weeks (Fair Work Act 2009 s 119): 1y=4w, 2y=6w, 3y=7w, 4y=8w, 5y=10w, 6y=11w, 7y=13w, 8y=14w, 9y=16w, 10+y=12w; employers with <15 staff are generally exempt (s 121). ATO FY 2025–26 genuine redundancy tax-free limit: $13,100 base + $6,552 per complete year of service. Amounts above the limit are taxed as a life-benefit ETP (cap $260,000: 32% under preservation age 60, 17% at/above 60, 47% over cap, incl. 2% Medicare levy). Local calculation only — not formal legal, tax, or financial advice. Unused leave and notice in lieu may be taxed separately.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "AU Redundancy & ETP Calc (FY 2025–26)\nEmployer: {size} · Service: {years} yrs · NES: {weeks} wks\nGross: {gross} · ATO Tax-Free Limit: {limit}\nTax-Free: {taxFree} · Taxable ETP: {etp} · Est. ETP Tax: {tax}\nEst. Net Payout: {net}\n(Local estimate only — not legal/tax advice)"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
