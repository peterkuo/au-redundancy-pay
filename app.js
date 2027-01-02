'use strict';

const el = id => document.getElementById(id);
const storageKey = 'au-redundancy-pay.language';
const stateKey = 'au-redundancy-pay.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  taxYear: '2026-27',
  years: 5,
  payMode: 'annual',
  annualPay: 95000,
  weeklyPay: 1827,
  extraSeverance: 0,
  smallBusiness: false,
  ageBand: 'under60'
});

function rawFromState(cfg) {
  return {
    taxYear: cfg.taxYear,
    smallBusiness: cfg.smallBusiness,
    years: String(cfg.years),
    payMode: cfg.payMode,
    annualPay: String(cfg.annualPay),
    weeklyPay: String(cfg.weeklyPay),
    extraSeverance: String(cfg.extraSeverance),
    ageBand: cfg.ageBand
  };
}

let state = loadState();
let rawInputs = rawFromState(state);
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return normalizeConfig(DEFAULT_STATE);
    }
    // Seamless upgrade from legacy state.v1 (without taxYear): default new taxYear to 2026-27
    // while preserving all existing user fields verbatim.
    return normalizeConfig({
      ...DEFAULT_STATE,
      ...parsed,
      taxYear: parsed.taxYear === '2025-26' ? '2025-26' : '2026-27'
    });
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatAud(amount) {
  return '$' + Math.round(amount).toLocaleString('en-AU');
}

function fyLabel(taxYear) {
  return taxYear === '2025-26' ? 'FY 2025–26' : 'FY 2026–27';
}

function errorMessageFor(field, t) {
  if (field === 'years') return t.errYears;
  if (field === 'annualPay') return t.errAnnualPay;
  if (field === 'weeklyPay') return t.errWeeklyPay;
  if (field === 'extraSeverance') return t.errExtraSeverance;
  return t.errGeneric;
}

function translate() {
  el('lawReview').hidden = !isLawReviewDue();
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'au-redundancy-pay', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderScheduleChart(activeYears, isSmallBusiness, isValid) {
  const svg = el('nesChart');
  if (!svg) return;
  const W = 640;
  const H = 204;
  const pad = { top: 30, right: 12, bottom: 32, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxW = 16;
  const nodes = [];

  for (const w of [0, 4, 8, 12, 16]) {
    const y = pad.top + (1 - w / maxW) * plotH;
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 5,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 14
    }, w + 'w'));
  }

  const slotW = plotW / NES_SCHEDULE.length;
  const barW = Math.min(40, slotW * 0.66);
  const selectedYear = Math.min(10, activeYears);

  NES_SCHEDULE.forEach((row, idx) => {
    const cx = pad.left + slotW * (idx + 0.5);
    const barH = (row.weeks / maxW) * plotH;
    const x = cx - barW / 2;
    const y = pad.top + plotH - barH;
    const isActive = isValid && !isSmallBusiness &&
      ((row.minYears < 10 && selectedYear === row.minYears) ||
       (row.minYears === 10 && activeYears >= 10));

    const fill = (!isValid || isSmallBusiness) ? '#dcd8cb' : isActive ? '#2f5746' : '#c9d4cd';
    const yrDesc = row.minYears === 10
      ? `10 or more years: ${row.weeks} weeks`
      : `${row.minYears} year${row.minYears === 1 ? '' : 's'}: ${row.weeks} weeks`;
    const g = svgEl('g', {
      'data-year-bar': String(row.minYears),
      role: 'button',
      tabindex: '0',
      'aria-label': yrDesc,
      'aria-pressed': String(isActive)
    });
    g.append(svgEl('rect', {
      x: pad.left + slotW * idx, y: pad.top, width: slotW, height: plotH + 26,
      fill: 'transparent'
    }));
    g.append(svgEl('rect', {
      x, y, width: barW, height: barH, rx: 5, fill
    }));
    g.append(svgEl('text', {
      x: cx, y: y - 7, 'text-anchor': 'middle',
      fill: isActive ? '#2f5746' : '#5b665e',
      'font-size': isActive ? 16 : 14,
      'font-weight': isActive ? 700 : 600
    }, String(row.weeks)));
    g.append(svgEl('text', {
      x: cx, y: H - 8, 'text-anchor': 'middle',
      fill: isActive ? '#252f28' : '#5b665e',
      'font-size': 15,
      'font-weight': isActive ? 700 : 600
    }, row.label));
    nodes.push(g);
  });

  svg.replaceChildren(...nodes);
}

