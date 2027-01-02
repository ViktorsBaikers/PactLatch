// The admission verdict on records that are true, false and incomplete. Git and GitHub are plain functions here. Actions only.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { report } from './report.mjs';

const { judge } = await import(pathToFileURL(path.join(process.env.ROOT, 'ci/jobs/p00.mjs')));
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const ORDER = ['b', 'red', 'green', 'cut', 'next', 'head'];
const id = (name) => sha256(name).slice(0, 40);
const of = (name) => ({ sha: id(name), run_id: ORDER.indexOf(name) + 1, run_attempt: 1 });
const CASE = 'the case';
const DIGEST = 'e'.repeat(64);

function facts() {
  const sign = (x) => {
    const body = ['DEVRITES-GATE-TRANSCRIPT v2', `COMMAND: ${x.command}`, `CANDIDATE_BEFORE: ${x.candidate}`, `CANDIDATE_AFTER: ${x.candidate}`, 'EXIT: 0', `RESULT: ${x.result}`, '--- OUTPUT ---', JSON.stringify(x.out), '', '--- END OUTPUT ---', ''].join('\n');
    return `${body}TRANSCRIPT_SHA256: ${sha256(body)}\n`;
  };
  const f = {
    sha: id('head'), repositoryId: 1, required: { ok: true, sha: id('head'), profile: 'design-accepted', acceptance: 'PASS' },
    record: { design: of('b'), red: { ...of('red'), case: CASE }, green: of('green'), recovery: { interrupted: of('cut'), resumed: of('next') }, transcript: 'x' },
    runs: Object.fromEntries(ORDER.map((name) => [of(name).run_id, { head_sha: id(name), head_branch: 'main', path: '.github/workflows/ci.yml', repository: { id: 1 }, conclusion: { red: 'failure', cut: 'cancelled' }[name] ?? 'success' }])),
    artifacts: {
      '1/ci-required': { ...of('b'), ok: true, acceptance: 'PASS' },
      '2/ci-proof': { ...of('red'), checks: [{ id: 'bridge', exit_code: 1, failed_cases: [CASE] }] },
      '3/ci-proof': { ...of('green'), checks: [{ id: 'bridge', exit_code: 0, failed_cases: [], names: [CASE] }] },
      '3/ci-required': { ...of('green'), ok: true },
      '5/ci-required': { ...of('next'), ok: true },
    },
    blobs: {}, requests: [id('cut')],
    import: {
      command: 'ci/bridge evidence --slice S-1 --ac AC-089 --workspace demo', candidate: DIGEST, result: 'pass',
      out: { operation: 'evidence', status: 'success', repository_id: 1, ...of('next'), head_sha: id('next'), rebound_from: id('cut'), tree_digest: 'tree', slice_id: 'S-1', ac_ids: ['AC-089'], devrites: { engine: 'v7.5.0', candidate_sha256: DIGEST } },
    },
  };
  f.verdict = async () => {
    const result = await judge({
      ...f, transcript: f.raw ?? sign(f.import), run: async (run) => f.runs[run] ?? null, load: async (x, name) => f.artifacts[`${x.run_id}/${name}`] ?? null,
      git: (...args) => {
        if (args[0] === 'merge-base') return ORDER.findIndex((n) => id(n) === args[2]) <= ORDER.findIndex((n) => id(n) === args[3]) ? '' : null;
        if (args[0] === 'diff') return 'one.mjs';
        if (args[0] === 'rev-parse') return args[1].endsWith('^{tree}') ? 'tree' : f.blobs[args[1]] ?? 'blob';
        if (args.includes('design/handoff.json')) return id('b');
        return args.some((a) => a.includes('trailers')) ? 'req-one' : f.requests.join('\n');
      },
    });
    return [result.verdict, ...result.conditions.filter((c) => !c.ok).map((c) => c.id)];
  };
  return f;
}
const rejects = async (condition, ...changes) => {
  for (const change of changes) {
    const f = facts();
    change(f);
    assert.deepEqual(await f.verdict(), ['FAIL', condition], String(change));
  }
};

await report({
  'p00: a record that holds is a PASS': async () => assert.deepEqual(await facts().verdict(), ['PASS']),
  'p00: without a record, or with expired evidence, the verdict is BLOCKED and the run stays green': async () => {
    const none = facts();
    none.record = null;
    assert.deepEqual(await none.verdict(), ['BLOCKED']);
    for (const key of Object.keys(facts().artifacts)) {
      const f = facts();
      delete f.artifacts[key];
      assert.deepEqual(await f.verdict(), ['BLOCKED'], key);
    }
  },
  'p00: a candidate run is not judged': async () => {
    const f = facts();
    f.required.profile = 'candidate';
    assert.deepEqual(await f.verdict(), ['NOT_APPLICABLE']);
  },
  'p00: a commit without a pass of its own or of the design is rejected': async () => {
    await rejects('this-commit', (f) => { f.required.ok = false; }, (f) => { f.required.acceptance = 'BLOCKED'; }, (f) => { f.required.sha = id('b'); });
    await rejects('design-accepted', (f) => { f.artifacts['1/ci-required'].acceptance = 'BLOCKED'; }, (f) => { f.runs[1].conclusion = 'failure'; });
  },
  'p00: a RED that GitHub does not show as failed is rejected': () => rejects('red', (f) => { f.runs[2].conclusion = 'success'; }),
  'p00: a RED for another or for several reasons is rejected': () => rejects('red', (f) => { f.artifacts['2/ci-proof'].checks[0].failed_cases = ['another']; }, (f) => { f.artifacts['2/ci-proof'].checks[0].failed_cases.push('another'); }, (f) => { f.runs[2].head_sha = id('b'); }),
  'p00: a GREEN that is red or lacks the case, and a weakened test, are rejected': async () => {
    await rejects('green', (f) => { f.runs[3].conclusion = 'failure'; }, (f) => { f.artifacts['3/ci-proof'].checks[0].names = []; }, (f) => { f.runs[3].repository.id = 2; });
    await rejects('test-unchanged', (f) => { f.blobs[`${id('green')}:ci/jobs/bridge.test.mjs`] = 'weaker'; });
  },
  'p00: a recovery without an interrupted run is rejected': () => rejects('recovery', (f) => { f.runs[4].conclusion = 'success'; }),
  'p00: a recovery with other files or a second commit is rejected': () => rejects('recovery', (f) => { f.blobs[`${id('next')}:one.mjs`] = 'other'; }, (f) => { f.requests.push(id('next')); }),
  'p00: a transcript of another command, run, tree or engine is rejected': () => rejects('devrites-import',
    (f) => { f.import.command = 'cat saved.json'; }, (f) => { f.import.command = `cat saved.json; ${f.import.command}`; }, (f) => { f.import.out.run_id = 3; }, (f) => { f.import.out.tree_digest = 'other'; }, (f) => { f.import.out.devrites.engine = 'v8.0.0'; },
    (f) => { f.import.out.rebound_from = undefined; }, (f) => { f.import.out.status = 'failed'; }, (f) => { f.import.out.devrites.candidate_sha256 = 'f'.repeat(64); }, (f) => { f.import.result = 'fail'; }, (f) => { f.import.out.note = '/home/someone/'; }, (f) => { f.raw = 'nothing'; }),
});
