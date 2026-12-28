#!/usr/bin/env node
// Design acceptance checker for PRD 8.0 and 9.4. It runs on GitHub Actions runners only.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const env = process.env;
const POLICY = 'design/checks/policy.json';
const REGISTRY = 'design/checks/coverage.json';
const HANDOFF = 'design/handoff.json';
const STATES = 'design/preview/src/states/';
const CONCEPTS = 'design/preview/src/concepts/manifest.json';
const CI = '.github/workflows/ci.yml';
const APPROVE = '.github/workflows/approve-design.yml';
const KINDS = ['normal', 'busy', 'empty', 'loading', 'partial', 'stale', 'forbidden', 'error', 'offline', 'reopen'];
const RANK = { pending: 0, ready: 1, verified: 2 };
const HARD = ['MARKER', 'LANG', 'LOAD', 'EXTERNAL_REQUEST'];
const HANDOFF_FIELDS = ['schema_version', 'source_sha', 'design_digest', 'run_id', 'run_attempt', 'report_digest', 'approved_by', 'approved_at', 'approval_ref', 'decision'];
const HEX40 = /^[0-9a-f]{40}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const INT = /^[1-9][0-9]*$/;

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const byBytes = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const readOrNull = (file) => {
  try {
    return readJson(file);
  } catch {
    return null;
  }
};
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 1)}\n`);
};
const summary = (text) => env.GITHUB_STEP_SUMMARY && fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n`);
const output = (key, value) => env.GITHUB_OUTPUT && fs.appendFileSync(env.GITHUB_OUTPUT, `${key}=${value}\n`);

export function walk(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join('/')];
  });
}

// PRD 9.4: byte-sorted [path, sha256] pairs, compact JSON, no BOM, no trailing newline.
export function digestOf(root, files) {
  const pairs = [...files].sort(byBytes).map((file) => {
    if (path.isAbsolute(file) || file.includes('\\') || file.split('/').includes('..')) throw new Error(`path outside the project: ${file}`);
    const full = path.join(root, file);
    if (fs.lstatSync(full).isSymbolicLink()) throw new Error(`symbolic link in a digest set: ${file}`);
    return [file, sha256(fs.readFileSync(full))];
  });
  return { files: pairs, digest: sha256(JSON.stringify(pairs)) };
}

const outsideDesign = (f) => f === HANDOFF || f === 'design/acceptance.json' || f === 'design/check.mjs' || f.startsWith('design/checks/') || f.startsWith('design/evidence/');
export const isDesign = (f) => (['IMPECCABLE.md', 'PRODUCT.md', 'DESIGN.md'].includes(f) || f.startsWith('.impeccable/') || f.startsWith('design/')) && !outsideDesign(f);
export const isTool = (f) => f === 'design/check.mjs' || f.startsWith('design/checks/') || f.startsWith('.github/workflows/');
export const allowed = (patterns, file) => patterns.some((p) => p === file || (p.endsWith('/') && file.startsWith(p)) || (p === '*.md' && /^[^/]+\.md$/.test(file)));

export function variantsOf(matrix) {
  return matrix.flatMap((dims) => Object.entries(dims).reduce((acc, [key, values]) => acc.flatMap((v) => values.map((x) => ({ ...v, [key]: x }))), [{}]));
}
export const variantKey = (variant) => Object.values(variant).join('_');

// Concept explorations are tooling targets: compared side by side, never accepted as states.
export function conceptTargets(root) {
  const m = readOrNull(path.join(root, CONCEPTS));
  if (!m) return [];
  return Object.entries(m.scenes).flatMap(([scene, matrix]) => [
    ...m.ids.map((id) => ({ pair: `_concepts/${id}-${scene}`, url: `/concepts/${id}/${scene}/`, variants: variantsOf(matrix) })),
    { pair: `_concepts/compare-${scene}`, url: `/concepts/compare/${scene}/`, variants: variantsOf(m.compare[scene]), sheet: true },
  ]);
}

function git(root) {
  const run = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
  const list = (text) => text.split('\0').filter(Boolean);
  const quiet = (fn, fallback) => {
    try {
      return fn();
    } catch {
      return fallback;
    }
  };
  return {
    files: () => list(run('ls-files', '-z')),
    lastChange: (file) => run('log', '-1', '--format=%H', '--', file).trim(),
    parents: (sha) => run('rev-list', '--parents', '-n', '1', sha).trim().split(' ').slice(1),
    changed: (a, b) => list(run('diff', '--name-only', '-z', a, b)),
    isAncestor: (a, b) => quiet(() => (run('merge-base', '--is-ancestor', a, b), true), false),
    show: (sha, file) => quiet(() => run('show', `${sha}:${file}`), null),
  };
}

export function github(repo, token) {
  const headers = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'pactlatch-design-check' };
  const get = async (route) => {
    const res = await fetch(`https://api.github.com${route}`, { headers });
    if (res.status === 404 || res.status === 410) return null;
    if (!res.ok) throw new Error(`GitHub API answered ${res.status} for ${route}`);
    return res.json();
  };
  return {
    run: (id, attempt) => get(`/repos/${repo}/actions/runs/${id}/attempts/${attempt}`),
    mainHead: async () => (await get(`/repos/${repo}/git/ref/heads/main`))?.object?.sha ?? null,
    permission: async (user) => (await get(`/repos/${repo}/collaborators/${encodeURIComponent(user)}/permission`))?.permission ?? null,
    successfulRuns: async () => (await get(`/repos/${repo}/actions/workflows/ci.yml/runs?branch=main&status=success&per_page=100`))?.workflow_runs ?? [],
    artifact: async (runId, name) => {
      const found = await get(`/repos/${repo}/actions/runs/${runId}/artifacts?per_page=100&name=${encodeURIComponent(name)}`);
      const item = (found?.artifacts ?? []).filter((a) => a.name === name && !a.expired).sort((a, b) => b.id - a.id)[0];
      if (!item) return null;
      // The download answers with a redirect to signed storage; the token must not follow it.
      const first = await fetch(item.archive_download_url, { headers, redirect: 'manual' });
      const location = first.headers.get('location');
      const res = location ? await fetch(location) : first;
      if (!res.ok) throw new Error(`artifact ${name} of run ${runId} answered ${res.status}`);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'artifact-'));
      fs.writeFileSync(`${dir}.zip`, Buffer.from(await res.arrayBuffer()));
      execFileSync('unzip', ['-q', `${dir}.zip`, '-d', dir]);
      return dir;
    },
  };
}

