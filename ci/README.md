# CI bridge

Every build and every automated check of PactLatch runs in GitHub Actions (PRD 9.4). [`bridge`](bridge) is the only tool a host needs for that: it sends a named set of files to `main`, follows the run of that exact commit and returns its evidence. It works for any host that has `git`, `gh` (or `GITHUB_TOKEN`), `unzip` and Node 22 or later, with or without DevRites. It never builds, tests or renders anything.

| Path | Runs | Purpose |
|---|---|---|
| `ci/bridge` | on the host | Git, Actions API, reading results |
| `ci/jobs/` | on a GitHub runner only | the checks themselves; `registry.json` links them to slices and criteria |

## Operations

| Operation | Writes | Result |
|---|---|---|
| `plan --parent SHA --slice ID --ac AC-166 --path FILE..` | nothing | the change, the rights, the conflicts and the profile |
| `submit` … `--request ID --message TEXT` | one ordinary commit and a fast-forward push | the SHA. The same request again only observes; another set of files under it is refused |
| `wait --request ID` or `--sha SHA`, `--deadline SECONDS` | at most one `workflow_dispatch`, when no run appears within 120 s | the final status of that commit |
| `evidence --slice ID --ac AC-166 [--workspace SLUG]` | nothing | the evidence after a full comparison, or the reason it is refused |
| `resume --slice ID` | nothing on GitHub | the run of an interrupted slice, found again without a second push. When that run was cancelled and a newer `main` holds the same files, the slice follows the run of the newer commit (`rebound_from`) |

The answer is one JSON object with `schema_version`, `repository_id`, `ref`, `head_sha`, `tree_digest` (the Git tree), `slice_id`, `ac_ids`, `profile`, `workflow_path`, `run_id`, `run_attempt`, `status`, `jobs`, `evidence` and `reason`. Fields of a run are empty until the run exists.

| Status | Exit | Meaning and next step |
|---|--:|---|
| `success` | 0 | everything below matched |
| `failed` | 1 | the checks reject this commit. Fix it and send a new commit; a green repeat on the same commit stays `failed` |
| usage error | 2 | the command line is wrong; nothing happened |
| `blocked` | 3 | a rule, a right or a piece of evidence is missing; `reason` names it |
| `stale` | 4 | the files changed after the run, or the commit left `main` |
| `pending` | 5 | the run has not ended; `wait` or `resume` |
| `infrastructure_error` | 6 | GitHub or the network failed, or the run was cancelled. No verdict on the code |

`success` needs all of these: repository ID, workflow path, event, branch and full SHA of the run; no earlier red run or attempt on the commit, and a step that failed stays red when the run is cancelled or repeated afterwards; artifacts whose bytes match the digest GitHub recorded and which name this commit, run and attempt; the profile; every required check of the commit and of its parent; the Git tree the runner saw; for each criterion every check the registry lists for it: exit code 0, at least one case and controls that failed, or the named required check, or the P00 verdict `PASS`; the commit still on `origin/main`; every file the slice has sent so far equal to the commit in the worktree. An answer GitHub refuses is `API_UNREADABLE`, never an empty list.

Observation state and a journal of operations are kept in `.git/pactlatch-bridge/`: outside the index, without secrets. If they are lost, the trailers `Slice`, `AC`, `CI-Request`, `CI-Profile` and `CI-Content` of the commit restore them.

## What it refuses

- Anything but a fast-forward of `main`. There is no force, branch, tag or pull request, and no local commit travels along.
- Folders, links, unchanged files, files outside the paths that are open at the parent commit, inputs of the approved design, and files the owner or the host keeps: `PRD.md` and `HALLMARK.md` under any name, new files Git ignores, new `CLAUDE.md` and `AGENTS.md`, `.claude/`, `.devrites/` except `specs/` and `principles.md`.
- A clone with a commit or push hook. A commit hook would be skipped, because the commit is made without `git commit`; a push hook could run checks on the host. Decide first where the check belongs.
- A remote address with a token in it. The address is never printed.

The commit author is the GitHub noreply address of the account, because the repository is public. GitHub push protection scans the push for secrets.

## Order of one slice

