// Negative fixtures for the checker itself (AC-085, PRD 9.4 "aggregator on negative examples"). CI only.
// Every case builds a small synthetic design kit in a temp folder; none of it is PactLatch design.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { aggregate, allowed, digestOf, evaluate, isDesign, lintWorkflow, variantKey, variantsOf, verifyHandoff, walk } from '../check.mjs';

const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
const OTHER = 'd'.repeat(40);
const STANDARD = ['empty', 'loading', 'partial', 'stale', 'forbidden', 'error', 'offline', 'reopen'];
const MATRIX = [{ width: [320, 1280], theme: ['light'], locale: ['en'] }];
const POLICY = { profile: 'design-in-progress', repository: 'example/kit', repository_id: 1, approvers: ['owner'], required_checks: ['plan', 'selftest', 'preview', 'coverage', 'acceptance'] };
const temp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `${name}-`));

function kit() {
  const root = temp('kit');
  const resultsDir = temp('results');
  const write = (file, content, base = root) => {
    fs.mkdirSync(path.dirname(path.join(base, file)), { recursive: true });
    fs.writeFileSync(path.join(base, file), typeof content === 'string' ? content : JSON.stringify(content));
  };
  const state = (screen, id, actions = []) => ({
    state_id: id, kind: 'normal', title: id, actions, ac: [], preview: `s/${screen}/${id}/`, check: `evidence/results/${screen}/${id}.json`, status: 'verified',
  });
  const screen = (id, route, states) => ({
    screen_id: id, group: id.slice(0, 3), title: id, route, matrix: 'web', roles: ['user'], permissions: ['use'], prd: ['8.2'], ac: ['AC-001'],
    states: [...states, ...STANDARD.map((kind) => ({ state_id: kind, kind, status: 'not_applicable', reason: 'static' }))],
  });
  const inventory = {
    actors: { user: 'User' },
    permissions: { use: {} },
    na_reasons: { static: 'Static.' },
    screens: [
      screen('D01-ONE', '/one', [state('D01-ONE', 'first', [{ action: 'next', to: 'D01-TWO/second' }])]),
      screen('D01-TWO', '/two', [state('D01-TWO', 'second')]),
    ],
    flows: [{ flow_id: 'F-01', ac: ['AC-081'], pairs: ['D01-ONE/first', 'D01-TWO/second'] }],
    ac_index: { 'AC-001': ['D01-ONE/first', 'D01-TWO', 'F-01'] },
  };
  const registry = {
    required_sources: ['IMPECCABLE.md', 'DESIGN.md', 'design/inventory.json', 'design/tokens.json', 'design/components/', 'design/evidence/audit.md'],
    review_notes: ['design/evidence/audit.md'],
    groups: ['D01'],
    sections: ['8'],
    standard_kinds: STANDARD,
    matrices: { web: MATRIX },
    site_routes: ['/one'],
    hosts: [],
    lifecycle: [],
    budgets: {},
    flows: ['F-01'],
    journeys: ['F-01'],
    ac: ['AC-001'],
    screens: { 'D01-ONE': { route: '/one', matrix: 'web', prd: ['8.2'] }, 'D01-TWO': { route: '/two', matrix: 'web', prd: ['8.2'] } },
    pairs: ['D01-ONE/first'],
    transitions: [['D01-ONE/first', 'D01-TWO/second']],
  };
  write('IMPECCABLE.md', 'brief');
  write('DESIGN.md', 'system');
  write('design/inventory.json', inventory);
  write('design/tokens.json', { ink: '#111111' });
  write('design/components/row.md', 'row');
  write('design/evidence/audit.md', 'D01 reviewed');
  write('design/checks/coverage.json', registry);
  for (const pair of ['D01-ONE/first', 'D01-TWO/second']) {
    write(`design/preview/src/states/${pair}.astro`, '<p>state</p>');
    const captures = variantsOf(MATRIX).map((v) => ({ key: variantKey(v), variant: v, frame: `${pair}/${variantKey(v)}.png`, sha256: 'f'.repeat(64), findings: [] }));
    write(`${pair}.json`, { pair, captures, initial_js_gzip_bytes: 0 }, resultsDir);
  }
  const k = { root, resultsDir, write, inventory, registry };
  k.run = () => evaluate({ root, files: walk(root), resultsDir });
  k.saveInventory = () => write('design/inventory.json', inventory);
  k.result = (pair) => path.join(resultsDir, `${pair}.json`);
  return k;
}