// Compares the inventory with the independent registry and with what the run actually rendered.
// violations fail every profile; gaps are allowed in a draft and fail a candidate.
export function evaluate({ root, files, resultsDir }) {
  const violations = [];
  const gaps = [];
  const bad = (code, id, message) => violations.push({ code, id, message });
  const gap = (code, id, message) => gaps.push({ code, id, message });
  const tracked = new Set(files);
  const reg = readJson(path.join(root, REGISTRY));
  const pairs = new Map();
  const status = {};
  const tally = (ids) => ({
    states: ids.length,
    pending: ids.filter((id) => status[id] === 'pending').length,
    ready: ids.filter((id) => status[id] === 'ready').length,
    verified: ids.filter((id) => status[id] === 'verified').length,
  });
  let screens = [];
  let notApplicable = 0;
  const finish = () => {
    const ids = [...pairs.keys()];
    const inGroup = (g) => ids.filter((id) => id.startsWith(`${g}-`));
    const inSection = (n) => ids.filter((id) => (reg.screens[id.split('/')[0]]?.prd ?? []).some((p) => p === n || p.startsWith(`${n}.`)));
    return {
      violations,
      gaps,
      status,
      totals: { screens: screens.length, not_applicable: notApplicable, ...tally(ids) },
      groups: Object.fromEntries(reg.groups.map((g) => [g, tally(inGroup(g))])),
      sections: Object.fromEntries(reg.sections.map((n) => [n, tally(inSection(n))])),
    };
  };

  for (const src of reg.required_sources) {
    const present = src.endsWith('/') ? files.some((f) => f.startsWith(src)) : tracked.has(src);
    if (!present) gap('SOURCE_MISSING', src, `required source ${src} is not in the repository`);
  }
  if (tracked.has('design/acceptance.json')) bad('ACCEPTANCE_TRACKED', 'design/acceptance.json', 'the CI verdict is a run artifact and must not be committed');
  for (const note of reg.review_notes.filter((f) => tracked.has(f))) {
    const text = fs.readFileSync(path.join(root, note), 'utf8');
    for (const g of reg.groups) if (!text.includes(g)) gap('REVIEW_MISSING', note, `${note} has no notes for ${g}`);
  }

  if (!tracked.has('design/inventory.json')) return finish();
  let inv;
  try {
    inv = readJson(path.join(root, 'design/inventory.json'));
  } catch (error) {
    bad('INVENTORY_INVALID', 'design/inventory.json', error.message);
    return finish();
  }
  screens = Array.isArray(inv.screens) ? inv.screens : [];
  if (!screens.length) bad('INVENTORY_INVALID', 'design/inventory.json', 'screens is empty');

  const seen = new Set();
  for (const s of screens) {
    const sid = String(s.screen_id);
    if (!/^D0[1-8]-[A-Z0-9]+(-[A-Z0-9]+)*$/.test(sid)) bad('SCREEN_ID', sid, 'screen_id must look like D0n-NAME');
    if (seen.has(sid)) bad('SCREEN_DUPLICATE', sid, 'screen_id is used twice');
    seen.add(sid);
    if (s.group !== sid.slice(0, 3)) bad('SCREEN_FIELD', sid, 'group does not match the screen_id prefix');
    for (const key of ['route', 'title']) if (typeof s[key] !== 'string' || !s[key]) bad('SCREEN_FIELD', sid, `${key} is missing`);
    for (const key of ['roles', 'prd', 'states']) if (!Array.isArray(s[key]) || !s[key].length) bad('SCREEN_FIELD', sid, `${key} is empty`);
    for (const key of ['permissions', 'ac']) if (!Array.isArray(s[key])) bad('SCREEN_FIELD', sid, `${key} is missing`);
    for (const role of s.roles ?? []) if (!inv.actors?.[role]) bad('ROLE_UNKNOWN', sid, `role ${role} is not in actors`);
    for (const p of s.permissions ?? []) if (!inv.permissions?.[p]) bad('PERMISSION_UNKNOWN', sid, `permission ${p} is not in permissions`);
    const kinds = new Set();
    const ids = new Set();
    let applicable = 0;
    for (const st of Array.isArray(s.states) ? s.states : []) {
      const id = `${sid}/${st.state_id}`;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(st.state_id))) bad('STATE_ID', id, 'state_id must be lowercase kebab-case');
      if (ids.has(st.state_id)) bad('STATE_DUPLICATE', id, 'state_id is used twice in this screen');
      ids.add(st.state_id);
      kinds.add(st.kind);
      if (!KINDS.includes(st.kind)) bad('STATE_FIELD', id, `kind ${st.kind} is not known`);
      if (st.status === 'not_applicable') {
        notApplicable += 1;
        if (!inv.na_reasons?.[st.reason]) bad('NA_REASON', id, 'a state that is not applicable needs a reason code from na_reasons');
        continue;
      }
      if (!(st.status in RANK)) bad('STATE_FIELD', id, `status ${st.status} is not known`);
      if (typeof st.title !== 'string' || !st.title) bad('STATE_FIELD', id, 'title is missing');
      if (!Array.isArray(st.actions)) bad('STATE_FIELD', id, 'actions is missing');
      if (st.preview !== `s/${id}/`) bad('STATE_FIELD', id, 'preview must be s/{screen_id}/{state_id}/');
      if (st.check !== `evidence/results/${id}.json`) bad('STATE_FIELD', id, 'check must be evidence/results/{screen_id}/{state_id}.json');
      applicable += 1;
      pairs.set(id, { screen: s, state: st });
    }
    if (!applicable) bad('SCREEN_FIELD', sid, 'no applicable state');
    for (const kind of reg.standard_kinds) if (!kinds.has(kind)) bad('KIND_UNANSWERED', sid, `no state of kind ${kind}: add one or mark it not_applicable with a reason`);
  }

  const edges = new Set();
  for (const [id, { state }] of pairs) {
    for (const a of Array.isArray(state.actions) ? state.actions : []) {
      if (!a.action && !a.event) bad('ACTION_FIELD', id, 'an action needs action or event');
      if (a.to !== undefined && !pairs.has(a.to)) bad('LINK_BROKEN', id, `action target ${a.to} is not an applicable state`);
      if (a.requires !== undefined && !inv.permissions?.[a.requires]) bad('PERMISSION_UNKNOWN', id, `permission ${a.requires} is not in permissions`);
      edges.add(`${id} > ${a.to}`);
    }
  }
  const flows = Array.isArray(inv.flows) ? inv.flows : [];
  const flowIds = new Set(flows.map((f) => f.flow_id));
  for (const f of flows) for (const p of f.pairs ?? []) if (!pairs.has(p)) bad('LINK_BROKEN', f.flow_id, `flow step ${p} is not an applicable state`);
  for (const [ac, refs] of Object.entries(inv.ac_index ?? {})) {
    for (const ref of refs) if (!pairs.has(ref) && !flowIds.has(ref) && !seen.has(ref)) bad('LINK_BROKEN', ac, `${ref} is not a state, a screen or a flow`);
  }

  const byId = new Map(screens.map((s) => [s.screen_id, s]));
  for (const [sid, want] of Object.entries(reg.screens)) {
    const s = byId.get(sid);
    if (!s) {
      bad('SCREEN_MISSING', sid, `required screen ${sid} (${want.route}) is not in the inventory`);
      continue;
    }
    if (s.route !== want.route) bad('ROUTE_CHANGED', sid, `route is ${s.route}, the registry requires ${want.route}`);
    if (s.matrix !== want.matrix) bad('MATRIX_CHANGED', sid, `matrix is ${s.matrix}, the registry requires ${want.matrix}`);
  }
  for (const s of screens) if (!reg.screens[s.screen_id]) bad('ROUTE_UNCOVERED', String(s.screen_id), `screen ${s.screen_id} (${s.route}) is not in the coverage registry`);
  const routes = new Set(screens.flatMap((s) => String(s.route).split(', ')));
  for (const route of reg.site_routes) if (!routes.has(route)) bad('ROUTE_REQUIRED', route, `PRD 8.1 route ${route} has no screen`);
  for (const p of reg.pairs) if (!pairs.has(p)) bad('STATE_MISSING', p, 'a required journey state is not in the inventory');
  for (const [from, to] of reg.transitions) if (!edges.has(`${from} > ${to}`)) bad('TRANSITION_MISSING', `${from} > ${to}`, 'a required transition is not in the inventory');
  for (const f of reg.flows) if (!flowIds.has(f)) bad('FLOW_MISSING', f, 'a required flow is not in the inventory');
  for (const f of reg.journeys) if (!flows.some((x) => x.flow_id === f && x.ac?.includes('AC-081'))) bad('JOURNEY_MISSING', f, 'an AC-081 journey is not in the inventory');
  for (const ac of reg.ac) if (!inv.ac_index?.[ac]?.length) bad('AC_UNMAPPED', ac, 'the criterion has no screen or flow');
  for (const host of reg.hosts) {
    const steps = new Set([...pairs].filter(([id]) => id.startsWith(`D07-${host}-`)).map(([, { state }]) => state.lifecycle));
    for (const step of reg.lifecycle) if (!steps.has(step)) bad('LIFECYCLE_MISSING', `D07-${host}`, `host ${host} has no state for the lifecycle step ${step}`);
  }

  const rendered = new Set(files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).map((f) => f.slice(STATES.length, -'.astro'.length)));
  for (const id of rendered) if (!pairs.has(id)) bad('PREVIEW_UNKNOWN', id, 'the preview renders a state that the inventory does not list as applicable');
  for (const [id, { screen, state }] of pairs) {
    status[id] = 'pending';
    if (rendered.has(id)) {
      status[id] = 'ready';
      const result = readOrNull(path.join(resultsDir, `${id}.json`));
      const variants = variantsOf(reg.matrices[reg.screens[screen.screen_id]?.matrix] ?? []);
      if (!result || result.pair !== id) bad('REPORT_MISSING', id, 'a rendered state has no result file from this run');
      else if (!variants.length) bad('MATRIX_UNKNOWN', id, 'the registry has no matrix for this screen');
      else {
        const have = new Map((result.captures ?? []).map((c) => [c.key, c]));
        let clean = true;
        for (const v of variants) {
          const key = variantKey(v);
          const capture = have.get(key);
          if (!capture || !capture.sha256) {
            clean = false;
            bad('CAPTURE_MISSING', id, `no frame for ${key}`);
          }
          for (const f of capture?.findings ?? []) {
            clean = false;
            (HARD.includes(f.code) ? bad : gap)(f.code, id, `${key}: ${f.detail}`);
          }
        }
        const budget = reg.budgets?.[id]?.initial_js_gzip_bytes;
        if (budget !== undefined && !(result.initial_js_gzip_bytes <= budget)) {
          clean = false;
          gap('JS_BUDGET', id, `initial JS is ${result.initial_js_gzip_bytes} bytes gzip, the budget is ${budget}`);
        }
        if (clean) status[id] = 'verified';
      }
    } else gap('STATE_PENDING', id, 'not rendered in the preview');
    if (RANK[state.status] > RANK[status[id]]) bad('STATUS_OVERCLAIMED', id, `the inventory says ${state.status}, this run shows ${status[id]}`);
  }
  const concepts = conceptTargets(root);
  if (concepts.length) gap('DIRECTION_PENDING', 'concepts', 'concept explorations are still in the preview: the owner has not chosen a direction');
  for (const t of concepts) {
    const result = readOrNull(path.join(resultsDir, `${t.pair}.json`));
    if (!result || result.pair !== t.pair) {
      bad('REPORT_MISSING', t.pair, 'a concept page has no result file from this run');
      continue;
    }
    const have = new Map((result.captures ?? []).map((c) => [c.key, c]));
    for (const v of t.variants) {
      const key = variantKey(v);
      const capture = have.get(key);
      if (!capture || !capture.sha256) bad('CAPTURE_MISSING', t.pair, `no frame for ${key}`);
      for (const f of capture?.findings ?? []) (HARD.includes(f.code) ? bad : gap)(f.code, t.pair, `${key}: ${f.detail}`);
    }
  }
  return finish();
}

