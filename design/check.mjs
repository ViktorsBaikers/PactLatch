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
const SYSTEM = 'design/preview/src/system/manifest.json';
const TOKENS = 'design/tokens.json';
const TOKENS_CSS = 'design/components/tokens.css';
const INVENTORY = 'design/inventory.json';
const MIGRATION = 'design/migration.json';
const HALLMARK = 'design/checks/hallmark.json';
const SCHEMAS = 'design/checks/schemas/';
const DESIGN_YML = '.github/workflows/design.yml';
const CI = '.github/workflows/ci.yml';
const RUNTIME = ['design/preview/package-lock.json', 'design/preview/.node-version'];
const APPROVE = '.github/workflows/approve-design.yml';
const JOBS = 'ci/jobs/registry.json';
const KINDS = ['normal', 'busy', 'empty', 'loading', 'partial', 'stale', 'forbidden', 'error', 'offline', 'reopen'];
const RANK = { pending: 0, ready: 1, verified: 2 };
const HARD = ['MARKER', 'LANG', 'LOAD', 'EXTERNAL_REQUEST', 'EMPTY'];
const HANDOFF_FIELDS = ['schema_version', 'source_sha', 'design_digest', 'run_id', 'run_attempt', 'report_digest', 'approved_by', 'approved_at', 'approval_ref', 'decision'];
const HEX40 = /^[0-9a-f]{40}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const INT = /^[1-9][0-9]*$/;
const SCHEMA_OF = { [INVENTORY]: 'inventory', [REGISTRY]: 'coverage', [POLICY]: 'policy', [MIGRATION]: 'migration', [HANDOFF]: 'handoff', [HALLMARK]: 'hallmark' };
// The only Hallmark state that is a design input. Everything else under .hallmark/ is local tool state and stays out of the repository.
const HALLMARK_INPUTS = ['.hallmark/brand-spec.md', '.hallmark/log.json'];
// Fixed shape of PRD 2.1 and HALLMARK.md 2.1.
const seq = (prefix, n, width, from = 1) => Array.from({ length: n }, (_, i) => `${prefix}${String(i + from).padStart(width, '0')}`);
const GROUPS = seq('D', 16, 2);
const CRITERIA = seq('AC-', 200, 3);
const FEATURES = seq('K', 5, 2);
const JOURNEYS = [...seq('journey:J', 10, 2), ...seq('journey:R', 7, 1)];
const RELEASE = seq('release:R', 26, 2);
const PACKAGES = ['M00', ...seq('P', 17, 2, 0), ...seq('I', 4, 2), ...FEATURES, ...seq('O', 3, 2)];
const EVIDENCE = ['screen', 'journey', 'backend', 'delivery'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// What a later commit may not take out of ci/jobs/registry.json: the check with its way of proving, slices, criteria and the case each control must break.
export const registered = (text) => (JSON.parse(text ?? '{}').checks ?? []).flatMap((c) => [`${c.id}=${c.script ?? c.required_check ?? 'admission'}`, ...[...c.slices, ...c.ac_ids].map((x) => `${c.id}:${x}`), ...(c.controls ?? []).map((x) => `${c.id}:${x.id}:${x.expect}`)]);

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
export const isDesign = (f) => (['HALLMARK.md', 'PRODUCT.md', 'DESIGN.md', ...HALLMARK_INPUTS].includes(f) || f.startsWith('design/')) && !outsideDesign(f);
export const isTool = (f) => f === 'design/check.mjs' || f.startsWith('design/checks/') || f.startsWith('.github/workflows/');
export const allowed = (patterns, file) => patterns.some((p) => p === file || (p.endsWith('/') && file.startsWith(p)) || (p === '*.md' && /^[^/]+\.md$/.test(file)));
// Bridge, job and DevRites files open only once commit B is in the tree; the report job then verifies that B, and a false one fails the run.
export const pathAllowed = (policy, files, file) => allowed(policy.allowed_paths, file) || (files.includes(HANDOFF) && allowed(policy.after_acceptance_paths ?? [], file));
// The owner keeps the brief and the specification outside the public repository. SOURCES holds their SHA-256 in the format of
// sha256sum and is part of design_digest, so another text needs a new run A. CI cannot compare the hash with a text it does not have.
const SOURCES = 'design/sources.sha256';
const WITHHELD = ['HALLMARK.md', 'PRD.md'];
export function recordedSources(root, files) {
  const hashes = {};
  const problems = [];
  if (!files.includes(SOURCES)) return { hashes, problems };
  for (const line of fs.readFileSync(path.join(root, SOURCES), 'utf8').split('\n').slice(0, -1)) {
    const [, hash, file] = /^([0-9a-f]{64})  (\S+)$/.exec(line) ?? [];
    if (!WITHHELD.includes(file)) problems.push(`"${line.slice(0, 100)}" is not a SHA-256 of ${WITHHELD.join(' or ')}`);
    else if (hashes[file]) problems.push(`${file} is recorded twice`);
    else if (files.includes(file) && sha256(fs.readFileSync(path.join(root, file))) !== hash) problems.push(`${file} is in the repository and has another SHA-256`);
    else hashes[file] = hash;
  }
  return { hashes, problems };
}
// Normative inputs: a change to either one needs a new run A.
export const normativeOf = (root, files, policy) => ({ prd_sha256: files.includes('PRD.md') ? sha256(fs.readFileSync(path.join(root, 'PRD.md'))) : recordedSources(root, files).hashes['PRD.md'] ?? null, rules_version: policy.rules_version ?? null });

export function variantsOf(matrix) {
  return matrix.flatMap((dims) => Object.entries(dims).reduce((acc, [key, values]) => acc.flatMap((v) => values.map((x) => ({ ...v, [key]: x }))), [{}]));
}
export const variantKey = (variant) => Object.values(variant).join('_');

// A scene that only some concepts draw names them under `only`; the others draw every scene.
const shownBy = (m, scene) => m.only?.[scene] ?? m.ids;

// Concept explorations are tooling targets: compared side by side, never accepted as states.
export function conceptTargets(root) {
  const m = readOrNull(path.join(root, CONCEPTS));
  if (!m) return [];
  return Object.entries(m.scenes).flatMap(([scene, matrix]) => [
    ...shownBy(m, scene).map((id) => ({ pair: `_concepts/${id}-${scene}`, url: `/concepts/${id}/${scene}/`, variants: variantsOf(matrix) })),
    // One concept alone has nothing to be compared with.
    ...(m.only?.[scene]?.length === 1 ? [] : [{ pair: `_concepts/compare-${scene}`, url: `/concepts/compare/${scene}/`, variants: variantsOf(m.compare[scene]), sheet: true }]),
  ]);
}

// The pages of the chosen design system: its reference scenes, the components page, the brand page and the social image.
// A page without a scope is an image, framed and not read by the detector.
export function systemTargets(root) {
  const m = readOrNull(path.join(root, SYSTEM));
  return Object.entries(m?.pages ?? {}).map(([page, p]) => ({ pair: `_system/${page}`, url: `/system/${page}/`, variants: variantsOf(p.matrix), scope: p.scope, source: `design/preview/src/system/${p.source}/` }));
}

// tokens.json is the source of tokens.css: a value in one and not in the other is drift, in either direction.
export function tokenDrift(json, css) {
  const want = new Map();
  const read = (node, trail) => {
    if (!node || typeof node !== 'object') return;
    if ('$value' in node) {
      const x = node.$extensions?.pactlatch ?? {};
      want.set(`--${trail.join('-')}`, [node.$value, x.dark, x.medium, x.compact].filter((v) => v !== undefined).map(String));
    } else for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) read(child, [...trail, key]);
  };
  read(json, []);
  const have = new Map();
  for (const [, name, value] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[a-z0-9-]+)\s*:\s*([^;}]+)[;}]/g)) have.set(name, [...(have.get(name) ?? []), value.trim()]);
  const missing = (from, to, a, b) => [...from].flatMap(([name, values]) => values.filter((v) => !(to.get(name) ?? []).includes(v)).map((v) => `${name}: ${v} is in ${a} and not in ${b}`));
  return [...missing(want, have, 'tokens.json', 'tokens.css'), ...missing(have, want, 'tokens.css', 'tokens.json')];
}

// Pages the Hallmark detector reads: rendered web and host states, concept pages and the pages of the chosen system.
// Email, print, terminal and agent messages are outside its scope.
export function hallmarkTargets({ root, files, reg, inv, cfg }) {
  const modes = new Map((inv?.screens ?? []).map((s) => [s.screen_id, s.mode]));
  const target = (pair, url, scope, source) => ({ pair, url, scope, stages: cfg.stages[scope], sources: [source] });
  const states = files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).map((f) => f.slice(STATES.length, -'.astro'.length)).sort(byBytes)
    .filter((pair) => cfg.matrices.includes(reg.screens[pair.split('/')[0]]?.matrix))
    .map((pair) => target(pair, `/s/${pair}/`, cfg.scopes[modes.get(pair.split('/')[0])] ?? 'app', `${STATES}${pair}.astro`));
  const m = readOrNull(path.join(root, CONCEPTS));
  const concepts = Object.keys(m?.scenes ?? {}).flatMap((scene) => shownBy(m, scene).map((id) => target(`_concepts/${id}-${scene}`, `/concepts/${id}/${scene}/`, cfg.concept_scopes[scene] ?? 'app', `design/preview/src/concepts/${id}/`)));
  const system = systemTargets(root).filter((t) => t.scope).map((t) => target(t.pair, t.url, t.scope, t.source));
  return [...states, ...concepts, ...system];
}

