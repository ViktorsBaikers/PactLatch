// Frames and accessibility results for every rendered state of the built preview. CI only.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright';
import * as axe from '@axe-core/playwright';
import { conceptTargets, sha256, spread, systemTargets, variantKey, variantsOf, walk } from '../check.mjs';
import { serve } from './serve.mjs';

const AxeBuilder = axe.AxeBuilder ?? axe.default;
const { ROOT, DIST, OUT, FRAMES, SHARD = '1/1', GITHUB_SHA: sha = '' } = process.env;
const [shard, shards] = SHARD.split('/').map(Number);
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/checks/coverage.json'), 'utf8'));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PAPER = { A4: 794, Letter: 816 };
const { origin, close } = await serve(DIST);
const started = Date.now();

const rendered = walk(path.join(ROOT, 'design/preview/src/states')).filter((f) => f.endsWith('.astro')).map((f) => f.slice(0, -'.astro'.length)).sort();
const all = [
  { pair: '_preview/index', url: '/', variants: variantsOf([{ width: [320, 1280], theme: ['light', 'dark'] }]) },
  ...reg.groups.map((g) => ({ pair: `_preview/g-${g}`, url: `/g/${g}/`, variants: variantsOf([{ width: [320, 1280] }]) })),
  ...rendered.map((pair) => ({ pair, url: `/s/${pair}/`, variants: variantsOf(reg.matrices[reg.screens[pair.split('/')[0]]?.matrix] ?? []) })),
  ...conceptTargets(ROOT),
  ...systemTargets(ROOT),
];
// Shards are balanced by the number of frames, so one heavy group cannot push a single job past its limit.
const place = spread(all, shards, (t) => t.variants.length);
const targets = all.filter((t) => place.get(t.pair) === shard);

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
const browser = await chromium.launch();
let frames = 0;
let bytes = 0;
let broken = 0;
for (const t of targets) {
  const captures = [];
  let initialJs = null;
  let listed = null;
  for (const v of t.variants) {
    const key = variantKey(v);
    const findings = [];
    const find = (code, detail) => findings.push({ code, detail: String(detail).slice(0, 300) });
    const context = await browser.newContext({
      viewport: { width: v.width ?? PAPER[v.paper] ?? 1280, height: v.height ?? (v.width < 600 ? 844 : 800) },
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
    let frame = null;
    let hash = null;
    try {
      const response = await page.goto(`${origin}${locale}${t.url}${query.size ? `?${query}` : ''}`, { waitUntil: 'networkidle' });
      if (!response?.ok()) throw new Error(`the page answered ${response?.status()}`);
      if (v.paper) await page.emulateMedia({ media: 'print' });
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
      listed ??= { rows: seen.rows, links: seen.links };
      if (seen.pair !== t.pair) find('MARKER', `the page identifies itself as ${seen.pair}`);
      if (new URL(page.url()).pathname !== `${locale}${t.url}`) find('MARKER', `the page ended at ${new URL(page.url()).pathname}`);
      if (!seen.text && !t.sheet) find('EMPTY', 'the page shows no text');
      if (seen.lang !== (v.locale ?? 'en')) find('LANG', `the page language is "${seen.lang}"`);
      if (seen.overflow) find('OVERFLOW', 'content is wider than the viewport');
      if (seen.raw) find('TEXT', `the page prints "${seen.raw}"`);
      const audit = new AxeBuilder({ page }).withTags(TAGS);
      // A comparison sheet frames pages that are audited on their own.
      if (t.sheet) audit.exclude('iframe');
      const result = await audit.analyze();
      for (const x of result.violations) find('A11Y', `${x.id} (${x.impact}) on ${x.nodes.length} element(s): ${x.help}`);
      initialJs ??= (await Promise.all(scripts)).reduce((sum, n) => sum + n, 0);
      // The frame is the whole page: a viewport as tall as the page keeps a sticky bar at the foot instead of mid-content.
      // A group index is checked by what it lists and links; its frame is one viewport, not a page of a thousand rows.
      const whole = !t.pair.startsWith('_preview/g-');
      const size = page.viewportSize();
      // A block sized to the screen reads var(--screen, 100svh), so it keeps its first-screen height when the viewport grows to the page.
      if (whole) await page.evaluate((h) => document.documentElement.style.setProperty('--screen', `${h}px`), size.height);
      if (whole) await page.setViewportSize({ width: size.width, height: Math.max(size.height, await page.evaluate(() => document.documentElement.scrollHeight)) });
      const png = await page.screenshot({ fullPage: whole });
      // The page clips what leaves it sideways, so its scroll width says nothing. The frame of the whole page does: it is as wide as the content.
      const wide = png.readUInt32BE(16) / (await page.evaluate(() => devicePixelRatio));
      if (whole && wide > size.width) {
        // Name what sticks out: the innermost elements whose right edge is past the window, so the finding says what to fix.
        const past = await page.evaluate((w) => {
          const out = [...document.querySelectorAll('body *')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().right > w + 0.5);
          return out
            .filter((x) => !out.some((y) => y !== x && x.contains(y)))
            .slice(0, 3)
            .map((x) => `${x.localName}${x.classList.length ? `.${[...x.classList].join('.')}` : ''} "${(x.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}" to ${Math.round(x.getBoundingClientRect().right)} px`);
        }, size.width);
        find('OVERFLOW', `the page is ${wide} px wide in a window of ${size.width} px${past.length ? `: ${past.join('; ')}` : ''}`);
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
    await context.close();
    captures.push({ key, variant: v, frame, sha256: hash, findings });
  }
  const file = path.join(OUT, `${t.pair}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ schema_version: 1, pair: t.pair, sha, captures, initial_js_gzip_bytes: initialJs, ...(t.pair.startsWith('_preview/g-') ? listed : {}) }, null, 1)}\n`);
  const found = captures.flatMap((c) => c.findings.map((f) => `${t.pair} ${c.key}: ${f.code} ${f.detail}`));
  for (const line of found) console.log(line);
  // The index is part of this tooling, not a designed screen: a finding there is a broken pipeline.
  if (t.pair.startsWith('_preview/') && (found.length || !t.variants.length)) broken += 1;
}
await browser.close();
close();
const variants = targets.reduce((n, t) => n + t.variants.length, 0);
const seconds = Math.round((Date.now() - started) / 1000);
fs.writeFileSync(path.join(OUT, `_shard-${shard}.json`), `${JSON.stringify({ schema_version: 1, sha, shard, shards, targets: targets.map((t) => t.pair), variants, frames, bytes, seconds }, null, 1)}\n`);
console.log(`shard ${shard}/${shards}: ${targets.length} target(s), ${frames} of ${variants} frame(s), ${bytes} bytes, ${seconds} s`);
process.exit(broken || !targets.length ? 1 : 0);
