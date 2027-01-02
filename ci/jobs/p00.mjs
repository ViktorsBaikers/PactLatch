// The admission verdict of P00 (PRD 8.0 step 3, 9.4, AC-166). Actions only, after ci-required has passed.
// ci/jobs/p00.json names real runs on main; everything it says about GitHub is read back from GitHub.
// PASS: all of it holds. BLOCKED: no record yet, or its evidence has expired. FAIL, which fails the run: the record claims something that is not so.
// The verdict opens nothing by itself: product paths open in a later commit, on a P00 PASS in the history.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { github, sha256 } from '../../design/check.mjs';

const RECORD = 'ci/jobs/p00.json';
const CI = '.github/workflows/ci.yml';
const TEST = 'ci/jobs/bridge.test.mjs';
const COMMAND = /^ci\/bridge evidence --slice [A-Z0-9-]+ --ac AC-[0-9]{3} --workspace [a-z0-9-]+$/;

// git(...args) gives trimmed text or null; run(id, attempt) a run of the API or null; load(run, name) the JSON of an artifact or null.
export async function judge({ sha, repositoryId, required, record, transcript, git, run, load }) {
  const conditions = [];
  const missing = [];
  const holds = (id, ok, note) => conditions.push({ id, ok: Boolean(ok), note });
  const before = (a, b) => git('merge-base', '--is-ancestor', a, b) !== null;
  const own = (x, of) => x?.sha === of.sha && x.run_id === of.run_id && x.run_attempt === of.run_attempt;
  // Run, attempt, commit, branch, workflow and repository are the recorded ones, and no earlier attempt was red.
  const verified = async (of, conclusion) => {
    const got = await run(of.run_id, of.run_attempt);
    const first = of.run_attempt === 1 || (await run(of.run_id, 1))?.conclusion !== 'failure';
    return first && got?.head_sha === of.sha && got.head_branch === 'main' && got.path === CI && got.repository?.id === repositoryId && got.conclusion === conclusion;
  };
  if (required.profile !== 'design-accepted') return { verdict: 'NOT_APPLICABLE', missing: [`P00 is judged on a push after commit B, not under ${required.profile}`], conditions };
  holds('this-commit', required.ok && required.sha === sha && required.acceptance === 'PASS', 'ci-required passed for this commit and the owner approval of the design was verified again');
  if (!record) missing.push(`${RECORD}: the recorded RED, GREEN, recovery and DevRites import`);
  else {
    const { design, red, green, recovery } = record;
    const files = { accepted: [design, 'ci-required'], failed: [red, 'ci-proof'], passed: [green, 'ci-proof'], summary: [green, 'ci-required'], resumed: [recovery.resumed, 'ci-required'] };
    const got = {};
    for (const [key, [of, name]] of Object.entries(files)) {
      got[key] = await load(of, name);
      if (!got[key]) missing.push(`${name} of run ${of.run_id} is gone; restore a checkable copy or repeat the evidence`);
    }
    const there = (key, test) => !got[key] || test(got[key]);
    const bridge = (x) => x.checks.find((c) => c.id === 'bridge');
    holds('design-accepted', design.sha === git('log', '-1', '--format=%H', '--', 'design/handoff.json') && before(design.sha, red.sha) && await verified(design, 'success') && there('accepted', (x) => own(x, design) && x.acceptance === 'PASS'), `commit B ${design.sha} passed in run ${design.run_id} before the bridge was sent`);
    holds('red', await verified(red, 'failure') && there('failed', (x) => own(x, red) && bridge(x).exit_code === 1 && bridge(x).failed_cases.length === 1 && bridge(x).failed_cases[0] === red.case), `run ${red.run_id} failed for one reason: ${red.case}`);
    holds('green', before(red.sha, green.sha) && before(green.sha, sha) && await verified(green, 'success') && there('passed', (x) => own(x, green) && bridge(x).exit_code === 0 && bridge(x).names.includes(red.case)) && there('summary', (x) => own(x, green) && x.ok === true), `run ${green.run_id} passed on the correcting commit`);
    const test = git('rev-parse', `${red.sha}:${TEST}`);
    holds('test-unchanged', test !== null && test === git('rev-parse', `${green.sha}:${TEST}`), 'the test that failed is, byte for byte, the test that passed');

    const { interrupted, resumed } = recovery;
    const sent = (git('diff', '--name-only', '--no-renames', `${interrupted.sha}^`, interrupted.sha) ?? '').split('\n').filter(Boolean);
    const request = git('log', '-1', '--format=%(trailers:key=CI-Request,valueonly)', interrupted.sha);
    holds('recovery', await verified(recovery.interrupted, 'cancelled') && await verified(recovery.resumed, 'success') && there('resumed', (x) => own(x, resumed) && x.ok === true)
      && interrupted.sha !== resumed.sha && before(interrupted.sha, resumed.sha) && before(resumed.sha, sha) && sent.length > 0
      && sent.every((f) => git('rev-parse', `${interrupted.sha}:${f}`) === git('rev-parse', `${resumed.sha}:${f}`))
      && Boolean(request) && git('log', '--format=%H', `--grep=^CI-Request: ${request}$`, sha) === interrupted.sha, `run ${interrupted.run_id} was cancelled; the slice went on under run ${resumed.run_id} with the same files and without a second commit`);

    const line = (key) => new RegExp(`^${key}: (.*)$`, 'm').exec(transcript)?.[1] ?? '';
    let out = null;
    try {
      out = JSON.parse(transcript.split('--- OUTPUT ---\n')[1].split('\n--- END OUTPUT ---')[0]);
    } catch {
      // The condition below reports it.
    }
    holds('devrites-import', transcript.startsWith('DEVRITES-GATE-TRANSCRIPT v2\n') && COMMAND.test(line('COMMAND')) && line('RESULT') === 'pass' && line('EXIT') === '0'
      && line('TRANSCRIPT_SHA256') === sha256(transcript.slice(0, transcript.indexOf('TRANSCRIPT_SHA256: '))) && !/\/home\/|\/Users\//.test(transcript)
      && out?.operation === 'evidence' && out.status === 'success' && out.repository_id === repositoryId && out.head_sha === resumed.sha && out.rebound_from === interrupted.sha && out.run_id === resumed.run_id && out.run_attempt === resumed.run_attempt
      && out.tree_digest === git('rev-parse', `${resumed.sha}^{tree}`) && line('COMMAND').includes(` --slice ${out.slice_id} --ac ${out.ac_ids.join()} `) && out.devrites?.engine === 'v7.5.0'
      && out.devrites.candidate_sha256 === line('CANDIDATE_BEFORE') && line('CANDIDATE_BEFORE') === line('CANDIDATE_AFTER'), `devrites-engine gates run recorded run ${resumed.run_id} for the resumed slice. The transcript was made on the host: CI checks it against GitHub and Git, it cannot prove who ran the command`);
  }
  return { verdict: conditions.some((c) => !c.ok) ? 'FAIL' : missing.length ? 'BLOCKED' : 'PASS', missing, conditions };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const env = process.env;
  const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
  const record = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : null;
  const result = await judge({
    sha: env.GITHUB_SHA, repositoryId: Number(env.GITHUB_REPOSITORY_ID), record, required: JSON.parse(fs.readFileSync(path.join(env.REPORT_DIR, 'ci-required.json'), 'utf8')),
    transcript: record ? fs.readFileSync(record.transcript, 'utf8') : '',
    git: (...args) => {
      try {
        return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      } catch {
        return null;
      }
    },
    run: (id, attempt) => api.run(id, attempt),
    load: async (of, name) => {
      const dir = await api.artifact(of.run_id, name);
      return dir ? JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8')) : null;
    },
  });
  fs.writeFileSync(path.join(env.REPORT_DIR, 'p00-admission.json'), `${JSON.stringify({ schema_version: 1, package: 'P00', sha: env.GITHUB_SHA, run_id: Number(env.GITHUB_RUN_ID), run_attempt: Number(env.GITHUB_RUN_ATTEMPT), ...result, record }, null, 1)}\n`);
  fs.appendFileSync(env.GITHUB_STEP_SUMMARY, [`## P00 · ${result.verdict}`, '', '| Condition | Holds | |', '|---|---|---|', ...result.conditions.map((c) => `| ${c.id} | ${c.ok ? 'yes' : 'NO'} | ${c.note} |`), ...result.missing.map((m) => `\nMissing: ${m}`), ''].join('\n'));
  for (const c of result.conditions) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.id}: ${c.note}`);
  for (const m of result.missing) console.log(`missing ${m}`);
  console.log(`P00 ${result.verdict}`);
  process.exit(result.verdict === 'FAIL' ? 1 : 0);
}
