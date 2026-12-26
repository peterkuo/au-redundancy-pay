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
  years: 5,
  payMode: 'annual',
  annualPay: 95000,
  weeklyPay: 1827,
  extraSeverance: 0,
  smallBusiness: false,
  ageBand: 'under60'
});

let state = loadState();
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
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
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

function translate() {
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

function renderScheduleChart(result) {
  const svg = el('nesChart');
  if (!svg) return;
  const W = 640;
  const H = 192;
  const pad = { top: 26, right: 16, bottom: 28, left: 38 };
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
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, w + 'w'));
  }

  const slotW = plotW / NES_SCHEDULE.length;
  const barW = Math.min(38, slotW * 0.62);
  const selectedYear = Math.min(10, result.completeYears);

  NES_SCHEDULE.forEach((row, idx) => {
    const cx = pad.left + slotW * (idx + 0.5);
    const barH = (row.weeks / maxW) * plotH;
    const x = cx - barW / 2;
    const y = pad.top + plotH - barH;
    const isActive = !result.config.smallBusiness &&
      ((row.minYears < 10 && selectedYear === row.minYears) ||
       (row.minYears === 10 && result.completeYears >= 10));

    const fill = result.config.smallBusiness ? '#dcd8cb' : isActive ? '#2f5746' : '#c9d4cd';
    const g = svgEl('g', { 'data-year-bar': String(row.minYears) });
    // Invisible hit target covering full column for effortless tapping
    g.append(svgEl('rect', {
      x: pad.left + slotW * idx, y: pad.top, width: slotW, height: plotH + 22,
      fill: 'transparent'
    }));
    g.append(svgEl('rect', {
      x, y, width: barW, height: barH, rx: 5, fill
    }));
    g.append(svgEl('text', {
      x: cx, y: y - 6, 'text-anchor': 'middle',
      fill: isActive ? '#2f5746' : '#5b665e',
      'font-size': isActive ? 12 : 11,
      'font-weight': isActive ? 700 : 500
    }, String(row.weeks)));
    g.append(svgEl('text', {
      x: cx, y: H - 8, 'text-anchor': 'middle',
      fill: isActive ? '#252f28' : '#5b665e',
      'font-size': 11,
      'font-weight': isActive ? 700 : 500
    }, row.label));
    nodes.push(g);
  });

  svg.replaceChildren(...nodes);
}

function render() {
  const t = messages[currentLang()];
  const res = calculateRedundancy(state);
  state = res.config;

  const pill = el('statusPill');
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

  for (const btn of document.querySelectorAll('[data-size]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.size === 'under15') === state.smallBusiness));
  }
  for (const btn of document.querySelectorAll('[data-pay-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.payMode === state.payMode));
  }
  for (const btn of document.querySelectorAll('[data-age]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.age === state.ageBand));
  }

  el('yearsBadge').textContent = `${state.years} yrs · ${res.nesWeeks} wks`;
  const yearsInput = el('years');
  if (document.activeElement !== yearsInput) yearsInput.value = String(state.years);
  el('yearsRange').value = String(Math.min(20, state.years));
  el('yearsNote').textContent = state.smallBusiness
    ? t.yearsNoteSmallBiz
    : state.years < 1
      ? t.yearsNoteUnder1
      : state.years >= 10
        ? t.yearsNote10Plus
        : t.yearsNoteStandard;

  const payInput = el('payAmount');
  if (state.payMode === 'annual') {
    payInput.min = '10000';
    payInput.max = '1000000';
    payInput.step = '500';
    el('payDown').textContent = '−5k';
    el('payUp').textContent = '+5k';
    if (document.activeElement !== payInput) payInput.value = String(state.annualPay);
    el('payEquiv').textContent = t.payEquivWeekly.replace('{amt}', formatAud(res.effectiveWeeklyPay));
  } else {
    payInput.min = '200';
    payInput.max = '20000';
    payInput.step = '50';
    el('payDown').textContent = '−100';
    el('payUp').textContent = '+100';
    if (document.activeElement !== payInput) payInput.value = String(state.weeklyPay);
    el('payEquiv').textContent = t.payEquivAnnual.replace('{amt}', formatAud(res.effectiveAnnualPay));
  }

  const extraInput = el('extraSeverance');
  if (document.activeElement !== extraInput) extraInput.value = String(state.extraSeverance);

  el('bdGross').textContent = formatAud(res.grossPayout);
  el('bdTaxFree').textContent = formatAud(res.taxFreePortion);
  el('bdEtpTaxable').textContent = formatAud(res.etpTaxable);
  el('bdEtpTax').textContent = res.etpTax > 0 ? '−' + formatAud(res.etpTax) : '$0';

  renderScheduleChart(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-size]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, smallBusiness: btn.dataset.size === 'under15' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-pay-mode]')) {
  btn.onclick = () => {
    const mode = btn.dataset.payMode;
    if (mode === state.payMode) return;
    if (mode === 'weekly') {
      state = normalizeConfig({ ...state, payMode: 'weekly', weeklyPay: Math.round(state.annualPay / 52) });
    } else {
      state = normalizeConfig({ ...state, payMode: 'annual', annualPay: Math.round(state.weeklyPay * 52) });
    }
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-age]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, ageBand: btn.dataset.age });
    saveState();
    render();
  };
}

