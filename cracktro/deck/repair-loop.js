// Action Failure Repair as a hand-off loop: every two hours the agent picks one failure and pushes a fix; most pushes to workflow files bounce off a missing permission and the loop comes round again
window.CracktroDeck.slide({
  id: "repair-loop",
  css: `
    .rl { display: grid; grid-template-rows: auto auto; gap: 18px; min-height: 0; }
    .rl .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rl-sub { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rl-loop { fill: none; stroke: #e3b341; stroke-width: 3; stroke-dasharray: 9 9; opacity: .25; transition: opacity .4s; }
    .rl-n { font: 700 24px var(--mono); fill: #e3b341; text-anchor: middle; opacity: 0; transition: opacity .4s; }
    .rl-n.g { fill: var(--ac); }
    .rl[data-step="1"] .rl-loop, .rl[data-step="2"] .rl-loop { opacity: .9; animation: rl-run 1.2s linear infinite; }
    .rl[data-step="1"] .rl-n, .rl[data-step="2"] .rl-n { opacity: 1; }
    @keyframes rl-run { to { stroke-dashoffset: -36; } }
    .rl-why { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; opacity: 0; transform: translateY(16px); transition: opacity .4s, transform .4s; }
    .rl[data-step="2"] .rl-why { opacity: 1; transform: none; }
    .rl-why ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
    .rl-why li { display: grid; grid-template-columns: 60px 1fr; gap: 14px; align-items: center; font-size: 23px; color: #c9d1d9; }
    .rl-why li b { font: 800 40px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: #e3b341; text-align: right; }
    .rl-why code { display: block; padding: 18px 22px; border-radius: 12px; background: #0d1117; border: 1px solid #f8514966; font: 500 19px/1.45 var(--mono); color: #ffa198; }
    @media (prefers-reduced-motion: reduce) { .rl-loop { animation: none !important; } .rl-loop, .rl-n, .rl-why { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.repair;
    const Y = 190;
    const L = [[0, 300, "SCHEDULE"], [300, 900, "AGENT"], [900, 1260, "SAFE OUTPUTS"], [1260, 1640, "MAINTAINER"]];
    const markup = [
      s("defs", {}, aw.arrows("rlA")),
      aw.lanes(L, { id: "rlL", width: 1640, height: 430 }),
      s("path", { class: "rl-loop", d: `M 580 ${Y - 48} C 580 40, 150 40, 150 ${Y - 48}` }),
      s("path", { class: "rl-loop", d: `M 1034 372 L 150 372 L 150 ${Y + 48}` }),
      aw.edges([
        ["rl-e1", `M 196 ${Y} L 354 ${Y}`, "b", "every 2 h", 275, Y - 22],
        ["rl-e2", `M 446 ${Y} L 534 ${Y}`, "b", "", 490, Y - 22],
        ["rl-e3", `M 802 ${Y} L 1034 ${Y}`, "p", "one repair", 918, Y - 22],
        ["rl-e4m", `M 1126 ${Y} L 1404 ${Y}`, "p", "draft PR", 1265, Y - 22],
        ["rl-e4r", `M 1080 ${Y + 46} L 1080 ${372 - 46}`, "p", "", 1110, 300],
      ], { prefix: "rlA" }),
      aw.box({ id: "rl-cal", x: 150, y: Y, icon: "stopwatch", evidence: { kind: "yaml", title: "Action Failure Repair: every two hours, one PR at a time", file: ".github/workflows/action-failure-repair.md", first: 1, lines: ["---","name: Action Failure Repair","description: Every two hours, repair one recent actionable default-branch Actions failure with at most one open repair PR.","intent: Keep default-branch automation healthy through small, evidence-backed repairs that learn from previous review outcomes.","on:","  schedule:","    - cron: \"0 */2 * * *\"","  workflow_dispatch:","  skip-if-match: 'is:pr is:open \"gh-aw-workflow-id: action-failure-repair\" in:body'"], mark: [3,7,9], note: "A cron every two hours, skipped while any repair PR is open.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L1-L9" } }),
      aw.box({ id: "rl-gate", x: 400, y: Y, icon: "lock", tooltip: { title: "One open repair PR at most", text: `skip-if-match skips the run while a repair PR is open; the agent repeats the check and emits noop if one is. ${w.openPrNoop} runs ended in that noop.` } }),
      aw.agent({ id: "rl-agent", x: 580, y: Y, w: 220, label: "repair", engine: "copilot", evidence: { kind: "markdown", title: "Action Failure Repair: PR history is the memory", file: ".github/workflows/action-failure-repair.md", first: 80, lines: ["3. Read the five most recently closed repair PRs matching","   `is:pr is:closed \"gh-aw-workflow-id: action-failure-repair\" in:body` (or all","   if fewer), their merged/closed status, and relevant review comments. Learn","   which fixes were accepted or rejected. Do not repeat a rejected fix unless","   new concrete evidence addresses the rejection; explain that evidence.","   This PR history is the memory; do not create persistent memory files."], mark: [80,83,85], note: "Before editing, the agent reads the five most recently closed repair PRs and does not repeat a rejected fix.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L80-L85" } }),
      aw.box({ id: "rl-push", x: 1080, y: Y, icon: "branch", evidence: { kind: "yaml", title: "Action Failure Repair: the PR it may push", file: ".github/workflows/action-failure-repair.md", first: 35, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[action-failure-repair] \"","    draft: true","    max: 1","    expires: 7d","    fallback-as-issue: false","    base-branch: ${{ github.event.repository.default_branch }}","    allowed-files: [\"**\"]","    protected-files: allowed","    exclude-lock-yml: true","    excluded-files: [\"*.lock.yml\", \"**/*.lock.yml\"]"], mark: [38,39,40,43,44], note: "Any file, protected files included, one draft at a time, expiring after 7 days. The configuration allows workflow edits; the token that pushes them must also have the workflows permission.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L35-L46" } }),
      aw.box({ id: "rl-merge", x: 1450, y: Y, icon: "merge", tooltip: { title: `${w.merged} repairs merged`, text: w.repaired.map(([n, d, what]) => `#${n} (${d}): ${what}`).join("\n") } }),
      aw.box({ id: "rl-ref", x: 1080, y: 372, icon: "xCircle", tooltip: { title: "Push refused", text: `${w.publishFail} pushes were rejected with: ${w.refusal}.` } }),
      s("text", { class: "rl-sub", x: "1450", y: `${Y + 76}` }, "human merges"),
      s("text", { class: "rl-n", x: "365", y: "112" }, `${w.incomplete} report_incomplete · ${w.permission} cite the workflows permission`),
      s("text", { class: "rl-n", x: "620", y: "402" }, `${w.publishFail} pushes refused`),
      s("text", { class: "rl-n", x: "400", y: `${Y + 76}` }, `${w.openPrNoop} noop`),
      s("text", { class: "rl-n g", x: "1450", y: `${Y - 62}` }, `${w.merged} merged`),
      s("circle", { class: "fm-dot", r: "9" }),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 430", label: `Action Failure Repair as a loop: every two hours a gate checks for an open repair PR, the Copilot agent picks one failure and pushes a fix through safe outputs, and a maintainer merges it. Of ${w.runs} runs, ${w.incomplete} reported incomplete and went round again, ${w.publishFail} pushes were refused, and ${w.merged} repairs merged.` }, markup);
    const merged = c => c % 6 === 5;
    const proc = aw.process({
      svg: fsvg,
      seq: [[null, "rl-cal", 500], ["rl-e1", "rl-gate"], ["rl-e2", "rl-agent", 1100], ["rl-e3", "rl-push"], ["rl-e4", "rl-end"]],
      resolve: (id, c) => (id === "rl-e4" ? (merged(c) ? "rl-e4m" : "rl-e4r") : id === "rl-end" ? (merged(c) ? "rl-merge" : "rl-ref") : id),
      lane: { "rl-cal": 0, "rl-gate": 1, "rl-agent": 1, "rl-push": 2, "rl-ref": 2, "rl-merge": 3 },
      lanePrefix: "rlL",
      pop: k => k > 0 && sfx("tick"),
      still: () => proc.light(["rl-cal", "rl-gate", "rl-agent", "rl-push", "rl-merge", "rl-ref"]),
    });
    const why = h(
      "div",
      { class: "rl-why" },
      h("ul", { "aria-label": "Refused pushes by the repair they carried" }, w.rejected.map(([t, n]) => h("li", {}, h("b", {}, `${n}×`), t))),
      h("code", {}, `! [remote rejected] … (${w.refusal})`)
    );
    const body = h("div", { class: "rl" }, fsvg, why);
    const st = steps(body, 2, i => i && sfx(i === 2 ? "thud" : "tick"));
    const el = h(
      "section",
      { class: "slide ct g-ops" },
      head("Action Failure Repair", ["One fix, ", em("refused nine times")], `Every two hours, one repair; ${w.merged} merged. Workflow-file pushes lacked permission.`),
      body,
      measured()
    );
    return {
      id: "repair-loop",
      group: "ops",
      notes: `What: The repair loop. Every two hours a gate checks for an open repair PR, the agent reads past repair PRs, picks one recent failure and pushes a fix; a maintainer merges. Most cycles come back round: ${w.incomplete} reported incomplete, ${w.publishFail} pushes were refused.\nWhy: The agent kept diagnosing the benchmark correctly and proposing the same model pin; the token lacked the workflows permission, so a fix to a workflow file could never land. A loop is only as strong as its narrowest permission.\nWhen: Opens the "Rig keeps itself running" band; → twice: loop counts, then what was refused. Measured: ${w.runs} runs, ${w.merged} merged repairs (#935, #938, #978), ${w.permission} incomplete reports cite the workflows permission (first on ${w.firstPermission}) (gh aw logs, November 8 to December 7, 2026).`,
      el,
      enter: dir => (proc.reset(), st.enter(dir)),
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      tick: t => proc.tick(t),
      still: () => (proc.light(["rl-cal", "rl-gate", "rl-agent", "rl-push", "rl-merge", "rl-ref"]), (body.dataset.step = "2")),
      reading: {
        blocks: [
          { type: "text", text: `Action Failure Repair ran ${w.runs} times from November 24 to December 7, 2026, every two hours. ${w.merged} repairs merged (#935, #938, #978). ${w.incomplete} runs reported incomplete, ${w.permission} of them citing the missing workflows permission; ${w.openPrNoop} ended in noop because a repair PR was open; ${w.publishFail} pull requests were refused at push with: ${w.refusal} (gh aw logs).` },
          table("Refused repair pushes (gh aw logs safe-output errors)", ["Repair", "Times refused"], w.rejected),
          table("Merged repairs (gh aw logs adoption)", ["PR", "Merged", "Fix"], w.repaired.map(([n, d, x]) => [`#${n}`, d, x])),
        ],
      },
    };
  },
});
