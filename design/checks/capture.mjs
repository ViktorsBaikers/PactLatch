// Frames and accessibility results for every page this run takes.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright';
import { captureTargets, sha256, spread, variantKey, walk } from '../check.mjs';
import { serve } from './serve.mjs';

const { ROOT, DIST, OUT, FRAMES, SELECTION, SHARD = '1/1', GITHUB_SHA: sha = '' } = process.env;
const [shard, shards] = SHARD.split('/').map(Number);
const workers = Number(process.env.WORKERS) || Math.ceil(1.5 * os.availableParallelism());
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/checks/coverage.json'), 'utf8'));
// axe itself, without the wrapper that opens a second page for every audit. The rules are the same.
const fromHere = createRequire(import.meta.url);
const AXE = fs.readFileSync(createRequire(fromHere.resolve('@axe-core/playwright')).resolve('axe-core/axe.min.js'), 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PAPER = { A4: 794, Letter: 816 };
const { origin, close } = await serve(DIST);
const started = Date.now();

const states = 'design/preview/src/states';
const take = new Set(JSON.parse(fs.readFileSync(SELECTION, 'utf8')).capture);
const all = captureTargets({ root: ROOT, files: walk(path.join(ROOT, states)).map((f) => `${states}/${f}`), reg }).filter((t) => take.has(t.pair));
// Shards are balanced by the number of frames, so one heavy group cannot push a single job past its limit.
const place = spread(all, shards, (t) => t.variants.length);
const targets = all.filter((t) => place.get(t.pair) === shard);

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
let frames = 0;
let bytes = 0;
let broken = 0;

// The page is ready when its fonts are in, its islands are live and nothing changes any more. The network falls silent on its own long after that.
async function settle(page, find) {
  const late = await page.evaluate(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    // A caret blinks by the clock, so a field in focus would give a different frame each time.
    const still = new CSSStyleSheet();
    still.replaceSync('* { caret-color: transparent !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, still];
    await document.fonts.ready;
    const waiting = () => [...document.querySelectorAll('astro-island[ssr]')].filter((x) => {
      if (x.getAttribute('client') === 'load') return true;
      const box = (x.firstElementChild ?? x).getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.top < innerHeight && box.bottom > 0;
    });
    const islands = document.querySelector('astro-island') !== null;
    for (const end = performance.now() + 15000; waiting().length && performance.now() < end; ) await wait(5);
    if (islands) {
      let last = performance.now();
      const watch = new MutationObserver(() => (last = performance.now()));
      watch.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      for (const end = last + 5000; performance.now() - last < 60 && performance.now() < end; ) await wait(10);
      watch.disconnect();
    }
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return waiting().length;
  });
  if (late) find('LOAD', `${late} interactive part(s) of the page never came to life`);
}

// A page with no island and no script that asks for a width cannot remember the one it was opened at, so its widths are taken
// from one load. Any other page is opened again for each width.
const still = (t) => !t.variants.some((v) => /<astro-island|<iframe|<script[^>]+src=|innerWidth|clientWidth|offsetWidth|ResizeObserver|'resize'/.test(fs.readFileSync(path.join(DIST, v.locale && v.locale !== 'en' ? v.locale : '', t.url, 'index.html'), 'utf8')));
const size = (v) => ({ width: v.width ?? PAPER[v.paper] ?? 1280, height: v.height ?? (v.width < 600 ? 844 : 800) });

// Variants that differ in width only, on one load of the page.
async function shoot(browser, t, series) {
  const v = series[0];
  const shots = [];
  let findings = [];
  const find = (code, detail) => findings.push({ code, detail: String(detail).slice(0, 300) });
  const context = await browser.newContext({
    viewport: size(v),
    colorScheme: v.theme ?? 'light',
    locale: v.locale ?? 'en',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
  });
  // The preview runs on synthetic data: any request that leaves the local build is blocked and reported.
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(`${origin}/`)) return route.continue();
    find('EXTERNAL_REQUEST', url);
    return route.abort();
  });
  const page = await context.newPage();
  const scripts = [];
  page.on('console', (message) => message.type() === 'error' && find('CONSOLE', message.text()));
  page.on('pageerror', (error) => find('CONSOLE', error));
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.body().then((body) => zlib.gzipSync(body).length, () => 0));
  });
  const query = new URLSearchParams(Object.entries(v).filter(([name]) => name !== 'width' && name !== 'height' && name !== 'locale').map(([name, value]) => [name, String(value)]));
  const locale = v.locale && v.locale !== 'en' ? `/${v.locale}` : '';
  let problem = null;
  try {
    const response = await page.goto(`${origin}${locale}${t.url}${query.size ? `?${query}` : ''}`, { waitUntil: 'load' });
    if (!response?.ok()) throw new Error(`the page answered ${response?.status()}`);
    await settle(page, find);
    if (v.paper) await page.emulateMedia({ media: 'print' });
    for (const frame of t.sheet ? [page.mainFrame()] : page.frames()) await frame.evaluate(AXE);
  } catch (error) {
    problem = error;
  }
  for (const now of series) {
    const shot = await one(page, t, now, problem, find, now !== v);
    shots.push({ ...shot, capture: { ...shot.capture, findings }, initialJs: now === v ? (await Promise.all(scripts)).reduce((sum, n) => sum + n, 0) : null });
    findings = [];
  }
  await context.close();
  return shots;
}

