// The fleet's guardrails as a departures-style guide board: five rules, where each is declared, and the measured writes it stopped
window.CracktroDeck.slide({
  id: "guardrails",
  css: `
    .gr { display: grid; grid-template-rows: auto auto; gap: 12px; min-height: 0; }
    .gr .fm-svg { width: 100%; height: auto; overflow: visible; }
    .gr-hd { font: 600 16px var(--mono); fill: #6e7681; letter-spacing: .12em; }
    .gr-rowbg { fill: #0d1117; stroke: #21262d; stroke-width: 2; }
    .gr-row { opacity: 0; transform-box: fill-box; transform-origin: 50% 0; transform: rotateX(80deg); transition: opacity .35s, transform .45s cubic-bezier(.2,.9,.3,1.2); }
    .gr-row.on { opacity: 1; transform: none; }
    .gr-rule { font: 700 25px var(--sans); fill: #e6edf3; }
    .gr-where { font: 500 18px var(--mono); fill: #9198a1; }
    .gr-n { font: 800 40px var(--mono); fill: #e3b341; text-anchor: end; }
    .gr-what { font: 500 17px var(--mono); fill: #c9d1d9; }
    .gr-foot { margin: 0; padding: 10px 20px; border-left: 4px solid #e3b341; background: #161b22; font-size: 21px; line-height: 1.35; color: #c9d1d9; opacity: 0; transition: opacity .4s; }
    .gr[data-step="1"] .gr-foot { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .gr-row, .gr-foot { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx, fmt }) => {
    const { aw, s } = window.CracktroDeck;
    const { repair, reviewer, release } = DATA.wf;
    const rel = release.perRun.length;
    const R = [
      {
        icon: "lock",
        rule: "Agents get read-only tokens",
        where: `${DATA.totals.defined} of ${DATA.totals.defined} workflows contents: read · 9 pin the network to defaults, github, node`,
        n: DATA.totals.runs,
        what: "runs wrote only via safe outputs",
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
        what: "repair pushes refused",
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
        what: `of ${rel} dispatches by a maintainer`,
        ev: { kind: "yaml", title: "Create Release: who may press the button", file: ".github/workflows/create-release.md", first: 8, lines: ["on:","  roles: [admin, maintain]","  workflow_dispatch:","    inputs:","      bump:","        description: \"Semver bump type\"","        required: true","        type: choice","        options: [patch, minor, major]","        default: patch"], mark: [9,10], note: "The dispatch is limited to admins and maintainers.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/create-release.md?plain=1#L8-L17" },
      },
    ];
    const Y0 = 60, DY = 90, W = 1640;
    const markup = [
      s("text", { class: "gr-hd", x: 140, y: 40 }, "RULE"),
      s("text", { class: "gr-hd", x: 1180, y: 40, "text-anchor": "end" }, "HELD"),
      s("text", { class: "gr-hd", x: 1210, y: 40 }, "MEASURED"),
      R.map((r, i) =>
        s(
          "g",
          { class: "gr-row", id: `gr-r${i}` },
          s("rect", { class: "gr-rowbg", x: 0, y: Y0 + i * DY, width: W, height: DY - 10, rx: 12 }),
          aw.box({ id: "gr-b" + i, x: 66, y: Y0 + i * DY + 40, icon: r.icon, evidence: r.ev }),
          s("text", { class: "gr-rule", x: 140, y: Y0 + i * DY + 36 }, r.rule),
          s("text", { class: "gr-where", x: 140, y: Y0 + i * DY + 64 }, r.where),
          s("text", { class: "gr-n", id: `gr-n${i}`, x: 1180, y: Y0 + i * DY + 56 }, "0"),
          s("text", { class: "gr-what", x: 1210, y: Y0 + i * DY + 50 }, r.what)
        )
      ),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: `0 0 ${W} ${Y0 + R.length * DY}`, label: "Five guardrails and what each stopped: " + R.map(r => `${r.rule}, ${r.n} ${r.what}`).join("; ") + "." }, markup);
    const $ = id => fsvg.querySelector("#" + id);
    const rows = R.map((_, i) => $("gr-r" + i)), nums = R.map((_, i) => $("gr-n" + i));
    const paint = ms => {
      R.forEach((r, i) => {
        const u = Math.max(0, Math.min(1, (ms - i * 380) / 900));
        rows[i].classList.toggle("on", ms >= i * 380);
        nums[i].textContent = fmt(Math.round(r.n * aw.ease(u)));
      });
    };
    const foot = h("p", { class: "gr-foot" }, `Each count is a write an agent asked for and a rule held back: ${repair.publishFail} repairs, ${reviewer.skipped} reviews. The rules worked; whether the writes were wanted is the next question.`);
    const body = h("div", { class: "gr" }, fsvg, foot);
    const st = steps(body, 1, i => i && sfx("thud"));
    let t0 = null,
      live = true,
      shown = 0;
    const el = h("section", { class: "slide ct g-fleet" }, head("Fleet guardrails", ["The rules held ", em("against the fleet's own repairs")], "Read-only agents, one PR at a time, guarded workflow files, fresh outputs, maintainer releases."), body, measured());
    return {
      id: "guardrails",
      group: "fleet",
      notes: `What: A guide board. Each row is a rule, where it is declared, and the measured count of writes it held back. Click a row's icon for the frontmatter.\nWhy: The fleet's safety is not in the prompts. It is in permissions, safe outputs and GitHub itself, and in this window each rule shaped what reached the repository. The workflows-permission refusal and the stale-review drop also cost the most useful output.\nWhen: Middle of the fleet band; → adds the caveat. Measured: ${R.map(r => `${r.n} ${r.what}`).join("; ")} (gh aw logs, November 8 to December 7, 2026; skip reason from the reviewer's safe_outputs job log).`,
      el,
      ...st,
      enter: dir => {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        shown = 0;
        st.enter(dir);
        paint(live ? 0 : 1e6);
      },
      tick: t => {
        if (!live) return;
        if (t0 === null) t0 = t;
        const ms = t - t0;
        if (ms > 3200 && shown) return;
        paint(ms);
        const n = rows.filter(r => r.classList.contains("on")).length;
        if (n > shown) sfx("tick");
        shown = ms > 3200 ? R.length : n;
      },
      still: () => (paint(1e6), (body.dataset.step = "1")),
      reading: {
        blocks: [
          { type: "text", text: "Five guardrails, each declared in workflow frontmatter or enforced by GitHub, with what each held back between November 8 and December 7, 2026 (gh aw logs)." },
          table("Guardrails and what they held back", ["Rule", "Where", "Held"], R.map(r => [r.rule, r.where, `${r.n} ${r.what}`])),
        ],
      },
    };
  },
});
