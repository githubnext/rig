// The decomposition benchmark traced across three panels: the spec it is given, the two days it filed, and sixteen clean exits that filed nothing
window.CracktroDeck.slide({
  id: "decomp-bench",
  css: `
    .db { display: grid; gap: 10px; min-height: 0; }
    .db .fm-svg { width: 100%; height: auto; overflow: visible; }
    .db-p { display: grid; grid-template-columns: repeat(3, 1fr); gap: 34px; }
    .db-p .ct-card { gap: 12px; opacity: .35; transition: opacity .5s; }
    .db-p .ct-card.on { opacity: 1; }
    .db-big { font: 800 92px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: #f0f6fc; font-variant-numeric: tabular-nums; }
    .db-big small { font: 500 24px var(--mono); color: #9198a1; margin-left: 12px; letter-spacing: .04em; }
    .db-p ul { margin: 0; padding-left: 26px; display: grid; gap: 8px; font-size: 24px; line-height: 1.3; color: #c9d1d9; }
    .db-p code { font: 500 21px var(--mono); color: var(--ac); }
    .db-sub { font: 500 19px var(--mono); fill: #9198a1; text-anchor: middle; }
    @media (prefers-reduced-motion: reduce) { .db-p .ct-card { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, card, at, steps, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.bench;
    const silent = [...w.days].slice(16).filter(c => c === "-").length;
    const Y = 70;
    const xs = [300, 960, 1620];
    const markup = [
      s("defs", {}, aw.arrows("dbA")),
      aw.edges(
        [
          ["db-e1", `M ${xs[0] + 56} ${Y} L ${xs[1] - 56} ${Y}`, "p", "2 days", (xs[0] + xs[1]) / 2, Y - 20],
          ["db-e2", `M ${xs[1] + 56} ${Y} L ${xs[2] - 56} ${Y}`, "p", "then 16", (xs[1] + xs[2]) / 2, Y - 20],
        ],
        { prefix: "dbA" }
      ),
      aw.box({ id: "db-spec", x: xs[0], y: Y, icon: "stopwatch", evidence: { kind: "markdown", title: "Decomposition Benchmark: the wall-clock rule", file: ".github/workflows/daily-rig-decomposition-bench.md", first: 95, lines: ["- **The program must bound its own wall clock.** Compute a deadline of roughly 25 minutes","  from module evaluation, and derive every subprocess timeout from the time remaining","  against it: about 2 minutes for a typecheck and 5 minutes for an execution, each clamped","  down to what is left. When the budget is exhausted, skip the remaining work and return","  what was collected instead of blocking."], mark: [95,96], note: "The prompt makes the generated program bound its own wall clock at about 25 minutes, after earlier runs exceeded the job timeout.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-decomposition-bench.md?plain=1#L95-L99" } }),
      aw.box({ id: "db-issue", x: xs[1], y: Y, icon: "issue", evidence: { kind: "yaml", title: "Decomposition Benchmark: its one safe output", file: ".github/workflows/daily-rig-decomposition-bench.md", first: 40, lines: ["safe-outputs:","  create-issue:","    title-prefix: \"[rig-decomposition-bench] \"","    labels: [automation, ai-agent]","    close-older-issues: true","    expires: 7d"], mark: [41,42,44,45], note: "The only write the agent may make is one issue with this title prefix; a newer issue closes the older ones and each expires after seven days.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-decomposition-bench.md?plain=1#L40-L45" } }),
      aw.box({ id: "db-none", x: xs[2], y: Y, icon: "xCircle", evidence: { kind: "markdown", title: "Decomposition Benchmark: the step the silent runs skipped", file: ".github/workflows/daily-rig-decomposition-bench.md", first: 207, lines: ["## Step 3 — report","","Emit one `create-issue` safe output with:","","- **title**: `Daily rig decomposition benchmark — <YYYY-MM-DD> — <winner>`"], mark: [209,211], note: "Step 3 asks for one create-issue safe output with a dated title naming the winner. Sixteen runs ended without emitting it.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-decomposition-bench.md?plain=1#L207-L211" } }),
      s("text", { class: "db-sub", x: xs[0], y: Y + 76 }, "spec · 25-minute budget"),
      s("text", { class: "db-sub", x: xs[1], y: Y + 76 }, "create-issue"),
      s("text", { class: "db-sub", x: xs[2], y: Y + 76 }, "no safe output"),
      s("circle", { class: "fm-dot", r: 9 }),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1920 170", label: "The benchmark traced in three panels: the specification, the two days it filed an issue, and the sixteen runs that ended with no safe output." }, markup);
    const proc = aw.process({
      svg: fsvg,
      seq: [
        [null, "db-spec", 800],
        ["db-e1", "db-issue", 1200],
        ["db-e2", "db-none", 1200],
      ],
      pop: k => k > 0 && sfx("tick"),
      still: () => proc.light(["db-spec", "db-issue", "db-none"]),
    });
    const panels = h(
      "div",
      { class: "db-p" },
      at(0, card("The spec", "Write a Rig program, then race it", h("ul", {}, h("li", {}, "A small agent picks a hard task"), h("li", {}, "One model call vs a decomposed Rig workflow"), h("li", {}, "Typecheck, run once, grade both"), h("li", {}, h("code", {}, "repair()"), " on the picker, ", h("code", {}, "maxTurns: 2"))))),
      at(1, card("Filed", null, h("div", { class: "db-big" }, String(w.issues), h("small", {}, "issues")), h("ul", {}, h("li", {}, "#896 · Nov 22 · closed, not planned"), h("li", {}, "#901 · Nov 23 · closed, completed"), h("li", {}, `The ${DATA.outage.days} days before: the CLI install outage`)))),
      at(2, card("Then silence", null, h("div", { class: "db-big" }, String(silent), h("small", {}, "clean exits")), h("ul", {}, h("li", {}, "Driver exit code 0, last tool call succeeded"), h("li", {}, "No issue, no noop: ", h("code", {}, "missing_terminal_safe_output")), h("li", {}, `Last good run: ${w.lastOk}`))))
    );
    const body = h("div", { class: "db" }, fsvg, panels);
    const st = steps(body, 2, i => i && sfx("thud"));
    const el = h(
      "section",
      { class: "slide ct g-selftest" },
      head("Daily Rig Decomposition Benchmark", ["Two reports, then ", em("sixteen clean exits"), " with nothing filed"], "The hardest test in the repo asks an agent to write and run a Rig program. It filed twice; since November 24 every run has ended without a report."),
      body,
      measured()
    );
    return {
      id: "decomp-bench",
      group: "selftest",
      notes: `What: The decomposition benchmark traced across three panels: what it is asked to do, the two days it filed an issue, and the sixteen runs since that ended with no safe output.\nWhy: A green exit code is not a result. These runs exited cleanly and filed nothing, so the failure is in the agent's last step, not in Rig or the runner.\nWhen: Step through the panels; click a node to show the prompt line behind it. Measured: ${w.runs} runs, ${w.ok} successful, ${w.issues} issues filed, ${silent} runs classified missing_terminal_safe_output from November 24 (gh aw logs, November 8 to December 7, 2026).`,
      el,
      enter(dir) {
        proc.reset();
        st.enter(dir);
      },
      tick: t => proc.tick(t),
      still: () => proc.light(["db-spec", "db-issue", "db-none"]),
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      reading: {
        blocks: [
          { type: "text", text: `The Daily Rig Decomposition Benchmark asks an agent to write a Rig program that solves one hard task two ways, run it once and file the comparison as an issue. Between November 8 and December 7, 2026 it ran ${w.runs} times: ${DATA.outage.days} runs failed installing the CLI, ${w.issues} filed an issue (November 22 and 23), and ${silent} ended with driver exit code 0 but no safe output (gh aw logs).` },
          table("Decomposition Benchmark, each day's last run (gh aw logs)", ["Day", "Outcome"], DATA.daily.map((d, i) => [d[0], i < 14 ? "failed: CLI install" : w.days[i] === "+" ? "issue filed" : "no safe output"])),
        ],
      },
    };
  },
});
