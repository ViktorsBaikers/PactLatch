// The bridge against real Git repositories in a temp folder and a GitHub API made of plain objects. Actions only.
// ROOT is the tree whose ci/bridge is under test: the candidate, or a copy with one guard taken out.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { report } from './report.mjs';

const ROOT = process.env.ROOT;
const { main, gitPush } = createRequire(import.meta.url)(path.join(ROOT, 'ci/bridge'));
const REPO = 'example/kit';
const URL_OF = `https://github.com/${REPO}.git`;
const CI = '.github/workflows/ci.yml';
const OTHER = 'd'.repeat(40);
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const temp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `${name}-`));
const POLICY = {
  repository: REPO, repository_id: 1, profile: 'design-in-progress', required_checks: ['plan', 'bridge'],
  allowed_paths: ['*.md', 'design/', '.github/workflows/ci.yml'], after_acceptance_paths: ['ci/bridge', 'ci/jobs/', '.devrites/'],
};

function zipOf(name, value) {
  const dir = temp('zip');
  fs.writeFileSync(path.join(dir, name), typeof value === 'string' ? value : JSON.stringify(value));
  execFileSync('zip', ['-q', '-j', path.join(dir, 'a.zip'), path.join(dir, name)]);
  return fs.readFileSync(path.join(dir, 'a.zip'));
}

