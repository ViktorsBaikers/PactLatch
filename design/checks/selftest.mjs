// Negative fixtures for the checker itself (AC-085, PRD 9.4 "aggregator on negative examples"). CI only.
// Most cases build a small synthetic design kit in a temp folder; none of it is PactLatch design.
// The migration cases (PRD 1.4, M00) read the real registries and the base commit, and change only copies.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  aggregate, allowed, budgetOf, carryOver, conceptTargets, digestOf, evaluate, isDesign, lintWorkflow, migrationCheck, normativeOf, pageDigests, pathAllowed, registered, retiredToolRefs, selectPages, sha256,
  shardsFor, specShape, spread,
  systemTargets, tokenDrift, validate, variantKey, variantsOf, verifyHandoff, walk,
} from '../check.mjs';

const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
const OTHER = 'd'.repeat(40);
const STANDARD = ['empty', 'loading', 'partial', 'stale', 'forbidden', 'error', 'offline', 'reopen'];
const MATRIX = [{ width: [320, 1280], theme: ['light'], locale: ['en'] }];
const POLICY = {
  profile: 'design-in-progress', rules_version: '2.1-TEST', repository: 'example/kit', repository_id: 1, approvers: ['owner'],
  allowed_paths: ['*.md', 'design/', '.hallmark/log.json'], after_acceptance_paths: ['ci/bridge', 'ci/jobs/', '.devrites/'],
  required_checks: ['plan', 'selftest', 'preview', 'coverage', 'acceptance', 'migration', 'hallmark'],
};
const TOOL = 'c'.repeat(40);
const HALLMARK = { tool: { revision: TOOL }, matrices: ['web'], scopes: {}, concept_scopes: {}, stages: { page: ['hero', 'page'], app: ['page'] } };
const temp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `${name}-`));

function kit() {
  const root = temp('kit');
  const resultsDir = temp('results');
  const write = (file, content, base = root) => {
    fs.mkdirSync(path.dirname(path.join(base, file)), { recursive: true });
    fs.writeFileSync(path.join(base, file), typeof content === 'string' ? content : JSON.stringify(content));
  };
  const state = (screen, id, actions = []) => ({
    state_id: id, kind: 'normal', title: id, actions, ac: [], preview: `s/${screen}/${id}/`, check: `evidence/results/${screen}/${id}.json`, status: 'verified', ...(actions.length ? {} : { end: true }),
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
    ac_index: { 'AC-001': ['D01-ONE/first', 'D01-TWO', 'F-01'], 'AC-081': ['F-01'] },
    ac_evidence: { 'AC-001': { type: 'screen', package: 'P01', consumers: [] }, 'AC-081': { type: 'journey', package: 'P00', consumers: [] } },
  };
  const registry = {
    required_sources: ['HALLMARK.md', 'DESIGN.md', 'design/inventory.json', 'design/tokens.json', 'design/components/', 'design/evidence/audit.md'],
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
    ac: { 'AC-001': ['screen', 'P01'], 'AC-081': ['journey', 'P00'] },
    screens: { 'D01-ONE': { route: '/one', matrix: 'web', prd: ['8.2'] }, 'D01-TWO': { route: '/two', matrix: 'web', prd: ['8.2'] } },
    pairs: ['D01-ONE/first'],
    transitions: [['D01-ONE/first', 'D01-TWO/second']],
  };
  write('HALLMARK.md', 'brief');
  write('PRD.md', 'specification');
  write('DESIGN.md', 'system');
  write('design/checks/hallmark.json', HALLMARK);
  write('design/inventory.json', inventory);
  write('design/tokens.json', { ink: '#111111' });
  write('design/components/row.md', 'row');
  write('design/evidence/audit.md', 'D01 reviewed');
  write('design/checks/coverage.json', registry);
  for (const pair of ['D01-ONE/first', 'D01-TWO/second']) {
    write(`design/preview/src/states/${pair}.astro`, '<p>state</p>');
    const captures = variantsOf(MATRIX).map((v) => ({ key: variantKey(v), variant: v, frame: `${pair}/${variantKey(v)}.png`, sha256: sha256(`${pair} ${variantKey(v)}`), findings: [] }));
    write(`${pair}.json`, { pair, captures, initial_js_gzip_bytes: 0 }, resultsDir);
    write(`_hallmark/${pair}.json`, { pair, revision: TOOL, stages: { page: { render: 'ran', findings: [] } } }, resultsDir);
  }
  const k = { root, resultsDir, write, inventory, registry, index: true };
  // The group index is rebuilt from the kit as it stands, the way the preview build does; a case that tests the index turns this off.
  k.run = () => {
    const rows = inventory.screens.flatMap((s) => s.states.filter((t) => t.status !== 'not_applicable').map((t) => `${s.screen_id}/${t.state_id}`));
    if (k.index) write('_preview/g-D01.json', { pair: '_preview/g-D01', rows, links: rows.filter((pair) => fs.existsSync(path.join(root, `design/preview/src/states/${pair}.astro`))) }, resultsDir);
    return evaluate({ root, files: walk(root), resultsDir });
  };
  k.saveInventory = () => write('design/inventory.json', inventory);
  k.result = (pair) => path.join(resultsDir, `${pair}.json`);
  return k;
}

// A kit that went through A, the owner approval and commit B, with the GitHub API and git replaced by records.
function approvedKit() {
  const k = kit();
  const digest = () => digestOf(k.root, walk(k.root).filter(isDesign)).digest;
  const normative = () => normativeOf(k.root, walk(k.root), POLICY);
  const bundle = temp('bundle');
  fs.writeFileSync(path.join(bundle, 'manifest.json'), JSON.stringify({ profile: 'candidate', verdict: 'COMPLETE', source_sha: A, run_id: 7, run_attempt: 1, design_digest: digest(), normative: normative() }));
  k.digest = digest;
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
    normative: normative(),
  });
  return k;
}

