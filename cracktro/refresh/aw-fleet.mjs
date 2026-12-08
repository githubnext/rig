#!/usr/bin/env node
// Read-only: aggregates `gh aw logs --json` output into the figures shown on the deck. Prints JSON.
// Usage: node cracktro/refresh/aw-fleet.mjs <logs.json> [<logs-dir>]
import { readFileSync } from "node:fs";
import { join } from "node:path";

const [logsFile, logsDir] = process.argv.slice(2);
if (!logsFile) {
  console.error("usage: aw-fleet.mjs <logs.json> [<logs-dir>]");
  process.exit(2);
}
const L = JSON.parse(readFileSync(logsFile, "utf8"));
const runs = L.runs;
const clusters = new Map(L.failure_clusters.map(c => [c.id, c]));
const OUTAGE = /Install GitHub Copilot CLI/;
const outage = new Set(L.failure_clusters.filter(c => OUTAGE.test(c.signal?.value ?? "")).flatMap(c => c.run_ids));
const day = r => r.created_at.slice(0, 10);
const inc = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);

const outputs = run => {
  if (!logsDir) return [];
  try {
    return JSON.parse(readFileSync(join(logsDir, `run-${run.run_id}`, "agent_output.json"), "utf8")).items ?? [];
  } catch {
    return [];
  }
};

const daily = {};
const outageDaily = {};
const workflows = {};
for (const r of runs) {
  const ok = r.conclusion === "success";
  (daily[day(r)] ??= [0, 0])[ok ? 0 : 1]++;
  if (outage.has(r.run_id)) inc(outageDaily, day(r));
  const w = (workflows[r.workflow_name] ??= { path: r.workflow_path, engine: r.engine_id, runs: 0, success: 0, outage: 0, tokens: 0, minutes: 0, steps: {}, outputs: {}, seq: [] });
  w.runs++;
  w.seq.push([r.created_at, `${day(r).slice(5)}${ok ? "+" : "-"}`]);
  if (ok) w.success++;
  if (outage.has(r.run_id)) w.outage++;
  w.tokens += r.token_usage ?? 0;
  w.minutes += r.action_minutes ?? 0;
  if (!ok && !outage.has(r.run_id)) {
    for (const id of r.failure_cluster_ids ?? []) {
      const c = clusters.get(id);
      if (c?.signal_role === "failure_boundary") inc(w.steps, c.signal.value);
    }
  }
  const items = outputs(r);
  for (const i of items) inc(w.outputs, i.type);
  if (items.some(i => i.type === "report_incomplete" && /workflows`? permission/i.test(`${i.reason ?? ""} ${i.details ?? ""}`))) {
    inc(w, "workflowsPermission");
    w.firstWorkflowsPermission = [w.firstWorkflowsPermission, day(r)].filter(Boolean).sort()[0];
  }
}
const allDays = Object.keys(daily).sort();
for (const w of Object.values(workflows)) {
  w.successExOutage = `${w.success}/${w.runs - w.outage}`;
  w.seq.sort((a, b) => a[0].localeCompare(b[0]));
  // One character per day of the window: the day's last run passed (+), failed (-) or did not run (.).
  const last = new Map(w.seq.map(([at, t]) => [at.slice(0, 10), t.at(-1)]));
  w.days = allDays.map(d => last.get(d) ?? ".").join("");
  w.seq = w.seq.map(x => x[1]).join(" ");
}

const adoption = { total: 0, accepted: 0, acceptedHuman: 0, rejected: 0, pending: 0, unknown: 0, zeroTouch: 0, byWorkflow: {}, items: [] };
for (const a of L.adoption ?? []) {
  for (const i of a.items ?? []) {
    const status = i.adoption_status === "unsupported_safe_output" ? "unknown" : i.adoption_status;
    const w = (adoption.byWorkflow[a.workflow] ??= {});
    inc(w, status);
    adoption.total++;
    inc(adoption, status);
    if (status === "accepted" && i.adoption?.human_verified) adoption.acceptedHuman++;
    if (status === "accepted" && i.zero_touch_evidence_complete) {
      adoption.zeroTouch++;
      inc(w, "zeroTouch");
    }
    adoption.items.push({ workflow: a.workflow, type: i.type, number: i.object_number ?? null, status, signal: i.signal, day: (i.created_at ?? "").slice(0, 10) });
  }
}

const sorted = runs.map(r => r.created_at).sort();
const s = L.summary;
console.log(
  JSON.stringify(
    {
      window: { first: sorted[0], last: sorted.at(-1) },
      summary: { runs: s.total_runs, success: s.executed_success_runs, hours: s.total_duration, tokens: s.total_tokens, minutes: s.total_action_minutes, turns: s.total_turns, apiCalls: s.total_github_api_calls, safeItems: s.total_safe_items, engines: s.engine_counts, aicCoverage: s.aic_coverage },
      outage: { runs: outage.size, daily: outageDaily },
      daily,
      workflows,
      adoption,
    },
    null,
    1,
  ),
);
