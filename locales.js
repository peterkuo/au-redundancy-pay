'use strict';

// (A)-class Australia-specific app: UI supports English (en) only.
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "lawReviewText": "These settings cover payments up to 30 June 2027. Check the ATO for later tax years.",
    "appTitle": "AU Redundancy & ETP Calc",
    "regionBadge": "AU Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "taxYearLabel": "Payment tax year (ATO)",
    "taxYear2627": "FY 2026–27",
    "taxYear2526": "FY 2025–26",
    "heroLabel": "Est. net redundancy payout",
    "statusTaxFree": "100% Tax-free",
    "statusEtp": "Partly ETP taxed",
    "statusExempt": "Small business exempt (<15)",
    "statusNoNes": "< 1 yr service (0 NES wks)",
    "statusInvalid": "Check input",
    "weeksSub": "{w} weeks NES statutory pay",
    "weeksSubExempt": "0 weeks NES (small business <15 staff)",
    "weeksSubUnder1": "0 weeks NES (under 1 year service)",
    "weeksSubInvalid": "Result paused until input is valid",
    "taxFreeLimitLabel2627": "ATO tax-free limit (FY 2026–27)",
    "taxFreeLimitLabel2526": "ATO tax-free limit (FY 2025–26)",
    "grossLabel": "Gross payout",
    "employerSizeLabel": "Employer headcount",
    "size15Plus": "15+ employees (NES applies)",
    "sizeUnder15": "<15 employees (Small business exempt)",
    "yearsLabel": "Years of service (floored to full yrs)",
    "yearsNoteStandard": "NES redundancy pay applies from 1+ completed year of continuous service.",
    "yearsNote10Plus": "10+ years drops to 12 weeks under NES (Long Service Leave usually applies).",
    "yearsNoteUnder1": "Under 1 year of continuous service has 0 weeks statutory NES redundancy pay.",
    "yearsNoteSmallBiz": "Small business (<15 staff) is generally NES-exempt unless a modern award/EA specifies otherwise.",
    "yearsFlooredPrefix": "{raw} yrs entered → {done} completed yr(s) used (floor). ",
    "payLabel": "Base ordinary pay (AUD)",
    "payModeAnnual": "Annual",
    "payModeWeekly": "Weekly",
    "payEquivWeekly": "= {amt} / week (÷ 52)",
    "payEquivAnnual": "= {amt} / year (× 52)",
    "extraLabel": "Extra severance / top-up (AUD)",
    "extraNote": "Optional genuine-redundancy amount above NES.",
    "ageLabel": "ETP tax rate (excess over tax-free limit)",
    "ageUnder60": "Under preservation age (<60) · 32%",
    "age60Plus": "Preservation age 60+ · 17%",
    "chartTitle": "Fair Work NES Weeks by Service Year (tap bar)",
    "chartHint": "10+ yrs steps down to 12w",
    "bdGross": "Gross redundancy",
    "bdTaxFree": "Tax-free portion",
    "bdEtpTaxable": "Taxable ETP excess",
    "bdEtpTax": "ETP tax withheld",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "errYears": "Enter years of service between 0 and 40 (up to 4 decimal places; partial years are floored).",
    "errAnnualPay": "Enter annual base pay between $10,000 and $1,000,000 (AUD, up to 2 decimal places).",
    "errWeeklyPay": "Enter weekly base pay between $200 and $20,000 (AUD, up to 2 decimal places).",
    "errExtraSeverance": "Enter extra severance between $0 and $1,000,000 (AUD, up to 2 decimal places).",
    "errGeneric": "Please check the highlighted input value.",
    "disclaimerShort": "Local estimate only — not legal, tax, or financial advice. Fair Work NES & ATO {fy}.",
    "regionHeading": "Applicable Region & Official Constants (AU)",
    "regionNotice": "Built strictly for Australian genuine redundancy rules (AU).\n\n• Fair Work Act 2009 s 119 NES weeks: 1y=4w, 2y=6w, 3y=7w, 4y=8w, 5y=10w, 6y=11w, 7y=13w, 8y=14w, 9y=16w, 10+y=12w. Partial years are floored to completed years.\n• Small business exemption (s 121): employers with <15 staff (incl. associated entities & regular casuals) are generally exempt.\n• ATO FY 2026–27 limit: $13,598 + $6,801 per completed year (ETP cap $270,000).\n• ATO FY 2025–26 limit: $13,100 + $6,552 per completed year (ETP cap $260,000).\n• ETP rates (AU tax residents with TFN): 32% under preservation age 60, 17% at/above 60 by end of income year, 47% over cap (incl. 2% Medicare levy). Excluded genuine redundancy excess is exempt from the $180,000 whole-of-income cap.\n• Eligibility & rounding: requires employee under Age Pension age (67). Internal math preserves AUD cents; ATO Schedule 11 rounds final PAYG withholding to whole dollars (50c up). Local estimate only — unused leave, notice in lieu, and voluntary/non-excluded payouts may be taxed differently.",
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
    "summaryTemplate": "AU Redundancy & ETP Calc ({fy})\nEmployer: {size} · Completed service: {years} yrs · NES: {weeks} wks\nGross: {gross} · ATO Tax-Free Limit: {limit}\nTax-Free: {taxFree} · Taxable ETP: {etp} · Est. ETP Tax: {tax}\nEst. Net Payout: {net}\n(Local estimate only — not legal/tax advice)"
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


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