// Every page a full run frames: the tooling pages, the rendered states, the concepts and the chosen system.
export function captureTargets({ root, files, reg }) {
  const rendered = files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).map((f) => f.slice(STATES.length, -'.astro'.length)).sort(byBytes);
  return [
    { pair: '_preview/index', url: '/', variants: variantsOf([{ width: [320, 1280], theme: ['light', 'dark'] }]) },
    ...reg.groups.map((g) => ({ pair: `_preview/g-${g}`, url: `/g/${g}/`, variants: variantsOf([{ width: [320, 1280] }]) })),
    ...rendered.map((pair) => ({ pair, url: `/s/${pair}/`, variants: variantsOf(reg.matrices[reg.screens[pair.split('/')[0]]?.matrix] ?? []) })),
    ...conceptTargets(root),
    ...systemTargets(root),
  ];
}

// What a browser and the detector get for each page: the built HTML in every locale, every built file it reaches, its matrix,
// its detector scope and its source. Equal digests under equal rules and runtime mean an equal result, so nothing is guessed from paths.
export function pageDigests({ root, files, dist, reg, inv, cfg }) {
  const assets = new Map(walk(path.join(dist, '_astro')).map((f) => [path.posix.basename(f), fs.readFileSync(path.join(dist, '_astro', f))]));
  const names = (text) => [...new Set(text.match(/[\w.~-]+\.[a-z0-9]+/gi) ?? [])].filter((n) => assets.has(n));
  const known = new Map([...assets].map(([n, body]) => [n, { hash: sha256(body), refs: /\.(js|mjs|css|svg)$/.test(n) ? names(body.toString('utf8')) : [] }]));
  const reach = (from) => {
    const seen = new Set();
    const queue = [...from];
    while (queue.length) {
      const n = queue.pop();
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(...known.get(n).refs);
      }
    }
    return [...seen].sort(byBytes).map((n) => known.get(n).hash);
  };
  const detector = new Map(cfg ? hallmarkTargets({ root, files, reg, inv, cfg }).map((t) => [t.pair, t]) : []);
  const source = (rel) => (rel.endsWith('/') ? digestOf(path.join(root, rel), walk(path.join(root, rel))).digest : sha256(fs.readFileSync(path.join(root, rel))));
  return Object.fromEntries(captureTargets({ root, files, reg }).map((t) => {
    const html = [...new Set(t.variants.map((v) => v.locale ?? 'en'))].map((l) => fs.readFileSync(path.join(dist, l === 'en' ? '' : l, t.url, 'index.html'), 'utf8'));
    const d = detector.get(t.pair);
    return [t.pair, sha256(JSON.stringify([t.variants, html.map((x) => sha256(x)), reach(names(html.join('\n'))), d ? [d.scope, d.stages, d.sources.map(source)] : null]))];
  }));
}

// PRD 9.4 and 1.4: a push takes the affected pages and a sample for every role; anything that cannot be compared takes the whole matrix.
// The sample is drawn from the commit, so it moves from push to push and can be repeated for the same one.
export function selectPages({ pages, base, full, roles, seed }) {
  const all = Object.keys(pages).sort(byBytes);
  const reason = full ?? base?.problem ?? (base?.pages ? null : 'there is no earlier result to compare with');
  if (reason) return { mode: 'full', reason, base: null, changed: all.length, sample: {}, capture: all, carried: [] };
  const changed = all.filter((p) => base.pages[p] !== pages[p]);
  const sample = {};
  for (const [role, pairs] of Object.entries(roles)) {
    const ranked = pairs.filter((p) => pages[p]).map((p) => [sha256(`${seed} ${role} ${p}`), p]).sort((a, b) => byBytes(a[0], b[0]));
    if (ranked.length) sample[role] = ranked[0][1];
  }
  const take = new Set([...changed, ...Object.values(sample), ...all.filter((p) => p.startsWith('_preview/'))]);
  return {
    mode: 'affected', reason: `${changed.length} of ${all.length} pages differ from ${base.sha}`, base: { sha: base.sha, run_id: base.run_id }, changed: changed.length, sample,
    capture: all.filter((p) => take.has(p)), carried: all.filter((p) => !take.has(p)),
  };
}

// Deterministic split by weight: heaviest first, each to the lightest shard so far.
export function spread(items, shards, weight) {
  const load = Array(shards).fill(0);
  const place = new Map();
  for (const item of [...items].sort((a, b) => weight(b) - weight(a) || byBytes(a.pair, b.pair))) {
    const i = load.indexOf(Math.min(...load));
    load[i] += weight(item);
    place.set(item.pair, i + 1);
  }
  return place;
}