// A kit that went through A, the owner approval and commit B, with the GitHub API and git replaced by records.
function approvedKit() {
  const k = kit();
  const digest = () => digestOf(k.root, walk(k.root).filter(isDesign)).digest;
  const bundle = temp('bundle');
  fs.writeFileSync(path.join(bundle, 'manifest.json'), JSON.stringify({ profile: 'candidate', verdict: 'COMPLETE', source_sha: A, run_id: 7, run_attempt: 1, design_digest: digest() }));
  const handoff = {
    schema_version: 1, source_sha: A, design_digest: digest(), run_id: 7, run_attempt: 1, report_digest: digestOf(bundle, walk(bundle)).digest,
    approved_by: 'owner', approved_at: '2026-01-01T00:00:00.000Z', approval_ref: 'https://github.com/example/kit/actions/runs/9/attempts/1', decision: 'approved',
  };
  const approval = temp('approval');
  fs.writeFileSync(path.join(approval, 'approval.json'), JSON.stringify(handoff));
  k.write('design/handoff.json', handoff);
  const runs = {
    7: { repository: { id: 1 }, path: '.github/workflows/ci.yml', event: 'workflow_dispatch', head_branch: 'main', conclusion: 'success', head_sha: A },
    9: {
      repository: { id: 1 }, path: '.github/workflows/approve-design.yml', event: 'workflow_dispatch', head_branch: 'main', conclusion: 'success', head_sha: A,
      actor: { login: 'owner' }, triggering_actor: { login: 'owner' },
    },
  };
  k.runs = runs;
  k.artifacts = { 'design-report': bundle, 'design-approval': approval };
  k.changed = ['design/handoff.json'];
  k.verify = (head = B) => verifyHandoff({
    root: k.root,
    files: walk(k.root),
    git: { lastChange: () => B, parents: () => [A], changed: () => k.changed },
    api: { run: async (id) => runs[id] ?? null, artifact: async (id, name) => k.artifacts[name] ?? null },
    policy: POLICY,
    designDigest: digest(),
    head,
  });
  return k;
}

const has = (list, code, id) => assert.ok(list.some((x) => x.code === code && x.id === id), `expected ${code} for ${id}, got ${JSON.stringify(list.slice(0, 5))}`);
const decided = (result, decision, code) => assert.deepEqual([result.decision, result.code], [decision, code], result.reason);

const good = () => ({
  policy: POLICY,
  plan: { ok: true, sha: A, profile: 'design-in-progress', jobs: { design: { required: true, reason: 'design sources are in scope' } } },
  needs: { plan: { result: 'success' }, design: { result: 'success' } },
  evidence: {
    sha: A,
    selftest: { ok: true, sha: A, passed: 3, failed: 0 },
    manifest: { source_sha: A, verdict: 'INCOMPLETE', shards_expected: [1], shards_reported: [1] },
    coverage: {},
    digests: { report_digest: 'x' },
    bundleDigest: 'x',
    acceptance: { decision: 'BLOCKED', code: 'HANDOFF_MISSING' },
  },
});
const rejected = (change, id) => {
  const input = good();
  change(input);
  const result = aggregate(input);
  assert.equal(result.ok, false);
  assert.equal(result.checks.find((c) => c.id === id).ok, false, `${id} should fail`);
};

