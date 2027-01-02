// The map from the approved design to the product work (PRD 8.0): one row for every applicable state, nothing lost, nothing invented. Actions only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { report } from './report.mjs';

const read = (file) => JSON.parse(fs.readFileSync(path.join(process.env.ROOT, file), 'utf8'));
const inv = read('design/inventory.json');
const reg = read('design/checks/coverage.json');
const indexed = {};
for (const [ac, targets] of Object.entries(inv.ac_index)) for (const target of targets) (indexed[target] ??= []).push(ac);

const rows = inv.screens.flatMap((s) => s.states.filter((t) => t.status !== 'not_applicable').map((t) => {
  const pair = `${s.screen_id}/${t.state_id}`;
  const ac = [...new Set([...s.ac, ...(t.ac ?? []), ...(indexed[s.screen_id] ?? []), ...(indexed[pair] ?? [])])].sort();
  return {
    screen_id: s.screen_id, state_id: t.state_id, roles: s.roles, route: s.route, preview: t.preview, source: `design/preview/src/states/${pair}.astro`, prd: s.prd, ac,
    packages: [...new Set(ac.map((a) => inv.ac_evidence[a]?.package))].sort(), slice: null, product_file: null, ci_check: `design: design/${t.check}`, comparison: null, status: t.status,
  };
}));
const pairs = rows.map((r) => `${r.screen_id}/${r.state_id}`);
if (process.env.OUT) {
  fs.writeFileSync(path.join(process.env.OUT, 'design-map.json'), `${JSON.stringify({
    schema_version: 1, sha: process.env.GITHUB_SHA, note: 'slice, product_file and comparison are filled in DevRites at Define, Build and Review', without_ac: rows.filter((r) => !r.ac.length).map((r) => `${r.screen_id}/${r.state_id}`), rows,
  }, null, 1)}\n`);
}

await report({
  'map: every registered screen and state has exactly one row': () => {
    assert.equal(new Set(pairs).size, pairs.length);
    const screens = new Set(rows.map((r) => r.screen_id));
    assert.deepEqual(Object.keys(reg.screens).filter((s) => !screens.has(s)), []);
    assert.deepEqual(reg.pairs.filter((p) => !pairs.includes(p)), []);
  },
  'map: every row names a role, a PRD section and the drawn source behind its preview path': () => {
    for (const r of rows) {
      assert.ok(r.roles.length && r.prd.length, `${r.screen_id}/${r.state_id} has no role or section`);
      assert.equal(r.preview, `s/${r.screen_id}/${r.state_id}/`);
      assert.ok(fs.existsSync(path.join(process.env.ROOT, r.source)), `${r.source} is missing`);
      assert.equal(r.status, 'verified');
    }
  },
  'map: every criterion shown on a screen leads to a row and a package': () => {
    const linked = new Set(rows.flatMap((r) => r.ac));
    for (const [ac, e] of Object.entries(inv.ac_evidence)) if (e.type === 'screen') assert.ok(linked.has(ac) && e.package, `${ac} leads nowhere`);
  },
});