1. One process writes to `main`. Fetch, fast-forward, then `plan` with the SHA of `origin/main` as the parent.
2. Test first: `submit` the test alone and `wait`. The expected answer is `failed` with the new case in `evidence.failed_cases`. A RED never admits anything.
3. `submit` the implementation with a new request and the new parent. `wait`, then `evidence`.
4. After a failure read the job, fix the cause, send a new commit. Repeat a run only when the answer was `infrastructure_error`, and once: `gh run rerun RUN_ID`.
5. A start by hand is sent once. If it was recorded and no run ever appears, start it yourself: `gh workflow run ci.yml -f profile=default -f expected_sha=SHA`; the bridge adopts the run.
6. When `submit` answers `PARENT_MOVED`, nothing was sent. Fast-forward with `git merge --ff-only origin/main`, reconcile the files, then use a new request.

**A push is not a verified version.** The checks start after the commit is on `main`. Between the push and the end of the run `main` is unverified, and it is never a release. Install and release only a commit whose `ci-required` passed.

## DevRites 7.5.0

DevRites is used as installed. The point of contact is its acceptance ledger: `devrites-engine gates run` executes the `CHECK` of a gate when the same command is an approved row of `test-plan.md`, and binds the result to the candidate digest. The command here reads a remote result.

```markdown
- [ ] AC-166: the run of the candidate commit in Actions proves the bridge
  CHECK: ci/bridge evidence --slice P00-CI-01 --ac AC-166 --workspace <slug>
  EXPECT: "status": "success"
  EVIDENCE: pending
```

Give such a gate no `INPUTS`: its verdict depends on GitHub, so `gates reverify` has to ask again. `--workspace` takes the candidate digest from `devrites-engine check candidate` and compares every file of the manifest with the commit. The bridge writes nothing into `.devrites/`. Another version of DevRites is answered with `blocked`, `DEVRITES_UNTESTED`, until the import has been checked with it.

| DevRites step | With remote CI |
|---|---|
| Vet | Rows of `test-plan.md` and `CHECK` lines hold `ci/bridge evidence …` only. No row runs a build or a test on the host |
| Build, the wright | Writes the test, returns; the host sends it and reads the RED; a second dispatch writes the implementation. `Tests/proof` of the slice contract is the `ci/bridge` command and stays with the root |
| Checkpoint | The commit of `submit` is already on `main`, so the index is empty and DevRites skips its local `WIP(slug)` commit. The bridge never sends a `WIP` commit |
| `check perturb` | Not usable: it changes a local copy, which no run has seen, and answers `cannot_verify`. Mutations are `controls` in `jobs/registry.json` and run in Actions |
| `--parallel` | Writers may prepare work apart. One process integrates and submits |
| Prove, Polish, Review, Seal | `gates run`, and after any change a new submit and `gates reverify`. A changed file makes the old result `stale` |
| Resume | `ci/bridge resume --slice ID`, then `gates run` |
| Ship | **Not compatible as it is.** `/rite-ship` wants to stage and commit the whole manifest itself and stops when the files are already in `HEAD`. Ship is a separate decision of the owner; this needs a supported way in DevRites to ship a published candidate, or the owner's decision to release outside `/rite-ship` |

## Adding a check

Add an entry to [`jobs/registry.json`](jobs/registry.json) with the slices, the criteria, a script in `ci/jobs/` and at least one control: a text that occurs once, its replacement and the case that must fail without it. CI runs the script on the commit and on a copy for every control. An entry, its script, a slice, a criterion or a control that passed once on `main` cannot be removed by a later commit (`CHECK_REMOVED`). `required_check` instead of `script` links criteria to a check of `ci-required`, `admission` links them to the P00 verdict. A criterion under `partial` is not proven yet, and the entry says why: `evidence` refuses it.

## P00

`jobs/p00.mjs` judges the admission in every run after commit B, artifact `p00-admission`. Its rules have cases and controls of their own.

| Verdict | Meaning |
|---|---|
| `BLOCKED` | `jobs/p00.json` does not exist yet, or the evidence it names has expired (Actions keeps it for 90 days). The run stays green |
| `PASS` | the recorded acceptance of the design, RED, GREEN, cancelled and resumed run were read back from GitHub and Git and hold, and the DevRites transcript agrees with them |
| `FAIL` | the record claims something that is not so; the run is red |
| `NOT_APPLICABLE` | a `candidate` run, or a push before commit B |

CI cannot see who ran a command on the host. The transcript shows that the recorded output fits the run, the commit, the tree and the candidate digest; that DevRites itself wrote it is the word of the host. Product paths stay closed in the same commit; P01 opens them in a later one.