function world() {
  const base = temp('bridge-test');
  const origin = path.join(base, 'origin.git');
  const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=Seed', '-c', 'user.email=seed@example.invalid', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const write = (cwd, file, text) => {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    fs.writeFileSync(path.join(cwd, file), text);
  };
  const clone = (name) => {
    const dir = path.join(base, name);
    git(base, 'clone', '-q', origin, dir);
    git(dir, 'config', 'remote.origin.url', URL_OF);
    git(dir, 'config', `url.${origin}.insteadOf`, URL_OF);
    git(dir, 'config', 'user.name', 'Owner');
    git(dir, 'config', 'user.email', 'private@example.invalid');
    return dir;
  };
  git(base, 'init', '-q', '--bare', '-b', 'main', origin);
  const seed = path.join(base, 'seed');
  git(base, 'init', '-q', '-b', 'main', seed);
  for (const [file, text] of Object.entries({
    'design/checks/policy.json': JSON.stringify(POLICY), 'design/handoff.json': '{}', 'design/tokens.json': '{}', 'design/sources.sha256': `${'0'.repeat(64)}  PRD.md\n`,
    'ci/jobs/one.mjs': 'one\n', 'ci/jobs/two.mjs': 'two\n', 'README.md': 'readme\n', [CI]: 'name: ci\n',
  })) write(seed, file, text);
  git(seed, 'add', '-A');
  git(seed, 'commit', '-q', '-m', 'seed');
  git(seed, 'push', '-q', origin, 'main');
  const local = clone('local');

  const w = { base, local, git: (...args) => git(local, ...args), write: (file, text) => write(local, file, text), parent: git(local, 'rev-parse', 'HEAD') };
  const hub = { repo: { id: 1, archived: false, permissions: { push: true } }, scopes: 'repo, workflow', rules: [], actions: true, runs: [], artifacts: {}, zips: {}, dispatches: [], down: 0, refuse: null, dispatchStatus: 204 };
  let serial = 100;
  const api = {
    call: async (method, route, body) => {
      if (hub.down > 0) {
        hub.down -= 1;
        throw Object.assign(new Error('GitHub API cannot be reached'), { transient: true, after: 0 });
      }
      const ok = (json) => ({ status: 200, json, scopes: hub.scopes });
      if (hub.refuse?.test(route)) return { status: 403, json: null, scopes: null };
      if (method === 'POST') {
        hub.dispatches.push(body);
        hub.onDispatch?.(body);
        return { status: hub.dispatchStatus, json: null, scopes: hub.scopes };
      }
      if (route === '/user') return ok({ id: 7, login: 'owner' });
      const rest = route.slice(`/repos/${REPO}`.length);
      const at = (re) => re.exec(rest);
      if (rest === '') return ok(hub.repo);
      if (rest === '/actions/permissions') return ok({ enabled: hub.actions });
      if (rest === '/rules/branches/main') return ok(hub.rules);
      if (rest === '/actions/workflows/ci.yml') return ok({ state: 'active' });
      if (at(/^\/actions\/workflows\/ci\.yml\/runs/)) return ok({ workflow_runs: hub.runs });
      let m = at(/^\/compare\/(\w+)\.\.\.(\w+)$/);
      if (m) return ok({ files: git(seed, 'diff', '--name-only', m[1], m[2]).split('\n').map((filename) => ({ filename })) });
      m = at(/^\/actions\/runs\/(\d+)\/attempts\/(\d+)(\/jobs)?/);
      if (m) {
        const run = hub.runs.find((r) => r.id === Number(m[1]));
        const attempt = run.history?.[m[2]] ?? run;
        return ok(m[3] ? { total_count: attempt.jobs.length, jobs: attempt.jobs } : attempt);
      }
      m = at(/^\/actions\/runs\/(\d+)\/artifacts.*name=(.+)$/);
      if (m) return ok({ artifacts: hub.artifacts[m[1]]?.[m[2]] ?? [] });
      return { status: 404, json: null, scopes: null };
    },
    zip: async (route) => hub.zips[/artifacts\/(\d+)\/zip/.exec(route)[1]],
  };
  // A finished run with the evidence a real one leaves; `change` breaks one part of it.
  const finish = (sha, change = () => {}) => {
    const id = (serial += 1);
    const run = {
      id, run_attempt: 1, head_sha: sha, head_branch: 'main', event: 'push', path: CI, status: 'completed', conclusion: 'success', created_at: new Date(w.clock).toISOString(), html_url: `https://github.com/${REPO}/actions/runs/${id}`, repository: { id: 1 },
      jobs: [{ id: 1, name: 'bridge', conclusion: 'success', steps: [] }, { id: 2, name: 'ci-required', conclusion: 'success', steps: [] }],
    };
    const required = { sha, run_id: id, run_attempt: 1, profile: 'design-accepted', ok: true, checks: [{ id: 'plan', ok: true }, { id: 'bridge', ok: true }] };
    const proof = {
      sha, run_id: id, run_attempt: 1, tree: w.git('rev-parse', `${sha}^{tree}`), ok: true,
      checks: [{ id: 'unit', slices: ['SLICE-001'], ac_ids: ['AC-166'], command: 'node ci/jobs/unit.mjs', exit_code: 0, cases: 3, failed_cases: [], controls: [{ id: 'guard', exit_code: 1, ok: true }] }, { id: 'rules', slices: ['SLICE-001'], ac_ids: ['AC-089'], required_check: 'plan' }],
    };
    const admission = { sha, run_id: id, run_attempt: 1, verdict: 'PASS' };
    const x = { run, required, proof, admission, drop: [], expire: [], corrupt: [] };
    change(x);
    hub.runs.push(run);
    hub.artifacts[id] = {};
    for (const [name, value] of Object.entries({ 'ci-required': x.required, 'ci-proof': x.proof, 'p00-admission': x.admission })) {
      if (x.drop.includes(name)) continue;
      const artifactId = (serial += 1);
      hub.zips[artifactId] = zipOf(`${name}.json`, value);
      hub.artifacts[id][name] = [{ id: artifactId, name, expired: x.expire.includes(name), expires_at: null, digest: `sha256:${x.corrupt.includes(name) ? '0'.repeat(64) : sha256(hub.zips[artifactId])}`, workflow_run: { head_sha: run.head_sha } }];
    }
    return run;
  };
  Object.assign(w, {
    hub, finish, clock: Date.now(), clone,
    run: async (...args) => {
      const out = await main(args, { cwd: w.local, api, now: () => (w.clock += 1), sleep: async (ms) => { w.clock += ms; w.onSleep?.(); }, push: w.push ?? gitPush });
      return { ...out, status: out.result?.status, reason: out.result?.reason?.code };
    },
    remote: () => git(origin, 'rev-parse', 'main'),
    count: () => Number(git(origin, 'rev-list', '--count', 'main')),
    other: (file, text) => {
      git(seed, 'pull', '-q', origin, 'main');
      write(seed, file, text);
      git(seed, 'add', '-A');
      git(seed, 'commit', '-q', '-m', 'another author');
      git(seed, 'push', '-q', origin, 'main');
      return git(seed, 'rev-parse', 'HEAD');
    },
    forget: () => fs.rmSync(path.join(local, '.git/pactlatch-bridge'), { recursive: true }),
    args: (operation, extra = []) => [operation, '--parent', w.parent, '--slice', 'SLICE-001', '--ac', 'AC-166', '--path', 'ci/jobs/one.mjs', '--message', 'Change one', ...(operation === 'submit' ? ['--request', 'req-one'] : []), ...extra],
  });
  return w;
}
const edited = () => {
  const w = world();
  w.write('ci/jobs/one.mjs', 'one, changed\n');
  return w;
};
const submitted = async () => {
  const w = edited();
  const out = await w.run(...w.args('submit'));
  assert.deepEqual([out.status, out.reason], ['pending', 'RUN_NOT_STARTED'], JSON.stringify(out.result?.reason));
  w.sha = out.result.head_sha;
  return w;
};
const is = (out, status, reason) => assert.deepEqual([out.status, out.reason], [status, reason], JSON.stringify(out.result?.reason ?? out.usage));
const EVIDENCE = ['evidence', '--slice', 'SLICE-001', '--ac', 'AC-166'];
const refuses = async (change, status, reason) => {
  const w = await submitted();
  w.finish(w.sha, change);
  const out = await w.run(...EVIDENCE);
  is(out, status, reason);
  assert.notEqual(out.code, 0);
};

