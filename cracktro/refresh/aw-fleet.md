---
name: cracktro-refresh-aw-fleet
description: Recompute the measured data on every cracktro workflow slide (DATA in cracktro/deck.js) from gh aw logs.
---

# Refresh: the agentic-workflow fleet

One fleet-wide plan: every measured slide reads `DATA` in `cracktro/deck.js`, and every `DATA` value comes
from one `gh aw logs` download plus a few `gh` lookups. The What is Rig band (`rig-agent`, `rig-parts`,
`rig-in-workflows`) shows repository facts, not run data; re-pin its evidence with the skill's
`refresh/evidence.md` when README.md, SKILL.md or the workflow files change.

## Workflows mined

| Workflow file | Repo | Role in the slide's flow | Signal mined |
|---|---|---|---|
| `.github/workflows/rig-skill-integration.md` | `$REPO` | Copilot SDK skill test (`run-flow`, `engine-race`) | runs, conclusion, failing step |
| `.github/workflows/rig-skill-integration-codex.md` | `$REPO` | Codex lane (`engine-race`) | runs, assert-step failures |
| `.github/workflows/rig-skill-integration-deepseek.md` | `$REPO` | DeepSeek lane (`engine-race`) | runs, CLI-step failures |
| `.github/workflows/rig-skill-integration-pi.md` | `$REPO` | Pi lane (`engine-race`) | runs, CLI and assert failures |
| `.github/workflows/rig-skill-integration-gemini.md` | `$REPO` | manual only (`inventory`) | no runs in the window |
| `.github/workflows/daily-rig-decomposition-bench.md` | `$REPO` | benchmark (`decomp-bench`) | issues, missing terminal safe output |
| `.github/workflows/daily-rig-sampler.md` | `$REPO` | sample reports (`sample-report`) | issues, adoption status |
| `.github/workflows/daily-rig-file-summarizer.md` | `$REPO` | digests (`summaries`) | issues, adoption status |
| `.github/workflows/daily-rig-claude-compat.md` | `$REPO` | compat PRs (`claude-compat`) | PRs, size, hours to merge |
| `.github/workflows/daily-rig-header.md` | `$REPO` | header PRs (`header-chain`) | PRs, noop reasons |
| `.github/workflows/daily-rig-task-generator.md` | `$REPO` | samples (`task-generator`) | tokens, PRs, samples per PR |
| `.github/workflows/rig-eslint-rule-miner.md` | `$REPO` | rule miner (`rule-miner`) | noop messages |
| `.github/workflows/action-failure-repair.md` | `$REPO` | repair loop (`repair-loop`) | PRs, refused pushes, incomplete reports |
| `.github/workflows/mattpocock-skills-reviewer.md` | `$REPO` | reviewer (`reviewer`) | comments, reviews, skipped outputs |
| `.github/workflows/monthly-pr-clusters.md` | `$REPO` | clusters (`pr-clusters`) | report issues, cluster counts |
| `.github/workflows/create-release.md` | `$REPO` | releases (`release-train`, `handoffs`) | tokens per run, versions |
| Copilot coding agent (not a workflow) | `$REPO` | fixes assigned from reports (`handoffs`) | PR open and merge times |

## 1. Slide

- `cracktro/deck.js`, `// ---------- measured data (gh aw logs) ----------`: `const DATA = { window, snapshot, totals, outage, daily, wf, handoffs, merged, adoption }`.
- `DATA.wf.<key>` feeds one workflow slide each (`integration`, `codex`, `deepseek`, `pi`, `bench`, `sampler`, `summarizer`, `claude`, `header`, `tasks`, `miner`, `repair`, `reviewer`, `clusters`, `release`).
- Slides in `cracktro/deck/*.js` only read `DATA`; their speaker notes repeat the headline numbers in a `Measured:` sentence.

## 2. Window & snapshot

- Window `2026-11-08` → `2026-12-07` (30 days, UTC); snapshot `2026-12-08`.
- Roll forward: move both dates by the same number of days, keep a 30-day window, set `snapshot` to the download day.
- The `measured()` strip prints both from `DATA`; nothing else hard-codes them except the speaker notes.

## 3. Sources

- `gh aw logs` (runs, conclusions, tokens, minutes, failure clusters, per-run `agent_output.json`, adoption).
- `gh issue view`, `gh pr view`, `gh release list` for hand-off timestamps, PR sizes and versions.
- Workflow frontmatter in `.github/workflows/*.md` for triggers, engines and safe outputs.

## 4. Queries

Run from the repository root (`gh aw` discovers `.github/workflows` from the current directory):

```sh
. .agents/skills/cracktro/refresh/repo.sh
mkdir -p .cracktro-work/raw
gh aw logs --start-date 2026-11-08 --end-date 2026-12-07 -c 1000 --adoption \
  --adoption-dir .cracktro-work/raw/adoption -o .cracktro-work/raw/logs --json > .cracktro-work/raw/logs.json
node cracktro/refresh/aw-fleet.mjs .cracktro-work/raw/logs.json .cracktro-work/raw/logs > .cracktro-work/fleet.json
```

Output shape: `{ window, summary, outage: { runs, daily }, daily, workflows: { <name>: { path, engine, runs, success, outage, tokens, minutes, steps, outputs, seq } }, adoption }`.

Baseline (snapshot 2026-12-08):

| Figure | Value |
|---|---|
| runs / successful | 506 / 209 |
| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |
| outage runs (Install GitHub Copilot CLI) | 90 |
| adoption items / accepted / human-verified / rejected / pending | 85 / 31 / 21 / 33 / 15 |
| Task Generator tokens | 28,082,202 in 12 runs |
| Action Failure Repair runs / successful | 150 / 21 |

Hand-offs and PR detail:

```sh
gh issue view 901 -R "$REPO" --json createdAt,closedAt,stateReason
gh pr view 917 -R "$REPO" --json createdAt,mergedAt,additions,deletions,author
gh release list -R "$REPO" --limit 20 --json tagName,publishedAt
gh pr list -R "$REPO" --state merged --search "merged:2026-11-08..2026-12-07" --limit 200 --json number,author
```

## 5. Update steps

1. Copy totals, `outage`, `daily` and each `workflows[<name>]` into the matching `DATA` keys; recompute `days` strings from `seq`.
2. Recount per-slide details (`reports`, `pr`, `chain`, `log`, `perRun`, `runsByDay`, `rejected`) from the run folders and the `gh` queries.
3. Update each slide's `Measured:` sentence and any headline that quotes a number (see the slide list in `cracktro/slides.md`).
4. No slide is illustrative except `spark`; keep its notes matching `/illustrative|synthetic|simulated/i`.

## 6. Validation

- `node --check cracktro/deck.js cracktro/deck/*.js`.
- Preview (`python3 -m http.server 4329 --bind 127.0.0.1 --directory .`), step each measured slide to its end and capture it with the skill's `verify/shoot.mjs`.
- `node .agents/skills/cracktro/story/check.mjs .cracktro-work/stories` exits 0 when dossiers are refreshed.

## 7. Pitfalls

- Run `gh aw logs` from the repository root; from another directory it finds 0 runs.
- `-c 1000` is the run cap; the window held 561 runs and 506 downloaded with artifacts. Raise the cap before widening the window.
- Adoption tracking starts at 11-24; earlier outputs have no adoption status.
- The CLI-install outage is classified by the failure cluster signal `Install GitHub Copilot CLI`; a renamed step breaks `outage`.
- Story dossiers stay in the ignored `.cracktro-work/stories/` (see `.github/cracktro.md`), so this plan has no `## Story` block.
