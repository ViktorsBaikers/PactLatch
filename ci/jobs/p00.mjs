// The admission verdict of P00 (PRD 8.0 step 3, 9.4, AC-166). Actions only, after ci-required has passed.
// ci/jobs/p00.json names real runs on main; everything it says about GitHub is read back from GitHub. Without the record the verdict is BLOCKED.
// A record that does not hold fails the run. The verdict opens nothing by itself: product paths open in a later commit, on a P00 PASS in the history.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { github, sha256 } from '../../design/check.mjs';

const env = process.env;
const RECORD = 'ci/jobs/p00.json';
const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
const git = (...args) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};
const before = (a, b) => git('merge-base', '--is-ancestor', a, b) !== null;
const required = JSON.parse(fs.readFileSync(path.join(env.REPORT_DIR, 'ci-required.json'), 'utf8'));
const record = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : null;
const conditions = [];
const holds = (id, ok, note) => conditions.push({ id, ok: Boolean(ok), note });

async function load(run, name) {
  const dir = await api.artifact(run.run_id, name);
  return dir ? JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8')) : null;
}
// Run, attempt, commit, branch, workflow and repository must all be the recorded ones.
async function verified(run, conclusion) {
  const got = await api.run(run.run_id, run.run_attempt);
  return got?.head_sha === run.sha && got.head_branch === 'main' && got.path === '.github/workflows/ci.yml' && String(got.repository?.id) === env.GITHUB_REPOSITORY_ID && got.conclusion === conclusion;
}
const own = (x, run) => x?.sha === run.sha && x.run_id === run.run_id && x.run_attempt === run.run_attempt;

holds('this-commit', required.ok && required.sha === env.GITHUB_SHA && required.profile === 'design-accepted' && required.acceptance === 'PASS', 'ci-required passed for this commit and the owner approval of the design was verified again');
if (record) {
  const { design, red, green, resumed, host } = record;
  const handoff = git('log', '-1', '--format=%H', '--', 'design/handoff.json');
  const accepted = await load(design, 'ci-required');
  holds('design-accepted', design.sha === handoff && before(design.sha, red.sha) && await verified(design, 'success') && own(accepted, design) && accepted.acceptance === 'PASS', `commit B ${design.sha} passed in run ${design.run_id} before the bridge was sent`);
  const [failed, passed] = [await load(red, 'ci-proof'), await load(green, 'ci-proof')];
  const bridge = (x) => x?.checks.find((c) => c.id === 'bridge');
  holds('red', await verified(red, 'failure') && own(failed, red) && bridge(failed).exit_code === 1 && bridge(failed).failed_cases.length === 1 && bridge(failed).failed_cases[0] === red.case, `run ${red.run_id} failed for one reason: ${red.case}`);
  const summary = await load(green, 'ci-required');
  holds('green', before(red.sha, green.sha) && before(green.sha, env.GITHUB_SHA) && await verified(green, 'success') && own(passed, green) && own(summary, green) && summary.ok === true && bridge(passed).exit_code === 0 && bridge(passed).names.includes(red.case), `run ${green.run_id} passed on the correcting commit`);
  holds('test-unchanged', git('rev-parse', `${red.sha}:ci/jobs/bridge.test.mjs`) !== null && git('rev-parse', `${red.sha}:ci/jobs/bridge.test.mjs`) === git('rev-parse', `${green.sha}:ci/jobs/bridge.test.mjs`), 'the test that failed is, byte for byte, the test that passed');
  holds('resumed-once', resumed.request_id.length > 0 && git('log', '--format=%H', `--grep=^CI-Request: ${resumed.request_id}$`, 'HEAD')?.split('\n').join() === resumed.sha, `after the interruption request ${resumed.request_id} still has one commit on main`);
  const transcript = fs.readFileSync(host.transcript, 'utf8');
  const [head, output] = transcript.split('--- OUTPUT ---\n');
  const imported = JSON.parse(output.split('\n--- END OUTPUT ---')[0]);
  const line = (key) => new RegExp(`^${key}: (.*)$`, 'm').exec(transcript)?.[1];
  const body = transcript.slice(0, transcript.indexOf('TRANSCRIPT_SHA256: '));
  holds('devrites-import', head.startsWith('DEVRITES-GATE-TRANSCRIPT v2') && line('RESULT') === 'pass' && line('EXIT') === '0' && line('TRANSCRIPT_SHA256') === sha256(body) && imported.status === 'success' && imported.head_sha === green.sha
    && imported.run_id === green.run_id && imported.devrites.candidate_sha256 === line('CANDIDATE_BEFORE') && line('CANDIDATE_BEFORE') === line('CANDIDATE_AFTER'), `DevRites ${imported.devrites?.engine} recorded run ${green.run_id} itself through gates run; the transcript was made on the host and is checked here for consistency with GitHub`);
}
const broken = conditions.filter((c) => !c.ok);
const verdict = broken.length ? 'FAIL' : record ? 'PASS' : 'BLOCKED';
const result = { schema_version: 1, package: 'P00', sha: env.GITHUB_SHA, run_id: Number(env.GITHUB_RUN_ID), run_attempt: Number(env.GITHUB_RUN_ATTEMPT), verdict, missing: record ? [] : [`${RECORD}: the recorded RED, GREEN, resumed run and DevRites import`], conditions, record };
fs.writeFileSync(path.join(env.REPORT_DIR, 'p00-admission.json'), `${JSON.stringify(result, null, 1)}\n`);
fs.appendFileSync(env.GITHUB_STEP_SUMMARY, [`## P00 · ${verdict}`, '', '| Condition | Holds | |', '|---|---|---|', ...conditions.map((c) => `| ${c.id} | ${c.ok ? 'yes' : 'NO'} | ${c.note} |`), ...result.missing.map((m) => `\nMissing: ${m}`), ''].join('\n'));
for (const c of conditions) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.id}: ${c.note}`);
console.log(`P00 ${verdict}`);
process.exit(broken.length ? 1 : 0);