function setInvalidAttr(fieldId, isInvalid) {
  const input = el(fieldId);
  if (!input) return;
  if (isInvalid) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function render() {
  const t = messages[currentLang()];
  const res = calculateRedundancy(rawInputs, { strict: true });
  const yearsInput = el('years');
  const payInput = el('payAmount');
  const extraInput = el('extraSeverance');
  const errBox = el('inputError');
  const copyBtn = el('copySummary');

  const activeTaxYear = rawInputs.taxYear === '2025-26' ? '2025-26' : '2026-27';
  const fyText = fyLabel(activeTaxYear);
  el('taxFreeLimitLabel').textContent = activeTaxYear === '2025-26'
    ? t.taxFreeLimitLabel2526
    : t.taxFreeLimitLabel2627;
  el('disclaimerShort').textContent = t.disclaimerShort.replace('{fy}', fyText);

  for (const btn of document.querySelectorAll('[data-tax-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxYear === activeTaxYear));
  }
  for (const btn of document.querySelectorAll('[data-size]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.size === 'under15') === Boolean(rawInputs.smallBusiness)));
  }
  for (const btn of document.querySelectorAll('[data-pay-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.payMode === rawInputs.payMode));
  }
  for (const btn of document.querySelectorAll('[data-age]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.age === rawInputs.ageBand));
  }

  if (rawInputs.payMode === 'annual') {
    el('payDown').textContent = '−5k';
    el('payUp').textContent = '+5k';
    if (document.activeElement !== payInput) payInput.value = rawInputs.annualPay;
  } else {
    el('payDown').textContent = '−100';
    el('payUp').textContent = '+100';
    if (document.activeElement !== payInput) payInput.value = rawInputs.weeklyPay;
  }
  if (document.activeElement !== yearsInput) yearsInput.value = rawInputs.years;
  if (document.activeElement !== extraInput) extraInput.value = rawInputs.extraSeverance;

  setInvalidAttr('years', false);
  setInvalidAttr('payAmount', false);
  setInvalidAttr('extraSeverance', false);

  const pill = el('statusPill');

  if (!res.valid) {
    const targetInputId = res.errorField === 'annualPay' || res.errorField === 'weeklyPay'
      ? 'payAmount'
      : res.errorField;
    if (targetInputId) setInvalidAttr(targetInputId, true);
    errBox.hidden = false;
    errBox.textContent = errorMessageFor(res.errorField, t);
    copyBtn.disabled = true;

    pill.dataset.status = 'invalid';
    pill.textContent = t.statusInvalid;
    el('netPayoutValue').textContent = '—';
    el('weeksSub').textContent = t.weeksSubInvalid;
    el('taxFreeLimitVal').textContent = '—';
    el('grossPayoutVal').textContent = '—';
    el('yearsBadge').textContent = '—';
    el('yearsNote').textContent = t.yearsNoteStandard;
    el('payEquiv').textContent = '';
    el('bdGross').textContent = '—';
    el('bdTaxFree').textContent = '—';
    el('bdEtpTaxable').textContent = '—';
    el('bdEtpTax').textContent = '—';
    renderScheduleChart(0, Boolean(rawInputs.smallBusiness), false);
    return;
  }

  errBox.hidden = true;
  errBox.textContent = '';
  copyBtn.disabled = false;
  state = res.config;

  const statusLabels = {
    'tax-free': t.statusTaxFree,
    'etp': t.statusEtp,
    'exempt': t.statusExempt,
    'no-nes': t.statusNoNes
  };
  pill.dataset.status = res.status;
  pill.textContent = statusLabels[res.status];

  el('netPayoutValue').textContent = formatAud(res.netPayout);
  el('weeksSub').textContent = state.smallBusiness
    ? t.weeksSubExempt
    : res.completeYears < 1
      ? t.weeksSubUnder1
      : t.weeksSub.replace('{w}', String(res.nesWeeks));

  el('taxFreeLimitVal').textContent = formatAud(res.taxFreeLimit);
  el('grossPayoutVal').textContent = formatAud(res.grossPayout);

  el('yearsBadge').textContent = `${res.completeYears} yrs · ${res.nesWeeks} wks`;
  el('yearsRange').value = String(Math.min(20, res.completeYears));

  const trimmedRawY = String(rawInputs.years).trim();
  const parsedRawY = Number(trimmedRawY);
  const wasFloored = Number.isFinite(parsedRawY) && parsedRawY !== res.completeYears;
  const baseYearsNote = state.smallBusiness
    ? t.yearsNoteSmallBiz
    : res.completeYears < 1
      ? t.yearsNoteUnder1
      : res.completeYears >= 10
        ? t.yearsNote10Plus
        : t.yearsNoteStandard;
  el('yearsNote').textContent = wasFloored
    ? t.yearsFlooredPrefix.replace('{raw}', trimmedRawY).replace('{done}', String(res.completeYears)) + baseYearsNote
    : baseYearsNote;

  el('payEquiv').textContent = rawInputs.payMode === 'annual'
    ? t.payEquivWeekly.replace('{amt}', formatAud(res.effectiveWeeklyPay))
    : t.payEquivAnnual.replace('{amt}', formatAud(res.effectiveAnnualPay));

  el('bdGross').textContent = formatAud(res.grossPayout);
  el('bdTaxFree').textContent = formatAud(res.taxFreePortion);
  el('bdEtpTaxable').textContent = formatAud(res.etpTaxable);
  el('bdEtpTax').textContent = res.etpTax > 0 ? '−' + formatAud(res.etpTax) : '$0';

  renderScheduleChart(res.completeYears, state.smallBusiness, true);
}

function commitValidIfOk() {
  const res = calculateRedundancy(rawInputs, { strict: true });
  if (res.valid) {
    state = res.config;
    saveState();
  }
  render();
}

// Event wiring
for (const btn of document.querySelectorAll('[data-tax-year]')) {
  btn.onclick = () => {
    rawInputs.taxYear = btn.dataset.taxYear === '2025-26' ? '2025-26' : '2026-27';
    commitValidIfOk();
  };
}

for (const btn of document.querySelectorAll('[data-size]')) {
  btn.onclick = () => {
    rawInputs.smallBusiness = btn.dataset.size === 'under15';
    commitValidIfOk();
  };
}

for (const btn of document.querySelectorAll('[data-pay-mode]')) {
  btn.onclick = () => {
    const mode = btn.dataset.payMode;
    if (mode === rawInputs.payMode) return;
    if (mode === 'weekly') {
      const annual = Number(String(rawInputs.annualPay).replaceAll(',', ''));
      const base = Number.isFinite(annual) && annual >= 10000 ? Math.round(annual / 52) : state.weeklyPay;
      rawInputs.payMode = 'weekly';
      rawInputs.weeklyPay = String(Math.min(20000, Math.max(200, base)));
    } else {
      const weekly = Number(String(rawInputs.weeklyPay).replaceAll(',', ''));
      const base = Number.isFinite(weekly) && weekly >= 200 ? Math.round(weekly * 52) : state.annualPay;
      rawInputs.payMode = 'annual';
      rawInputs.annualPay = String(Math.min(1000000, Math.max(10000, base)));
    }
    commitValidIfOk();
  };
}

for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => {
    rawInputs.ageBand = btn.dataset.age === '60plus' ? '60plus' : 'under60';
    commitValidIfOk();
  };
}

function setYears(next) {
  const clamped = Math.max(0, Math.min(40, Number(next) || 0));
  rawInputs.years = String(clamped);
  commitValidIfOk();
}

el('yearsDown').onclick = () => setYears(state.years - 1);
el('yearsUp').onclick = () => setYears(state.years + 1);
el('yearsRange').oninput = () => setYears(Number(el('yearsRange').value));
el('years').oninput = () => {
  rawInputs.years = el('years').value;
  commitValidIfOk();
};
el('years').onblur = () => {
  const res = calculateRedundancy(rawInputs, { strict: true });
  if (res.valid) {
    // Keep fractional entry visible so user sees exact floor behavior (AU-REDUNDANCY-PAY-P0-001)
    el('years').value = rawInputs.years.trim();
  }
};

function stepPay(delta) {
  if (rawInputs.payMode === 'annual') {
    const next = Math.min(1000000, Math.max(10000, state.annualPay + delta * 5000));
    rawInputs.annualPay = String(Math.round(next * 100) / 100);
    rawInputs.weeklyPay = String(Math.round(next / 52));
  } else {
    const next = Math.min(20000, Math.max(200, state.weeklyPay + delta * 100));
    rawInputs.weeklyPay = String(Math.round(next * 100) / 100);
    rawInputs.annualPay = String(Math.round(next * 52));
  }
  commitValidIfOk();
}

el('payDown').onclick = () => stepPay(-1);
el('payUp').onclick = () => stepPay(1);
el('payAmount').oninput = () => {
  if (rawInputs.payMode === 'annual') rawInputs.annualPay = el('payAmount').value;
  else rawInputs.weeklyPay = el('payAmount').value;
  commitValidIfOk();
};

function setExtra(next) {
  const clamped = Math.min(1000000, Math.max(0, next));
  rawInputs.extraSeverance = String(Math.round(clamped * 100) / 100);
  commitValidIfOk();
}

el('extraDown').onclick = () => setExtra(state.extraSeverance - 5000);
el('extraUp').onclick = () => setExtra(state.extraSeverance + 5000);
el('extraSeverance').oninput = () => {
  rawInputs.extraSeverance = el('extraSeverance').value;
  commitValidIfOk();
};

el('nesChart').addEventListener('click', event => {
  const bar = event.target.closest?.('[data-year-bar]');
  if (!bar) return;
  setYears(Number(bar.dataset.yearBar));
});

el('nesChart').addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const bar = event.target.closest?.('[data-year-bar]');
  if (!bar) return;
  event.preventDefault();
  setYears(Number(bar.dataset.yearBar));
});

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculateRedundancy(rawInputs, { strict: true });
  if (!res.valid) {
    showToast(errorMessageFor(res.errorField, t), { durationMs: 2600 });
    return;
  }
  const text = t.summaryTemplate
    .replace('{fy}', fyLabel(res.taxYear))
    .replace('{size}', state.smallBusiness ? t.sizeUnder15 : t.size15Plus)
    .replace('{years}', String(res.completeYears))
    .replace('{weeks}', String(res.nesWeeks))
    .replace('{gross}', formatAud(res.grossPayout))
    .replace('{limit}', formatAud(res.taxFreeLimit))
    .replace('{taxFree}', formatAud(res.taxFreePortion))
    .replace('{etp}', formatAud(res.etpTaxable))
    .replace('{tax}', formatAud(res.etpTax))
    .replace('{net}', formatAud(res.netPayout));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { state: { ...state }, rawInputs: { ...rawInputs } };
  state = normalizeConfig(DEFAULT_STATE);
  rawInputs = rawFromState(state);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot.state);
  rawInputs = { ...lastUndoSnapshot.rawInputs };
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
