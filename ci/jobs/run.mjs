// Runs every script of the registry on the checked commit (GREEN) and again on copies with one guard taken out (RED). Actions only.
// A control counts only when its script ran to the end and the named case is among the failed ones; a broken copy is not a RED.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const env = process.env;
const ROOT = process.cwd();
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'control-'));
const registry = JSON.parse(fs.readFileSync('ci/jobs/registry.json', 'utf8'));
fs.mkdirSync(env.REPORT_DIR, { recursive: true });

async function execute(script, root, out) {
  const file = path.join(temp(), 'report.json');
  const started = Date.now();
  const child = spawn(process.execPath, [script], { env: { ...env, ROOT: root, REPORT: file, ...(out ? { OUT: env.REPORT_DIR } : {}) }, timeout: 240_000 });
  let text = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => { text += chunk; });
  const exit = await new Promise((done) => child.on('close', (code) => done(code ?? 128)));
  const found = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { names: [], failed: [] };
  return { exit_code: exit, seconds: Math.round((Date.now() - started) / 1000), names: found.names, failed_cases: found.failed.map((f) => f.name), stdout_sha256: createHash('sha256').update(text).digest('hex'), stdout: text.slice(-12_000) };
}

async function control(script, c) {
  const root = temp();
  execFileSync('tar', ['-x', '-C', root], { input: execFileSync('git', ['archive', 'HEAD'], { maxBuffer: 256 << 20 }) });
  const file = path.join(root, c.file);
  const parts = fs.readFileSync(file, 'utf8').split(c.find);
  if (parts.length !== 2) return { id: c.id, expect: c.expect, ok: false, exit_code: null, reason: `the text to change occurs ${parts.length - 1} times` };
  fs.writeFileSync(file, parts.join(c.replace));
  const r = await execute(script, root);
  fs.rmSync(root, { recursive: true });
  const ok = r.exit_code === 1 && r.names.length > 0 && r.failed_cases.includes(c.expect);
  return { id: c.id, expect: c.expect, ok, exit_code: r.exit_code, seconds: r.seconds, failed_cases: r.failed_cases, stdout_sha256: r.stdout_sha256, ...(ok ? {} : { stdout: r.stdout }) };
}

// Four runner cores; every job of the queue is a process of its own with its own folders.
async function pool(jobs, size) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < jobs.length) {
      const i = next;
      next += 1;
      results[i] = await jobs[i]();
    }
  }));
  return results;
}

const scripts = registry.checks.filter((c) => c.script);
const queue = scripts.flatMap((c) => [() => execute(c.script, ROOT, true), ...c.controls.map((x) => () => control(c.script, x))]);
const results = await pool(queue, 4);
const checks = registry.checks.map((c) => {
  const { id, slices, ac_ids, partial } = c;
  if (!c.script) return { id, slices, ac_ids, ...(c.admission ? { admission: true } : { required_check: c.required_check }) };
  const [green, ...controls] = results.splice(0, 1 + c.controls.length);
  return { id, slices, ac_ids, partial, command: `node ${c.script}`, cases: green.names.length, ...green, controls };
});
const good = (c) => c.required_check || c.admission || (c.exit_code === 0 && c.cases > 0 && c.controls.length > 0 && c.controls.every((x) => x.ok));
const proof = {
  schema_version: 1, sha: env.GITHUB_SHA, tree: git('rev-parse', 'HEAD^{tree}'), run_id: Number(env.GITHUB_RUN_ID), run_attempt: Number(env.GITHUB_RUN_ATTEMPT), job: env.GITHUB_JOB,
  runner: { os: env.RUNNER_OS, arch: env.RUNNER_ARCH, image: env.ImageVersion, environment: env.RUNNER_ENVIRONMENT, node: process.version }, ok: checks.length > 0 && checks.every(good), checks,
};
fs.writeFileSync(path.join(env.REPORT_DIR, 'ci-proof.json'), `${JSON.stringify(proof, null, 1)}\n`);
const lines = ['## Bridge and P00 checks', '', '| Check | Exit | Cases | Failed | Controls that failed as named |', '|---|--:|--:|---|--:|'];
for (const c of checks.filter((x) => x.command)) {
  console.log(`\n$ ${c.command}\n${c.stdout}\nexit ${c.exit_code}`);
  for (const x of c.controls) console.log(`control ${x.id}: exit ${x.exit_code}, ${x.ok ? 'RED as named' : `NOT PROVEN ${x.reason ?? `failed: ${x.failed_cases.join('; ')}\n${x.stdout}`}`}`);
  lines.push(`| ${c.id} | ${c.exit_code} | ${c.cases} | ${c.failed_cases.join('; ') || 'none'} | ${c.controls.filter((x) => x.ok).length} of ${c.controls.length} |`);
}
fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
process.exit(proof.ok ? 0 : 1);
