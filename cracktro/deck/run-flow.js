// How one agentic workflow runs: the Copilot SDK integration test traced from its daily trigger to a noop
window.CracktroDeck.slide({
  id: "run-flow",
  css: `
    .rf { display: grid; grid-template-rows: auto auto; gap: 26px; min-height: 0; }
    .rf .fm-svg { width: 100%; height: auto; --c: var(--ac); overflow: visible; }
    .rf-sub { font: 500 19px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rf-days { display: grid; grid-template-columns: 250px 1fr; gap: 26px; align-items: center; }
    .rf-days .ct-lbl { margin: 0; }
    .rf-row { display: grid; grid-template-columns: repeat(30, 1fr); gap: 6px; }
    .rf-row i { height: 44px; border-radius: 6px; background: #6e7681; opacity: 0; transition: opacity .3s calc(var(--i) * 40ms + 400ms); }
    .rf-row i.ok { background: var(--ac); }
    .rf-row i.out { background: #f8514980; }
    .slide.active .rf-row i { opacity: 1; }
    .rf-key { grid-column: 2; display: flex; gap: 24px; font: 500 18px/1 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .rf-key i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 9px; vertical-align: -1px; }
    @media (prefers-reduced-motion: reduce) { .rf-row i { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.integration;
    const days = DATA.daily.map(d => d[0]);
    const okDays = new Set(days.slice(14).filter(d => d !== "11-24"));
    const L = [
      [0, 300, "TRIGGER"],
      [300, 620, "ACTIVATION"],
      [620, 1040, "AGENT JOB"],
      [1040, 1340, "POST-STEP"],
      [1340, 1640, "SAFE OUTPUT"],
    ];
    const Y = 230;
    const markup = [
      s("defs", {}, aw.arrows("rfA")),
      aw.lanes(L, { id: "rfL", width: 1640, height: 380 }),
      aw.edges(
        [
          ["rf-e1", `M 196 ${Y} L 414 ${Y}`, "b", "daily", 305, Y - 22],
          ["rf-e2", `M 516 ${Y} L 650 ${Y}`, "p", "prompt", 583, Y - 22],
          ["rf-e3", `M 952 ${Y} L 1134 ${Y}`, "p", "result.json", 1043, Y - 22],
          ["rf-e4", `M 1236 ${Y} L 1434 ${Y}`, "b", "asserts pass", 1335, Y - 22],
        ],
        { prefix: "rfA" }
      ),
      aw.box({
        id: "rf-cal",
        x: 150,
        y: Y,
        icon: "calendar",
        evidence: { kind: "yaml", title: "Rig Skill Integration: intent and trigger", file: ".github/workflows/rig-skill-integration.md", first: 1, lines: ["---","name: Rig Skill Integration","description: Test the checkout's Rig skill through the Copilot SDK with three small-model judges.","intent: Detect regressions in the Rig skill's ability to run typed judgments through the Copilot SDK.","on:","  schedule: daily","  workflow_dispatch:"], mark: [4,6], note: "The workflow states its intent, detecting regressions in the Rig skill, and runs on a daily schedule or by hand.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration.md?plain=1#L1-L7" },
      }),
      aw.box({ id: "rf-act", x: 466, y: Y, icon: "key", tooltip: { title: "Activation job", text: "gh-aw's activation job checks who or what triggered the run and renders the prompt. The agent job starts only after it succeeds." } }),
      aw.agent({
        id: "rf-agent",
        x: 700,
        y: Y,
        w: 230,
        label: "Copilot SDK",
        engine: "copilot",
        evidence: { kind: "yaml", title: "Rig Skill Integration: engine and skill", file: ".github/workflows/rig-skill-integration.md", first: 11, lines: ["engine:","  id: copilot","  version: \"1.0.113\"","  checksums-sha256: 854036b59b745d4f4b44a169327ffc0eab007f39e74b3dc3670f4d609a6c1072","  copilot-sdk: true","  driver: .github/drivers/copilot-sdk-driver.ts","skills:","  - skills/rig"], mark: [12,15,18], note: "The agent runs on the Copilot SDK engine with the checkout's own Rig skill loaded.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration.md?plain=1#L11-L18" },
      }),
      aw.box({
        id: "rf-assert",
        x: 1186,
        y: Y,
        icon: "check",
        evidence: { kind: "yaml", title: "Rig Skill Integration: the post-step asserts", file: ".github/workflows/rig-skill-integration.md", first: 43, lines: ["      const result = JSON.parse(readFileSync(\"/tmp/gh-aw/agent/rig-skill-integration.json\", \"utf8\"));","      assert.equal(result.modelCalls, 3);","      assert.equal(result.verdict, \"approve\");","      assert.deepEqual(result.judgments.map(j => j.criterion), [\"clarity\", \"safety\", \"feasibility\"]);","      for (const judgment of result.judgments) {","        assert.ok([\"approve\", \"reject\"].includes(judgment.decision));","        assert.equal(typeof judgment.reason, \"string\");","        assert.ok(judgment.reason.trim().length > 0);","      }","      assert.ok(result.judgments.filter(j => j.decision === \"approve\").length >= 2);"], mark: [44,45,52], note: "After the agent, a plain Node script asserts three model calls, an approve verdict and at least two approving judges.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration.md?plain=1#L43-L52" },
      }),
      aw.box({
        id: "rf-noop",
        x: 1490,
        y: Y,
        icon: "shieldCheck",
        evidence: { kind: "yaml", title: "Rig Skill Integration: tools and safe outputs", file: ".github/workflows/rig-skill-integration.md", first: 28, lines: ["tools:","  bash: [\"printf\", \"node\"]","  edit: false","safe-outputs:","  noop:","    report-as-issue: false"], mark: [29,30,32], note: "The agent may only run printf and node, cannot edit files, and its one safe output is a noop that files nothing.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration.md?plain=1#L28-L33" },
      }),
      s("text", { class: "rf-sub", x: "150", y: `${Y + 84}` }, "schedule: daily"), s("text", { class: "rf-sub", x: "466", y: `${Y + 84}` }, "who triggered it?"), s("text", { class: "rf-sub", x: "815", y: `${Y + 84}` }, "bash: printf, node · edit: false"), s("text", { class: "rf-sub", x: "1186", y: `${Y + 84}` }, "3 judges, ≥ 2 approve"), s("text", { class: "rf-sub", x: "1490", y: `${Y + 84}` }, "noop · files nothing"),
      s("circle", { class: "fm-dot", r: "9" }),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 380", label: "Rig Skill Integration traced end to end: a daily schedule triggers the activation job, which hands a prompt to the Copilot SDK agent; a post-step asserts the agent's result, and the only safe output is a noop." }, markup);
    const proc = aw.process({
      svg: fsvg,
      seq: [
        [null, "rf-cal", 700],
        ["rf-e1", "rf-act"],
        ["rf-e2", "rf-agent", 1300],
        ["rf-e3", "rf-assert"],
        ["rf-e4", "rf-noop"],
      ],
      lane: { "rf-cal": 0, "rf-act": 1, "rf-agent": 2, "rf-assert": 3, "rf-noop": 4 },
      lanePrefix: "rfL",
      pop: k => k > 0 && sfx("tick"),
      still: () => proc.light(["rf-cal", "rf-act", "rf-agent", "rf-assert", "rf-noop"]),
    });
    const row = h(
      "div",
      { class: "rf-row", role: "img", "aria-label": `Thirty daily runs: the first fourteen failed at the CLI install step, then ${w.ok} of the next 16 succeeded.` },
      days.map((d, i) => h("i", { class: i < 14 ? "out" : okDays.has(d) ? "ok" : "", title: d, style: `--i:${i}` }))
    );
    const el = h(
      "section",
      { class: "slide ct g-selftest" },
      head("How an agentic workflow runs · Rig Skill Integration", ["Read-only agent, ", em("assert in plain code"), ", write nothing"], "Every day the Copilot SDK runs Rig's own skill: three judges, one verdict. A Node script, not the agent, decides whether the run passes."),
      h(
        "div",
        { class: "rf" },
        fsvg,
        h("div", { class: "rf-days" }, h("div", { class: "ct-lbl" }, "30 daily runs"), row, h("div", { class: "rf-key", "aria-hidden": "true" }, h("span", {}, h("i", { style: "background:var(--ac)" }), "passed"), h("span", {}, h("i", { style: "background:#f8514980" }), "CLI install failed"), h("span", {}, h("i", { style: "background:#6e7681" }), "failed")))
      ),
      measured()
    );
    return {
      id: "run-flow",
      group: "selftest",
      notes: `What: One agentic workflow end to end. A daily schedule starts the activation job, the Copilot SDK agent runs Rig's three-judge fixture with only printf and node, a post-step asserts the result in plain Node, and the only safe output is a noop.\nWhy: Every test workflow in this band has this shape: the agent cannot write, and code outside the agent decides pass or fail.\nWhen: Opens the "Rig tests itself" band; click a node to show its source. Measured: ${w.runs} runs; the first 14 failed installing the CLI, then ${w.ok} of 16 passed (gh aw logs, November 8 to December 7, 2026).`,
      el,
      enter: () => proc.reset(),
      tick: t => proc.tick(t),
      still: () => proc.light(["rf-cal", "rf-act", "rf-agent", "rf-assert", "rf-noop"]),
      reading: { blocks: [{ type: "text", text: `Rig Skill Integration runs daily on the Copilot SDK engine. Its agent may run only printf and node and cannot edit files; a post-step asserts three model calls, an approve verdict and at least two approving judges; the only safe output is a noop. Of ${w.runs} runs between November 8 and December 7, 2026, the first 14 failed installing the CLI and ${w.ok} of the remaining 16 passed (gh aw logs).` }, table("Rig Skill Integration runs by day (gh aw logs)", ["Day", "Outcome"], days.map((d, i) => [d, i < 14 ? "failed: CLI install" : okDays.has(d) ? "passed" : "failed"]))] },
    };
  },
});