function setYears(next) {
  state = normalizeConfig({ ...state, years: next });
  saveState();
  render();
}

el('yearsDown').onclick = () => setYears(state.years - 1);
el('yearsUp').onclick = () => setYears(state.years + 1);
el('yearsRange').oninput = () => setYears(Number(el('yearsRange').value));
el('years').oninput = () => {
  const v = Number(el('years').value);
  if (Number.isFinite(v) && v >= 0) setYears(v);
};
el('years').onblur = () => { el('years').value = String(state.years); };

function stepPay(delta) {
  if (state.payMode === 'annual') {
    const next = Math.max(10000, state.annualPay + delta * 5000);
    state = normalizeConfig({ ...state, annualPay: next, weeklyPay: Math.round(next / 52) });
  } else {
    const next = Math.max(200, state.weeklyPay + delta * 100);
    state = normalizeConfig({ ...state, weeklyPay: next, annualPay: Math.round(next * 52) });
  }
  saveState();
  render();
}

el('payDown').onclick = () => stepPay(-1);
el('payUp').onclick = () => stepPay(1);
el('payAmount').oninput = () => {
  const v = Number(el('payAmount').value);
  if (!Number.isFinite(v) || v <= 0) return;
  if (state.payMode === 'annual') {
    state = normalizeConfig({ ...state, annualPay: v, weeklyPay: Math.round(v / 52) });
  } else {
    state = normalizeConfig({ ...state, weeklyPay: v, annualPay: Math.round(v * 52) });
  }
  saveState();
  render();
};
el('payAmount').onblur = () => {
  el('payAmount').value = String(state.payMode === 'annual' ? state.annualPay : state.weeklyPay);
};

function setExtra(next) {
  state = normalizeConfig({ ...state, extraSeverance: Math.max(0, next) });
  saveState();
  render();
}

el('extraDown').onclick = () => setExtra(state.extraSeverance - 5000);
el('extraUp').onclick = () => setExtra(state.extraSeverance + 5000);
el('extraSeverance').oninput = () => {
  const v = Number(el('extraSeverance').value);
  if (Number.isFinite(v) && v >= 0) setExtra(v);
};
el('extraSeverance').onblur = () => { el('extraSeverance').value = String(state.extraSeverance); };

el('nesChart').addEventListener('click', event => {
  const bar = event.target.closest?.('[data-year-bar]');
  if (!bar) return;
  setYears(Number(bar.dataset.yearBar));
});

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculateRedundancy(state);
  const text = t.summaryTemplate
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
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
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