await report({
  'plan: reports the change and writes nothing': async () => {
    const w = edited();
    const out = await w.run(...w.args('plan'));
    is(out, 'pending', 'READY');
    assert.deepEqual(out.result.change.paths, [{ path: 'ci/jobs/one.mjs', change: 'present' }]);
    assert.deepEqual([w.remote(), w.git('rev-parse', 'HEAD'), w.count()], [w.parent, w.parent, 1]);
  },
  'plan: product code, approved design, private files, unchanged files and folders are refused': async () => {
    const w = edited();
    for (const [file, code] of [['server/main.rs', 'PATH_FORBIDDEN'], ['design/tokens.json', 'DESIGN_APPROVED'], ['design/handoff.json', 'DESIGN_APPROVED'], ['PRD.md', 'PATH_PRIVATE'], ['.claude/settings.json', 'PATH_PRIVATE'], ['.devrites/work/x/state.md', 'PATH_PRIVATE']]) {
      w.write(file, 'changed\n');
      is(await w.run(...w.args('plan', ['--path', file])), 'blocked', code);
    }
    is(await w.run(...w.args('plan', ['--path', 'ci/jobs/two.mjs'])), 'blocked', 'PATH_UNCHANGED');
    w.write('ci/jobs/folder/file.mjs', 'x\n');
    is(await w.run(...w.args('plan', ['--path', 'ci/jobs/folder'])), 'blocked', 'PATH_KIND');
    fs.symlinkSync('one.mjs', path.join(w.local, 'ci/jobs/link.mjs'));
    is(await w.run(...w.args('plan', ['--path', 'ci/jobs/link.mjs'])), 'blocked', 'PATH_KIND');
    for (const file of ['../x', '/etc/passwd', 'ci/../x']) assert.equal((await w.run(...w.args('plan', ['--path', file]))).code, 2, file);
  },
  'plan: ignored files, agent instructions and a copy of a withheld document are refused under any name': async () => {
    const w = edited();
    w.write('.git/info/exclude', 'notes.md\n');
    w.write('design/sources.sha256', `${sha256('the specification\n')}  PRD.md\n`);
    w.git('commit', '-q', '-am', 'sources');
    w.git('push', '-q', 'origin', 'main');
    w.parent = w.git('rev-parse', 'HEAD');
    w.write('ci/jobs/one.mjs', 'one, changed again\n');
    for (const [file, text] of [['notes.md', 'x\n'], ['CLAUDE.md', 'x\n'], ['AGENTS.md', 'x\n'], ['COPY.md', 'the specification\n']]) {
      w.write(file, text);
      is(await w.run(...w.args('plan', ['--path', file])), 'blocked', 'PATH_PRIVATE');
    }
  },
  'plan: missing rights, branch rules, hooks, another profile, skip tokens and a foreign remote are refused': async () => {
    const w = edited();
    const blocked = async (code, extra) => is(await w.run(...w.args('plan', extra)), 'blocked', code);
    w.hub.repo.permissions.push = false;
    await blocked('NO_PUSH_RIGHT');
    w.hub.repo.permissions.push = true;
    w.hub.rules = [{ type: 'pull_request' }];
    await blocked('BRANCH_RULES');
    w.hub.rules = [{ type: 'non_fast_forward' }];
    is(await w.run(...w.args('plan')), 'pending', 'READY');
    w.hub.actions = false;
    await blocked('ACTIONS_OFF');
    w.hub.actions = true;
    w.write(CI, 'name: ci, changed\n');
    w.hub.scopes = 'repo';
    await blocked('NO_WORKFLOW_RIGHT', ['--path', CI]);
    w.hub.scopes = 'repo, workflow';
    await blocked('PROFILE', ['--profile', 'candidate']);
    await blocked('SKIP_TOKEN', ['--message', 'x [skip ci]']);
    await blocked('WIP', ['--message', 'WIP(x): y']);
    for (const hook of ['pre-commit', 'pre-push']) {
      w.write(`.git/hooks/${hook}`, '#!/bin/sh\n');
      await blocked('COMMIT_HOOK');
      fs.rmSync(path.join(w.local, '.git/hooks', hook));
    }
    w.git('config', '--add', 'remote.origin.url', 'https://github.com/other/kit.git');
    await blocked('REMOTE');
    w.git('config', '--unset', 'remote.origin.url', 'other');
    w.git('config', 'remote.origin.url', 'https://user:secret-token@github.com/other/kit.git');
    const out = await w.run(...w.args('plan'));
    is(out, 'blocked', 'REMOTE');
    assert.doesNotMatch(JSON.stringify(out), /secret-token/);
    w.git('config', 'remote.origin.url', URL_OF);
    w.hub.repo.id = 2;
    await blocked('REPOSITORY');
  },
  'submit: one ordinary commit with the named files only; other work stays as it was': async () => {
    const w = edited();
    w.write('ci/jobs/two.mjs', 'two, not mine\n');
    w.write('README.md', 'readme, staged by the owner\n');
    w.git('add', 'README.md');
    w.write('ci/jobs/new file.mjs', 'new\n');
    const out = await w.run(...w.args('submit', ['--path', 'ci/jobs/new file.mjs']));
    is(out, 'pending', 'RUN_NOT_STARTED');
    const sha = out.result.head_sha;
    assert.deepEqual([w.remote(), w.git('rev-parse', 'main'), w.git('rev-parse', `${sha}^`), w.count()], [sha, sha, w.parent, 2]);
    assert.deepEqual(w.git('diff', '--name-only', w.parent, sha).split('\n'), ['ci/jobs/new file.mjs', 'ci/jobs/one.mjs']);
    assert.equal(w.git('diff', '--cached', '--name-only'), 'README.md');
    assert.equal(w.git('diff', '--name-only'), 'ci/jobs/two.mjs');
    const text = w.git('log', '-1', '--format=%an|%ae|%ce%n%B', sha);
    assert.match(text, /^Owner\|7\+owner@users\.noreply\.github\.com\|7\+owner@users\.noreply\.github\.com\nChange one\n\nSlice: SLICE-001\nAC: AC-166\nCI-Request: req-one\n/);
  },
  'submit: a deletion is sent as a deletion': async () => {
    const w = world();
    fs.rmSync(path.join(w.local, 'ci/jobs/one.mjs'));
    const out = await w.run(...w.args('submit'));
    is(out, 'pending', 'RUN_NOT_STARTED');
    assert.equal(w.git('diff', '--name-status', w.parent, out.result.head_sha), 'D\tci/jobs/one.mjs');
    assert.equal(w.git('status', '--porcelain'), '');
  },
  'submit: a repeated request observes, another set of changes is refused': async () => {
    const w = await submitted();
    const again = await w.run(...w.args('submit'));
    assert.equal(again.result.head_sha, w.sha);
    assert.equal(w.count(), 2);
    w.write('ci/jobs/one.mjs', 'one, changed again\n');
    is(await w.run(...w.args('submit')), 'blocked', 'REQUEST_MISMATCH');
    assert.equal(w.count(), 2);
  },
  'submit: a repeated request is recognised on main after the local state is lost': async () => {
    const w = await submitted();
    w.forget();
    const again = await w.run(...w.args('submit'));
    is(again, 'pending', 'RUN_NOT_STARTED');
    assert.deepEqual([again.result.head_sha, w.count()], [w.sha, 2]);
  },
  'submit: main moved by another author stops the push and keeps both sides': async () => {
    const w = edited();
    const theirs = w.other('ci/jobs/one.mjs', 'theirs\n');
    const out = await w.run(...w.args('submit'));
    is(out, 'blocked', 'PARENT_MOVED');
    assert.deepEqual(out.result.change.problems.find((p) => p.code === 'PARENT_MOVED').paths, ['ci/jobs/one.mjs']);
    assert.deepEqual([w.remote(), w.git('rev-parse', 'HEAD')], [theirs, w.parent]);
    assert.equal(fs.readFileSync(path.join(w.local, 'ci/jobs/one.mjs'), 'utf8'), 'one, changed\n');
  },
  'submit: main moved between the check and the push is never overwritten': async () => {
    const w = edited();
    let theirs;
    w.push = (ctx, sha) => {
      theirs = w.other('README.md', 'theirs\n');
      gitPush(ctx, sha);
    };
    is(await w.run(...w.args('submit')), 'blocked', 'PARENT_MOVED');
    assert.equal(w.remote(), theirs);
  },
  'submit: unpublished local commits are not pushed along': async () => {
    const w = edited();
    w.git('commit', '-q', '--allow-empty', '-m', 'WIP(x): local');
    is(await w.run(...w.args('submit')), 'blocked', 'LOCAL_COMMITS');
    assert.equal(w.remote(), w.parent);
  },
  'submit: a lost answer to the push is settled by asking origin': async () => {
    const w = edited();
    w.push = (ctx, sha) => {
      gitPush(ctx, sha);
      throw new Error('connection reset');
    };
    const out = await w.run(...w.args('submit'));
    is(out, 'pending', 'RUN_NOT_STARTED');
    assert.deepEqual([w.remote(), w.count()], [out.result.head_sha, 2]);
  },
  'submit: a push that never arrived is repeated with the same commit': async () => {
    const w = edited();
    w.push = () => {
      throw new Error('connection reset');
    };
    const first = await w.run(...w.args('submit'));
    is(first, 'infrastructure_error', 'PUSH_FAILED');
    assert.equal(w.remote(), w.parent);
    is(await w.run('resume', '--slice', 'SLICE-001'), 'blocked', 'NOT_PUSHED');
    delete w.push;
    const second = await w.run(...w.args('submit'));
    is(second, 'pending', 'RUN_NOT_STARTED');
    assert.deepEqual([second.result.head_sha, w.remote(), w.count()], [first.result.head_sha, first.result.head_sha, 2]);
  },
  'submit: a second writer is refused while the first one lives, and a dead one does not block': async () => {
    const w = edited();
    const lock = path.join(w.local, '.git/pactlatch-bridge/writer.lock');
    w.write('.git/pactlatch-bridge/writer.lock', String(process.pid));
    is(await w.run(...w.args('submit')), 'blocked', 'WRITER_BUSY');
    assert.equal(w.remote(), w.parent);
    fs.writeFileSync(lock, String(spawnSync('true').pid));
    is(await w.run(...w.args('submit')), 'pending', 'RUN_NOT_STARTED');
    assert.equal(fs.existsSync(lock), false);
  },
  'wait: follows the run of this commit through lost connections and never writes': async () => {
    const w = await submitted();
    let naps = 0;
    w.onSleep = () => {
      naps += 1;
      if (naps === 1) w.hub.down = 1;
      if (naps === 3) w.finish(w.sha);
    };
    const out = await w.run('wait', '--request', 'req-one');
    is(out, 'success', undefined);
    assert.equal(out.code, 0);
    assert.deepEqual([w.count(), w.hub.dispatches.length], [2, 0]);
  },
  'wait: one start by hand when no run appears, with the expected SHA': async () => {
    const w = await submitted();
    w.hub.onDispatch = () => w.finish(w.sha, (x) => { x.run.event = 'workflow_dispatch'; });
    is(await w.run('wait', '--request', 'req-one'), 'success', undefined);
    assert.deepEqual(w.hub.dispatches, [{ ref: 'main', inputs: { profile: 'default', expected_sha: w.sha } }]);
  },
  'wait: the start by hand is not repeated and the deadline leaves the slice pending': async () => {
    const w = await submitted();
    const first = await w.run('wait', '--request', 'req-one', '--deadline', '300');
    is(first, 'pending', 'RUN_NOT_STARTED');
    assert.equal(first.code, 5);
    await w.run('wait', '--request', 'req-one', '--deadline', '300');
    assert.equal(w.hub.dispatches.length, 1);
  },
  'evidence: a full match is the only success': async () => {
    const w = await submitted();
    const run = w.finish(w.sha);
    const out = await w.run(...EVIDENCE);
    is(out, 'success', undefined);
    const r = out.result;
    assert.deepEqual([out.code, r.repository_id, r.ref, r.head_sha, r.tree_digest, r.slice_id, r.ac_ids, r.profile, r.workflow_path, r.run_id, r.run_attempt], [0, 1, 'refs/heads/main', w.sha, w.git('rev-parse', `${w.sha}^{tree}`), 'SLICE-001', ['AC-166'], 'design-accepted', CI, run.id, 1]);
    assert.deepEqual([r.evidence.checks[0].exit_code, r.evidence.checks[0].controls[0].exit_code, r.evidence.artifacts.length], [0, 1, 2]);
    is(await w.run('evidence', '--slice', 'SLICE-001', '--ac', 'AC-089'), 'success', undefined);
  },
  'wait: a start by hand made elsewhere is adopted, not repeated': async () => {
    const w = await submitted();
    let naps = 0;
    w.onSleep = () => {
      naps += 1;
      if (naps === 2) w.finish(w.sha, (x) => { x.run.event = 'workflow_dispatch'; });
    };
    w.forget();
    is(await w.run('wait', '--sha', w.sha), 'success', undefined);
    assert.equal(w.hub.dispatches.length, 0);
  },
  'wait: a refused start by hand can be tried again once the right is there': async () => {
    const w = await submitted();
    w.hub.dispatchStatus = 403;
    is(await w.run('wait', '--request', 'req-one'), 'infrastructure_error', 'DISPATCH_REFUSED');
    w.hub.dispatchStatus = 204;
    w.hub.onDispatch = () => w.finish(w.sha, (x) => { x.run.event = 'workflow_dispatch'; });
    is(await w.run('wait', '--request', 'req-one'), 'success', undefined);
    assert.equal(w.hub.dispatches.length, 2);
  },
  'evidence: an answer GitHub refuses is not read as an empty one': async () => {
    const w = await submitted();
    w.finish(w.sha, (x) => { x.run.run_attempt = 2; x.required.run_attempt = 2; x.proof.run_attempt = 2; });
    for (const route of [/\/ci\.yml\/runs/, /attempts\/1$/, /attempts\/2\/jobs/, /artifacts\?/]) {
      w.hub.refuse = route;
      is(await w.run(...EVIDENCE), 'blocked', 'API_UNREADABLE');
    }
    w.hub.refuse = /\/ci\.yml\/runs/;
    is(await w.run('wait', '--request', 'req-one'), 'blocked', 'API_UNREADABLE');
    assert.equal(w.hub.dispatches.length, 0);
  },
  'evidence: cancelling does not hide a step that failed': async () => {
    const redJob = { id: 9, name: 'bridge', conclusion: 'failure', steps: [{ name: 'Checks', conclusion: 'failure' }] };
    await refuses((x) => { x.run.conclusion = 'cancelled'; x.run.jobs[0] = redJob; }, 'failed', 'RUN_FAILED');
    await refuses((x) => { x.run.run_attempt = 2; x.run.conclusion = 'cancelled'; x.run.history = { 1: { conclusion: 'failure', jobs: [redJob] } }; }, 'failed', 'EARLIER_FAILURE');
    await refuses((x) => { x.run.run_attempt = 2; x.required.run_attempt = 2; x.proof.run_attempt = 2; x.run.history = { 1: { conclusion: 'cancelled', jobs: [redJob] } }; }, 'failed', 'EARLIER_FAILURE');
  },
  'evidence: every check listed for a criterion has to prove it, a partial one and a blocked admission do not': async () => {
    await refuses((x) => { x.proof.checks.push({ id: 'second', slices: ['SLICE-001'], ac_ids: ['AC-166'], required_check: 'absent' }); }, 'blocked', 'AC_UNPROVEN');
    await refuses((x) => { x.proof.checks[0].partial = { 'AC-166': 'later phases are open' }; }, 'blocked', 'AC_UNPROVEN');
    const admission = (verdict) => (x) => { x.proof.checks.push({ id: 'admission', slices: ['SLICE-001'], ac_ids: ['AC-166'], admission: true }); x.admission.verdict = verdict; };
    await refuses(admission('BLOCKED'), 'blocked', 'AC_UNPROVEN');
    const w = await submitted();
    w.finish(w.sha, admission('PASS'));
    is(await w.run(...EVIDENCE), 'success', undefined);
  },
  'evidence: a file of an earlier commit of the slice counts too': async () => {
    const w = await submitted();
    w.parent = w.sha;
    w.write('ci/jobs/two.mjs', 'two, changed\n');
    const args = w.args('submit', ['--request', 'req-two']);
    args[args.indexOf('ci/jobs/one.mjs')] = 'ci/jobs/two.mjs';
    const next = await w.run(...args);
    w.finish(next.result.head_sha);
    is(await w.run(...EVIDENCE), 'success', undefined);
    w.write('ci/jobs/one.mjs', 'one, edited after the run\n');
    is(await w.run(...EVIDENCE), 'stale', 'TREE_CHANGED');
  },
  'resume: a slice carried to a commit that is red for another reason moves on to the next one': async () => {
    const w = await submitted();
    w.finish(w.sha, (x) => { x.run.conclusion = 'cancelled'; });
    const red = w.other('README.md', 'broken\n');
    w.git('fetch', '-q', 'origin');
    w.finish(red, (x) => { x.run.conclusion = 'failure'; x.run.jobs[0] = { id: 1, name: 'design', conclusion: 'failure', steps: [{ name: 'Checks', conclusion: 'failure' }] }; });
    is(await w.run('resume', '--slice', 'SLICE-001'), 'failed', 'RUN_FAILED');
    const fixed = w.other('README.md', 'mended\n');
    w.git('fetch', '-q', 'origin');
    w.finish(fixed);
    const out = await w.run('resume', '--slice', 'SLICE-001');
    is(out, 'success', undefined);
    assert.equal(out.result.head_sha, fixed);
  },
  'state: a damaged file and an empty old lock do not stop the bridge': async () => {
    const w = edited();
    w.write('.git/pactlatch-bridge/broken.json', '{');
    w.write('.git/pactlatch-bridge/writer.lock', '');
    fs.utimesSync(path.join(w.local, '.git/pactlatch-bridge/writer.lock'), 1, 1);
    is(await w.run(...w.args('submit')), 'pending', 'RUN_NOT_STARTED');
  },
  'evidence: a green run of another commit does not count': () => refuses((x) => { x.run.head_sha = OTHER; }, 'pending', 'RUN_NOT_STARTED'),
  'evidence: a green run of another branch, workflow, repository or event does not count': async () => {
    for (const change of [(x) => { x.run.head_branch = 'side'; }, (x) => { x.run.path = '.github/workflows/design.yml'; }, (x) => { x.run.repository.id = 2; }, (x) => { x.run.event = 'schedule'; }]) await refuses(change, 'pending', 'RUN_NOT_STARTED');
  },
  'evidence: records of another attempt or another tree are refused': async () => {
    await refuses((x) => { x.required.run_attempt = 2; }, 'blocked', 'EVIDENCE_FOREIGN');
    await refuses((x) => { x.proof.sha = OTHER; }, 'blocked', 'EVIDENCE_FOREIGN');
    await refuses((x) => { x.proof.tree = OTHER; }, 'blocked', 'TREE_MISMATCH');
  },
  'evidence: missing, expired and altered artifacts are refused': async () => {
    await refuses((x) => { x.drop = ['ci-proof']; }, 'blocked', 'EVIDENCE_MISSING');
    await refuses((x) => { x.expire = ['ci-required']; }, 'blocked', 'EVIDENCE_MISSING');
    await refuses((x) => { x.corrupt = ['ci-proof']; }, 'blocked', 'EVIDENCE_MISSING');
  },
  'evidence: a dropped required check, a red summary and another profile are refused': async () => {
    await refuses((x) => { x.required.checks.pop(); }, 'blocked', 'CHECKS_MISSING');
    await refuses((x) => { x.required.ok = false; }, 'blocked', 'CHECKS_MISSING');
    await refuses((x) => { x.required.profile = 'candidate'; }, 'blocked', 'PROFILE_MISMATCH');
  },
  'evidence: a criterion needs its own check, cases and a control that failed': async () => {
    await refuses((x) => { x.proof.checks[0].ac_ids = ['AC-001']; }, 'blocked', 'AC_UNPROVEN');
    await refuses((x) => { x.proof.checks[0].slices = ['SLICE-002']; }, 'blocked', 'AC_UNPROVEN');
    await refuses((x) => { x.proof.checks[0].cases = 0; }, 'blocked', 'AC_UNPROVEN');
    await refuses((x) => { x.proof.checks[0].controls = []; }, 'blocked', 'AC_UNPROVEN');
    await refuses((x) => { x.proof.checks[0].controls[0].exit_code = 0; }, 'blocked', 'AC_UNPROVEN');
  },
  'evidence: a red run is failed and names its cases': async () => {
    const w = await submitted();
    w.finish(w.sha, (x) => {
      x.run.conclusion = 'failure';
      x.run.jobs[0] = { id: 1, name: 'bridge', conclusion: 'failure', steps: [{ name: 'Checks', conclusion: 'failure' }] };
      x.proof.checks[0].failed_cases = ['the new case'];
      x.proof.checks[0].exit_code = 1;
    });
    const out = await w.run(...EVIDENCE);
    is(out, 'failed', 'RUN_FAILED');
    assert.equal(out.code, 1);
    assert.match(out.result.reason.message, /bridge; cases: the new case/);
    assert.deepEqual([out.result.evidence.checks[0].exit_code, out.result.jobs[0].failed_steps], [1, ['Checks']]);
  },
  'evidence: a cancelled run and a lost runner are infrastructure errors': async () => {
    await refuses((x) => { x.run.conclusion = 'cancelled'; }, 'infrastructure_error', 'RUN_LOST');
    await refuses((x) => { x.run.conclusion = 'failure'; x.run.jobs[0].conclusion = 'failure'; }, 'infrastructure_error', 'RUN_LOST');
    await refuses((x) => { x.run.conclusion = 'timed_out'; }, 'failed', 'RUN_FAILED');
  },
  'evidence: a green repeat does not erase a red attempt': async () => {
    const red = { conclusion: 'failure', jobs: [{ id: 9, name: 'bridge', conclusion: 'failure', steps: [{ name: 'Checks', conclusion: 'failure' }] }] };
    const repeat = (first) => (x) => { x.run.run_attempt = 2; x.required.run_attempt = 2; x.proof.run_attempt = 2; x.run.history = { 1: first }; };
    await refuses(repeat(red), 'failed', 'EARLIER_FAILURE');
    const w = await submitted();
    w.finish(w.sha, repeat({ conclusion: 'failure', jobs: [{ id: 9, name: 'bridge', conclusion: 'failure', steps: [] }] }));
    is(await w.run(...EVIDENCE), 'success', undefined);
  },
  'evidence: a file changed after the run makes the result stale': async () => {
    const w = await submitted();
    w.finish(w.sha);
    w.write('ci/jobs/one.mjs', 'one, edited after the run\n');
    const out = await w.run(...EVIDENCE);
    is(out, 'stale', 'TREE_CHANGED');
    assert.equal(out.code, 4);
  },
  'evidence: the DevRites candidate must be what Actions checked, in the tested version': async () => {
    const w = await submitted();
    w.finish(w.sha);
    const bin = temp('bin');
    const engine = (version) => fs.writeFileSync(path.join(bin, 'devrites-engine'), `#!/bin/sh\n[ "$1" = version ] && echo ${version} || printf 'candidate-sha256: ${'e'.repeat(64)}\\ncandidate-files: 1\\n'\n`, { mode: 0o755 });
    const manifest = (file) => w.write('.devrites/work/demo/touched-files.md', `| State | File | Slice | Reason |\n| --- | --- | --- | --- |\n| present | \`${file}\` | SLICE-001 | x |\n`);
    const before = process.env.PATH;
    process.env.PATH = `${bin}:${before}`;
    try {
      engine('v7.5.0');
      manifest('ci/jobs/one.mjs');
      const out = await w.run(...EVIDENCE, '--workspace', 'demo');
      is(out, 'success', undefined);
      assert.equal(out.result.devrites.candidate_sha256, 'e'.repeat(64));
      w.write('ci/jobs/unsent.mjs', 'never pushed\n');
      manifest('ci/jobs/unsent.mjs');
      is(await w.run(...EVIDENCE, '--workspace', 'demo'), 'stale', 'TREE_CHANGED');
      w.write('.devrites/work/demo/touched-files.md', '|present|`ci/jobs/one.mjs`|SLICE-001|x|\n');
      is(await w.run(...EVIDENCE, '--workspace', 'demo'), 'blocked', 'DEVRITES_CANDIDATE');
      engine('v8.0.0');
      is(await w.run(...EVIDENCE, '--workspace', 'demo'), 'blocked', 'DEVRITES_UNTESTED');
    } finally {
      process.env.PATH = before;
    }
  },
  'resume: a new session finds the run without a second push': async () => {
    const w = await submitted();
    is(await w.run('resume', '--slice', 'SLICE-001'), 'pending', 'RUN_NOT_STARTED');
    w.finish(w.sha);
    w.forget();
    const out = await w.run('resume', '--slice', 'SLICE-001');
    is(out, 'success', undefined);
    assert.deepEqual([out.result.head_sha, w.count(), w.hub.dispatches.length], [w.sha, 2, 0]);
  },
  'resume: an interruption between the push and the local update is finished': async () => {
    const w = edited();
    w.push = (ctx, sha) => {
      gitPush(ctx, sha);
      w.hub.down = 1;
      ctx.run(['config', `url.${path.join(w.base, 'gone')}.insteadOf`, URL_OF]);
      ctx.run(['config', '--unset', `url.${path.join(w.base, 'origin.git')}.insteadOf`]);
    };
    is(await w.run(...w.args('submit')), 'infrastructure_error', 'PUSH_UNCONFIRMED');
    assert.equal(w.git('rev-parse', 'main'), w.parent);
    w.git('config', '--unset', `url.${path.join(w.base, 'gone')}.insteadOf`);
    w.git('config', `url.${path.join(w.base, 'origin.git')}.insteadOf`, URL_OF);
    w.hub.down = 0;
    is(await w.run('resume', '--slice', 'SLICE-001'), 'pending', 'RUN_NOT_STARTED');
    assert.deepEqual([w.git('rev-parse', 'main'), w.git('status', '--porcelain'), w.count()], [w.remote(), '', 2]);
  },
  'resume: a cancelled run is replaced by the run of the newer main commit that holds the same files': async () => {
    const w = await submitted();
    w.finish(w.sha, (x) => { x.run.conclusion = 'cancelled'; });
    is(await w.run('resume', '--slice', 'SLICE-001'), 'infrastructure_error', 'RUN_LOST');
    const newer = w.other('README.md', 'another author\n');
    w.git('fetch', '-q', 'origin');
    w.finish(newer);
    const out = await w.run('resume', '--slice', 'SLICE-001');
    is(out, 'success', undefined);
    assert.deepEqual([out.result.head_sha, out.result.rebound_from], [newer, w.sha]);
    is(await w.run(...EVIDENCE), 'success', undefined);
    assert.equal(w.count(), 3);
  },
  'resume: a newer main commit with other contents does not replace a cancelled run': async () => {
    const w = await submitted();
    w.finish(w.sha, (x) => { x.run.conclusion = 'cancelled'; });
    const newer = w.other('ci/jobs/one.mjs', 'theirs\n');
    w.git('fetch', '-q', 'origin');
    w.finish(newer);
    assert.notEqual((await w.run('resume', '--slice', 'SLICE-001')).status, 'success');
  },
  'command line: a usage error exits with 2 and prints no result': () => {
    const out = spawnSync(process.execPath, [path.join(ROOT, 'ci/bridge'), 'deploy'], { encoding: 'utf8' });
    assert.deepEqual([out.status, out.stdout], [2, '']);
    assert.match(out.stderr, /unknown operation deploy/);
  },
});