async function one(page, t, v, problem, find, again) {
  const key = variantKey(v);
  const locale = v.locale && v.locale !== 'en' ? `/${v.locale}` : '';
  const view = size(v);
  let frame = null;
  let hash = null;
  let listed = null;
  try {
    if (problem) throw problem;
    if (again) {
      await page.evaluate(() => document.documentElement.style.removeProperty('--screen'));
      await page.setViewportSize(view);
      await settle(page, find);
    }
    const seen = await page.evaluate(() => ({
      pair: document.querySelector('meta[name="pactlatch:pair"]')?.getAttribute('content') ?? null,
      lang: document.documentElement.lang,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      text: document.body.innerText.trim().length,
      // A value written into the page without its words: an object or nothing at all printed as text.
      raw: /\[object Object\]|\bundefined\b|\bNaN\b/.exec(document.body.innerText)?.[0] ?? null,
      rows: [...document.querySelectorAll('[data-pair]')].map((x) => x.getAttribute('data-pair')),
      links: [...document.querySelectorAll('a[href^="/s/"]')].map((x) => x.getAttribute('href').slice(3, -1)),
    }));
    listed = { rows: seen.rows, links: seen.links };
    if (seen.pair !== t.pair) find('MARKER', `the page identifies itself as ${seen.pair}`);
    if (new URL(page.url()).pathname !== `${locale}${t.url}`) find('MARKER', `the page ended at ${new URL(page.url()).pathname}`);
    if (!seen.text && !t.sheet) find('EMPTY', 'the page shows no text');
    if (seen.lang !== (v.locale ?? 'en')) find('LANG', `the page language is "${seen.lang}"`);
    if (seen.overflow) find('OVERFLOW', 'content is wider than the viewport');
    if (seen.raw) find('TEXT', `the page prints "${seen.raw}"`);
    // A comparison sheet frames pages that are audited on their own.
    const violations = await page.evaluate(
      ([tags, sheet]) => window.axe.run(sheet ? { exclude: [['iframe']] } : document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })
        .then((r) => r.violations.map((x) => ({ id: x.id, impact: x.impact, help: x.help, nodes: x.nodes.length }))),
      [TAGS, Boolean(t.sheet)],
    );
    for (const x of violations) find('A11Y', `${x.id} (${x.impact}) on ${x.nodes} element(s): ${x.help}`);
    // The frame is the whole page: a viewport as tall as the page keeps a sticky bar at the foot instead of mid-content.
    // A group index is checked by what it lists and links; its frame is one viewport, not a page of a thousand rows.
    const whole = !t.pair.startsWith('_preview/g-');
    // A block sized to the screen reads var(--screen, 100svh), so it keeps its first-screen height when the viewport grows to the page.
    if (whole) await page.evaluate((h) => document.documentElement.style.setProperty('--screen', `${h}px`), view.height);
    if (whole) await page.setViewportSize({ width: view.width, height: Math.max(view.height, await page.evaluate(() => document.documentElement.scrollHeight)) });
    // A part that waits to be seen comes to life now that the whole page is in the window.
    if (whole) await settle(page, find);
    const png = await page.screenshot({ fullPage: whole });
    // The page clips what leaves it sideways, so its scroll width says nothing. The frame of the whole page does: it is as wide as the content.
    const wide = png.readUInt32BE(16) / (await page.evaluate(() => devicePixelRatio));
    if (whole && wide > view.width) {
      // Name what sticks out: the innermost elements whose right edge is past the window, so the finding says what to fix.
      const past = await page.evaluate((w) => {
        const out = [...document.querySelectorAll('body *')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().right > w + 0.5);
        return out
          .filter((x) => !out.some((y) => y !== x && x.contains(y)))
          .slice(0, 3)
          .map((x) => `${x.localName}${x.classList.length ? `.${[...x.classList].join('.')}` : ''} "${(x.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}" to ${Math.round(x.getBoundingClientRect().right)} px`);
      }, view.width);
      find('OVERFLOW', `the page is ${wide} px wide in a window of ${view.width} px${past.length ? `: ${past.join('; ')}` : ''}`);
    }
    // A label that leaves its button, and a part of a dialog that leaves its sheet, are cut although the page itself is as wide as its window.
    const cut = await page.evaluate(() => {
      const name = (x) => `${x.localName}${x.classList.length ? `.${[...x.classList].join('.')}` : ''} "${(x.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
      const labels = [...document.querySelectorAll('.btn')].filter((x) => x.getClientRects().length && x.scrollWidth > x.clientWidth + 1).map(name);
      const parts = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].flatMap((box) => {
        const edge = box.getBoundingClientRect().right;
        return [...box.querySelectorAll('*')].filter((x) => x.getClientRects().length && !x.closest('pre') && x.getBoundingClientRect().right > edge + 0.5).map(name);
      });
      return [...new Set([...labels, ...parts])].slice(0, 3);
    });
    if (whole && cut.length) find('OVERFLOW', `cut inside its own box: ${cut.join('; ')}`);
    frame = `${t.pair}/${key}.png`;
    fs.mkdirSync(path.dirname(path.join(FRAMES, frame)), { recursive: true });
    fs.writeFileSync(path.join(FRAMES, frame), png);
    hash = sha256(png);
    frames += 1;
    bytes += png.length;
  } catch (error) {
    find('LOAD', error.message);
  }
  return { capture: { key, variant: v, frame, sha256: hash }, listed };
}

function save(t, shots) {
  const captures = shots.map((x) => x.capture);
  const file = path.join(OUT, `${t.pair}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ schema_version: 1, pair: t.pair, sha, captures, initial_js_gzip_bytes: shots[0]?.initialJs ?? null, ...(t.pair.startsWith('_preview/g-') ? shots[0]?.listed : {}) }, null, 1)}\n`);
  const found = captures.flatMap((c) => c.findings.map((f) => `${t.pair} ${c.key}: ${f.code} ${f.detail}`));
  for (const line of found) console.log(line);
  // The index is part of this tooling, not a designed screen: a finding there is a broken pipeline.
  if (t.pair.startsWith('_preview/') && (found.length || !t.variants.length)) broken += 1;
}

// Three browsers for two cores, all fed from one queue: a page waits for its own timers part of the time, and no core waits for the slowest page.
const jobs = targets.flatMap((t) => {
  const shots = [];
  let left = t.variants.length;
  if (!left) save(t, shots);
  const alone = !still(t);
  const groups = new Map();
  t.variants.forEach((v, i) => {
    const name = alone ? i : JSON.stringify({ ...v, width: 0 });
    groups.set(name, [...(groups.get(name) ?? []), i]);
  });
  return [...groups.values()].map((group) => async (browser) => {
    (await shoot(browser, t, group.map((i) => t.variants[i]))).forEach((shot, k) => (shots[group[k]] = shot));
    left -= group.length;
    if (!left) save(t, shots);
  });
});
await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
  const browser = await chromium.launch();
  for (let job = jobs.shift(); job; job = jobs.shift()) await job(browser);
  await browser.close();
}));
close();
const variants = targets.reduce((n, t) => n + t.variants.length, 0);
const seconds = Math.round((Date.now() - started) / 1000);
fs.writeFileSync(path.join(OUT, `_shard-${shard}.json`), `${JSON.stringify({ schema_version: 1, sha, shard, shards, targets: targets.map((t) => t.pair), variants, frames, bytes, seconds }, null, 1)}\n`);
console.log(`shard ${shard}/${shards}: ${targets.length} target(s), ${frames} of ${variants} frame(s), ${bytes} bytes, ${seconds} s`);
process.exit(broken || !targets.length ? 1 : 0);