const cases = {
  'digest: byte order and known answer': () => {
    const dir = temp('digest');
    for (const [name, body] of [['😀.txt', 'y'], ['a.txt', 'a'], ['～.txt', 'x']]) fs.writeFileSync(path.join(dir, name), body);
    const d = digestOf(dir, walk(dir));
    assert.deepEqual(d.files.map((p) => p[0]), ['a.txt', '～.txt', '😀.txt']);
    assert.equal(d.digest, 'ac3bf4a99fbef7e18b2d05a76b9cf36c0eaacb9ea9bb36dbf33d62c737ba65cd');
    assert.throws(() => digestOf(dir, ['../outside']), /outside the project/);
  },
  'matrix: web has 30 variants': () => {
    assert.equal(variantsOf([{ width: [320, 390, 768, 1280, 1920], theme: ['light', 'dark'], locale: ['en', 'ru', 'lv'] }]).length, 30);
    assert.equal(variantKey({ width: 320, theme: 'dark', locale: 'lv' }), '320_dark_lv');
  },
  'control: complete kit has no violations and no gaps': () => {
    const r = kit().run();
    assert.deepEqual([r.violations, r.gaps], [[], []]);
    assert.deepEqual(r.totals, { screens: 2, not_applicable: 16, states: 2, pending: 0, ready: 0, verified: 2 });
  },
  'AC-085: removed screen is rejected': () => {
    const k = kit();
    k.inventory.screens.pop();
    k.saveInventory();
    has(k.run().violations, 'SCREEN_MISSING', 'D01-TWO');
  },
  'AC-085: removed mobile frame is rejected': () => {
    const k = kit();
    const result = JSON.parse(fs.readFileSync(k.result('D01-ONE/first'), 'utf8'));
    result.captures = result.captures.filter((c) => c.variant.width !== 320);
    fs.writeFileSync(k.result('D01-ONE/first'), JSON.stringify(result));
    const r = k.run();
    has(r.violations, 'CAPTURE_MISSING', 'D01-ONE/first');
    assert.match(r.violations.find((v) => v.code === 'CAPTURE_MISSING').message, /320_light_en/);
    assert.equal(r.status['D01-ONE/first'], 'ready');
  },
  'AC-085: removed report is rejected': () => {
    const k = kit();
    fs.rmSync(k.result('D01-TWO/second'));
    has(k.run().violations, 'REPORT_MISSING', 'D01-TWO/second');
  },
  'AC-085: added uncovered route is rejected': () => {
    const k = kit();
    k.inventory.screens.push({ ...k.inventory.screens[1], screen_id: 'D01-NEW', route: '/new' });
    k.saveInventory();
    has(k.run().violations, 'ROUTE_UNCOVERED', 'D01-NEW');
  },
  'AC-085: control with an approved design and a new server change passes': async () => {
    const k = approvedKit();
    k.write('server/main.rs', 'fn main() {}');
    decided(await k.verify('c'.repeat(40)), 'PASS', 'ACCEPTED');
  },
  'AC-085: replaced token is rejected': async () => {
    const k = approvedKit();
    k.write('design/tokens.json', { ink: '#222222' });
    decided(await k.verify(), 'FAIL', 'DIGEST_MISMATCH');
  },
  'AC-085: approval given for another SHA is rejected': async () => {
    const k = approvedKit();
    k.runs[9].head_sha = OTHER;
    decided(await k.verify(), 'FAIL', 'APPROVAL_SHA_MISMATCH');
  },
  'B: a name typed into the file is not an approval': async () => {
    const k = approvedKit();
    k.runs[9].actor.login = 'someone-else';
    decided(await k.verify(), 'FAIL', 'APPROVAL_INVALID');
  },
  'B: commit B may change only the handoff': async () => {
    const k = approvedKit();
    k.changed = ['design/handoff.json', 'design/tokens.json'];
    decided(await k.verify(), 'FAIL', 'B_SCOPE');
  },
  'B: expired evidence blocks': async () => {
    const k = approvedKit();
    delete k.artifacts['design-report'];
    decided(await k.verify(), 'BLOCKED', 'REPORT_UNAVAILABLE');
  },
  'B: a draft run cannot stand in for run A': async () => {
    const k = approvedKit();
    k.runs[7].event = 'push';
    decided(await k.verify(), 'FAIL', 'A_RUN_INVALID');
  },
  'AC-079: missing source and missing owner decision are named': async () => {
    const k = approvedKit();
    fs.rmSync(path.join(k.root, 'DESIGN.md'));
    fs.rmSync(path.join(k.root, 'design/handoff.json'));
    has(k.run().gaps, 'SOURCE_MISSING', 'DESIGN.md');
    decided(await k.verify(), 'BLOCKED', 'HANDOFF_MISSING');
  },
  'draft: a pending state is a gap, not a violation': () => {
    const k = kit();
    fs.rmSync(path.join(k.root, 'design/preview/src/states/D01-TWO/second.astro'));
    k.inventory.screens[1].states[0].status = 'pending';
    k.saveInventory();
    const r = k.run();
    assert.deepEqual(r.violations, []);
    has(r.gaps, 'STATE_PENDING', 'D01-TWO/second');
  },
  'draft: concepts are compared, their findings are gaps and the direction stays pending': () => {
    const k = kit();
    k.write('design/preview/src/concepts/manifest.json', { ids: ['a'], scenes: { home: MATRIX }, compare: { home: MATRIX } });
    has(k.run().violations, 'REPORT_MISSING', '_concepts/a-home');
    for (const pair of ['_concepts/a-home', '_concepts/compare-home']) {
      const captures = variantsOf(MATRIX).map((v, i) => ({ key: variantKey(v), sha256: 'f'.repeat(64), findings: i ? [] : [{ code: 'A11Y', detail: 'contrast' }] }));
      k.write(`${pair}.json`, { pair, captures }, k.resultsDir);
    }
    const r = k.run();
    assert.deepEqual(r.violations, []);
    has(r.gaps, 'DIRECTION_PENDING', 'concepts');
    has(r.gaps, 'A11Y', '_concepts/a-home');
  },
  'draft: a status above what the run shows is rejected': () => {
    const k = kit();
    fs.rmSync(path.join(k.root, 'design/preview/src/states/D01-TWO/second.astro'));
    has(k.run().violations, 'STATUS_OVERCLAIMED', 'D01-TWO/second');
  },
  'findings: accessibility is a gap, a real network request is a violation': () => {
    const k = kit();
    const result = JSON.parse(fs.readFileSync(k.result('D01-ONE/first'), 'utf8'));
    result.captures[0].findings = [{ code: 'A11Y', detail: 'color-contrast' }, { code: 'EXTERNAL_REQUEST', detail: 'https://example.com/' }];
    fs.writeFileSync(k.result('D01-ONE/first'), JSON.stringify(result));
    const r = k.run();
    has(r.gaps, 'A11Y', 'D01-ONE/first');
    has(r.violations, 'EXTERNAL_REQUEST', 'D01-ONE/first');
  },
  'inventory: broken link and unanswered standard state are rejected': () => {
    const k = kit();
    k.inventory.screens[0].states[0].actions[0].to = 'D01-TWO/nowhere';
    k.inventory.screens[1].states = k.inventory.screens[1].states.filter((s) => s.kind !== 'offline');
    k.saveInventory();
    const r = k.run();
    has(r.violations, 'LINK_BROKEN', 'D01-ONE/first');
    has(r.violations, 'KIND_UNANSWERED', 'D01-TWO');
    has(r.violations, 'TRANSITION_MISSING', 'D01-ONE/first > D01-TWO/second');
    k.inventory.ac_index['AC-001'].push('D01-GONE');
    k.saveInventory();
    has(k.run().violations, 'LINK_BROKEN', 'AC-001');
  },
  'ci-required: accepts a draft with evidence': () => {
    const result = aggregate(good());
    assert.equal(result.ok, true, JSON.stringify(result.checks));
    assert.match(result.checks.find((c) => c.id === 'acceptance').reason, /not accepted/);
    assert.match(result.checks.find((c) => c.id === 'coverage').reason, /not an acceptance/);
  },
  'ci-required: rejects cancelled, skipped, missing, empty and mismatched results': () => {
    rejected((x) => { x.needs.design.result = 'cancelled'; }, 'coverage');
    rejected((x) => { x.needs.design.result = 'skipped'; }, 'selftest');
    rejected((x) => { delete x.needs.design; }, 'preview');
    rejected((x) => { x.plan = null; }, 'plan');
    rejected((x) => { x.plan.ok = false; }, 'plan');
    rejected((x) => { x.evidence.selftest.passed = 0; }, 'selftest');
    rejected((x) => { x.evidence.selftest.sha = OTHER; }, 'selftest');
    rejected((x) => { x.evidence.manifest.shards_reported = []; }, 'preview');
    rejected((x) => { x.evidence.manifest = null; }, 'coverage');
    rejected((x) => { x.evidence.bundleDigest = 'y'; }, 'coverage');
    rejected((x) => { x.evidence.manifest.verdict = 'FAIL'; }, 'coverage');
    rejected((x) => { x.plan.profile = 'candidate'; }, 'coverage');
    rejected((x) => { x.evidence.acceptance = null; }, 'acceptance');
    rejected((x) => { x.evidence.acceptance.decision = 'FAIL'; }, 'acceptance');
    rejected((x) => { x.plan.profile = 'design-accepted'; }, 'acceptance');
    rejected((x) => { x.policy = { ...POLICY, required_checks: ['plan', 'unknown'] }; }, 'unknown');
    assert.equal(aggregate({ ...good(), policy: { ...POLICY, required_checks: [] } }).ok, false);
  },
  'ci-required: a waived job needs the plan rule and a real skip': () => {
    const waived = good();
    waived.plan.jobs.design = { required: false, reason: 'profile bootstrap' };
    waived.needs.design.result = 'skipped';
    assert.equal(aggregate(waived).ok, true);
    rejected((x) => { x.plan.jobs.design.required = false; }, 'coverage');
  },
  'workflow rules: unpinned action, soft failure and missing permissions are rejected': () => {
    const pinned = `permissions: {}\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@${A} # v1\n        with:\n          persist-credentials: false\n`;
    assert.deepEqual(lintWorkflow('w.yml', pinned), []);
    const codes = (text) => lintWorkflow('w.yml', text).map((x) => x[0]);
    assert.ok(codes(pinned.replace(`@${A}`, '@v7')).includes('ACTION_UNPINNED'));
    assert.ok(codes(`${pinned}    continue-on-error: true\n`).includes('WORKFLOW_FORBIDDEN'));
    assert.ok(codes(pinned.replace('permissions: {}', 'permissions: write-all')).includes('WORKFLOW_PERMISSIONS'));
    assert.ok(codes(pinned.replace('persist-credentials: false', 'fetch-depth: 0')).includes('CHECKOUT_CREDENTIALS'));
  },
  'path boundary: product code is outside, design files are inside': () => {
    const patterns = ['.github/workflows/ci.yml', '*.md', 'design/'];
    assert.equal(allowed(patterns, 'server/main.rs'), false);
    assert.equal(allowed(patterns, 'docs/notes.md'), false);
    assert.equal(allowed(patterns, '.github/workflows/deploy.yml'), false);
    assert.equal(allowed(patterns, 'design/tokens.json'), true);
    assert.equal(allowed(patterns, 'PRODUCT.md'), true);
  },
};

const results = [];
for (const [name, run] of Object.entries(cases)) {
  try {
    await run();
    results.push({ name, ok: true });
  } catch (error) {
    results.push({ name, ok: false, error: String(error.message).slice(0, 600) });
  }
}
const failed = results.filter((r) => !r.ok);
const report = { schema_version: 1, sha: process.env.GITHUB_SHA ?? '', ok: failed.length === 0, passed: results.length - failed.length, failed: failed.length, cases: results };
fs.mkdirSync(process.env.REPORT_DIR, { recursive: true });
fs.writeFileSync(path.join(process.env.REPORT_DIR, 'selftest.json'), `${JSON.stringify(report, null, 1)}\n`);
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.ok ? '' : `\n     ${r.error}`}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Checker self-test\n\n${report.passed} of ${results.length} cases passed.\n\n${failed.map((r) => `- FAIL ${r.name}: ${r.error}`).join('\n')}\n`);
}
process.exit(report.ok ? 0 : 1);