// The subset of JSON Schema that design/checks/schemas uses: type, const, enum, pattern, minLength, minItems, items,
// required, properties, patternProperties and additionalProperties.
export function validate(schema, value, at = '$', out = []) {
  const type = Array.isArray(value) ? 'array' : value === null ? 'null' : Number.isInteger(value) ? 'integer' : typeof value;
  const types = [].concat(schema.type ?? []);
  if (types.length && !types.includes(type) && !(type === 'integer' && types.includes('number'))) {
    out.push(`${at}: expected ${types.join(' or ')}, found ${type}`);
    return out;
  }
  if (schema.const !== undefined && value !== schema.const) out.push(`${at}: must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) out.push(`${at}: ${JSON.stringify(value)} is not one of ${schema.enum.join(', ')}`);
  if (type === 'string') {
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) out.push(`${at}: ${JSON.stringify(value.slice(0, 80))} does not match ${schema.pattern}`);
    if (value.length < (schema.minLength ?? 0)) out.push(`${at}: is empty`);
  }
  if (type === 'array') {
    if (value.length < (schema.minItems ?? 0)) out.push(`${at}: needs at least ${schema.minItems} item(s)`);
    if (schema.items) value.forEach((item, i) => validate(schema.items, item, `${at}[${i}]`, out));
  }
  if (type === 'object') {
    for (const key of schema.required ?? []) if (!(key in value)) out.push(`${at}: ${key} is missing`);
    for (const [key, item] of Object.entries(value)) {
      const rule = schema.properties?.[key] ?? Object.entries(schema.patternProperties ?? {}).find(([re]) => new RegExp(re).test(key))?.[1] ?? schema.additionalProperties;
      if (rule === false) out.push(`${at}: ${key} is not allowed`);
      else if (rule && rule !== true) validate(rule, item, `${at}.${key}`, out);
    }
  }
  return out;
}

const acRange = (spec) => String(spec).split(',').flatMap((part) => {
  const [a, b = a] = part.split('-').map(Number);
  return seq('AC-', b - a + 1, 3, a);
});

// The registry against the fixed shape of the 2.1 specification: D01 to D16, 200 criteria, K01 to K05,
// journeys J01 to J10 and R1 to R7, release items R01 to R26 and the 30 packages. Nothing more, nothing less.
export function specShape(reg) {
  const out = [];
  const bad = (code, id, message) => out.push({ code, id, message });
  const exact = (code, label, have, want) => {
    for (const x of want) if (!have.includes(x)) bad(code, x, `${label} ${x} is required by the 2.1 specification and is missing from the registry`);
    for (const x of have) if (!want.includes(x)) bad(code, x, `${label} ${x} is not part of the 2.1 specification`);
    if (new Set(have).size !== have.length) bad(code, label, `the ${label} list names something twice`);
  };
  const packages = reg.packages ?? {};
  const paths = reg.journey_paths ?? {};
  exact('GROUP_SET', 'group', reg.groups ?? [], GROUPS);
  exact('AC_SET', 'criterion', Object.keys(reg.ac ?? {}), CRITERIA);
  exact('FEATURE_SET', 'feature', Object.keys(reg.features ?? {}), FEATURES);
  exact('JOURNEY_SET', 'journey', Object.keys(paths).filter((id) => id.startsWith('journey:')), JOURNEYS);
  exact('RELEASE_SET', 'release item', Object.keys(reg.release ?? {}), RELEASE);
  exact('PACKAGE_SET', 'package', Object.keys(packages), PACKAGES);
  const carried = new Set(Object.values(packages).flatMap((p) => acRange(p.ac)));
  for (const [ac, [type, lead]] of Object.entries(reg.ac ?? {})) {
    if (!EVIDENCE.includes(type)) bad('AC_EVIDENCE', ac, `evidence type ${type} is not one of ${EVIDENCE.join(', ')}`);
    if (!packages[lead]) bad('AC_EVIDENCE', ac, `lead package ${lead} is not a package`);
    if (!carried.has(ac)) bad('AC_EVIDENCE', ac, 'no package carries this criterion');
  }
  FEATURES.forEach((k, i) => {
    const f = reg.features?.[k];
    if (f && !(same(f.ac, CRITERIA.slice(148 + 3 * i, 151 + 3 * i)) && f.states?.length && f.groups?.length)) bad('FEATURE_SET', k, `${k} must carry AC-${149 + 3 * i} to AC-${151 + 3 * i} with its mandatory states and entry points`);
  });
  for (const [id, j] of Object.entries(paths)) if (!j.groups?.length || j.groups.some((g) => !GROUPS.includes(g))) bad('JOURNEY_SET', id, 'the group path is empty or names an unknown group');
  seq('journey:J', 10, 2).forEach((id, i) => paths[id] && paths[id].ac !== CRITERIA[189 + i] && bad('JOURNEY_SET', id, `${id} must carry ${CRITERIA[189 + i]}`));
  RELEASE.forEach((id, i) => {
    const r = reg.release?.[id];
    if (r && r.ac !== CRITERIA[163 + i]) bad('RELEASE_SET', id, `${id} must carry ${CRITERIA[163 + i]}`);
    for (const p of r?.packages ?? []) if (!packages[p]) bad('RELEASE_SET', id, `package ${p} is not a package`);
  });
  for (const [id, p] of Object.entries(packages)) for (const d of p.depends ?? []) if (!packages[d]) bad('PACKAGE_SET', id, `depends on ${d}, which is not a package`);
  for (const g of GROUPS.slice(8)) if (!reg.group_routes?.[g]?.length) bad('GROUP_SET', g, `${g} has no required route`);
  if (reg.concepts?.ids !== 3 || !same(reg.concepts.scenes, ['home', 'passport', 'approval']) || !same(reg.concepts.widths, [390, 1280]) || !same(reg.concepts.themes, ['light', 'dark'])) {
    bad('CONCEPT_SET', 'concepts', 'the comparison needs three concepts on home, passport and approval at 390 and 1280 px, in light and dark');
  }
  return out;
}

// M00.1: every screen, state, flow and criterion link of the base commit keeps its ID and its meaning, or id_map names its successor.
// Sets are compared, not totals; the registry may grow and may not drop anything it required at the base.
export function migrationCheck({ m, baseInv, baseReg, inv, reg, policy }) {
  const out = [];
  const bad = (code, id, message) => out.push({ code, id, message });
  if (!m) return [{ code: 'MIGRATION_MISSING', id: MIGRATION, message: 'the migration map is missing or unreadable' }];
  if (m.base?.repository !== policy.repository || m.base.repository_id !== policy.repository_id || !HEX40.test(String(m.base.sha))) bad('BASELINE_MISMATCH', 'base', 'the base must name this repository and a full commit SHA');
  if (!baseInv || !baseReg || !inv) {
    bad('BASELINE_UNAVAILABLE', String(m.base?.sha), 'the inventory or the registry of the base commit cannot be read, so nothing can be compared');
    return out;
  }
  const live = (x) => x.screens.flatMap((s) => s.states.filter((t) => t.status !== 'not_applicable')).length;
  const total = (x) => x.screens.flatMap((s) => s.states).length;
  const snapshot = { screens: baseInv.screens.length, flows: baseInv.flows.length, states_pending: live(baseInv), states_not_applicable: total(baseInv) - live(baseInv), ac_linked: Object.keys(baseInv.ac_index).length, groups: Object.keys(baseInv.groups).length };
  for (const [key, value] of Object.entries(snapshot)) if (m.snapshot?.[key] !== value) bad('BASELINE_MISMATCH', key, `the migration map records ${m.snapshot?.[key]}, the base commit has ${value}`);

  const map = { screens: {}, states: {}, flows: {}, ...m.id_map };
  const ref = (id) => map.states[id] ?? map.flows[id] ?? id.split('/').map((part, i) => (i ? part : map.screens[part] ?? part)).join('/');
  const now = new Map(inv.screens.map((s) => [s.screen_id, s]));
  const stateAt = (pair) => now.get(pair.split('/')[0])?.states.find((t) => t.state_id === pair.split('/')[1]);
  for (const old of [...Object.keys(map.screens).filter((id) => now.has(id)), ...Object.keys(map.states).filter(stateAt)]) bad('ID_REUSED', old, 'id_map names a successor and the ID is in the inventory again');
  for (const b of baseInv.screens) {
    const s = now.get(ref(b.screen_id));
    if (!s) {
      bad('BASELINE_LOST', b.screen_id, 'a screen of the base is gone and id_map names no successor');
      continue;
    }
    if (!map.screens[b.screen_id]) for (const key of ['group', 'title', 'route', 'matrix', 'channel', 'app']) if (s[key] !== b[key]) bad('ID_REUSED', b.screen_id, `${key} changed from "${b[key]}" to "${s[key]}": the ID no longer means the same screen`);
    for (const t of b.states) {
      const pair = `${b.screen_id}/${t.state_id}`;
      const n = stateAt(map.states[pair] ?? `${s.screen_id}/${t.state_id}`);
      if (!n) bad('BASELINE_LOST', pair, 'a state of the base is gone and id_map names no successor');
      else if (map.states[pair]) {
        if (t.status !== 'not_applicable' && n.status === 'not_applicable') bad('BASELINE_LOST', pair, 'the successor named in id_map is not applicable');
      } else if (n.kind !== t.kind || n.title !== t.title || n.reason !== t.reason || (n.status === 'not_applicable') !== (t.status === 'not_applicable')) {
        bad('ID_REUSED', pair, 'kind, title or applicability changed: the ID no longer means the same state');
      }
    }
  }
  for (const b of baseInv.flows) {
    const f = inv.flows.find((x) => x.flow_id === ref(b.flow_id));
    if (!f) {
      bad('BASELINE_LOST', b.flow_id, 'a flow of the base is gone and id_map names no successor');
      continue;
    }
    if (!map.flows[b.flow_id] && f.title !== b.title) bad('ID_REUSED', b.flow_id, 'the title changed: the ID no longer means the same flow');
    for (const p of b.pairs) if (!f.pairs.includes(ref(p))) bad('BASELINE_LOST', b.flow_id, `step ${p} was dropped from the flow`);
    for (const ac of b.ac) if (!f.ac.includes(ac)) bad('BASELINE_LOST', b.flow_id, `${ac} was dropped from the flow`);
  }
  for (const [ac, refs] of Object.entries(baseInv.ac_index)) for (const r of refs) if (!(inv.ac_index?.[ac] ?? []).includes(ref(r))) bad('BASELINE_LOST', ac, `the link to ${r} was dropped`);

  const kept = (key, have, want) => {
    for (const x of want) if (!have.includes(x)) bad('REGISTRY_WEAKENED', `${key}: ${x}`, 'the registry required this at the base commit and no longer does');
  };
  for (const key of ['groups', 'sections', 'standard_kinds', 'site_routes', 'hosts', 'lifecycle', 'review_notes']) kept(key, reg[key] ?? [], baseReg[key]);
  for (const key of ['flows', 'journeys', 'pairs']) kept(key, reg[key] ?? [], baseReg[key].map(ref));
  kept('required_sources', reg.required_sources ?? [], baseReg.required_sources.filter((x) => !(m.retired_sources ?? []).includes(x)));
  kept('transitions', (reg.transitions ?? []).map((t) => t.join(' > ')), baseReg.transitions.map((t) => t.map(ref).join(' > ')));
  kept('ac', Object.keys(reg.ac ?? {}).filter((ac) => ['screen', 'journey'].includes(reg.ac[ac][0])), baseReg.ac);
  for (const [sid, want] of Object.entries(baseReg.screens)) {
    const s = reg.screens?.[ref(sid)];
    // A replaced screen keeps its matrix; its route is the successor's.
    if (!s || s.matrix !== want.matrix || (!map.screens[sid] && s.route !== want.route)) bad('REGISTRY_WEAKENED', `screens: ${sid}`, 'the registry no longer requires this screen with its route and matrix');
  }
  for (const [name, want] of Object.entries(baseReg.matrices)) if (!same(reg.matrices?.[name], want)) bad('REGISTRY_WEAKENED', `matrices: ${name}`, 'the matrix of the base commit was changed');
  for (const [id, want] of Object.entries(baseReg.budgets ?? {})) if (!(reg.budgets?.[id]?.initial_js_gzip_bytes <= want.initial_js_gzip_bytes)) bad('REGISTRY_WEAKENED', `budgets: ${id}`, 'the budget of the base commit was dropped or raised');
  return out;
}

// Active design inputs that still name the replaced design tooling. The migration map records the replacement and is exempt.
export function retiredToolRefs(root, files) {
  return files.filter((f) => (isDesign(f) || f === REGISTRY) && f !== MIGRATION && /\.(md|json|astro|tsx?|css|mjs)$/.test(f))
    .filter((f) => /impeccable/i.test(fs.readFileSync(path.join(root, f), 'utf8')));
}

// As many shards as run at once, each long enough to be worth its setup; more only when one shard would pass its time limit.
export function shardsFor(b, variants, detector) {
  const seconds = Math.ceil(variants * b.seconds_per_variant + detector * b.seconds_per_detector_run);
  const capacity = b.timeout_minutes * 60 * b.headroom - b.setup_seconds;
  const shards = Math.max(1, Math.ceil(seconds / capacity), Math.min(b.max_parallel, Math.ceil(seconds / b.target_seconds)));
  return { variants, detector_runs: detector, seconds, shards, runner_minutes: Math.ceil((seconds + shards * b.setup_seconds) / 60) };
}

// Planned cost of the visual matrix for this commit and for the whole inventory, from the measured rates in the policy.
export function budgetOf({ root, files, reg, inv, policy, cfg }) {
  const b = policy.budget;
  const per = (sid) => variantsOf(reg.matrices[reg.screens[sid]?.matrix] ?? []).length;
  const concepts = [...conceptTargets(root), ...systemTargets(root)].reduce((n, t) => n + t.variants.length, 0);
  const tooling = 4 + 2 * reg.groups.length + concepts;
  const rendered = files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).map((f) => f.slice(STATES.length).split('/')[0]);
  const live = (inv?.screens ?? []).flatMap((s) => s.states.filter((t) => t.status !== 'not_applicable').map(() => s));
  const runs = (s) => (cfg?.matrices.includes(s.matrix) ? cfg.stages[cfg.scopes[s.mode] ?? 'app'].length : 0);
  const conceptRuns = cfg ? hallmarkTargets({ root, files: [], reg, inv, cfg }).reduce((n, t) => n + t.stages.length, 0) : 0;
  const modes = new Map((inv?.screens ?? []).map((s) => [s.screen_id, s]));
  const capacity = b.timeout_minutes * 60 * b.headroom - b.setup_seconds;
  const cost = (variants, detector) => shardsFor(b, variants, detector);
  return {
    capacity_seconds: capacity,
    max_shards: b.max_shards,
    now: cost(rendered.reduce((n, sid) => n + per(sid), 0) + tooling, rendered.reduce((n, sid) => n + (modes.has(sid) ? runs(modes.get(sid)) : 0), 0) + conceptRuns),
    full: cost(live.reduce((n, s) => n + per(s.screen_id), 0) + tooling, live.reduce((n, s) => n + runs(s), 0) + conceptRuns),
  };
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
    filesAt: (sha, prefix) => quiet(() => list(run('ls-tree', '-r', '--name-only', '-z', sha, '--', prefix)), []),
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
    jobs: async (id, attempt) => (await get(`/repos/${repo}/actions/runs/${id}/attempts/${attempt}/jobs?per_page=100`))?.jobs ?? [],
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
  const notes = [];
  const frames = { expected: 0, actual: 0 };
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
      notes,
      frames,
      status,
      totals: { screens: screens.length, not_applicable: notApplicable, ...tally(ids) },
      groups: Object.fromEntries(reg.groups.map((g) => [g, tally(inGroup(g))])),
      sections: Object.fromEntries(reg.sections.map((n) => [n, tally(inSection(n))])),
    };
  };

  const recorded = recordedSources(root, files);
  for (const problem of recorded.problems) bad('SOURCE_RECORD', SOURCES, problem);
  for (const src of reg.required_sources) {
    const present = src.endsWith('/') ? files.some((f) => f.startsWith(src)) : tracked.has(src) || Boolean(recorded.hashes[src]);
    if (!present) gap('SOURCE_MISSING', src, `required source ${src} is not in the repository${WITHHELD.includes(src) ? ` and has no SHA-256 in ${SOURCES}` : ''}`);
  }
  if (tracked.has('design/acceptance.json')) bad('ACCEPTANCE_TRACKED', 'design/acceptance.json', 'the CI verdict is a run artifact and must not be committed');
  for (const note of reg.review_notes.filter((f) => tracked.has(f))) {
    const text = fs.readFileSync(path.join(root, note), 'utf8');
    for (const g of reg.groups) if (!text.includes(g)) gap('REVIEW_MISSING', note, `${note} has no notes for ${g}`);
  }

  if (!tracked.has(INVENTORY)) return finish();
  let inv;
  try {
    inv = readJson(path.join(root, INVENTORY));
  } catch (error) {
    bad('INVENTORY_INVALID', INVENTORY, error.message);
    return finish();
  }
  screens = Array.isArray(inv.screens) ? inv.screens : [];
  if (!screens.length) bad('INVENTORY_INVALID', INVENTORY, 'screens is empty');

  const seen = new Set();
  for (const s of screens) {
    const sid = String(s.screen_id);
    if (!/^D(0[1-9]|1[0-6])-[A-Z0-9]+(-[A-Z0-9]+)*$/.test(sid)) bad('SCREEN_ID', sid, 'screen_id must look like Dnn-NAME with a group from D01 to D16');
    if (seen.has(sid)) bad('SCREEN_DUPLICATE', sid, 'screen_id is used twice');
    seen.add(sid);
    if (s.group !== sid.slice(0, 3)) bad('SCREEN_FIELD', sid, 'group does not match the screen_id prefix');
    if (!reg.groups.includes(s.group)) bad('GROUP_UNKNOWN', sid, `group ${s.group} is not in the coverage registry`);
    for (const ac of [...(s.ac ?? []), ...(Array.isArray(s.states) ? s.states : []).flatMap((st) => st.ac ?? [])]) if (!(ac in reg.ac)) bad('AC_UNKNOWN', sid, `${ac} is not a criterion of the registry`);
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
      // A page a person can be on must lead somewhere, unless the inventory says it is where a path ends.
      if (['normal', 'busy', 'empty'].includes(st.kind) && !st.actions?.length && st.end !== true) gap('STATE_NO_EXIT', id, 'no action, no event and no "end": true: the state is a dead end');
      if (st.right !== undefined && !inv.permissions?.[st.right]) bad('PERMISSION_UNKNOWN', id, `right ${st.right} is not in permissions`);
      if (st.preview !== `s/${id}/`) bad('STATE_FIELD', id, 'preview must be s/{screen_id}/{state_id}/');
      if (st.check !== `evidence/results/${id}.json`) bad('STATE_FIELD', id, 'check must be evidence/results/{screen_id}/{state_id}.json');
      if (st.feature !== undefined && !(reg.features?.[st.feature] && (st.feature_state === undefined || reg.features[st.feature].states.includes(st.feature_state)))) {
        bad('FEATURE_UNKNOWN', id, `${st.feature}:${st.feature_state ?? ''} is not a feature state of the registry`);
      }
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
  if (flowIds.size !== flows.length) bad('FLOW_DUPLICATE', 'flows', 'a flow_id is used twice');
  for (const f of flows) for (const ac of f.ac ?? []) if (!(ac in reg.ac)) bad('AC_UNKNOWN', String(f.flow_id), `${ac} is not a criterion of the registry`);
  for (const [ac, refs] of Object.entries(inv.ac_index ?? {})) {
    if (!(ac in reg.ac)) bad('AC_UNKNOWN', ac, `${ac} is not a criterion of the registry`);
    if (new Set(refs).size !== refs.length) bad('LINK_DUPLICATE', ac, 'the criterion lists the same reference twice');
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
  // A screen or journey criterion needs something to look at; a backend or delivery criterion gets no invented page.
  for (const [ac, [type, lead]] of Object.entries(reg.ac)) {
    const refs = inv.ac_index?.[ac] ?? [];
    if (['screen', 'journey'].includes(type) && !refs.length) bad('AC_UNMAPPED', ac, 'the criterion has no screen or flow');
    else if (type === 'journey' && !refs.some((r) => flowIds.has(r))) bad('AC_UNMAPPED', ac, 'a journey criterion needs a flow');
    const e = inv.ac_evidence?.[ac];
    if (e?.type !== type || e.package !== lead) bad('AC_EVIDENCE', ac, `the inventory says ${e?.type ?? 'nothing'} led by ${e?.package ?? 'nobody'}, the registry requires ${type} led by ${lead}`);
  }
  for (const g of reg.groups) if (!screens.some((s) => s.group === g)) bad('GROUP_EMPTY', g, `group ${g} has no screen`);
  for (const [g, required] of Object.entries(reg.group_routes ?? {})) {
    const own = new Set(screens.filter((s) => s.group === g).flatMap((s) => String(s.route).split(', ')));
    for (const route of required) if (!own.has(route)) bad('ROUTE_REQUIRED', route, `HALLMARK.md route ${route} has no screen in ${g}`);
  }
  for (const [k, f] of Object.entries(reg.features ?? {})) {
    const own = [...pairs].filter(([, { state }]) => state.feature === k);
    for (const name of f.states) if (!own.some(([, { state }]) => state.feature_state === name)) bad('FEATURE_STATE_MISSING', `${k}:${name}`, `${k} has no state for ${name}`);
    for (const g of f.groups) if (!own.some(([id]) => id.startsWith(`${g}-`))) bad('FEATURE_ENTRY_MISSING', `${k}:${g}`, `${k} has no entry point in ${g}`);
    for (const ac of f.ac) if (!own.some(([, { state }]) => state.ac?.includes(ac))) bad('FEATURE_AC', `${k}:${ac}`, `no ${k} state carries ${ac}`);
  }
  for (const [id, want] of Object.entries(reg.journey_paths ?? {})) {
    const f = flows.find((x) => x.flow_id === id);
    const walked = (f?.path ?? []).map((p) => p.slice(0, 3)).filter((g, i, a) => g !== a[i - 1]);
    if (!same(walked, want.groups)) bad('JOURNEY_PATH', id, `the path runs ${walked.join(' > ') || 'nowhere'}, the registry requires ${want.groups.join(' > ')}`);
    for (const p of f?.path ?? []) if (!pairs.has(p)) bad('LINK_BROKEN', id, `path step ${p} is not an applicable state`);
    if (want.ac && !(f?.ac?.includes(want.ac) && inv.ac_index?.[want.ac]?.includes(id))) bad('JOURNEY_PATH', id, `the journey does not carry ${want.ac}`);
  }
  for (const host of reg.hosts) {
    const steps = new Set([...pairs].filter(([id]) => id.startsWith(`D07-${host}-`)).map(([, { state }]) => state.lifecycle));
    for (const step of reg.lifecycle) if (!steps.has(step)) bad('LIFECYCLE_MISSING', `D07-${host}`, `host ${host} has no state for the lifecycle step ${step}`);
  }

  const rendered = new Set(files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).map((f) => f.slice(STATES.length, -'.astro'.length)));
  for (const id of rendered) if (!pairs.has(id)) bad('PREVIEW_UNKNOWN', id, 'the preview renders a state that the inventory does not list as applicable');

  // The expected frame set comes from the registry; what the run rendered is compared with it, never the other way round.
  const owner = new Map();
  const twins = (a, b) => (reg.twins ?? []).some((t) => t.includes(a) && t.includes(b));
  const framed = (id, variants, result) => {
    const have = new Map((result.captures ?? []).map((c) => [c.key, c]));
    const keys = variants.map(variantKey);
    let clean = true;
    frames.expected += keys.length;
    for (const key of have.keys()) if (!keys.includes(key)) bad('CAPTURE_UNEXPECTED', id, `frame ${key} is not in the matrix of the registry`);
    for (const key of keys) {
      const capture = have.get(key);
      if (!capture || !capture.sha256) {
        clean = false;
        bad('CAPTURE_MISSING', id, `no frame for ${key}`);
      } else {
        frames.actual += 1;
        const mark = `${key} ${capture.sha256}`;
        const first = owner.get(mark);
        if (pairs.has(id) && first && first !== id && !twins(first, id)) {
          clean = false;
          bad('FRAME_DUPLICATE', id, `frame ${key} is byte for byte the frame of ${first}: one page stands in for another`);
        }
        if (pairs.has(id)) owner.set(mark, first ?? id);
      }
      for (const f of capture?.findings ?? []) {
        clean = false;
        (HARD.includes(f.code) ? bad : gap)(f.code, id, `${key}: ${f.detail}`);
      }
    }
    return clean;
  };

  // Hallmark: the render tier must have run for every stage; Floor and Reflex findings are gaps, judged Finish findings are notes for a reviewer.
  const cfg = readOrNull(path.join(root, HALLMARK));
  if (!cfg) bad('HALLMARK_CONFIG', HALLMARK, 'the pinned Hallmark configuration is missing or unreadable');
  const detector = new Map(cfg ? hallmarkTargets({ root, files, reg, inv, cfg }).map((t) => [t.pair, t]) : []);
  const detected = (pair) => {
    const t = detector.get(pair);
    if (!t) return true;
    const r = readOrNull(path.join(resultsDir, '_hallmark', `${pair}.json`));
    if (!r || r.pair !== pair || r.revision !== cfg.tool.revision) {
      bad('HALLMARK_MISSING', pair, 'no Hallmark result from this run for the pinned revision');
      return false;
    }
    let clean = true;
    for (const stage of t.stages) {
      const s = r.stages?.[stage];
      if (s?.render !== 'ran') {
        clean = false;
        bad('HALLMARK_RENDER', pair, `${stage}: the render tier did not run (${s?.render ?? 'no result'}); a static pass alone is not accepted`);
        continue;
      }
      for (const f of s.findings ?? []) {
        const code = { FAIL: 'HALLMARK_FLOOR', REFLEX: 'HALLMARK_REFLEX', WAIVER: 'HALLMARK_WAIVER' }[f.grade];
        if (code) {
          clean = false;
          gap(code, pair, `${stage}, gate ${f.gate}: ${f.evidence}`);
        } else notes.push({ code: `HALLMARK_${f.grade}`, id: pair, message: `${stage}, gate ${f.gate}: ${f.evidence}` });
      }
    }
    return clean;
  };

  for (const [id, { screen, state }] of pairs) {
    status[id] = 'pending';
    if (rendered.has(id)) {
      status[id] = 'ready';
      const result = readOrNull(path.join(resultsDir, `${id}.json`));
      const variants = variantsOf(reg.matrices[reg.screens[screen.screen_id]?.matrix] ?? []);
      if (!result || result.pair !== id) bad('REPORT_MISSING', id, 'a rendered state has no result file from this run');
      else if (!variants.length) bad('MATRIX_UNKNOWN', id, 'the registry has no matrix for this screen');
      else {
        let clean = framed(id, variants, result);
        const budget = reg.budgets?.[id]?.initial_js_gzip_bytes;
        if (budget !== undefined && !(result.initial_js_gzip_bytes <= budget)) {
          clean = false;
          gap('JS_BUDGET', id, `initial JS is ${result.initial_js_gzip_bytes} bytes gzip, the budget is ${budget}`);
        }
        if (!detected(id)) clean = false;
        if (clean) status[id] = 'verified';
      }
    } else gap('STATE_PENDING', id, 'not rendered in the preview');
    if (RANK[state.status] > RANK[status[id]]) bad('STATUS_OVERCLAIMED', id, `the inventory says ${state.status}, this run shows ${status[id]}`);
  }
  if (tracked.has(TOKENS) && tracked.has(TOKENS_CSS)) for (const drift of tokenDrift(readOrNull(path.join(root, TOKENS)) ?? {}, fs.readFileSync(path.join(root, TOKENS_CSS), 'utf8'))) bad('TOKENS_DRIFT', TOKENS, drift);
  const concepts = conceptTargets(root);
  if (concepts.length) {
    gap('DIRECTION_PENDING', 'concepts', 'concept explorations are still in the preview: the owner has not chosen a direction');
    const m = readOrNull(path.join(root, CONCEPTS));
    const scenes = m?.scenes ?? {};
    for (const scene of reg.concepts?.scenes ?? []) if (!scenes[scene]) gap('CONCEPT_SCENE_MISSING', scene, `the concept comparison has no ${scene} scene`);
    for (const scene of Object.keys(m?.only ?? {})) gap('CONCEPT_SCENE_PARTIAL', scene, `the ${scene} scene is drawn for ${shownBy(m, scene).length} of ${m.ids.length} concepts`);
    for (const [scene, matrix] of Object.entries(scenes)) {
      const shown = variantsOf(matrix);
      for (const width of reg.concepts?.widths ?? []) for (const theme of reg.concepts?.themes ?? []) {
        if (!shown.some((v) => v.width === width && v.theme === theme)) gap('CONCEPT_THEME_MISSING', `${scene}/${width}/${theme}`, `the ${scene} scene has no ${theme} frame at ${width} px`);
      }
    }
  }
  // Both themes are mandatory: each interface page of the system is framed in each at the widths the comparison was held to.
  const system = systemTargets(root);
  for (const t of system.filter((x) => x.scope)) for (const width of reg.concepts?.widths ?? []) for (const theme of reg.concepts?.themes ?? []) {
    const page = t.pair.slice('_system/'.length);
    if (!t.variants.some((v) => v.width === width && v.theme === theme)) gap('SYSTEM_THEME_MISSING', `${page}/${width}/${theme}`, `the ${page} page has no ${theme} frame at ${width} px`);
  }
  for (const t of [...concepts, ...system]) {
    const result = readOrNull(path.join(resultsDir, `${t.pair}.json`));
    if (!result || result.pair !== t.pair) {
      bad('REPORT_MISSING', t.pair, 'a concept or system page has no result file from this run');
      continue;
    }
    framed(t.pair, t.variants, result);
    detected(t.pair);
    // A theme named in the matrix and never drawn gives the same frame twice.
    const shot = new Map((result.captures ?? []).map((c) => [c.key, c.sha256]));
    for (const v of t.sheet ? [] : t.variants) {
      const light = shot.get(variantKey(v));
      if (v.theme === 'light' && light && light === shot.get(variantKey({ ...v, theme: 'dark' }))) gap(system.includes(t) ? 'SYSTEM_THEME_SAME' : 'CONCEPT_THEME_SAME', t.pair, `the light and dark frames of ${variantKey(v)} are the same bytes: the page has one theme`);
    }
  }
  // Group indexes are built from the inventory; what the built page shows must be that set, and its links the rendered set.
  for (const g of reg.groups) {
    const page = `_preview/g-${g}`;
    const result = readOrNull(path.join(resultsDir, `${page}.json`));
    if (!result || result.pair !== page) {
      bad('REPORT_MISSING', page, 'the group index has no result file from this run');
      continue;
    }
    const want = [...pairs.keys()].filter((id) => id.startsWith(`${g}-`)).sort(byBytes);
    if (!same([...(result.rows ?? [])].sort(byBytes), want)) bad('INDEX_MISMATCH', page, 'the group index does not list exactly the applicable states of the inventory');
    if (!same([...(result.links ?? [])].sort(byBytes), want.filter((id) => rendered.has(id)))) bad('INDEX_MISMATCH', page, 'the group index does not link exactly the rendered states');
  }
  return finish();
}

// Run A must be a successful candidate run of ci.yml for exactly this version and these digests.
export async function verifyRunA({ api, policy, normative }, a) {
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
  if (!same(m.normative, normative)) return ['FAIL', 'NORMATIVE_CHANGED', 'PRD.md or the rules version differs from the one run A checked: a new run A is needed'];
  return ['PASS', 'A_VERIFIED', 'run A matches'];
}

// Stage B: the owner decision in design/handoff.json, checked against git and the GitHub API.
export async function verifyHandoff({ root, files, git: g, api, policy, designDigest, head, normative }) {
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
    const [decision, code, reason] = await verifyRunA({ api, policy, normative }, h);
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
    if (/continue-on-error|pull_request_target|workflow_run\b|persist-credentials:\s*true|[\w-]+:\s*["']?write(-all)?["']?\s*(,|\}|$)/.test(line)) out.push(['WORKFLOW_FORBIDDEN', `${name}:${i + 1}: ${line.trim()}`]);
  });
  const count = (re) => lines.filter((line) => re.test(line)).length;
  if (count(/uses:\s*actions\/checkout@/) !== count(/persist-credentials:\s*false/)) out.push(['CHECKOUT_CREDENTIALS', `${name}: every checkout needs persist-credentials: false`]);
  return out;
}

const STRICT = ['candidate', 'design-accepted'];
const CHECKS = {
  plan: { job: 'plan', test: (e) => (e.plan?.ok === true && e.plan.sha === e.sha) || 'plan.json is missing, failed or belongs to another commit' },
  bridge: {
    job: 'bridge',
    note: (e) => `${e.proof.checks.reduce((n, c) => n + (c.cases ?? 0), 0)} case(s) passed, ${e.proof.checks.reduce((n, c) => n + (c.controls?.length ?? 0), 0)} control(s) failed as named`,
    test: (e) => (e.proof?.ok === true && e.proof.sha === e.sha && e.proof.checks.some((c) => c.command)
      && e.proof.checks.every((c) => !c.command || (c.exit_code === 0 && c.cases > 0 && c.controls.length > 0 && c.controls.every((x) => x.ok === true && x.exit_code !== 0))))
      || 'the bridge proof is missing, failed, empty, without a failing control or belongs to another commit',
  },
  selftest: {
    job: 'design',
    test: (e) => (e.selftest?.ok === true && e.selftest.sha === e.sha && e.selftest.passed > 0 && e.selftest.failed === 0) || 'the self-test report is missing, failed, empty or belongs to another commit',
  },
  preview: {
    job: 'design',
    note: (e) => `${e.manifest.selection.captured} page(s) taken, ${e.manifest.selection.carried} unchanged: ${e.manifest.selection.reason}`,
    test: (e) => {
      if (!(e.manifest?.source_sha === e.sha && e.manifest.shards_expected?.length > 0 && same(e.manifest.shards_expected, e.manifest.shards_reported))) return 'a capture shard did not report for this commit';
      const { mode, captured } = e.manifest.selection ?? {};
      if (!(captured > 0 && ['full', 'affected'].includes(mode))) return 'the run does not say which pages it took';
      return mode === 'full' || !STRICT.includes(e.plan?.profile) || `profile ${e.plan.profile} needs the whole matrix`;
    },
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
  migration: {
    job: 'design',
    test: (e) => (e.manifest?.source_sha === e.sha && e.manifest.migration?.checked === true && e.manifest.migration.violations === 0)
      || 'the comparison with the base commit did not run for this commit, or it found a lost, reused or weakened item',
  },
  hallmark: {
    job: 'design',
    test: (e) => (e.manifest?.source_sha === e.sha && HEX40.test(String(e.manifest.hallmark?.revision)) && e.manifest.shards_expected?.length > 0 && same(e.manifest.shards_expected, e.manifest.hallmark.shards_reported))
      || 'the pinned Hallmark detector did not report from every shard for this commit',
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
  for (const file of [POLICY, HALLMARK]) {
    for (const e of validate(readJson(`${SCHEMAS}${SCHEMA_OF[file]}.schema.json`), readOrNull(file)).slice(0, 20)) problem('SCHEMA', `${file} ${e}`);
  }
  for (const f of files) {
    if (pathAllowed(policy, files, f)) continue;
    problem('PATH_FORBIDDEN', allowed(policy.after_acceptance_paths ?? [], f) ? `${f} is allowed only after commit B` : `${f} is outside the paths allowed before design acceptance (no product code yet)`);
  }
  const timeout = /\n  preview:\n(?:.*\n)*?    timeout-minutes: (\d+)/.exec(fs.readFileSync(DESIGN_YML, 'utf8'))?.[1];
  if (Number(timeout) !== policy.budget?.timeout_minutes) problem('BUDGET_TIMEOUT', `the preview job is limited to ${timeout} minutes, the budget in the policy assumes ${policy.budget?.timeout_minutes}`);
  for (const f of files.filter((x) => x.startsWith('.github/workflows/'))) {
    for (const [code, message] of lintWorkflow(f, fs.readFileSync(f, 'utf8'))) problem(code, message);
  }

  // PRD 9.4: a revision cannot drop one of its own required checks. Without an earlier trusted run the list starts here.
  let baseline = { kind: 'bootstrap', sha: null, note: 'no earlier successful ci run on an ancestor of this commit; the required list starts here' };
  for (const run of await api.successfulRuns()) {
    if (run.head_sha === sha || !HEX40.test(run.head_sha) || !g.isAncestor(run.head_sha, sha)) continue;
    const before = JSON.parse(g.show(run.head_sha, POLICY) ?? '{}').required_checks ?? [];
    const removed = before.filter((id) => !policy.required_checks.includes(id));
    const kept = registered(files.includes(JOBS) ? fs.readFileSync(JOBS, 'utf8') : null);
    removed.push(...registered(g.show(run.head_sha, JOBS)).filter((id) => !kept.includes(id)));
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
  // The accepted stage is derived from commit B, never written into the policy; the report job verifies that B.
  const stage = files.includes(HANDOFF) ? 'design-accepted' : policy.profile;
  const profile = manual && env.INPUT_PROFILE === 'candidate' ? 'candidate' : stage;
  const design = profile !== 'bootstrap';
  const rendered = files.filter((f) => f.startsWith(STATES) && f.endsWith('.astro')).length;
  const reg = readOrNull(REGISTRY);
  const budget = reg && policy.budget ? budgetOf({ root, files, reg, inv: readOrNull(INVENTORY), policy, cfg: readOrNull(HALLMARK) }) : null;
  if (!budget) problem('BUDGET_UNKNOWN', 'the registry or the budget cannot be read, so the matrix cannot be planned');
  // shortcut: one run holds at most max_shards jobs; sequential waves with a checkpoint on one SHA are not built.
  // Until they are, a matrix that does not fit stops the run. It is never shortened to fit.
  else if (budget.now.shards > budget.max_shards) problem('MATRIX_TOO_LARGE', `this commit needs ${budget.now.shards} shards and one run holds ${budget.max_shards}`);
  const result = {
    schema_version: 1,
    sha,
    event: env.GITHUB_EVENT_NAME,
    run_id: Number(env.GITHUB_RUN_ID),
    run_attempt: Number(env.GITHUB_RUN_ATTEMPT),
    profile,
    policy_profile: policy.profile,
    stage,
    budget,
    baseline,
    required_checks: policy.required_checks,
    jobs: { bridge: { required: true, reason: 'the host adapter and the boundaries of P00 are checked on every commit' }, design: { required: design, reason: design ? 'design sources are in scope' : 'profile bootstrap checks workflows and path boundaries only' } },
    rendered_states: rendered,
    actor: env.GITHUB_ACTOR,
    actor_permission: pusher,
    tracked_files: files.length,
    problems,
    ok: problems.length === 0,
  };
  writeJson(path.join(env.REPORT_DIR, 'plan.json'), result);
  output('profile', profile);
  output('design', String(design));
  summary(`## Plan · ${profile}\n\n${result.ok ? 'Workflow rules and path boundaries hold.' : `**FAIL: ${problems.length} problem(s).**`} Required-check baseline: ${baseline.kind}${baseline.sha ? ` (${baseline.sha})` : ''}. ${files.length} tracked files, ${rendered} rendered states.\n`);
  if (budget) {
    summary(['| Matrix | Frames | Detector runs | Seconds | Shards | Runner minutes |', '|---|--:|--:|--:|--:|--:|',
      ...['now', 'full'].map((k) => `| ${k === 'now' ? 'this commit, all of it' : 'whole inventory'} | ${budget[k].variants} | ${budget[k].detector_runs} | ${budget[k].seconds} | ${budget[k].shards} | ${budget[k].runner_minutes} |`),
      `\nOne shard holds ${budget.capacity_seconds} s of work; one run holds ${budget.max_shards} shards.\n`].join('\n'));
  }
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

const rulesDigest = (root, files) => digestOf(root, files.filter((f) => isTool(f) || RUNTIME.includes(f))).digest;

// The last successful run on an ancestor of this commit, read back and checked against its own digest.
// The report names the run the choice was made against, because a later one may have ended in between.
async function trustedBase({ api, g, sha, profile, rules, only }) {
  const run = (await api.successfulRuns()).find((x) => (!only || x.id === only) && x.head_sha !== sha && HEX40.test(x.head_sha) && g.isAncestor(x.head_sha, sha));
  if (!run) return { problem: 'no earlier successful run on an ancestor of this commit' };
  const [dir, digests] = [await api.artifact(run.id, 'design-report'), await api.artifact(run.id, 'design-digests')];
  const at = (from, file) => (from ? readOrNull(path.join(from, file)) : null);
  const m = at(dir, 'manifest.json');
  const old = at(dir, 'selection.json');
  const name = `run ${run.id} on ${run.head_sha}`;
  if (!m || !old?.pages) return { problem: `${name} left no page digests, or they have expired` };
  if (at(digests, 'digests.json')?.report_digest !== digestOf(dir, walk(dir)).digest) return { problem: `the report of ${name} does not match its digest` };
  if (m.source_sha !== run.head_sha || old.sha !== run.head_sha) return { problem: `the report of ${name} names another commit` };
  if (![profile, 'candidate'].includes(m.profile)) return { problem: `${name} had the profile ${m.profile}` };
  if (old.rules_digest !== rules) return { problem: 'the checks, the workflows, the registry or the locked runtime changed' };
  return { sha: run.head_sha, run_id: run.id, pages: old.pages, results: path.join(dir, 'results') };
}

async function selection({ root, g, files, pages, sha, profile, event, api, only }) {
  const rules = rulesDigest(root, files);
  const full = event !== 'push' ? 'a run started by hand takes the whole matrix' : STRICT.includes(profile) ? `the profile ${profile} takes the whole matrix` : null;
  let base = null;
  if (!full) {
    try {
      base = await trustedBase({ api, g, sha, profile, rules, only });
    } catch (error) {
      base = { problem: `the earlier result cannot be read: ${error.message}` };
    }
  }
  const roles = {};
  for (const s of readOrNull(INVENTORY)?.screens ?? []) for (const role of s.roles ?? []) (roles[role] ??= []).push(...s.states.filter((t) => t.status !== 'not_applicable').map((t) => `${s.screen_id}/${t.state_id}`));
  return { chosen: { schema_version: 1, sha, profile, rules_digest: rules, ...selectPages({ pages, base, full, roles, seed: sha }) }, base };
}

// Runs once, beside the only build: page digests, the pages to take and the shards they need.
async function select() {
  const root = process.cwd();
  const g = git(root);
  const files = g.files();
  const [reg, inv, cfg, policy] = [REGISTRY, INVENTORY, HALLMARK, POLICY].map(readJson);
  const pages = pageDigests({ root, files, dist: env.DIST, reg, inv, cfg });
  const { chosen } = await selection({ root, g, files, pages, sha: env.GITHUB_SHA, profile: env.PROFILE, event: env.GITHUB_EVENT_NAME, api: github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN) });
  const take = new Set(chosen.capture);
  const sum = (list, of) => list.filter((t) => take.has(t.pair)).reduce((n, t) => n + of(t), 0);
  const cost = shardsFor(policy.budget, sum(captureTargets({ root, files, reg }), (t) => t.variants.length), sum(hallmarkTargets({ root, files, reg, inv, cfg }), (t) => t.stages.length));
  const count = Math.min(cost.shards, chosen.capture.length);
  const shards = Array.from({ length: count }, (_, i) => i + 1);
  writeJson(path.join(env.REPORT_DIR, 'selection.json'), { ...chosen, shards, cost, pages });
  output('shards', JSON.stringify(shards));
  const line = `${chosen.mode === 'full' ? 'Whole matrix' : 'Affected pages'}: ${chosen.reason}. ${chosen.capture.length} page(s), ${cost.variants} frames and ${cost.detector_runs} detector runs in ${count} shard(s); ${chosen.carried.length} page(s) keep the result of an earlier run.`;
  summary(`## What this run takes\n\n${line}\n`);
  console.log(line);
  if (count > policy.budget.max_shards) console.error(`MATRIX_TOO_LARGE: ${count} shards, one run holds ${policy.budget.max_shards}`);
  return count > 0 && count <= policy.budget.max_shards;
}

// A page that was not taken keeps its earlier result only if what the browser gets is the same, byte for byte. Anything else is a violation.
export function carryOver({ chosen, again, base, resultsDir, sha }) {
  const out = [];
  const bad = (id, message) => out.push({ code: 'SELECTION', id, message });
  if (chosen?.sha !== sha) bad('selection', 'the selection is missing or belongs to another commit');
  else if (chosen.mode !== again.mode || !same([chosen.capture, chosen.carried], [again.capture, again.carried])) bad('selection', `the pages that were taken are not the pages this commit needs: ${again.reason}`);
  else {
    for (const p of chosen.capture) {
      const r = readOrNull(path.join(resultsDir, `${p}.json`));
      if (r && r.sha !== sha) bad(p, `the result belongs to ${r.sha}`);
    }
    for (const p of chosen.carried) {
      if (base.pages[p] !== chosen.pages[p]) bad(p, 'the page changed and was not taken');
      for (const f of [`${p}.json`, `_hallmark/${p}.json`]) {
        const from = path.join(base.results, f);
        if (fs.existsSync(path.join(resultsDir, f))) bad(p, 'the page has a result of this run and of an earlier one');
        else if (fs.existsSync(from)) {
          fs.mkdirSync(path.dirname(path.join(resultsDir, f)), { recursive: true });
          fs.copyFileSync(from, path.join(resultsDir, f));
        }
      }
    }
  }
  return out;
}

async function report() {
  const root = process.cwd();
  const g = git(root);
  const files = g.files();
  const policy = readJson(POLICY);
  const sha = env.GITHUB_SHA;
  const profile = env.PROFILE;
  const bundle = path.join(env.REPORT_DIR, 'bundle');
  const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
  const chosen = readOrNull(env.SELECTION);
  // The choice is made again here from the same page digests, so a shortened list cannot pass. The whole matrix is always enough.
  const { chosen: again, base: earlier } = chosen?.mode === 'affected'
    ? await selection({ root, g, files, pages: chosen.pages, sha, profile, event: env.GITHUB_EVENT_NAME, api, only: chosen.base.run_id })
    : { chosen: selectPages({ pages: Object.fromEntries(captureTargets({ root, files, reg: readJson(REGISTRY) }).map((t) => [t.pair, ''])), full: 'the whole matrix' }), base: null };
  const carried = carryOver({ chosen, again, base: earlier, resultsDir: env.RESULTS_DIR, sha });
  const ev = evaluate({ root, files, resultsDir: env.RESULTS_DIR });
  ev.violations.push(...carried);
  const bad = (code, id, message) => ev.violations.push({ code, id, message });

  const reg = readJson(REGISTRY);
  const inv = readOrNull(INVENTORY);
  const cfg = readOrNull(HALLMARK);
  ev.violations.push(...specShape(reg));
  for (const [file, name] of Object.entries(SCHEMA_OF)) {
    if (files.includes(file)) for (const e of validate(readJson(`${SCHEMAS}${name}.schema.json`), readOrNull(file)).slice(0, 20)) bad('SCHEMA', file, e);
  }

  // M00: the base commit is read from git; a base that cannot be read fails, it is never assumed to match.
  const m = readOrNull(MIGRATION);
  const base = HEX40.test(String(m?.base?.sha)) ? m.base.sha : null;
  const atBase = (file) => JSON.parse((base && g.show(base, file)) || 'null');
  const moved = migrationCheck({ m, baseInv: atBase(INVENTORY), baseReg: atBase(REGISTRY), inv, reg, policy });
  for (const prefix of m?.frozen ?? []) {
    for (const f of base ? g.filesAt(base, prefix) : []) {
      if (!files.includes(f) || fs.readFileSync(f, 'utf8') !== g.show(base, f)) moved.push({ code: 'HISTORICAL_CHANGED', id: f, message: 'a historical file was changed or deleted; it must stay as it was at the base commit' });
    }
  }
  for (const f of retiredToolRefs(root, files)) moved.push({ code: 'TOOLING_RETIRED', id: f, message: 'an active design input still names the design tooling that was replaced' });
  ev.violations.push(...moved);

  const expected = chosen?.shards ?? [];
  if (!expected.length) bad('SHARD_MISSING', 'selection', 'no shard was planned for this commit');
  const shardFile = (dir, n) => readOrNull(path.join(env.RESULTS_DIR, dir, `_shard-${n}.json`));
  const reported = expected.filter((n) => {
    const shard = shardFile('', n);
    return shard?.sha === sha && shard.shards === expected.length;
  });
  const detected = expected.filter((n) => {
    const shard = shardFile('_hallmark', n);
    return shard?.sha === sha && shard.shards === expected.length && shard.revision === cfg?.tool.revision && shard.preflight?.ok === true;
  });
  for (const n of expected) {
    if (!reported.includes(n)) bad('SHARD_MISSING', `shard ${n}`, 'no capture report from this shard for this commit');
    if (!detected.includes(n)) bad('SHARD_MISSING', `hallmark shard ${n}`, 'no Hallmark report from this shard for this commit and the pinned revision');
  }

  // Plan against fact: time, queue and bytes per shard, and the rates the next plan should use.
  let jobs = [];
  try {
    jobs = await api.jobs(env.GITHUB_RUN_ID, env.GITHUB_RUN_ATTEMPT);
  } catch (error) {
    console.error(`job timings are unavailable: ${error.message}`);
  }
  const between = (a, b) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 1000) : null);
  const limit = policy.budget.timeout_minutes * 60 * policy.budget.headroom;
  const rows = expected.map((n) => {
    const c = shardFile('', n) ?? {};
    const h = shardFile('_hallmark', n) ?? {};
    const job = jobs.find((j) => j.name.endsWith(`preview ${n}`));
    return {
      shard: n, variants: c.variants ?? 0, frames: c.frames ?? 0, frame_bytes: c.bytes ?? 0, capture_seconds: c.seconds ?? null,
      detector_runs: h.runs ?? 0, detector_seconds: h.seconds ?? null, shot_bytes: h.bytes ?? 0,
      queue_seconds: between(job?.created_at, job?.started_at), job_seconds: between(job?.started_at, job?.completed_at),
    };
  });
  for (const r of rows) {
    if (r.job_seconds > limit) ev.gaps.push({ code: 'BUDGET_EXCEEDED', id: `shard ${r.shard}`, message: `the job took ${r.job_seconds} s; the budget is ${limit} s, ${policy.budget.headroom * 100}% of the ${policy.budget.timeout_minutes} minute limit` });
  }
  const sum = (key) => rows.reduce((n, r) => n + (r[key] ?? 0), 0);
  const rate = (a, b, digits) => (sum(b) ? Number((sum(a) / sum(b)).toFixed(digits)) : null);
  const resources = {
    schema_version: 1,
    source_sha: sha,
    budget: policy.budget,
    plan: budgetOf({ root, files, reg, inv, policy, cfg }),
    shards: rows,
    measured: {
      seconds_per_variant: rate('capture_seconds', 'variants', 3),
      seconds_per_detector_run: rate('detector_seconds', 'detector_runs', 3),
      bytes_per_frame: rate('frame_bytes', 'frames', 0),
      bytes_per_detector_run: rate('shot_bytes', 'detector_runs', 0),
      longest_job_seconds: Math.max(0, ...rows.map((r) => r.job_seconds ?? 0)),
      longest_queue_seconds: Math.max(0, ...rows.map((r) => r.queue_seconds ?? 0)),
    },
  };
  const selftest = readOrNull(env.SELFTEST);
  if (!(selftest?.ok === true && selftest.sha === sha && selftest.passed > 0)) bad('SELFTEST_MISSING', 'selftest', 'the negative fixtures did not pass for this commit');
  if (env.PREVIEW_ACCESS === 'withheld') {
    ev.gaps.push({ code: 'PREVIEW_WITHHELD', id: 'preview', message: 'the built preview and the frames were not published, so interactive review is incomplete: the repository is public and the secret DESIGN_PREVIEW_KEY is not set' });
  }

  const design = digestOf(root, files.filter(isDesign));
  const normative = normativeOf(root, files, policy);
  const acceptance = await verifyHandoff({ root, files, git: g, api, policy, designDigest: design.digest, head: sha, normative });
  if (acceptance.decision === 'FAIL') bad(acceptance.code, HANDOFF, acceptance.reason);
  else if (profile === 'design-accepted' && acceptance.decision !== 'PASS') bad(acceptance.code, HANDOFF, `profile design-accepted needs a verified owner approval: ${acceptance.reason}`);

  const withheld = Object.entries(recordedSources(root, files).hashes).filter(([file]) => !files.includes(file)).map(([file, hash]) => ({ file, sha256: hash }));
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
    normative,
    recorded_sources: withheld,
    tool_digest: digestOf(root, files.filter(isTool)).digest,
    evidence_digest: digestOf(root, files.filter((f) => f.startsWith('design/evidence/'))).digest,
    shards_expected: expected,
    shards_reported: reported,
    selection: { mode: chosen?.mode ?? null, reason: chosen?.reason ?? null, base: chosen?.base ?? null, captured: chosen?.capture?.length ?? 0, carried: chosen?.carried?.length ?? 0 },
    preview_access: env.PREVIEW_ACCESS,
    totals: ev.totals,
    frames: ev.frames,
    migration: { base_sha: base, checked: Boolean(base) && !moved.some((v) => ['MIGRATION_MISSING', 'BASELINE_UNAVAILABLE'].includes(v.code)), violations: moved.length },
    hallmark: {
      repository: cfg?.tool.repository ?? null, revision: cfg?.tool.revision ?? null, version: cfg?.tool.version ?? null, shards_reported: detected,
      floor: ev.gaps.filter((x) => x.code === 'HALLMARK_FLOOR').length, reflex: ev.gaps.filter((x) => x.code === 'HALLMARK_REFLEX').length, notes: ev.notes.length,
    },
  };
  writeJson(path.join(bundle, 'manifest.json'), manifest);
  writeJson(path.join(bundle, 'coverage.json'), { schema_version: 1, source_sha: sha, profile, verdict, ...ev });
  writeJson(path.join(bundle, 'resources.json'), resources);
  if (chosen) writeJson(path.join(bundle, 'selection.json'), chosen);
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
    `\nTaken in this run: ${manifest.selection.captured} page(s), ${manifest.selection.mode === 'full' ? 'the whole matrix' : 'the affected ones and a sample for every role'} (${manifest.selection.reason}). ${manifest.selection.carried} page(s) are unchanged, byte for byte, and keep the result of run ${manifest.selection.base?.run_id ?? 'none'} on \`${manifest.selection.base?.sha ?? 'none'}\`.`,
    `\nPreview and frames: ${access}.`,
    `\nOwner decision (stage B): **${acceptance.decision}** \`${acceptance.code}\` ${acceptance.reason}.`,
    `\nMigration from \`${base}\`: ${manifest.migration.checked ? `compared, ${moved.length} lost, reused or weakened item(s)` : 'NOT compared'}. Rules ${normative.rules_version}.`,
    ...withheld.map((x) => `\n${x.file} is not in the repository. Its recorded SHA-256 is \`${x.sha256}\`; CI cannot compare it with the text, the owner can: \`sha256sum --check ${SOURCES}\`.`),
    `\nHallmark ${manifest.hallmark.version} at \`${manifest.hallmark.revision}\`: ${detected.length} of ${expected.length} shard(s) reported, ${manifest.hallmark.floor} Floor, ${manifest.hallmark.reflex} Reflex, ${ev.notes.length} judged note(s). Frames: ${ev.frames.actual} of ${ev.frames.expected} expected.`,
    table('By group', ev.groups),
    table('By PRD section', ev.sections),
    '\n### Matrix cost\n',
    '| Shard | Frames | Capture s | Detector runs | Detector s | Queue s | Job s | Frame bytes | Shot bytes |',
    '|--:|--:|--:|--:|--:|--:|--:|--:|--:|',
    ...rows.map((r) => `| ${r.shard} | ${r.frames} | ${r.capture_seconds} | ${r.detector_runs} | ${r.detector_seconds} | ${r.queue_seconds} | ${r.job_seconds} | ${r.frame_bytes} | ${r.shot_bytes} |`),
    `\nMeasured: ${resources.measured.seconds_per_variant} s per frame, ${resources.measured.seconds_per_detector_run} s per detector run. Planned for the whole inventory: ${resources.plan.full.variants} frames, ${resources.plan.full.detector_runs} detector runs, ${resources.plan.full.shards} shard(s), ${resources.plan.full.runner_minutes} runner minutes. Budget per job: ${limit} s.`,
    listing('Violations', ev.violations),
    listing('Gaps', ev.gaps),
    listing('Hallmark notes for a reviewer', ev.notes),
  ].join('\n'));
  console.log(`${headline} report_digest=${reportDigest}`);
  for (const v of ev.violations.slice(0, 100)) console.error(`${v.code} ${v.id}: ${v.message}`);
  return verdict === 'COMPLETE' || (verdict === 'INCOMPLETE' && !STRICT.includes(profile));
}

async function aggregateCli() {
  const policy = readJson(POLICY);
  const api = github(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN);
  const fetched = {};
  for (const name of ['ci-plan', 'ci-proof', 'design-report', 'design-digests']) {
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
    proof: at('ci-proof', 'ci-proof.json'),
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
  const [decision, code, reason] = await verifyRunA({ api, policy, normative: normativeOf(root, git(root).files(), policy) }, a);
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
  const commands = { plan, select, report, aggregate: aggregateCli, approve, export: () => exportSet(process.argv[3]) };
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