// Run A must be a successful candidate run of ci.yml for exactly this version and these digests.
export async function verifyRunA({ api, policy }, a) {
  const run = await api.run(a.run_id, a.run_attempt);
  if (!run) return ['BLOCKED', 'A_RUN_UNAVAILABLE', `run ${a.run_id} attempt ${a.run_attempt} cannot be read`];
  if (run.repository?.id !== policy.repository_id || run.path !== CI || run.event !== 'workflow_dispatch' || run.head_branch !== 'main' || run.conclusion !== 'success') {
    return ['FAIL', 'A_RUN_INVALID', 'run A must be a successful manual run of ci.yml on main in this repository'];
  }
  if (run.head_sha !== a.source_sha) return ['FAIL', 'A_RUN_SHA_MISMATCH', `run A checked ${run.head_sha}, not ${a.source_sha}`];
  const dir = await api.artifact(a.run_id, 'design-report');
  if (!dir) return ['BLOCKED', 'REPORT_UNAVAILABLE', 'the report bundle of run A is missing or has expired'];
  if (digestOf(dir, walk(dir)).digest !== a.report_digest) return ['FAIL', 'REPORT_DIGEST_MISMATCH', 'the report bundle of run A does not match report_digest'];
  const m = readOrNull(path.join(dir, 'manifest.json'));
  if (m?.profile !== 'candidate' || m.verdict !== 'COMPLETE') return ['FAIL', 'A_NOT_COMPLETE', `run A ended as ${m?.profile} ${m?.verdict}, not as a complete candidate`];
  if (m.source_sha !== a.source_sha || String(m.run_id) !== String(a.run_id) || String(m.run_attempt) !== String(a.run_attempt)) {
    return ['FAIL', 'A_MANIFEST_MISMATCH', 'the manifest of run A names another version, run or attempt'];
  }
  if (m.design_digest !== a.design_digest) return ['FAIL', 'DIGEST_MISMATCH', 'the design inputs differ from the ones run A checked'];
  return ['PASS', 'A_VERIFIED', 'run A matches'];
}

