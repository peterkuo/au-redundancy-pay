import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class AU-only en language, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages), ['en']);
  const t = messages.en;
  assert.equal(detectLanguage(['en']), 'en');
  for (const field of Object.keys(t)) assert.ok(t[field]?.trim(), 'en ' + field);
  for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], 'en ' + field);
  assert.equal(detectLanguage(['en-AU', 'zh-TW']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'en-AU']), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'en');
  assert.equal(detectLanguage([], 'fr-CA'), 'en');
});

test('Fair Work NES redundancy weeks schedule and small business exemption boundaries', () => {
  assert.equal(calc.nesRedundancyWeeks(0, false), 0);
  const expected = [
    [1, 4], [2, 6], [3, 7], [4, 8], [5, 10],
    [6, 11], [7, 13], [8, 14], [9, 16], [10, 12], [15, 12]
  ];
  for (const [yrs, wks] of expected) {
    assert.equal(calc.nesRedundancyWeeks(yrs, false), wks, `${yrs} yrs should be ${wks} wks`);
    assert.equal(calc.nesRedundancyWeeks(yrs, true), 0, `${yrs} yrs small business must be 0 wks`);
  }
});

test('ATO FY 2026-27 (active) and FY 2025-26 (historical) tax-free limits and ETP tax tiers', () => {
  // FY 2026-27 active default: $13,598 base + $6,801 per complete year, ETP cap $270,000
  assert.equal(calc.genuineRedundancyTaxFreeLimit(0), 13598);
  assert.equal(calc.genuineRedundancyTaxFreeLimit(5), 13598 + 6801 * 5); // $47,603
  assert.equal(calc.genuineRedundancyTaxFreeLimit(10), 13598 + 6801 * 10); // $81,608

  // Historical FY 2025-26 preserved: $13,100 base + $6,552 per complete year, ETP cap $260,000
  assert.equal(calc.genuineRedundancyTaxFreeLimit(0, '2025-26'), 13100);
  assert.equal(calc.genuineRedundancyTaxFreeLimit(5, '2025-26'), 13100 + 6552 * 5); // $45,860
  assert.equal(calc.genuineRedundancyTaxFreeLimit(10, '2025-26'), 13100 + 6552 * 10); // $78,620

  // Pure NES at 5 yrs, $95,000/yr: 10 wks = $18,269.23 <= $47,603 -> 0 ETP tax
  const resTaxFree = calc.calculateRedundancy({ years: 5, payMode: 'annual', annualPay: 95000, extraSeverance: 0, smallBusiness: false, ageBand: 'under60' });
  assert.equal(resTaxFree.taxYear, '2026-27');
  assert.equal(resTaxFree.nesWeeks, 10);
  assert.equal(resTaxFree.grossPayout, 18269.23);
  assert.equal(resTaxFree.etpTaxable, 0);
  assert.equal(resTaxFree.etpTax, 0);
  assert.equal(resTaxFree.status, 'tax-free');

  // FY 2026-27 over $270,000 ETP cap (0.5 yr floored to 0, smallBusiness exempt)
  const resOverCap2627 = calc.calculateRedundancy({ years: 0.5, payMode: 'weekly', weeklyPay: 1500, extraSeverance: 293598, smallBusiness: true, ageBand: 'under60' }, { strict: true });
  assert.equal(resOverCap2627.completeYears, 0);
  assert.equal(resOverCap2627.etpTaxable, 280000);
  assert.equal(resOverCap2627.etpUnderCap, 270000);
  assert.equal(resOverCap2627.etpOverCap, 10000);
  assert.equal(resOverCap2627.etpTax, 91100); // 270,000 * 32% + 10,000 * 47%
  assert.equal(resOverCap2627.netPayout, 202498);

  const resOverCap2627_60 = calc.calculateRedundancy({ years: 0.5, payMode: 'weekly', weeklyPay: 1500, extraSeverance: 293598, smallBusiness: true, ageBand: '60plus' }, { strict: true });
  assert.equal(resOverCap2627_60.etpTax, 50600); // 270,000 * 17% + 10,000 * 47%
  assert.equal(resOverCap2627_60.netPayout, 242998);

  // Historical FY 2025-26 excess over tax-free limit: 5 yrs ($45,860 limit), total $65,860 -> $20,000 ETP taxable
  const resUnder60 = calc.calculateRedundancy({ taxYear: '2025-26', years: 5, payMode: 'weekly', weeklyPay: 2000, extraSeverance: 45860, smallBusiness: false, ageBand: 'under60' });
  assert.equal(resUnder60.grossPayout, 65860);
  assert.equal(resUnder60.taxFreePortion, 45860);
  assert.equal(resUnder60.etpTaxable, 20000);
  assert.equal(resUnder60.etpTax, 6400); // 32%
  assert.equal(resUnder60.netPayout, 59460);
  assert.equal(resUnder60.status, 'etp');

  // Preservation age 60+ -> 17% on ETP excess
  const res60Plus = calc.calculateRedundancy({ taxYear: '2025-26', years: 5, payMode: 'weekly', weeklyPay: 2000, extraSeverance: 45860, smallBusiness: false, ageBand: '60plus' });
  assert.equal(res60Plus.etpTax, 3400); // 17%

  // Historical FY 2025-26 above $260,000 ETP cap -> 47% on excess
  const resOverCap = calc.calculateRedundancy({ taxYear: '2025-26', years: 0, payMode: 'weekly', weeklyPay: 1000, extraSeverance: 283100, smallBusiness: true, ageBand: 'under60' });
  assert.equal(resOverCap.etpTaxable, 270000);
  assert.equal(resOverCap.etpUnderCap, 260000);
  assert.equal(resOverCap.etpOverCap, 10000);
  assert.equal(resOverCap.etpTax, 87900);
});