// The real project: registries from the working tree, their versions at the base commit from git.
const ROOT = path.resolve(import.meta.dirname, '../..');
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 });
const json = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
let project = null;
function real() {
  if (project) return project;
  const m = json('design/migration.json');
  project = {
    m,
    inv: json('design/inventory.json'),
    reg: json('design/checks/coverage.json'),
    policy: json('design/checks/policy.json'),
    hallmark: json('design/checks/hallmark.json'),
    baseInv: JSON.parse(git('show', `${m.base.sha}:design/inventory.json`)),
    baseReg: JSON.parse(git('show', `${m.base.sha}:design/checks/coverage.json`)),
    schema: (name) => json(`design/checks/schemas/${name}.schema.json`),
  };
  return project;
}
// A copy of the real registries in a temp folder, with nothing rendered, for cases that damage the inventory.
function realKit() {
  const { inv, reg, m, hallmark } = real();
  const root = temp('real');
  const resultsDir = temp('real-results');
  const write = (file, content, base = root) => {
    fs.mkdirSync(path.dirname(path.join(base, file)), { recursive: true });
    fs.writeFileSync(path.join(base, file), JSON.stringify(content));
  };
  const k = { root, resultsDir, inventory: structuredClone(inv) };
  k.saveInventory = () => write('design/inventory.json', k.inventory);
  k.saveInventory();
  write('design/checks/coverage.json', reg);
  write('design/checks/hallmark.json', hallmark);
  write('design/migration.json', m);
  k.run = () => {
    for (const g of reg.groups) {
      const rows = k.inventory.screens.filter((s) => s.group === g).flatMap((s) => s.states.filter((t) => t.status !== 'not_applicable').map((t) => `${s.screen_id}/${t.state_id}`));
      write(`_preview/g-${g}.json`, { pair: `_preview/g-${g}`, rows: [...new Set(rows)], links: [] }, resultsDir);
    }
    return evaluate({ root, files: walk(root), resultsDir });
  };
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
    manifest: { source_sha: A, verdict: 'INCOMPLETE', shards_expected: [1], shards_reported: [1], selection: { mode: 'affected', reason: 'one page differs', captured: 1, carried: 1 }, migration: { checked: true, violations: 0 }, hallmark: { revision: TOOL, shards_reported: [1] } },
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
  'A-010: a state with no way out that is not marked as an end is a gap': () => {
    const k = kit();
    delete k.inventory.screens[1].states[0].end;
    k.saveInventory();
    const r = k.run();
    assert.deepEqual(r.violations, []);
    has(r.gaps, 'STATE_NO_EXIT', 'D01-TWO/second');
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
  'system: the pages of the chosen system are framed, read by the detector and held to both themes': () => {
    const k = kit();
    k.write('design/preview/src/system/manifest.json', { pages: { home: { scope: 'page', source: 'scenes', matrix: MATRIX }, social: { matrix: [{ width: [1200], height: [630], theme: ['light', 'dark'] }] } } });
    assert.deepEqual(systemTargets(k.root).map((t) => [t.pair, t.url, t.variants.length]), [['_system/home', '/system/home/', 2], ['_system/social', '/system/social/', 2]]);
    has(k.run().violations, 'REPORT_MISSING', '_system/home');
    for (const t of systemTargets(k.root)) k.write(`${t.pair}.json`, { pair: t.pair, captures: t.variants.map((v) => ({ key: variantKey(v), sha256: 'f'.repeat(64), findings: [] })) }, k.resultsDir);
    has(k.run().violations, 'HALLMARK_MISSING', '_system/home');
    k.write('_hallmark/_system/home.json', { pair: '_system/home', revision: TOOL, stages: { hero: { render: 'ran', findings: [] }, page: { render: 'ran', findings: [] } } }, k.resultsDir);
    const r = k.run();
    assert.deepEqual(r.violations, []);
    has(r.gaps, 'SYSTEM_THEME_SAME', '_system/social');
    k.registry.concepts = { ids: 1, scenes: ['home'], widths: [320, 1280], themes: ['light', 'dark'] };
    k.write('design/checks/coverage.json', k.registry);
    has(k.run().gaps, 'SYSTEM_THEME_MISSING', 'home/320/dark');
  },
  'tokens: a value in tokens.json and not in tokens.css, or the other way round, is drift': () => {
    const json = { color: { ink: { $value: 'a', $extensions: { pactlatch: { dark: 'b', srgb: '#000' } } } }, gutter: { $value: '4rem' } };
    assert.deepEqual(tokenDrift(json, '/* --x: 1; */ :root { --color-ink: a; --gutter: 4rem } [data-theme="dark"] { --color-ink: b; }'), []);
    assert.deepEqual(tokenDrift(json, ':root { --color-ink: a; --gutter: 3rem; }'), ['--color-ink: b is in tokens.json and not in tokens.css', '--gutter: 4rem is in tokens.json and not in tokens.css', '--gutter: 3rem is in tokens.css and not in tokens.json']);
  },
  'draft: concepts are compared, their findings are gaps and the direction stays pending': () => {
    const k = kit();
    k.write('design/preview/src/concepts/manifest.json', { ids: ['a'], scenes: { home: MATRIX }, compare: { home: MATRIX } });
    has(k.run().violations, 'REPORT_MISSING', '_concepts/a-home');
    for (const pair of ['_concepts/a-home', '_concepts/compare-home']) {
      const captures = variantsOf(MATRIX).map((v, i) => ({ key: variantKey(v), sha256: 'f'.repeat(64), findings: i ? [] : [{ code: 'A11Y', detail: 'contrast' }] }));
      k.write(`${pair}.json`, { pair, captures }, k.resultsDir);
    }
    has(k.run().violations, 'HALLMARK_MISSING', '_concepts/a-home');
    k.write('_hallmark/_concepts/a-home.json', { pair: '_concepts/a-home', revision: TOOL, stages: { page: { render: 'ran', findings: [] } } }, k.resultsDir);
    const r = k.run();
    assert.deepEqual(r.violations, []);
    has(r.gaps, 'DIRECTION_PENDING', 'concepts');
    has(r.gaps, 'A11Y', '_concepts/a-home');
  },
  'draft: a scene drawn by one concept is captured for that concept alone, without a sheet, and stays a gap': () => {
    const k = kit();
    k.write('design/preview/src/concepts/manifest.json', { ids: ['a', 'b'], scenes: { home: MATRIX, passport: MATRIX }, only: { passport: ['a'] }, compare: { home: MATRIX } });
    assert.deepEqual(conceptTargets(k.root).map((t) => t.pair), ['_concepts/a-home', '_concepts/b-home', '_concepts/compare-home', '_concepts/a-passport']);
    has(k.run().gaps, 'CONCEPT_SCENE_PARTIAL', 'passport');
  },
  'draft: a concept needs a light and a dark frame at each width, and two identical frames are one theme': () => {
    const k = kit();
    k.registry.concepts = { ids: 1, scenes: ['home'], widths: [320, 1280], themes: ['light', 'dark'] };
    k.write('design/checks/coverage.json', k.registry);
    const both = [{ width: [320, 1280], theme: ['light', 'dark'], locale: ['en'] }];
    const page = (matrix, hash) => {
      k.write('design/preview/src/concepts/manifest.json', { ids: ['a'], scenes: { home: matrix }, compare: { home: matrix } });
      for (const pair of ['_concepts/a-home', '_concepts/compare-home']) k.write(`${pair}.json`, { pair, captures: variantsOf(matrix).map((v) => ({ key: variantKey(v), sha256: hash(v), findings: [] })) }, k.resultsDir);
      k.write('_hallmark/_concepts/a-home.json', { pair: '_concepts/a-home', revision: TOOL, stages: { page: { render: 'ran', findings: [] } } }, k.resultsDir);
      return k.run();
    };
    const one = page(MATRIX, (v) => sha256(variantKey(v)));
    has(one.gaps, 'CONCEPT_THEME_MISSING', 'home/320/dark');
    has(one.gaps, 'CONCEPT_THEME_MISSING', 'home/1280/dark');
    has(page(both, (v) => sha256(String(v.width))).gaps, 'CONCEPT_THEME_SAME', '_concepts/a-home');
    const two = page(both, (v) => sha256(variantKey(v)));
    assert.deepEqual(two.violations, []);
    assert.equal(two.gaps.some((g) => g.code.startsWith('CONCEPT_THEME')), false);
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
    rejected((x) => { delete x.evidence.manifest.selection; }, 'preview');
    rejected((x) => { x.evidence.manifest.selection.captured = 0; }, 'preview');
    rejected((x) => { x.plan.profile = 'candidate'; x.evidence.manifest.verdict = 'COMPLETE'; }, 'preview');
    rejected((x) => { x.evidence.manifest = null; }, 'coverage');
    rejected((x) => { x.evidence.bundleDigest = 'y'; }, 'coverage');
    rejected((x) => { x.evidence.manifest.verdict = 'FAIL'; }, 'coverage');
    rejected((x) => { x.plan.profile = 'candidate'; }, 'coverage');
    rejected((x) => { x.evidence.acceptance = null; }, 'acceptance');
    rejected((x) => { x.evidence.acceptance.decision = 'FAIL'; }, 'acceptance');
    rejected((x) => { x.plan.profile = 'design-accepted'; }, 'acceptance');
    rejected((x) => { x.evidence.manifest.migration.violations = 1; }, 'migration');
    rejected((x) => { x.evidence.manifest.migration.checked = false; }, 'migration');
    rejected((x) => { delete x.evidence.manifest.hallmark; }, 'hallmark');
    rejected((x) => { x.evidence.manifest.hallmark.shards_reported = []; }, 'hallmark');
    rejected((x) => { x.policy = { ...POLICY, required_checks: ['plan', 'unknown'] }; }, 'unknown');
    assert.equal(aggregate({ ...good(), policy: { ...POLICY, required_checks: [] } }).ok, false);
  },
  'ci-required: the bridge needs the proof of this commit, cases and controls that failed': () => {
    const run = (change = () => {}) => {
      const x = good();
      x.policy = { ...POLICY, required_checks: ['plan', 'bridge'] };
      x.plan.jobs.bridge = { required: true };
      x.needs.bridge = { result: 'success' };
      x.evidence.proof = { ok: true, sha: A, checks: [{ command: 'node a.mjs', exit_code: 0, cases: 2, controls: [{ ok: true, exit_code: 1 }] }, { required_check: 'plan' }] };
      change(x);
      return aggregate(x).ok;
    };
    assert.equal(run(), true);
    for (const change of [
      (x) => { x.needs.bridge.result = 'skipped'; }, (x) => { x.evidence.proof = null; }, (x) => { x.evidence.proof.sha = OTHER; }, (x) => { x.evidence.proof.ok = false; }, (x) => { x.evidence.proof.checks.shift(); },
      (x) => { x.evidence.proof.checks[0].cases = 0; }, (x) => { x.evidence.proof.checks[0].exit_code = 1; }, (x) => { x.evidence.proof.checks[0].controls = []; }, (x) => { x.evidence.proof.checks[0].controls[0].exit_code = 0; },
    ]) assert.equal(run(change), false, String(change));
  },
  'registry: a check cannot be emptied, moved off a criterion or freed of a control while its name stays': () => {
    const check = { id: 'a', slices: ['S-1'], ac_ids: ['AC-001'], script: 'a.mjs', controls: [{ id: 'x', expect: 'case' }] };
    const lost = (change) => {
      const after = structuredClone(check);
      change(after);
      const kept = registered(JSON.stringify({ checks: [after] }));
      return registered(JSON.stringify({ checks: [check] })).filter((id) => !kept.includes(id)).length;
    };
    assert.equal(lost((c) => c.ac_ids.push('AC-002')), 0);
    for (const change of [(c) => { delete c.script; c.required_check = 'plan'; }, (c) => { c.script = 'b.mjs'; }, (c) => c.slices.pop(), (c) => c.ac_ids.pop(), (c) => c.controls.pop(), (c) => { c.controls[0].expect = 'other'; }]) assert.ok(lost(change) > 0, String(change));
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
    for (const rights of ['\n      contents: write', ' {contents: write}', ' { contents: read, id-token: "write" }', ' write-all']) assert.ok(codes(pinned.replace('    steps:', `    permissions:${rights}\n    steps:`)).includes('WORKFLOW_FORBIDDEN'), rights);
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
  'path boundary: bridge and DevRites files open only with commit B; product code and local Hallmark state never': () => {
    const before = ['PRODUCT.md'];
    const after = [...before, 'design/handoff.json'];
    for (const file of ['ci/bridge', 'ci/jobs/build.yml', '.devrites/work/x.md']) assert.deepEqual([pathAllowed(POLICY, before, file), pathAllowed(POLICY, after, file)], [false, true], file);
    for (const file of ['server/main.rs', 'ci/other.sh', '.hallmark/salt', '.hallmark/shots/a.png']) assert.equal(pathAllowed(POLICY, after, file), false, file);
    assert.equal(pathAllowed(POLICY, before, '.hallmark/log.json'), true);
  },
  'digest: the brief, the theme log and a token change it; handoff, PRD and retired or local tool files do not': () => {
    const k = approvedKit();
    const d0 = k.digest();
    for (const file of ['design/handoff.json', 'PRD.md', 'IMPECCABLE.md', '.impeccable/config.json', '.hallmark/salt', 'design/checks/coverage.json', 'design/evidence/audit.md']) {
      k.write(file, 'changed');
      assert.equal(k.digest(), d0, `${file} must not change design_digest`);
    }
    let last = d0;
    for (const file of ['HALLMARK.md', '.hallmark/log.json', '.hallmark/brand-spec.md', 'design/tokens.json', 'design/preview/src/theme.css']) {
      k.write(file, 'changed');
      assert.notEqual(k.digest(), last, `${file} must change design_digest`);
      last = k.digest();
    }
  },
  'normative: a changed PRD or rules version needs a new run A': async () => {
    const k = approvedKit();
    k.write('PRD.md', 'specification, next revision');
    decided(await k.verify(), 'FAIL', 'NORMATIVE_CHANGED');
  },
  'sources: a withheld brief and specification count by their recorded SHA-256 only': () => {
    const k = kit();
    const digestNow = () => digestOf(k.root, walk(k.root).filter(isDesign)).digest;
    const record = (...lines) => k.write('design/sources.sha256', lines.map((l) => `${l}\n`).join(''));
    const [brief, spec] = [`${sha256('brief')}  HALLMARK.md`, `${sha256('specification')}  PRD.md`];
    record(brief, spec);
    assert.deepEqual(k.run().violations, []);
    for (const file of ['HALLMARK.md', 'PRD.md']) fs.rmSync(path.join(k.root, file));
    assert.ok(!k.run().gaps.some((x) => x.code === 'SOURCE_MISSING'));
    assert.equal(normativeOf(k.root, walk(k.root), POLICY).prd_sha256, sha256('specification'));
    const digest = digestNow();
    record(brief, `${sha256('next revision')}  PRD.md`);
    assert.notEqual(digestNow(), digest, 'another specification must change design_digest');
    record(spec);
    has(k.run().gaps, 'SOURCE_MISSING', 'HALLMARK.md');
    for (const lines of [[brief, 'abc  PRD.md'], [brief, brief], [brief, `${sha256('system')}  DESIGN.md`]]) {
      record(...lines);
      has(k.run().violations, 'SOURCE_RECORD', 'design/sources.sha256');
    }
    k.write('PRD.md', 'another text');
    record(brief, spec);
    has(k.run().violations, 'SOURCE_RECORD', 'design/sources.sha256');
  },
  'false PASS: a static-only Hallmark result, a repeated frame, an empty shell and a stale index are rejected': () => {
    const k = kit();
    const first = JSON.parse(fs.readFileSync(k.result('D01-ONE/first'), 'utf8'));
    k.write('_hallmark/D01-ONE/first.json', { pair: 'D01-ONE/first', revision: TOOL, stages: { page: { render: 'not run: no puppeteer-core found', findings: [] } } }, k.resultsDir);
    k.write('D01-TWO/second.json', { ...first, pair: 'D01-TWO/second' }, k.resultsDir);
    let r = k.run();
    has(r.violations, 'HALLMARK_RENDER', 'D01-ONE/first');
    has(r.violations, 'FRAME_DUPLICATE', 'D01-TWO/second');
    assert.deepEqual([r.status['D01-ONE/first'], r.status['D01-TWO/second']], ['ready', 'ready']);
    k.write('_hallmark/D01-ONE/first.json', { pair: 'D01-ONE/first', revision: 'e'.repeat(40), stages: { page: { render: 'ran', findings: [] } } }, k.resultsDir);
    has(k.run().violations, 'HALLMARK_MISSING', 'D01-ONE/first');
    first.captures[0].findings = [{ code: 'EMPTY', detail: 'the page shows no text' }];
    first.captures.push({ key: '9999_light_en', sha256: 'f'.repeat(64), findings: [] });
    fs.writeFileSync(k.result('D01-ONE/first'), JSON.stringify(first));
    k.index = false;
    k.write('_preview/g-D01.json', { pair: '_preview/g-D01', rows: ['D01-ONE/first'], links: ['D01-ONE/first', 'D01-TWO/second'] }, k.resultsDir);
    r = k.run();
    has(r.violations, 'EMPTY', 'D01-ONE/first');
    has(r.violations, 'CAPTURE_UNEXPECTED', 'D01-ONE/first');
    has(r.violations, 'INDEX_MISMATCH', '_preview/g-D01');
    fs.rmSync(path.join(k.resultsDir, '_preview/g-D01.json'));
    has(k.run().violations, 'REPORT_MISSING', '_preview/g-D01');
  },
  'Hallmark: Floor and Reflex findings are gaps, a judged finding is a note, a missing configuration is rejected': () => {
    const k = kit();
    k.inventory.screens[0].states[0].status = 'ready';
    k.saveInventory();
    const findings = [{ grade: 'FAIL', gate: '12', evidence: 'floor' }, { grade: 'REFLEX', gate: '40', evidence: 'reflex' }, { grade: 'WARN', gate: 'F3', evidence: 'judged' }];
    k.write('_hallmark/D01-ONE/first.json', { pair: 'D01-ONE/first', revision: TOOL, stages: { page: { render: 'ran', findings } } }, k.resultsDir);
    const r = k.run();
    assert.deepEqual(r.violations, []);
    has(r.gaps, 'HALLMARK_FLOOR', 'D01-ONE/first');
    has(r.gaps, 'HALLMARK_REFLEX', 'D01-ONE/first');
    has(r.notes, 'HALLMARK_WARN', 'D01-ONE/first');
    assert.equal(r.status['D01-ONE/first'], 'ready');
    fs.rmSync(path.join(k.root, 'design/checks/hallmark.json'));
    has(k.run().violations, 'HALLMARK_CONFIG', 'design/checks/hallmark.json');
  },
  'inventory: an unknown group, criterion or feature state and a wrong evidence type are rejected': () => {
    const k = kit();
    k.inventory.screens.push({ ...k.inventory.screens[1], screen_id: 'D17-NEW', group: 'D17', route: '/new' }, { ...k.inventory.screens[1], screen_id: 'D00-NEW', group: 'D00', route: '/zero' });
    k.inventory.screens[0].states[0].ac = ['AC-777'];
    k.inventory.screens[0].states[0].feature = 'K09';
    k.inventory.ac_evidence['AC-001'].type = 'backend';
    k.inventory.flows.push(k.inventory.flows[0]);
    k.saveInventory();
    const r = k.run();
    has(r.violations, 'SCREEN_ID', 'D17-NEW');
    has(r.violations, 'SCREEN_ID', 'D00-NEW');
    has(r.violations, 'GROUP_UNKNOWN', 'D17-NEW');
    has(r.violations, 'AC_UNKNOWN', 'D01-ONE');
    has(r.violations, 'FEATURE_UNKNOWN', 'D01-ONE/first');
    has(r.violations, 'AC_EVIDENCE', 'AC-001');
    has(r.violations, 'FLOW_DUPLICATE', 'flows');
  },
  '2.1 shape: the registry has exactly D01 to D16, 200 criteria, K01 to K05, J01 to J10, R1 to R7, release R01 to R26 and 30 packages': () => {
    const { reg } = real();
    assert.deepEqual(specShape(reg), []);
    assert.deepEqual([reg.groups.length, Object.keys(reg.ac).length, Object.keys(reg.features).length, Object.keys(reg.release).length, Object.keys(reg.packages).length], [16, 200, 5, 26, 30]);
    const broken = (change, code, id) => {
      const copy = structuredClone(reg);
      change(copy);
      has(specShape(copy), code, id);
    };
    broken((x) => x.groups.push('D17'), 'GROUP_SET', 'D17');
    broken((x) => x.groups.unshift('D00'), 'GROUP_SET', 'D00');
    broken((x) => x.groups.splice(8, 1), 'GROUP_SET', 'D09');
    broken((x) => x.groups.push('D16'), 'GROUP_SET', 'group');
    broken((x) => delete x.ac['AC-200'], 'AC_SET', 'AC-200');
    broken((x) => { x.ac['AC-201'] = ['screen', 'P16']; }, 'AC_SET', 'AC-201');
    broken((x) => { x.ac['AC-150'][0] = 'vibes'; }, 'AC_EVIDENCE', 'AC-150');
    broken((x) => { x.ac['AC-150'][1] = 'P99'; }, 'AC_EVIDENCE', 'AC-150');
    broken((x) => delete x.features.K03, 'FEATURE_SET', 'K03');
    broken((x) => { x.features.K06 = x.features.K05; }, 'FEATURE_SET', 'K06');
    broken((x) => { x.features.K01.ac = ['AC-001']; }, 'FEATURE_SET', 'K01');
    broken((x) => delete x.journey_paths['journey:J07'], 'JOURNEY_SET', 'journey:J07');
    broken((x) => delete x.journey_paths['journey:R4'], 'JOURNEY_SET', 'journey:R4');
    broken((x) => { x.journey_paths['journey:J01'].ac = 'AC-191'; }, 'JOURNEY_SET', 'journey:J01');
    broken((x) => delete x.release['release:R26'], 'RELEASE_SET', 'release:R26');
    broken((x) => { x.release['release:R01'].ac = 'AC-165'; }, 'RELEASE_SET', 'release:R01');
    broken((x) => { x.release['release:R27'] = x.release['release:R26']; }, 'RELEASE_SET', 'release:R27');
    broken((x) => delete x.packages.K05, 'PACKAGE_SET', 'K05');
    broken((x) => delete x.group_routes.D16, 'GROUP_SET', 'D16');
    broken((x) => x.concepts.scenes.splice(1, 1), 'CONCEPT_SET', 'concepts');
    broken((x) => x.concepts.themes.pop(), 'CONCEPT_SET', 'concepts');
  },
  'schemas: the real files validate and a wrong value is named': () => {
    const { inv, reg, m, policy, hallmark, schema } = real();
    for (const [name, value] of Object.entries({ inventory: inv, coverage: reg, migration: m, policy, hallmark })) assert.deepEqual(validate(schema(name), value).slice(0, 5), [], name);
    const wrong = (name, value, change, text) => {
      const copy = structuredClone(value);
      change(copy);
      assert.ok(validate(schema(name), copy).some((e) => e.includes(text)), `${name}: expected an error about ${text}`);
    };
    wrong('inventory', inv, (x) => { x.screens[0].states[0].status = 'done'; }, 'status');
    wrong('inventory', inv, (x) => { x.groups.D17 = 'Extra'; }, 'D17 is not allowed');
    wrong('coverage', reg, (x) => delete x.release, 'release is missing');
    wrong('policy', policy, (x) => { x.profile = 'design-accepted'; }, 'profile');
    wrong('policy', policy, (x) => x.after_acceptance_paths.push('server/'), 'after_acceptance_paths');
    wrong('hallmark', hallmark, (x) => x.requests.push({ id: 'x', op: 'exec' }), 'op');
    wrong('hallmark', hallmark, (x) => x.requests.push({ id: 'x', op: 'deal', prompt: '--log /etc/passwd' }), 'prompt');
    wrong('hallmark', hallmark, (x) => { x.tool.revision = 'main'; }, 'revision');
    wrong('migration', m, (x) => { x.inputs[0].status = 'forgotten'; }, 'status');
    const handoff = { schema_version: 1, source_sha: A, design_digest: 'a'.repeat(64), run_id: 7, run_attempt: 1, report_digest: 'b'.repeat(64), approved_by: 'owner', approved_at: '2026-01-01T00:00:00.000Z', approval_ref: 'https://github.com/example/kit/actions/runs/9/attempts/1', decision: 'approved' };
    assert.deepEqual(validate(schema('handoff'), handoff), []);
    assert.ok(validate(schema('handoff'), { ...handoff, note: 'approved by hand' }).length > 0);
  },
  'migration: 161 screens, 36 flows, 1 816 states, 468 not applicable and 72 linked criteria of the base are all still here': () => {
    const { inv, reg, m, policy, baseInv, baseReg } = real();
    assert.deepEqual(migrationCheck({ m, baseInv, baseReg, inv, reg, policy }), []);
    assert.deepEqual([m.snapshot.screens, m.snapshot.flows, m.snapshot.states_pending, m.snapshot.states_not_applicable, m.snapshot.ac_linked], [161, 36, 1816, 468, 72]);
    assert.equal(m.snapshot.inventory_sha256, sha256(git('show', `${m.base.sha}:design/inventory.json`)));
    assert.equal(m.owner_decisions.every((d) => d.status === 'preserved'), true);
  },
  'migration: a lost path, a reused ID, a state turned not applicable, a dropped link and a weakened registry are rejected': () => {
    const { inv, reg, m, policy, baseInv, baseReg } = real();
    const broken = (change, code, id) => {
      const copy = { m: structuredClone(m), inv: structuredClone(inv), reg: structuredClone(reg), baseInv, baseReg, policy };
      change(copy);
      has(migrationCheck(copy), code, id);
    };
    const screen = (x, id) => x.inv.screens.find((s) => s.screen_id === id);
    broken((x) => { x.inv.screens = x.inv.screens.filter((s) => s.screen_id !== 'D01-APPROVE'); }, 'BASELINE_LOST', 'D01-APPROVE');
    broken((x) => { screen(x, 'D01-APPROVE').route = '/agents'; }, 'ID_REUSED', 'D01-APPROVE');
    broken((x) => { screen(x, 'D02-HOME').title = 'Agent registry'; }, 'ID_REUSED', 'D02-HOME');
    broken((x) => { screen(x, 'D01-APPROVE').states.shift(); }, 'BASELINE_LOST', 'D01-APPROVE/one-time');
    broken((x) => { Object.assign(screen(x, 'D01-APPROVE').states[0], { status: 'not_applicable', reason: 'static' }); }, 'ID_REUSED', 'D01-APPROVE/one-time');
    broken((x) => { screen(x, 'D01-APPROVE').states[0].title = 'Passport'; }, 'ID_REUSED', 'D01-APPROVE/one-time');
    broken((x) => { x.inv.flows = x.inv.flows.filter((f) => f.flow_id !== 'F-36'); }, 'BASELINE_LOST', 'F-36');
    broken((x) => { x.inv.flows[0].pairs.shift(); }, 'BASELINE_LOST', 'F-01');
    broken((x) => { x.inv.flows[0].title = 'Something else'; }, 'ID_REUSED', 'F-01');
    broken((x) => { x.inv.ac_index['AC-001'].shift(); }, 'BASELINE_LOST', 'AC-001');
    broken((x) => { x.reg.site_routes.shift(); }, 'REGISTRY_WEAKENED', 'site_routes: /');
    broken((x) => { delete x.reg.screens['D01-APPROVE']; }, 'REGISTRY_WEAKENED', 'screens: D01-APPROVE');
    broken((x) => { x.reg.matrices.web[0].width.pop(); }, 'REGISTRY_WEAKENED', 'matrices: web');
    broken((x) => { x.reg.ac['AC-001'][0] = 'backend'; }, 'REGISTRY_WEAKENED', 'ac: AC-001');
    broken((x) => { x.reg.required_sources = x.reg.required_sources.filter((f) => f !== 'DESIGN.md'); }, 'REGISTRY_WEAKENED', 'required_sources: DESIGN.md');
    broken((x) => { x.m.snapshot.screens = 160; }, 'BASELINE_MISMATCH', 'screens');
    broken((x) => { x.m.base.repository_id = 2; }, 'BASELINE_MISMATCH', 'base');
    broken((x) => { x.baseInv = null; }, 'BASELINE_UNAVAILABLE', m.base.sha);
    has(migrationCheck({ m: null, inv, reg, policy }), 'MIGRATION_MISSING', 'design/migration.json');
    // A successor named in id_map is the only way to rename.
    const renamed = { m: structuredClone(m), inv: structuredClone(inv), reg, baseInv, baseReg, policy };
    screen(renamed, 'D02-COMMUNITY').screen_id = 'D02-FORUM';
    has(migrationCheck(renamed), 'BASELINE_LOST', 'D02-COMMUNITY');
    renamed.m.id_map.screens['D02-COMMUNITY'] = 'D02-FORUM';
    assert.equal(migrationCheck(renamed).some((v) => v.id.startsWith('D02-COMMUNITY')), false);
  },
  'migration: a replaced screen lives on in its successor, in the inventory and in the registry, and its ID never comes back': () => {
    const { inv, reg, m, policy, baseInv, baseReg } = real();
    assert.deepEqual(m.id_map.screens, { 'D04-GRANT': 'D12-GRANT', 'D04-GRANT-NEW': 'D12-CONSENT', 'D04-REVOKE': 'D13-REVOKE' });
    const broken = (change, code, id) => {
      const copy = { m: structuredClone(m), inv: structuredClone(inv), reg: structuredClone(reg), baseInv, baseReg, policy };
      change(copy);
      has(migrationCheck(copy), code, id);
    };
    const screen = (x, id) => x.inv.screens.find((s) => s.screen_id === id);
    const state = (x, id, st) => screen(x, id).states.find((t) => t.state_id === st);
    const drop = (list, value) => list.splice(list.findIndex((v) => String(v) === value), 1);
    broken((x) => { delete x.m.id_map.screens['D04-GRANT']; }, 'BASELINE_LOST', 'D04-GRANT');
    broken((x) => { delete x.m.id_map.screens['D04-GRANT']; }, 'REGISTRY_WEAKENED', 'screens: D04-GRANT');
    broken((x) => { screen(x, 'D12-GRANT').states = screen(x, 'D12-GRANT').states.filter((t) => t.state_id !== 'paused'); }, 'BASELINE_LOST', 'D04-GRANT/paused');
    broken((x) => { state(x, 'D12-GRANT', 'paused').title = 'Something else'; }, 'ID_REUSED', 'D04-GRANT/paused');
    broken((x) => { Object.assign(state(x, 'D12-CONSENT', 'denied'), { status: 'not_applicable', reason: 'static' }); }, 'BASELINE_LOST', 'D04-GRANT-NEW/denied');
    broken((x) => { drop(x.inv.flows.find((f) => f.flow_id === 'F-04').pairs, 'D13-REVOKE/result'); }, 'BASELINE_LOST', 'F-04');
    broken((x) => { drop(x.inv.ac_index['AC-012'], 'D12-GRANT/budget-exhausted'); }, 'BASELINE_LOST', 'AC-012');
    broken((x) => { delete x.reg.screens['D13-REVOKE']; }, 'REGISTRY_WEAKENED', 'screens: D04-REVOKE');
    broken((x) => { x.reg.screens['D12-CONSENT'].matrix = 'email'; }, 'REGISTRY_WEAKENED', 'screens: D04-GRANT-NEW');
    broken((x) => { drop(x.reg.pairs, 'D13-REVOKE/confirm-one'); }, 'REGISTRY_WEAKENED', 'pairs: D13-REVOKE/confirm-one');
    broken((x) => { drop(x.reg.transitions, 'D12-GRANT/active,D12-GRANT/paused'); }, 'REGISTRY_WEAKENED', 'transitions: D12-GRANT/active > D12-GRANT/paused');
    broken((x) => { x.inv.screens.push({ ...screen(x, 'D04-AGENTS'), screen_id: 'D04-GRANT' }); }, 'ID_REUSED', 'D04-GRANT');
  },
  'real inventory: D01 to D16 pass, a status earned in CI is the only violation where nothing is rendered; D09 and D16 are counted': () => {
    const k = realKit();
    const r = k.run();
    // The kit renders no state, so each status above pending in the real inventory must be reported here, and nothing else may be.
    const claimed = k.inventory.screens.flatMap((s) => s.states.filter((t) => ['ready', 'verified'].includes(t.status)).map((t) => `STATUS_OVERCLAIMED ${s.screen_id}/${t.state_id}`));
    assert.deepEqual(r.violations.map((v) => `${v.code} ${v.id}`).sort(), claimed.sort());
    assert.deepEqual([r.totals.screens, r.totals.states, r.totals.verified], [k.inventory.screens.length, r.totals.pending, 0]);
    assert.equal(Object.keys(r.groups).length, 16);
    assert.ok(r.groups.D09.states > 0 && r.groups.D16.states > 0);
    has(r.gaps, 'STATE_PENDING', 'D09-AGENTS/first-run');
    has(r.gaps, 'STATE_PENDING', 'D16-WIZARD/goal');
    has(r.gaps, 'SOURCE_MISSING', 'DESIGN.md');
  },
  'real inventory: a forgotten page, a false not-applicable, a link outside the index, a duplicate, a missing mandatory state and a wrong journey are rejected': () => {
    const broken = (change, code, id) => {
      const k = realKit();
      change(k);
      k.saveInventory();
      has(k.run().violations, code, id);
    };
    const screen = (k, id) => k.inventory.screens.find((s) => s.screen_id === id);
    const state = (k, pair) => screen(k, pair.split('/')[0]).states.find((t) => t.state_id === pair.split('/')[1]);
    broken((k) => { k.inventory.screens = k.inventory.screens.filter((s) => s.screen_id !== 'D09-AGENTS'); }, 'SCREEN_MISSING', 'D09-AGENTS');
    broken((k) => { k.inventory.screens = k.inventory.screens.filter((s) => s.screen_id !== 'D16-AGENT-LOGIN'); }, 'ROUTE_REQUIRED', '/developers/agent-login');
    broken((k) => { screen(k, 'D10-PASSPORT').route = '/passport'; }, 'ROUTE_REQUIRED', '/agents/{id}/passport');
    broken((k) => { Object.assign(state(k, 'D13-CONNECTIONS/filtered'), { status: 'not_applicable', reason: 'because' }); }, 'NA_REASON', 'D13-CONNECTIONS/filtered');
    broken((k) => { Object.assign(state(k, 'D13-REVOCATION/summary-1-of-3'), { status: 'not_applicable', reason: 'static' }); }, 'STATE_MISSING', 'D13-REVOCATION/summary-1-of-3');
    broken((k) => { k.inventory.ac_index['AC-190'].push('D99-NOWHERE/x'); }, 'LINK_BROKEN', 'AC-190');
    broken((k) => { k.inventory.screens.push(screen(k, 'D12-CONSENT')); }, 'SCREEN_DUPLICATE', 'D12-CONSENT');
    broken((k) => { screen(k, 'D12-GRANT').states.push(state(k, 'D12-GRANT/diverged')); }, 'STATE_DUPLICATE', 'D12-GRANT/diverged');
    broken((k) => { for (const s of k.inventory.screens) for (const t of s.states) if (t.feature === 'K01' && t.feature_state === 'overdue') delete t.feature_state; }, 'FEATURE_STATE_MISSING', 'K01:overdue');
    broken((k) => { for (const s of k.inventory.screens.filter((x) => x.group === 'D07')) for (const t of s.states) if (t.feature === 'K03') delete t.feature; }, 'FEATURE_ENTRY_MISSING', 'K03:D07');
    broken((k) => { for (const s of k.inventory.screens) for (const t of s.states) if (t.feature === 'K04') t.ac = (t.ac ?? []).filter((ac) => ac !== 'AC-160'); }, 'FEATURE_AC', 'K04:AC-160');
    broken((k) => { k.inventory.flows.find((f) => f.flow_id === 'journey:J05').path.reverse(); }, 'JOURNEY_PATH', 'journey:J05');
    broken((k) => { k.inventory.flows = k.inventory.flows.filter((f) => f.flow_id !== 'journey:R3'); }, 'FLOW_MISSING', 'journey:R3');
    broken((k) => { delete k.inventory.ac_index['AC-163']; }, 'AC_UNMAPPED', 'AC-163');
    broken((k) => { k.inventory.ac_index['AC-199'] = ['D16-WIZARD/unknown-system']; }, 'AC_UNMAPPED', 'AC-199');
    broken((k) => { k.inventory.ac_evidence['AC-176'].type = 'screen'; }, 'AC_EVIDENCE', 'AC-176');
    broken((k) => { state(k, 'D09-AGENTS/list').status = 'verified'; }, 'STATUS_OVERCLAIMED', 'D09-AGENTS/list');
    // Running the migration twice must not double anything.
    broken((k) => { k.inventory.screens.push(...k.inventory.screens.filter((s) => s.group === 'D16')); }, 'SCREEN_DUPLICATE', 'D16-WIZARD');
  },
  'retired tooling: no active input of the real tree names it, and one that does is found': () => {
    assert.deepEqual(retiredToolRefs(ROOT, git('ls-files', '-z').split('\0').filter(Boolean)), []);
    const k = kit();
    k.write('design/README.md', 'Run the Impeccable detector first.');
    k.write('design/migration.json', 'Impeccable was replaced.');
    assert.deepEqual(retiredToolRefs(k.root, walk(k.root)), ['design/README.md']);
  },
  'matrix: the split is deterministic and balanced, and the whole inventory fits one run': () => {
    const items = Array.from({ length: 40 }, (_, i) => ({ pair: `p${String(i).padStart(2, '0')}`, w: [30, 30, 12, 6, 3][i % 5] }));
    const place = spread(items, 4, (x) => x.w);
    assert.deepEqual([...spread([...items].reverse(), 4, (x) => x.w)].sort(), [...place].sort());
    const load = [1, 2, 3, 4].map((n) => items.filter((x) => place.get(x.pair) === n).reduce((sum, x) => sum + x.w, 0));
    assert.ok(Math.max(...load) - Math.min(...load) <= 30, `unbalanced: ${load}`);
    const { inv, reg, policy, hallmark, m } = real();
    const b = budgetOf({ root: temp('empty'), files: [], reg, inv, policy, cfg: hallmark });
    // 1 166 x 30 + 563 x 30 + 31 x 18 + 6 x 6 + 19 x 3 + 31 x 12 at the base, as PRD 1.4 states.
    assert.equal(m.snapshot.variants, 52893);
    assert.ok(b.full.variants > m.snapshot.variants && b.full.detector_runs > 0);
    assert.ok(b.full.shards <= b.max_shards, `the whole inventory needs ${b.full.shards} shards`);
    assert.ok(b.capacity_seconds <= policy.budget.timeout_minutes * 60 * 0.8);
    assert.deepEqual([b.now.shards, b.now.detector_runs], [1, 0]);
  },
  'selection: a page is affected by its text, by a file it loads through another one, by its source and by its matrix, and by nothing else': () => {
    const k = kit();
    const dist = temp('dist');
    const put = (file, body) => k.write(file, body, dist);
    const page = (pair, asset) => put(`s/${pair}/index.html`, `<script src="/_astro/${asset}"></script>${pair}`);
    page('D01-ONE/first', 'a.js');
    page('D01-TWO/second', 'b.js');
    put('_astro/a.js', 'import "./deep.js"');
    put('_astro/b.js', '1');
    put('_astro/deep.js', '1');
    put('index.html', 'index');
    put('g/D01/index.html', 'group');
    const digests = () => pageDigests({ root: k.root, files: walk(k.root), dist, reg: k.registry, inv: k.inventory, cfg: HALLMARK });
    const before = digests();
    assert.deepEqual(Object.keys(before), ['_preview/index', '_preview/g-D01', 'D01-ONE/first', 'D01-TWO/second']);
    const changed = (change) => {
      change();
      const after = digests();
      const out = Object.keys(after).filter((p) => after[p] !== before[p]);
      Object.assign(before, after);
      return out;
    };
    assert.deepEqual(changed(() => {}), []);
    assert.deepEqual(changed(() => put('_astro/deep.js', '2')), ['D01-ONE/first']);
    assert.deepEqual(changed(() => put('s/D01-TWO/second/index.html', '<script src="/_astro/b.js"></script>other')), ['D01-TWO/second']);
    assert.deepEqual(changed(() => k.write('design/preview/src/states/D01-TWO/second.astro', '<b>state</b>')), ['D01-TWO/second']);
    assert.deepEqual(changed(() => { k.registry.matrices.web = [{ width: [320], theme: ['light'], locale: ['en'] }]; }), ['D01-ONE/first', 'D01-TWO/second']);
  },
  'selection: a push takes what changed, a sample for every role and the indexes; anything unknown takes the whole matrix': () => {
    const pages = { '_preview/index': 'i', a: '1', b: '1', c: '1', d: '1', fresh: '1' };
    const base = { sha: A, run_id: 5, pages: { '_preview/index': 'i', a: '1', b: '0', c: '1', d: '1' } };
    const roles = { user: ['a'], owner: ['c', 'd', 'gone'], nobody: ['gone'] };
    const r = selectPages({ pages, base, full: null, roles, seed: B });
    assert.deepEqual([r.mode, r.changed, Object.keys(r.sample), r.base], ['affected', 2, ['user', 'owner'], { sha: A, run_id: 5 }]);
    assert.deepEqual([...r.capture, ...r.carried].sort(), Object.keys(pages).sort());
    for (const p of ['_preview/index', 'a', 'b', 'fresh', r.sample.owner]) assert.ok(r.capture.includes(p), p);
    assert.equal(r.carried.length, 1);
    assert.deepEqual(selectPages({ pages, base, full: null, roles, seed: B }), r);
    for (const input of [{ base, full: 'candidate' }, { base: null, full: null }, { base: { problem: 'the checks changed' }, full: null }]) {
      const all = selectPages({ pages, roles, seed: B, ...input });
      assert.deepEqual([all.mode, all.capture.length, all.carried], ['full', 6, []]);
    }
  },
  'selection: an earlier result stands only for the same bytes, and a shortened or foreign selection is rejected': () => {
    const earlier = temp('earlier');
    const put = (dir, p, sha) => { fs.writeFileSync(path.join(dir, `${p}.json`), JSON.stringify({ pair: p, sha })); };
    put(earlier, 'b', A);
    const again = { mode: 'affected', reason: 'x', capture: ['a'], carried: ['b'] };
    const base = { pages: { b: '1' }, results: earlier };
    const run = (change = () => {}, captured = B) => {
      const resultsDir = temp('now');
      put(resultsDir, 'a', captured);
      const x = { chosen: { sha: B, ...structuredClone(again), pages: { a: '1', b: '1' } }, again, base, resultsDir, sha: B };
      change(x);
      return [carryOver(x).map((v) => v.id), fs.existsSync(path.join(resultsDir, 'b.json'))];
    };
    assert.deepEqual(run(), [[], true]);
    assert.deepEqual(run((x) => { x.chosen.pages.b = '2'; })[0], ['b']);
    assert.deepEqual(run((x) => { x.chosen.capture = []; }), [['selection'], false]);
    assert.deepEqual(run((x) => { x.chosen.sha = A; }), [['selection'], false]);
    assert.deepEqual(run((x) => { x.chosen = null; }), [['selection'], false]);
    assert.deepEqual(run(undefined, A)[0], ['a']);
    assert.deepEqual(run((x) => put(x.resultsDir, 'b', B))[0], ['b']);
  },
  'matrix: shards fill the free slots and grow past them only when one would run out of time': () => {
    const b = { timeout_minutes: 30, headroom: 0.8, setup_seconds: 120, seconds_per_variant: 1, seconds_per_detector_run: 1, target_seconds: 240, max_parallel: 19 };
    assert.deepEqual([0, 100, 241, 10000, 30000].map((n) => shardsFor(b, n, 0).shards), [1, 1, 2, 19, 23]);
  },
  'restore: the base commit restores into a temporary copy, byte for byte, and passes its own self-test': () => {
    const { m } = real();
    const dir = temp('base');
    execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', '--format=tar', m.base.sha], { cwd: ROOT, maxBuffer: 256 << 20 }) });
    assert.equal(sha256(fs.readFileSync(path.join(dir, 'design/inventory.json'))), m.snapshot.inventory_sha256);
    assert.equal(sha256(fs.readFileSync(path.join(dir, 'design/checks/coverage.json'))), m.snapshot.coverage_sha256);
    assert.equal(sha256(fs.readFileSync(path.join(dir, 'design/flows.md'))), m.snapshot.flows_sha256);
    for (const prefix of m.frozen) for (const f of walk(path.join(dir, prefix))) assert.deepEqual(fs.readFileSync(path.join(ROOT, prefix, f)), fs.readFileSync(path.join(dir, prefix, f)), `${prefix}${f} changed`);
    for (const c of m.concepts) assert.ok(walk(path.join(dir, `design/preview/src/concepts/${c.id.toLowerCase()}`)).length > 0, `concept ${c.id} is not in the base commit`);
    const report = path.join(dir, '.report');
    execFileSync(process.execPath, [path.join(dir, 'design/checks/selftest.mjs')], { env: { PATH: process.env.PATH, REPORT_DIR: report }, stdio: 'pipe' });
    const old = JSON.parse(fs.readFileSync(path.join(report, 'selftest.json'), 'utf8'));
    assert.deepEqual([old.ok, old.failed, old.passed > 20], [true, 0, true]);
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
