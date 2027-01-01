// Remote Hallmark adapter (PRD 1.4, M00): preflight, the detector's static and render tiers for the first screen
// and for the full page, declared theme requests, and results the report job imports. CI only.
// Every argument comes from design/checks/hallmark.json, which is checked against its schema; nothing reaches a shell.
import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { hallmarkTargets, spread, validate, walk } from '../check.mjs';
import { serve } from './serve.mjs';

const run = promisify(execFile);
const { ROOT, DIST, OUT, SHOTS, TOOL, SELECTION, SHARD = '1/1', RUNNER_TEMP, GITHUB_SHA: sha = '' } = process.env;
const [shard, shards] = SHARD.split('/').map(Number);
const checks = path.join(ROOT, 'design/checks');
const out = path.join(OUT, '_hallmark');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const quiet = (fn) => {
  try {
    return fn();
  } catch {
    return null;
  }
};
const write = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 1)}\n`);
};
const started = Date.now();
const cfg = readJson(path.join(checks, 'hallmark.json'));
const scripts = path.join(TOOL, cfg.tool?.scripts ?? '');

// Preflight: the exact tool, the exact browser driver, a browser and a built preview, or nothing runs.
const problems = validate(readJson(path.join(checks, 'schemas/hallmark.schema.json')), cfg).slice(0, 5).map((e) => `hallmark.json ${e}`);
const need = (ok, message) => ok || problems.push(message);
const revision = quiet(() => execFileSync('git', ['-C', TOOL, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim());
const driver = quiet(() => readJson(path.join(checks, 'node_modules/puppeteer-core/package.json')).version);
const chrome = chromium.executablePath();
need(revision === cfg.tool?.revision, `the tool checkout is at ${revision}, the pinned revision is ${cfg.tool?.revision}`);
for (const name of ['sloplint.mjs', 'sloplint-render.mjs', 'theme.mjs']) need(fs.existsSync(path.join(scripts, name)), `${name} is missing from the tool`);
need(driver === cfg.browser?.version, `puppeteer-core is ${driver}, the pinned version is ${cfg.browser?.version}`);
need(fs.existsSync(chrome), `there is no browser at ${chrome}`);
need(fs.existsSync(path.join(DIST, 'index.html')), 'the preview is not built');
const preflight = { ok: problems.length === 0, problems, tool_version: quiet(() => readJson(path.join(TOOL, 'package.json')).version), driver, node: process.version };
const finish = (extra, code) => {
  write(path.join(out, `_shard-${shard}.json`), { schema_version: 1, sha, shard, shards, revision, preflight, seconds: Math.round((Date.now() - started) / 1000), ...extra });
  process.exit(code);
};
if (!preflight.ok) {
  for (const p of problems) console.error(`BLOCKED: ${p}`);
  finish({ targets: [], runs: 0, bytes: 0 }, 1);
}

const inv = readJson(path.join(ROOT, 'design/inventory.json'));
const reg = readJson(path.join(checks, 'coverage.json'));
const states = 'design/preview/src/states';
const take = new Set(readJson(SELECTION).capture);
const all = hallmarkTargets({ root: ROOT, files: walk(path.join(ROOT, states)).map((f) => `${states}/${f}`), reg, inv, cfg }).filter((t) => take.has(t.pair));
const place = spread(all, shards, (t) => t.stages.length);
const targets = all.filter((t) => place.get(t.pair) === shard);
const { origin, close } = await serve(DIST);
// The tool gets a browser, a driver and nothing else from this job's environment.
const env = { PATH: process.env.PATH, HOME: process.env.HOME, CHROME_PATH: chrome, HALLMARK_PUPPETEER: checks, NO_COLOR: '1' };
const tool = (script, args, cwd) => run(process.execPath, [path.join(scripts, script), ...args], { cwd, env, timeout: 240000, maxBuffer: 64 << 20 });
const clip = (value) => String(value ?? '').split(ROOT).join('.').split(origin).join('').slice(0, 300);
let runs = 0;
let bytes = 0;
let failed = 0;

// The detector mostly waits for its own browser, so a core carries two.
const queue = [...targets];
const workers = Number(process.env.WORKERS) || 2 * os.availableParallelism();
const read = async (t) => {
  const stages = {};
  for (const stage of t.stages) {
    const cwd = fs.mkdtempSync(path.join(RUNNER_TEMP, 'hallmark-'));
    const args = [...t.sources.map((s) => path.join(ROOT, s)), '--scope', t.scope, '--stage', stage, '--json', '--url', `${origin}${t.url}`];
    if (cfg.genre) args.push('--genre', cfg.genre);
    const began = Date.now();
    let result;
    try {
      // Exit 1 means the detector found something; it still printed its report.
      const done = await tool('sloplint.mjs', args, cwd).catch((error) => (error.code === 1 && error.stdout ? error : Promise.reject(error)));
      const report = JSON.parse(done.stdout.slice(done.stdout.indexOf('{')));
      result = {
        render: report.summary.render,
        summary: report.summary,
        findings: report.findings.map((f) => ({ grade: f.grade, gate: String(f.gate), file: clip(f.file), line: f.line ?? null, evidence: clip(f.evidence), fix: clip(f.fix) })),
      };
    } catch (error) {
      failed += 1;
      result = { render: `error: ${clip(error.stderr || error.message)}`, findings: [] };
      console.error(`${t.pair} ${stage}: ${result.render}`);
    }
    const shots = path.join(cwd, '.hallmark', 'shots');
    result.shots = walk(shots).map((f) => {
      const to = path.join(SHOTS, t.pair, stage, f);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(shots, f), to);
      bytes += fs.statSync(to).size;
      return f;
    });
    result.seconds = Math.round((Date.now() - began) / 1000);
    stages[stage] = result;
    runs += 1;
    const count = (grade) => result.findings.filter((f) => f.grade === grade).length;
    console.log(`${t.pair} ${stage} (${t.scope}): render ${result.render}, ${count('FAIL')} Floor, ${count('REFLEX')} Reflex, ${count('WARN')} judged, ${result.shots.length} shot(s), ${result.seconds} s`);
  }
  write(path.join(out, `${t.pair}.json`), { schema_version: 1, pair: t.pair, sha, revision, scope: t.scope, stages });
};
await Promise.all(Array.from({ length: workers }, async () => {
  for (let t = queue.shift(); t; t = queue.shift()) await read(t);
}));
close();

// Theme requests are declared in hallmark.json and answered here, on the first shard only. An agent reads the answer from the run.
const log = path.join(ROOT, '.hallmark/log.json');
const OPS = {
  list: () => ['list'],
  deal: (r) => ['deal', '--genre', r.genre, '--prompt', r.prompt, '--n', String(r.n ?? 3), '--reroll', String(r.reroll ?? 0), '--log', log, '--json'],
  check: (r) => ['check', ...(r.axes ? ['--axes', r.axes] : []), ...(r.face ? ['--face', r.face] : []), ...(r.hue === undefined ? [] : ['--hue', String(r.hue)]), '--log', log],
  validate: (r) => ['validate', ...r.files.map((f) => path.join(ROOT, f))],
};
if (shard === 1) {
  const answers = [];
  for (const r of cfg.requests) {
    const cwd = fs.mkdtempSync(path.join(RUNNER_TEMP, 'hallmark-'));
    const done = await tool('theme.mjs', OPS[r.op](r), cwd).then((x) => ({ ...x, code: 0 }), (error) => error);
    if (done.code !== 0) failed += 1;
    answers.push({ id: r.id, op: r.op, exit: done.code ?? null, stdout: String(done.stdout ?? '').slice(0, 20000), stderr: clip(done.stderr || done.message) });
    console.log(`request ${r.id} (${r.op}): exit ${done.code ?? 'none'}`);
  }
  write(path.join(out, '_requests.json'), { schema_version: 1, sha, revision, answers });
}
console.log(`hallmark shard ${shard}/${shards}: ${targets.length} target(s), ${runs} run(s), ${failed} failed, ${bytes} bytes of shots`);
finish({ targets: targets.map((t) => t.pair), runs, bytes }, failed ? 1 : 0);