// Stage B: the owner decision in design/handoff.json, checked against git and the GitHub API.
export async function verifyHandoff({ root, files, git: g, api, policy, designDigest, head }) {
  const base = { schema_version: 1, source_sha: null, b_sha: null, head_sha: head, design_digest: designDigest, report_digest: null };
  const done = (decision, code, reason) => ({ ...base, decision, code, reason });
  if (!files.includes(HANDOFF)) return done('BLOCKED', 'HANDOFF_MISSING', `${HANDOFF} is missing: no owner decision is recorded`);
  const h = readOrNull(path.join(root, HANDOFF));
  const ref = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/actions\/runs\/([1-9][0-9]*)\/attempts\/([1-9][0-9]*)$/.exec(String(h?.approval_ref));
  const wellFormed = h && Object.keys(h).length === HANDOFF_FIELDS.length && HANDOFF_FIELDS.every((k) => h[k] !== undefined)
    && HEX40.test(h.source_sha) && HEX64.test(h.design_digest) && HEX64.test(h.report_digest) && INT.test(String(h.run_id)) && INT.test(String(h.run_attempt)) && ref;
  if (!wellFormed) return done('FAIL', 'HANDOFF_INVALID', `${HANDOFF} must hold exactly the ten fields of PRD 8.0 in their formats`);
  Object.assign(base, { source_sha: h.source_sha, report_digest: h.report_digest });
  if (h.decision !== 'approved') return done('FAIL', 'NOT_APPROVED', `the recorded decision is ${h.decision}`);
  if (!policy.approvers.includes(h.approved_by) || ref[1] !== policy.repository) return done('FAIL', 'APPROVER_UNAUTHORIZED', `${h.approved_by} is not an authorized owner of ${policy.repository}`);
  if (h.design_digest !== designDigest) return done('FAIL', 'DIGEST_MISMATCH', 'the design inputs differ from the approved version');
  base.b_sha = g.lastChange(HANDOFF);
  const parents = g.parents(base.b_sha);
  if (parents.length !== 1 || parents[0] !== h.source_sha || g.changed(h.source_sha, base.b_sha).join('\n') !== HANDOFF) {
    return done('FAIL', 'B_SCOPE', `commit B must follow A directly and change only ${HANDOFF}`);
  }
  try {
    const run = await api.run(ref[2], ref[3]);
    if (!run) return done('BLOCKED', 'APPROVAL_UNAVAILABLE', 'the approval run cannot be read');
    if (run.head_sha !== h.source_sha) return done('FAIL', 'APPROVAL_SHA_MISMATCH', `the approval was given for ${run.head_sha}, not for ${h.source_sha}`);
    if (run.repository?.id !== policy.repository_id || run.path !== APPROVE || run.event !== 'workflow_dispatch' || run.head_branch !== 'main'
      || run.conclusion !== 'success' || run.actor?.login !== h.approved_by || run.triggering_actor?.login !== h.approved_by) {
      return done('FAIL', 'APPROVAL_INVALID', 'approval_ref is not a successful Approve design run started by the named owner on main');
    }
    const dir = await api.artifact(ref[2], 'design-approval');
    const record = dir && readOrNull(path.join(dir, 'approval.json'));
    if (!record) return done('BLOCKED', 'APPROVAL_UNAVAILABLE', 'the approval record is missing or has expired');
    if (HANDOFF_FIELDS.some((k) => String(record[k]) !== String(h[k]))) return done('FAIL', 'APPROVAL_MISMATCH', `${HANDOFF} differs from the recorded approval`);
    const [decision, code, reason] = await verifyRunA({ api, policy }, h);
    if (decision !== 'PASS') return done(decision, code, reason);
  } catch (error) {
    return done('BLOCKED', 'EVIDENCE_UNAVAILABLE', error.message);
  }
  return done('PASS', 'ACCEPTED', 'the owner approval and run A match this design version');
}

