// Frames and accessibility results for every rendered state of the built preview. CI only.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright';
import * as axe from '@axe-core/playwright';
import { conceptTargets, sha256, variantKey, variantsOf, walk } from '../check.mjs';

const AxeBuilder = axe.AxeBuilder ?? axe.default;
const { ROOT, DIST, OUT, FRAMES, SHARD = '1/1', GITHUB_SHA: sha = '' } = process.env;
const [shard, shards] = SHARD.split('/').map(Number);
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/checks/coverage.json'), 'utf8'));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PAPER = { A4: 794, Letter: 816 };
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

const dist = path.resolve(DIST);
const server = http.createServer((req, res) => {
  let rel = '/\0';
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://preview').pathname);
  } catch {
    // an undecodable path is answered as not found
  }
  const file = path.join(dist, rel, rel.endsWith('/') ? 'index.html' : '');
  // path.join resolves "..", so anything that leaves the build folder fails the prefix test
  if (rel.includes('\0') || !file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = `http://127.0.0.1:${server.address().port}`;

const rendered = walk(path.join(ROOT, 'design/preview/src/states')).filter((f) => f.endsWith('.astro')).map((f) => f.slice(0, -'.astro'.length)).sort();
const targets = [
  { pair: '_preview/index', url: '/', variants: variantsOf([{ width: [320, 1280], theme: ['light', 'dark'] }]) },
  ...rendered.map((pair) => ({ pair, url: `/s/${pair}/`, variants: variantsOf(reg.matrices[reg.screens[pair.split('/')[0]]?.matrix] ?? []) })),
  ...conceptTargets(ROOT),
].filter((_, i) => i % shards === shard - 1);

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
const browser = await chromium.launch();
let frames = 0;
let broken = 0;
for (const t of targets) {
  const captures = [];
  let initialJs = null;
  for (const v of t.variants) {
    const key = variantKey(v);
    const findings = [];
    const find = (code, detail) => findings.push({ code, detail: String(detail).slice(0, 300) });
    const context = await browser.newContext({
      viewport: { width: v.width ?? PAPER[v.paper] ?? 1280, height: v.width < 600 ? 844 : 800 },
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
    const query = new URLSearchParams(Object.entries(v).filter(([name]) => name !== 'width' && name !== 'locale').map(([name, value]) => [name, String(value)]));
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
      }));
      if (seen.pair !== t.pair) find('MARKER', `the page identifies itself as ${seen.pair}`);
      if (seen.lang !== (v.locale ?? 'en')) find('LANG', `the page language is "${seen.lang}"`);
      if (seen.overflow) find('OVERFLOW', 'content is wider than the viewport');
      const audit = new AxeBuilder({ page }).withTags(TAGS);
      // A comparison sheet frames pages that are audited on their own.
      if (t.sheet) audit.exclude('iframe');
      const result = await audit.analyze();
      for (const x of result.violations) find('A11Y', `${x.id} (${x.impact}) on ${x.nodes.length} element(s): ${x.help}`);
      initialJs ??= (await Promise.all(scripts)).reduce((sum, n) => sum + n, 0);
      // The frame is the whole page: a viewport as tall as the page keeps a sticky bar at the foot instead of mid-content.
      const size = page.viewportSize();
      await page.setViewportSize({ width: size.width, height: Math.max(size.height, await page.evaluate(() => document.documentElement.scrollHeight)) });
      const png = await page.screenshot({ fullPage: true });
      frame = `${t.pair}/${key}.png`;
      fs.mkdirSync(path.dirname(path.join(FRAMES, frame)), { recursive: true });
      fs.writeFileSync(path.join(FRAMES, frame), png);
      hash = sha256(png);
      frames += 1;
    } catch (error) {
      find('LOAD', error.message);
    }
    await context.close();
    captures.push({ key, variant: v, frame, sha256: hash, findings });
  }
  const file = path.join(OUT, `${t.pair}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ schema_version: 1, pair: t.pair, sha, captures, initial_js_gzip_bytes: initialJs }, null, 1)}\n`);
  const found = captures.flatMap((c) => c.findings.map((f) => `${t.pair} ${c.key}: ${f.code} ${f.detail}`));
  for (const line of found) console.log(line);
  // The index is part of this tooling, not a designed screen: a finding there is a broken pipeline.
  if (t.pair.startsWith('_preview/') && (found.length || !t.variants.length)) broken += 1;
}
await browser.close();
server.close();
fs.writeFileSync(path.join(OUT, `_shard-${shard}.json`), `${JSON.stringify({ schema_version: 1, sha, shard, shards, targets: targets.map((t) => t.pair), frames }, null, 1)}\n`);
console.log(`shard ${shard}/${shards}: ${targets.length} target(s), ${frames} frame(s)`);
process.exit(broken || !targets.length ? 1 : 0);
