// Two publish-time checks, with the remaining fleet controls available on demand.
window.CracktroDeck.slide({
  id: "guardrails",
  css: `
    .gr { display: grid; align-content: start; gap: 18px; min-height: 0; }
    .gr-labels, .gr-case { display: grid; grid-template-columns: 1.15fr .85fr 1fr; gap: 32px; }
    .gr-labels { font: 600 18px var(--mono); letter-spacing: .08em; color: #9198a1; }
    .gr-case { align-items: center; min-height: 218px; padding: 24px 28px; background: #151b23; border: 1px solid #30363d; border-radius: 16px; }
    .gr-case h3 { margin: 8px 0; font: 700 34px/1.1 var(--display); color: #f0f6fc; }
    .gr-case p { margin: 8px 0 0; font-size: 24px; line-height: 1.3; color: #c9d1d9; }
    .gr-tag { font: 600 18px var(--mono); color: #9198a1; }
    .gr-case code { font-size: 20px; }
    .gr-gate { border-left: 5px solid var(--ac); padding: 16px 0 16px 24px; }
    .gr-gate strong { display: block; font-size: 27px; color: var(--ac); }
    .gr-result { display: flex; gap: 18px; align-items: center; }
    .gr-result b { font: 800 96px/1 var(--display); font-variant-numeric: tabular-nums; color: var(--ac); }
    .gr-result span { font-size: 27px; line-height: 1.15; color: #f0f6fc; }
    .gr-result small { display: block; margin-top: 10px; font-size: 20px; line-height: 1.25; color: #9198a1; }
    .gr-proof { display: inline-flex; gap: 12px; align-items: center; }
    .gr-proof .cr-evb { position: static; flex: none; }
    .gr-foot { margin: 0; padding: 8px 0; font-size: 29px; line-height: 1.3; color: #e6edf3; }
    .gr [data-at]:not(.on) { opacity: 0; visibility: hidden; }
    .gr-controls { position: absolute; right: 140px; bottom: 102px; font-size: 22px; color: #c9d1d9; }
    .gr-controls summary { cursor: pointer; }
    .gr-controls:not([open]) > :not(summary) { display: none; }
    .gr-controls[open] { z-index: 5; width: 1320px; max-height: 740px; overflow-y: auto; padding: 24px 32px; border: 2px solid #30363d; border-radius: 16px; background: #0d1117; box-shadow: 0 12px 40px #0006; }
    .gr-controls p { font-size: 23px; margin: 16px 0 6px; }
    .gr-controls .gr-proof { display: flex; margin-top: 18px; }
    @media (prefers-reduced-motion: reduce) { .gr [data-at] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx, at }) => {
    const { evidence } = window.CracktroDeck;
    const { repair, reviewer, release } = DATA.wf;
    const rel = release.perRun.length;
    const R = [
      {
        icon: "lock",
        rule: "Agents get read-only tokens",
        where: `${DATA.totals.defined} of ${DATA.totals.defined} workflows contents: read · 9 pin the network to defaults, github, node`,
        n: DATA.totals.runs,
        what: "runs under read-only agent permissions; not a blocked-write count",
        ev: { kind: "yaml", title: "Every agent reads; none writes", file: ".github/workflows/daily-rig-task-generator.md", first: 12, lines: ["permissions:","  contents: read","  issues: read","  pull-requests: read","  copilot-requests: write"], mark: [13,14,15,16], note: "A typical permissions block. The only write scope in the fleet is copilot-requests, which pays for model calls.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-task-generator.md?plain=1#L12-L16" },
      },
      {
        icon: "pr",
        rule: "One open pull request per workflow",
        where: "skip-if-match on 5 PR-writing workflows",
        n: repair.openPrNoop,
        what: "repair runs stood down",
        ev: { kind: "yaml", title: "Action Failure Repair: one repair at a time", file: ".github/workflows/action-failure-repair.md", first: 5, lines: ["on:","  schedule:","    - cron: \"0 */2 * * *\"","  workflow_dispatch:","  skip-if-match: 'is:pr is:open \"gh-aw-workflow-id: action-failure-repair\" in:body'"], mark: [9], note: "The run is skipped while a pull request carrying this workflow's id is open.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L5-L9" },
      },
      {
        icon: "key",
        rule: "Workflow files need the workflows permission",
        where: "enforced by GitHub, even with protected-files: allowed",
        n: repair.publishFail,
        what: "repair pushes refused, not distinct repairs",
        ev: { kind: "yaml", title: "Action Failure Repair: allowed to touch workflows, not able to", file: ".github/workflows/action-failure-repair.md", first: 35, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[action-failure-repair] \"","    draft: true","    max: 1","    expires: 7d","    fallback-as-issue: false","    base-branch: ${{ github.event.repository.default_branch }}","    allowed-files: [\"**\"]","    protected-files: allowed","    exclude-lock-yml: true","    excluded-files: [\"*.lock.yml\", \"**/*.lock.yml\"]"], mark: [41,43,44,46], note: "The safe output allows every file and protected files, minus lock files, and never falls back to an issue. GitHub still refuses an App token that lacks the workflows permission.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L35-L46" },
      },
      {
        icon: "shieldCheck",
        rule: "Stale outputs are dropped",
        where: "safe-outputs job checks the pull request first",
        n: reviewer.skipped,
        what: "reviews dropped after merge",
        ev: { kind: "yaml", title: "Matt Pocock Skills Reviewer: bounded writes", file: ".github/workflows/mattpocock-skills-reviewer.md", first: 57, lines: ["safe-outputs:","  add-comment:","    hide-older-comments: true","    max: 1","  create-pull-request-review-comment:","    max: 10","  submit-pull-request-review:","    max: 1"], mark: [61,62,63,64], note: "Ten line comments and one review at most, posted only while the triggering pull request is still open.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/mattpocock-skills-reviewer.md?plain=1#L57-L64" },
      },
      {
        icon: "person",
        rule: "Only maintainers release",
        where: "roles: admin, maintain on Create Release",
        n: rel,
        what: `of ${rel} dispatches by a maintainer; not blocked releases`,
        ev: { kind: "yaml", title: "Create Release: who may press the button", file: ".github/workflows/create-release.md", first: 8, lines: ["on:","  roles: [admin, maintain]","  workflow_dispatch:","    inputs:","      bump:","        description: \"Semver bump type\"","        required: true","        type: choice","        options: [patch, minor, major]","        default: patch"], mark: [9,10], note: "The dispatch is limited to admins and maintainers.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L8-L17" },
      },
    ];
    const proof = (label, ev) => {
      const button = evidence(ev);
      button.setAttribute("aria-label", `Show evidence: ${label}`);
      return h("span", { class: "gr-proof" }, label, button);
    };
    const repairCase = h("article", { class: "gr-case", "aria-label": "Repair: configured allowance meets GitHub's token permission check" },
      h("div", {}, h("div", { class: "gr-tag" }, "ACTION FAILURE REPAIR"),
        h("h3", {}, "Pin the benchmark model"),
        h("code", {}, "protected-files: allowed"),
        h("p", {}, "Workflow edits allowed by config.")),
      at(1, h("div", { class: "gr-gate" },
        h("strong", {}, "REFUSED at push"),
        h("p", {}, "Token lacks workflows permission."),
        h("p", {}, proof("Pinned configuration", R[2].ev)))),
      at(1, h("div", { class: "gr-result" }, h("b", {}, repair.publishFail),
        h("span", {}, "refused pushes",
          h("small", {}, `${repair.rejected[0][1]} repeats of this one repair; not ${repair.publishFail} different fixes.`))))
    );
    const reviewCase = at(2, h("article", { class: "gr-case", "aria-label": "Reviewer: safe outputs drops a review after its pull request merges" },
      h("div", {}, h("div", { class: "gr-tag" }, "SKILLS REVIEWER"),
        h("h3", {}, "Post the prepared review"),
        h("p", {}, "The pull request merged before publication.")),
      h("div", { class: "gr-gate" },
        h("strong", {}, "DROPPED as obsolete"),
        h("p", {}, "Safe outputs checks PR state."),
        h("p", {}, proof("Pinned output limits", R[3].ev))),
      h("div", { class: "gr-result" }, h("b", {}, reviewer.skipped),
        h("span", {}, "stale-output drops",
          h("small", {}, `of ${reviewer.ran} output-producing runs; ${reviewer.landed.length} delivered.`))))
    );
    const controls = h("details", { class: "gr-controls" },
      h("summary", {}, "Evidence & other controls"),
      h("p", {}, `${repair.publishFail} refused pushes by proposed repair: ${repair.rejected.map(([name, n]) => `${name} (${n})`).join("; ")}. Counts are attempts, not accepted or useful fixes.`),
      h("p", {}, `Representative safe_outputs log, run 45622941066: "${reviewer.skipMsg}". The ${reviewer.skipped} stale drops are separate from read-only runs and release dispatches.`),
      h("a", { href: "https://github.com/githubnext/rig/actions/runs/45622941066", target: "_blank", rel: "noopener noreferrer" }, "Open source run"),
      [0, 1, 4].map(i => h("div", {},
        proof(R[i].rule, R[i].ev),
        h("p", {}, `${R[i].where}. ${R[i].n} ${R[i].what}.`)))
    );
    const body = h("div", { class: "gr" },
      h("div", { class: "gr-labels", "aria-hidden": "true" },
        h("span", {}, "PROPOSED WRITE"), h("span", {}, "PUBLISH-TIME CHECK"), h("span", {}, "MEASURED OUTCOME")),
      repairCase, reviewCase,
      at(3, h("p", { class: "gr-foot" }, "A correct refusal is not a verdict on the work's value.")),
      controls
    );
    let step = 0;
    const paint = () => {
      body.dataset.step = String(step);
      body.querySelectorAll("[data-at]").forEach(node => {
        const visible = Number(node.dataset.at) <= step;
        node.classList.toggle("on", visible);
        node.inert = !visible;
      });
    };
    const advance = delta => {
      if (step + delta < 0 || step + delta > 3) return false;
      step += delta;
      paint();
      sfx(step === 3 ? "thud" : "tick");
      return true;
    };
    paint();
    const el = h("section", { class: "slide ct g-fleet" },
      head("Fleet guardrails", ["Guardrails checked authority, ", em("not usefulness")],
        "A repair lacked permission. A review arrived after merge."),
      body, measured());
    return {
      id: "guardrails",
      group: "fleet",
      notes: `What: Two code-to-consequence examples. The configured allowance for protected files does not grant GitHub's workflows permission: a benchmark model-pin repair was refused ${repair.rejected[0][1]} times within ${repair.publishFail} refused pushes. A representative reviewer log says the PR closed after the trigger; ${reviewer.skipped} of ${reviewer.ran} output-producing runs were dropped after merge, ${reviewer.landed.length} delivered.\nWhy: These checks enforce authority and freshness, not usefulness. The model-pin repair illustrates that a useful diagnosis can still be blocked; no evidence here establishes that every refused fix or obsolete review was useful. Do not equate blocked attempts with distinct fixes or value lost. Selection: the most-repeated refused repair and a representative stale-output log (run 45622941066). Configuration excerpts are pinned; log counts use the frozen snapshot, not today's workflow settings.\nWhen: Middle of the fleet band, after human hand-offs and before acceptance results. Steps: proposed model pin, permission refusal, stale review, then the distinction between enforcement and value. Other controls and all five pinned excerpts remain in the drill-in. Measured: ${R.map(r => `${r.n} ${r.what}`).join("; ")} (gh aw logs, November 8 to December 7, 2026; snapshot December 8, 2026).`,
      el,
      steps: () => [step, 3],
      onNext: () => advance(1),
      onPrev: () => advance(-1),
      enter: dir => { controls.open = false; step = dir < 0 ? 3 : 0; paint(); },
      still: () => { step = 3; paint(); },
      reading: {
        blocks: [
          { type: "text", text: `Guardrails checked authority and freshness, not usefulness. A model-pin repair was refused ${repair.rejected[0][1]} times within ${repair.publishFail} refused pushes; these are not ${repair.publishFail} distinct fixes. ${reviewer.skipped} of ${reviewer.ran} output-producing reviewer runs were dropped after the PR merged; ${reviewer.landed.length} delivered. A useful diagnosis can be blocked, but not every blocked attempt is proven useful. Measured November 8 to December 7, 2026, snapshot December 8 (gh aw logs).` },
          table("Refused pushes by proposed repair", ["Proposed repair", "Pushes refused"], repair.rejected),
          { type: "text", text: `Representative safe_outputs log (run 45622941066): "${reviewer.skipMsg}".` },
          table("Controls and observations, not a single blocked-write total", ["Rule", "Where", "Observation"], R.map(r => [r.rule, r.where, `${r.n} ${r.what}`])),
        ],
      },
    };
  },
});