export function lintWorkflow(name, text) {
  const out = [];
  const lines = text.split('\n').map((line) => line.replace(/\s+#.*$/, ''));
  if (!lines.includes('permissions: {}')) out.push(['WORKFLOW_PERMISSIONS', `${name}: top-level "permissions: {}" is required`]);
  lines.forEach((line, i) => {
    const uses = /^\s*(?:-\s+)?uses:\s*(\S+)/.exec(line);
    if (uses && !uses[1].startsWith('./') && !/@[0-9a-f]{40}$/.test(uses[1])) out.push(['ACTION_UNPINNED', `${name}:${i + 1}: ${uses[1]} is not pinned to a full commit SHA`]);
    if (/continue-on-error|pull_request_target|workflow_run\b|persist-credentials:\s*true/.test(line)) out.push(['WORKFLOW_FORBIDDEN', `${name}:${i + 1}: ${line.trim()}`]);
  });
  const count = (re) => lines.filter((line) => re.test(line)).length;
  if (count(/uses:\s*actions\/checkout@/) !== count(/persist-credentials:\s*false/)) out.push(['CHECKOUT_CREDENTIALS', `${name}: every checkout needs persist-credentials: false`]);
  return out;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const STRICT = ['candidate', 'design-accepted'];
const CHECKS = {
  plan: { job: 'plan', test: (e) => (e.plan?.ok === true && e.plan.sha === e.sha) || 'plan.json is missing, failed or belongs to another commit' },
  selftest: {
    job: 'design',
    test: (e) => (e.selftest?.ok === true && e.selftest.sha === e.sha && e.selftest.passed > 0 && e.selftest.failed === 0) || 'the self-test report is missing, failed, empty or belongs to another commit',
  },
  preview: {
    job: 'design',
    test: (e) => (e.manifest?.source_sha === e.sha && e.manifest.shards_expected?.length > 0 && same(e.manifest.shards_expected, e.manifest.shards_reported)) || 'a capture shard did not report for this commit',
  },
  coverage: {
    job: 'design',
    note: (e) => (e.manifest.verdict === 'COMPLETE' ? 'complete' : 'INCOMPLETE draft: allowed under this profile, not an acceptance'),
    test: (e) => {
      if (e.manifest?.source_sha !== e.sha || !e.coverage) return 'the coverage report is missing or belongs to another commit';
      if (!e.digests || e.digests.report_digest !== e.bundleDigest) return 'the report bundle read back from the run does not match its report_digest';
      if (e.manifest.verdict === 'COMPLETE') return true;
      if (e.manifest.verdict === 'INCOMPLETE' && !STRICT.includes(e.plan?.profile)) return true;
      return `the design check ended as ${e.manifest.verdict} under profile ${e.plan?.profile}`;
    },
  },
  acceptance: {
    job: 'design',
    note: (e) => (e.acceptance.decision === 'PASS' ? 'owner approval verified' : `owner decision ${e.acceptance.decision} (${e.acceptance.code}): allowed under this profile, the design is not accepted`),
    test: (e) => {
      const decision = e.acceptance?.decision;
      if (!['PASS', 'BLOCKED'].includes(decision)) return `the acceptance verdict is ${decision ?? 'missing'}`;
      return decision === 'PASS' || e.plan?.profile !== 'design-accepted' || 'profile design-accepted needs acceptance PASS';
    },
  },
};

// ci-required: a green job alone proves nothing; every listed check needs its job result and its evidence.
export function aggregate({ policy, plan, needs, evidence }) {
  const checks = policy.required_checks.map((id) => {
    const def = CHECKS[id];
    if (!def) return { id, ok: false, reason: 'the check id has no rule in design/check.mjs' };
    const result = needs?.[def.job]?.result ?? 'missing';
    const required = def.job === 'plan' || plan?.jobs?.[def.job]?.required === true;
    let reason = null;
    let note = 'passed with evidence';
    if (!plan && def.job !== 'plan') reason = 'there is no plan for this commit, so nothing can be accepted or waived';
    else if (!required && result !== 'skipped') reason = `job ${def.job} is not planned for profile ${plan.profile} but ended as ${result}`;
    else if (required && result !== 'success') reason = `job ${def.job} ended as ${result}`;
    else if (required) {
      const verdict = def.test({ ...evidence, plan });
      if (verdict !== true) reason = verdict;
      else if (def.note) note = def.note({ ...evidence, plan });
    }
    return { id, ok: !reason, reason: reason ?? (required ? note : `not applicable: ${plan.jobs[def.job].reason}`) };
  });
  return { ok: checks.length > 0 && checks.every((c) => c.ok), checks };
}

async function plan() {
  const root = process.cwd();
  const g = git(root);
  const files = g.files();
  const policy = readJson(POLICY);
  const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
  const sha = env.GITHUB_SHA;
  const problems = [];
  const problem = (code, message) => problems.push({ code, message });

  if (env.GITHUB_REF !== 'refs/heads/main') problem('REF', `ci runs on main only, not on ${env.GITHUB_REF}`);
  if (String(policy.repository_id) !== env.GITHUB_REPOSITORY_ID || policy.repository !== env.GITHUB_REPOSITORY) problem('REPOSITORY', 'the policy names another repository');
  const manual = env.GITHUB_EVENT_NAME === 'workflow_dispatch';
  if (manual) {
    if (env.INPUT_EXPECTED_SHA !== sha) problem('EXPECTED_SHA', `expected_sha is ${env.INPUT_EXPECTED_SHA}, the run is on ${sha}`);
    const head = await api.mainHead();
    if (head !== sha) problem('MAIN_MOVED', `main is at ${head}, the run is on ${sha}`);
  }
  for (const f of files) if (!allowed(policy.allowed_paths, f)) problem('PATH_FORBIDDEN', `${f} is outside the paths allowed before design acceptance (no product code yet)`);
  for (const f of files.filter((x) => x.startsWith('.github/workflows/'))) {
    for (const [code, message] of lintWorkflow(f, fs.readFileSync(f, 'utf8'))) problem(code, message);
  }

  // PRD 9.4: a revision cannot drop one of its own required checks. Without an earlier trusted run the list starts here.
  let baseline = { kind: 'bootstrap', sha: null, note: 'no earlier successful ci run on an ancestor of this commit; the required list starts here' };
  for (const run of await api.successfulRuns()) {
    if (run.head_sha === sha || !HEX40.test(run.head_sha) || !g.isAncestor(run.head_sha, sha)) continue;
    const before = JSON.parse(g.show(run.head_sha, POLICY) ?? '{}').required_checks ?? [];
    const removed = before.filter((id) => !policy.required_checks.includes(id));
    baseline = { kind: 'trusted', sha: run.head_sha, run_id: run.id, removed };
    for (const id of removed) problem('CHECK_REMOVED', `required check ${id} was listed at ${run.head_sha} and is gone`);
    break;
  }

  let pusher = null;
  try {
    pusher = await api.permission(env.GITHUB_ACTOR);
  } catch (error) {
    pusher = `unreadable: ${error.message}`;
  }
  const profile = manual && env.INPUT_PROFILE === 'candidate' ? 'candidate' : policy.profile;
  const design = profile !== 'bootstrap';
  const rendered = files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).length;
  const shards = Array.from({ length: Math.min(32, Math.max(1, Math.ceil(rendered / 60))) }, (_, i) => i + 1);
  const result = {
    schema_version: 1,
    sha,
    event: env.GITHUB_EVENT_NAME,
    run_id: Number(env.GITHUB_RUN_ID),
    run_attempt: Number(env.GITHUB_RUN_ATTEMPT),
    profile,
    policy_profile: policy.profile,
    baseline,
    required_checks: policy.required_checks,
    jobs: { design: { required: design, reason: design ? 'design sources are in scope' : 'profile bootstrap checks workflows and path boundaries only' } },
    rendered_states: rendered,
    shards,
    actor: env.GITHUB_ACTOR,
    actor_permission: pusher,
    tracked_files: files.length,
    problems,
    ok: problems.length === 0,
  };
  writeJson(path.join(env.REPORT_DIR, 'plan.json'), result);
  output('profile', profile);
  output('design', String(design));
  output('shards', JSON.stringify(shards));
  summary(`## Plan · ${profile}\n\n${result.ok ? 'Workflow rules and path boundaries hold.' : `**FAIL: ${problems.length} problem(s).**`} Required-check baseline: ${baseline.kind}${baseline.sha ? ` (${baseline.sha})` : ''}. ${files.length} tracked files, ${rendered} rendered states, ${shards.length} capture shard(s).\n`);
  for (const p of problems) {
    summary(`- \`${p.code}\` ${p.message}`);
    console.error(`${p.code}: ${p.message}`);
  }
  return result.ok;
}

function exportSet(dest) {
  const root = process.cwd();
  const set = git(root).files().filter(isDesign);
  for (const f of set) {
    fs.mkdirSync(path.dirname(path.join(dest, f)), { recursive: true });
    fs.copyFileSync(path.join(root, f), path.join(dest, f));
  }
  console.log(`exported ${set.length} design source files`);
  return set.length > 0;
}

async function report() {
  const root = process.cwd();
  const g = git(root);
  const files = g.files();
  const policy = readJson(POLICY);
  const sha = env.GITHUB_SHA;
  const profile = env.PROFILE;
  const bundle = path.join(env.REPORT_DIR, 'bundle');
  const ev = evaluate({ root, files, resultsDir: env.RESULTS_DIR });
  const bad = (code, id, message) => ev.violations.push({ code, id, message });

  const expected = JSON.parse(env.SHARDS);
  const reported = expected.filter((n) => {
    const shard = readOrNull(path.join(env.RESULTS_DIR, `_shard-${n}.json`));
    return shard?.sha === sha && shard.shards === expected.length;
  });
  for (const n of expected) if (!reported.includes(n)) bad('SHARD_MISSING', `shard ${n}`, 'no capture report from this shard for this commit');
  const selftest = readOrNull(env.SELFTEST);
  if (!(selftest?.ok === true && selftest.sha === sha && selftest.passed > 0)) bad('SELFTEST_MISSING', 'selftest', 'the negative fixtures did not pass for this commit');
  if (env.PREVIEW_ACCESS === 'withheld') {
    ev.gaps.push({ code: 'PREVIEW_WITHHELD', id: 'preview', message: 'the built preview and the frames were not published, so interactive review is incomplete: the repository is public and the secret DESIGN_PREVIEW_KEY is not set' });
  }

  const design = digestOf(root, files.filter(isDesign));
  const acceptance = await verifyHandoff({ root, files, git: g, api: github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN), policy, designDigest: design.digest, head: sha });
  if (acceptance.decision === 'FAIL') bad(acceptance.code, HANDOFF, acceptance.reason);
  else if (policy.profile === 'design-accepted' && acceptance.decision !== 'PASS') bad(acceptance.code, HANDOFF, `profile design-accepted needs a verified owner approval: ${acceptance.reason}`);

  const verdict = ev.violations.length ? 'FAIL' : ev.gaps.length ? 'INCOMPLETE' : 'COMPLETE';
  const runUrl = `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}/attempts/${env.GITHUB_RUN_ATTEMPT}`;
  const manifest = {
    schema_version: 1,
    repository: env.GITHUB_REPOSITORY,
    repository_id: Number(env.GITHUB_REPOSITORY_ID),
    source_sha: sha,
    ref: env.GITHUB_REF,
    event: env.GITHUB_EVENT_NAME,
    run_id: Number(env.GITHUB_RUN_ID),
    run_attempt: Number(env.GITHUB_RUN_ATTEMPT),
    run_url: runUrl,
    profile,
    verdict,
    design_digest: design.digest,
    files: design.files,
    tool_digest: digestOf(root, files.filter(isTool)).digest,
    evidence_digest: digestOf(root, files.filter((f) => f.startsWith('design/evidence/'))).digest,
    shards_expected: expected,
    shards_reported: reported,
    preview_access: env.PREVIEW_ACCESS,
    totals: ev.totals,
  };
  writeJson(path.join(bundle, 'manifest.json'), manifest);
  writeJson(path.join(bundle, 'coverage.json'), { schema_version: 1, source_sha: sha, profile, verdict, ...ev });
  if (selftest) writeJson(path.join(bundle, 'selftest.json'), selftest);
  if (fs.existsSync(env.RESULTS_DIR)) fs.cpSync(env.RESULTS_DIR, path.join(bundle, 'results'), { recursive: true });
  const reportDigest = digestOf(bundle, walk(bundle)).digest;
  const approvable = profile === 'candidate' && verdict === 'COMPLETE';
  writeJson(path.join(env.REPORT_DIR, 'out', 'digests.json'), {
    schema_version: 1, source_sha: sha, design_digest: design.digest, report_digest: reportDigest, run_id: manifest.run_id, run_attempt: manifest.run_attempt, profile, verdict, approvable,
  });
  writeJson(path.join(env.REPORT_DIR, 'out', 'acceptance.json'), { ...acceptance, run_url: runUrl });

  const t = ev.totals;
  const headline = verdict === 'FAIL' ? `FAIL: ${ev.violations.length} violation(s). This is not an accepted design.`
    : approvable ? 'Candidate A is complete. The owner can review it and start "Approve design" with the five values below.'
    : verdict === 'INCOMPLETE' ? `DRAFT, NOT ACCEPTED: ${t.verified} of ${t.states} states verified, ${ev.gaps.length} gap(s).`
    : 'The draft has no gaps. Acceptance still needs a candidate run of ci and the owner approval.';
  const access = { 'repository-members': 'artifacts review-N, readable by repository members only, deleted after 7 days', encrypted: 'artifacts review-N, encrypted with DESIGN_PREVIEW_KEY, deleted after 7 days', withheld: 'not published (public repository, no DESIGN_PREVIEW_KEY)' }[env.PREVIEW_ACCESS] ?? 'unknown';
  const table = (title, rows) => [`\n### ${title}\n`, '| | States | Verified | Rendered, not verified | Pending |', '|---|--:|--:|--:|--:|', ...Object.entries(rows).map(([k, v]) => `| ${k} | ${v.states} | ${v.verified} | ${v.ready} | ${v.pending} |`)].join('\n');
  const listing = (title, items) => {
    if (!items.length) return '';
    const counts = {};
    for (const x of items) counts[x.code] = (counts[x.code] ?? 0) + 1;
    const shown = items.slice(0, 25).map((x) => `- \`${x.code}\` \`${x.id}\` ${x.message}`);
    const rest = items.length > 25 ? [`- and ${items.length - 25} more in coverage.json of the design-report artifact`] : [];
    return [`\n### ${title} (${items.length})\n`, Object.entries(counts).map(([code, n]) => `\`${code}\` × ${n}`).join(' · '), '', ...shown, ...rest].join('\n');
  };
  summary([
    `## Design check · ${profile}`,
    `\n**${headline}**\n`,
    `| Value | ${approvable ? 'For "Approve design"' : 'Not approvable'} |`,
    '|---|---|',
    `| source_sha | \`${sha}\` |`,
    `| design_digest | \`${design.digest}\` |`,
    `| report_digest | \`${reportDigest}\` |`,
    `| run_id | ${manifest.run_id} |`,
    `| run_attempt | ${manifest.run_attempt} |`,
    `\n${t.screens} screens, ${t.states} applicable states: ${t.verified} verified, ${t.ready} rendered but not verified, ${t.pending} pending. ${t.not_applicable} states are marked not applicable with a reason.`,
    `\nPreview and frames: ${access}.`,
    `\nOwner decision (stage B): **${acceptance.decision}** \`${acceptance.code}\` ${acceptance.reason}.`,
    table('By group', ev.groups),
    table('By PRD section', ev.sections),
    listing('Violations', ev.violations),
    listing('Gaps', ev.gaps),
  ].join('\n'));
  console.log(`${headline} report_digest=${reportDigest}`);
  for (const v of ev.violations.slice(0, 100)) console.error(`${v.code} ${v.id}: ${v.message}`);
  return verdict === 'COMPLETE' || (verdict === 'INCOMPLETE' && !STRICT.includes(profile));
}

async function aggregateCli() {
  const policy = readJson(POLICY);
  const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
  const fetched = {};
  for (const name of ['ci-plan', 'design-report', 'design-digests']) {
    try {
      fetched[name] = await api.artifact(env.GITHUB_RUN_ID, name);
    } catch (error) {
      console.error(`${name}: ${error.message}`);
      fetched[name] = null;
    }
  }
  const at = (name, file) => (fetched[name] ? readOrNull(path.join(fetched[name], file)) : null);
  const bundle = fetched['design-report'];
  const evidence = {
    sha: env.GITHUB_SHA,
    selftest: at('design-report', 'selftest.json'),
    manifest: at('design-report', 'manifest.json'),
    coverage: at('design-report', 'coverage.json'),
    digests: at('design-digests', 'digests.json'),
    acceptance: at('design-digests', 'acceptance.json'),
    bundleDigest: bundle ? digestOf(bundle, walk(bundle)).digest : null,
  };
  const plan = at('ci-plan', 'plan.json');
  const result = aggregate({ policy, plan, needs: JSON.parse(env.NEEDS), evidence });
  const meaning = !result.ok ? 'FAIL' : evidence.manifest?.verdict === 'INCOMPLETE' ? 'PASS for a draft. The design is NOT accepted' : 'PASS';
  writeJson(path.join(env.REPORT_DIR, 'ci-required.json'), {
    schema_version: 1, sha: env.GITHUB_SHA, run_id: Number(env.GITHUB_RUN_ID), run_attempt: Number(env.GITHUB_RUN_ATTEMPT), profile: plan?.profile ?? null,
    design_verdict: evidence.manifest?.verdict ?? null, acceptance: evidence.acceptance?.decision ?? null, ...result,
  });
  summary([
    `## ci-required · ${meaning}`,
    `\nProfile ${plan?.profile ?? 'unknown'}, commit \`${env.GITHUB_SHA}\`, design verdict ${evidence.manifest?.verdict ?? 'none'}, owner decision ${evidence.acceptance?.decision ?? 'none'}.\n`,
    '| Required check | Result | Reason |',
    '|---|---|---|',
    ...result.checks.map((c) => `| ${c.id} | ${c.ok ? 'ok' : 'FAIL'} | ${c.reason} |`),
  ].join('\n'));
  for (const c of result.checks) if (!c.ok) console.error(`${c.id}: ${c.reason}`);
  return result.ok;
}

async function approve() {
  const root = process.cwd();
  const policy = readJson(POLICY);
  const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
  const a = { source_sha: env.IN_SOURCE_SHA, design_digest: env.IN_DESIGN_DIGEST, report_digest: env.IN_REPORT_DIGEST, run_id: env.IN_RUN_ID, run_attempt: env.IN_RUN_ATTEMPT };
  const actor = env.GITHUB_ACTOR;
  const refuse = (code, reason) => {
    summary(`## Approve design · REFUSED\n\n\`${code}\` ${reason}. Nothing was recorded.`);
    console.error(`${code}: ${reason}`);
    return false;
  };
  if (!HEX40.test(a.source_sha ?? '') || !HEX64.test(a.design_digest ?? '') || !HEX64.test(a.report_digest ?? '') || !INT.test(a.run_id ?? '') || !INT.test(a.run_attempt ?? '')) {
    return refuse('INPUT_INVALID', 'the five values must be copied from the summary of run A');
  }
  if (env.GITHUB_EVENT_NAME !== 'workflow_dispatch' || env.GITHUB_REF !== 'refs/heads/main') return refuse('NOT_MANUAL_ON_MAIN', 'an approval is a manual run on main');
  if (env.GITHUB_RUN_ATTEMPT !== '1' || actor !== env.GITHUB_TRIGGERING_ACTOR) return refuse('RERUN', 'an approval cannot be re-run; start a new one');
  if (String(policy.repository_id) !== env.GITHUB_REPOSITORY_ID || policy.repository !== env.GITHUB_REPOSITORY) return refuse('REPOSITORY', 'the policy names another repository');
  if (!policy.approvers.includes(actor)) return refuse('APPROVER_UNAUTHORIZED', `${actor} is not in the list of authorized owners`);
  if ((await api.permission(actor)) !== 'admin') return refuse('APPROVER_NOT_ADMIN', `${actor} does not administer this repository`);
  if (env.GITHUB_SHA !== a.source_sha || (await api.mainHead()) !== a.source_sha) return refuse('MAIN_MISMATCH', 'main no longer points to the version that run A checked');
  if (digestOf(root, git(root).files().filter(isDesign)).digest !== a.design_digest) return refuse('DIGEST_MISMATCH', 'the design inputs on main differ from design_digest');
  const [decision, code, reason] = await verifyRunA({ api, policy }, a);
  if (decision !== 'PASS') return refuse(code, reason);
  const record = {
    schema_version: 1,
    source_sha: a.source_sha,
    design_digest: a.design_digest,
    run_id: Number(a.run_id),
    run_attempt: Number(a.run_attempt),
    report_digest: a.report_digest,
    approved_by: actor,
    approved_at: new Date().toISOString(),
    approval_ref: `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}/attempts/${env.GITHUB_RUN_ATTEMPT}`,
    decision: 'approved',
  };
  writeJson(path.join(env.REPORT_DIR, 'approval.json'), record);
  summary(`## Approve design · recorded\n\n${actor} approved \`${a.source_sha}\`. Commit B adds exactly this as \`${HANDOFF}\` and changes nothing else:\n\n\`\`\`json\n${JSON.stringify(record, null, 1)}\n\`\`\``);
  return true;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const commands = { plan, report, aggregate: aggregateCli, approve, export: () => exportSet(process.argv[3]) };
  const command = commands[process.argv[2] ?? 'report'];
  let ok = false;
  try {
    if (!command) throw new Error(`unknown command ${process.argv[2]}`);
    ok = await command();
  } catch (error) {
    console.error(error.stack ?? String(error));
    summary(`**Design check stopped with an error:** ${error.message}`);
  }
  process.exit(ok ? 0 : 1);
}