test('one portable file with same version, full license, and dual referral links in dialog', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=au-redundancy-pay&amp;lang=en"/);
  const indexHtml = read('index.html');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'au-redundancy-pay');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=en'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/au-redundancy-pay/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=en&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/au-redundancy-pay/');
    assert.equal(u.searchParams.get('t'), 'au-redundancy-pay');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///au-redundancy-pay/index.html', 'http://localhost/au-redundancy-pay/',
    'https://example.org/au-redundancy-pay/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:au-redundancy-pay:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('partial years do not advance NES or the completed-year tax allowance', () => {
  for (const [years, complete, weeks] of [[0.49,0,0],[0.5,0,0],[0.99,0,0],[1,1,4],[1.5,1,4],[9.99,9,16],[10,10,12]]) {
    const r = calc.calculateRedundancy({years,annualPay:95000,smallBusiness:false}, { strict: true });
    assert.equal(r.valid, true);
    assert.equal(r.completeYears,complete);
    assert.equal(r.nesWeeks,weeks);
    assert.equal(r.taxFreeLimit,calc.genuineRedundancyTaxFreeLimit(complete));
  }
  // Invalid inputs retract instead of coercing silently
  for (const bad of [{ years: '' }, { years: '-1' }, { years: 'abc' }, { extraSeverance: '-10' }, { extraSeverance: '10.999' }, { annualPay: '500' }]) {
    const r = calc.calculateRedundancy(bad, { strict: true });
    assert.equal(r.valid, false);
    assert.equal(r.snapshot, null);
  }
});

test('annual source, dual tax year switch, and review boundary (Australia/Sydney)', () => {
  const law = createRequire(import.meta.url)('../calc.js');
  assert.equal(law.LAW_META.region, 'AU');
  assert.equal(law.LAW_META.taxYear, '2026-27');
  assert.equal(law.LAW_META.effectiveFrom, '2026-07-01');
  assert.equal(law.LAW_META.reviewDue, '2027-06-01');
  assert.equal(law.LAW_META.officialUrl, 'https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/employment-termination-payments');
  // checkLawReviewDue marks due once Australia/Sydney local calendar date is strictly past reviewDue
  assert.equal(law.isLawReviewDue(new Date('2027-06-01T13:59:59Z')), false); // 2027-06-01 23:59:59 AEST
  assert.equal(law.isLawReviewDue(new Date('2027-06-01T14:00:00Z')), true);  // 2027-06-02 00:00:00 AEST
  // Dual date switch across FY 2025-26 -> FY 2026-27
  const prev = law.calculateRedundancy({ years: 1.5, payMode: 'weekly', weeklyPay: 2000, extraSeverance: 31652, smallBusiness: false, ageBand: 'under60' }, { strict: true, evaluationDate: '2026-06-30' });
  const next = law.calculateRedundancy({ years: 1.5, payMode: 'weekly', weeklyPay: 2000, extraSeverance: 31652, smallBusiness: false, ageBand: 'under60' }, { strict: true, evaluationDate: '2026-07-01' });
  assert.equal(prev.ruleSetId, 'au-fy2025-26');
  assert.equal(prev.netPayout, 33252);
  assert.equal(next.ruleSetId, 'au-fy2026-27');
  assert.equal(next.etpTax, 6160.96);
  assert.equal(next.netPayout, 33491.04);
});
