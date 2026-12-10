window.CracktroDeck.slide({
  id: "decomp-bench",
  css: `
    .db-slide { gap: 36px; }
    .db-slide h2 { font-size: 72px; }
    .db-board { display: grid; align-content: start; gap: 24px; }
    .db-line { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; }
    .db-meta, .db-key, .db-axis, .db-case span { font: 500 20px/1.25 var(--mono); color: #9198a1; }
    .db-meta { justify-content: space-between; }
    .db-meta .cr-evb { opacity: 1; color: #c9d1d9; }
    .db-slide a { color: var(--ac); text-underline-offset: .18em; }
    .db-chart { display: grid; gap: 12px; }
    .db-track, .db-axis { display: grid; grid-template-columns: repeat(30, minmax(0, 1fr)); gap: 6px; }
    .db-track { padding-bottom: 10px; border-bottom: 1px solid #6e7681; }
    .db-day { min-width: 0; display: grid; gap: 6px; align-content: end; height: 82px; }
    .db-mark { display: grid; place-items: center; height: 38px; border: 2px solid #6e7681; border-radius: 5px; color: #c9d1d9; }
    .db-mark svg { width: 18px; height: 18px; }
    .db-mark.db-filed { border-color: var(--ac); background: #79c0ff24; color: var(--ac); }
    .db-mark.db-missing { border-style: dashed; }
    .db-key { gap: 14px 36px; color: #c9d1d9; }
    .db-key .db-mark { display: inline-grid; vertical-align: middle; width: 26px; height: 26px; margin-right: 8px; }
    .db-detail { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
    .db-detail > div { padding-top: 16px; border-top: 1px solid #6e7681; }
    .db-detail h3 { margin: 0 0 10px; font: 600 20px/1.25 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .db-cases { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .db-case { display: grid; align-content: start; gap: 6px; font-size: 25px; line-height: 1.2; }
    .db-case a { width: fit-content; font-weight: 650; }
    .db-check { margin: 0 0 6px; font: 650 31px/1.22 var(--display); color: #f0f6fc; }
    .db-detail .db-source { margin: 0; font-size: 22px; color: #c9d1d9; }
    .db-release { margin: 0; font-size: 30px; color: #c9d1d9; }
    .db-release b { color: var(--ac); font-weight: 650; }
    .db-board [data-db-from] { transition: opacity .25s ease; }
    .db-board [data-db-from][aria-hidden="true"] { opacity: 0; visibility: hidden; }
    @media (prefers-reduced-motion: reduce) { .db-board [data-db-from] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, reveal }) => {
    const w = DATA.wf.bench;
    const reports = [
      ["11-22", 896, "Typecheck hit a TLS error", "Not planned"],
      ["11-23", 901, "Task picker returned null", "Completed"],
    ];
    // Snapshot ledger: Nov 8–21 failed at CLI install, Nov 22–23 filed,
    // and Nov 24–Dec 7 missed safe output. Recheck run artifacts on refresh.
    const dispatches = new Set(["11-24", "11-25"]);
    const ledger = DATA.daily.map(([day]) => {
      const report = reports.find(([date]) => date === day);
      const status = day < reports[0][0] ? "install" : report ? "filed" : "missing";
      return { day, status, count: dispatches.has(day) ? 2 : 1, report };
    });
    const later = ledger.reduce((total, { status, count }) => total + (status === "missing" ? count : 0), 0);
    const date = day => `${day.startsWith("11") ? "Nov" : "Dec"} ${Number(day.slice(3))}`;
    const workflow = window.CracktroDeck.evidence({
      kind: "markdown", title: "The comparison must be filed as an issue",
      file: ".github/workflows/daily-rig-decomposition-bench.md", first: 207,
      lines: ["## Step 3 — report", "", "Emit one `create-issue` safe output with:", "", "- **title**: `Daily rig decomposition benchmark — <YYYY-MM-DD> — <winner>`"],
      mark: [209], note: "The benchmark is asked to file an issue even when it cannot produce a comparison.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-decomposition-bench.md?plain=1#L207-L211",
    });
    const budget = window.CracktroDeck.evidence({
      kind: "markdown", title: "The generated benchmark has a wall-clock budget",
      file: ".github/workflows/daily-rig-decomposition-bench.md", first: 95,
      lines: ["- **The program must bound its own wall clock.** Compute a deadline of roughly 25 minutes", "  from module evaluation, and derive every subprocess timeout from the time remaining", "  against it: about 2 minutes for a typecheck and 5 minutes for an execution, each clamped", "  down to what is left. When the budget is exhausted, skip the remaining work and return", "  what was collected instead of blocking."],
      mark: [95, 96], note: "The generated program must manage a roughly 25-minute budget, independently of the runner.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-decomposition-bench.md?plain=1#L95-L99",
    });
    const output = window.CracktroDeck.evidence({
      kind: "yaml", title: "The benchmark's issue is its configured safe output",
      file: ".github/workflows/daily-rig-decomposition-bench.md", first: 40,
      lines: ["safe-outputs:", "  create-issue:", '    title-prefix: "[rig-decomposition-bench] "', "    labels: [automation, ai-agent]", "    close-older-issues: true", "    expires: 7d"],
      mark: [41, 42, 44, 45], note: "The workflow configures one issue output, auto-closes older issues, and expires them after seven days. Closure does not establish that a comparison exists.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-decomposition-bench.md?plain=1#L40-L45",
    });
    [[workflow, "report instructions"], [budget, "wall-clock budget"], [output, "issue output configuration"]].forEach(([button, label]) => {
      button.setAttribute("aria-label", `Show evidence: ${label}`);
      button.title = `Show evidence: ${label}`;
    });
    const base = "https://github.com/githubnext/rig";
    const link = (url, text) => h("a", { href: `${base}/${url}`, target: "_blank", rel: "noopener noreferrer" }, text);
    const { s } = window.CracktroDeck;
    const glyphs = { install: "M4 4l8 8m0-8-8 8", filed: "m3 8 3 3 7-7", missing: "M3 8h10" };
    const mark = (status, from) => h("span", { class: `db-mark db-${status}`, "data-db-from": from },
      s("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" },
        s("path", { d: glyphs[status] })));
    const layers = { install: 0, filed: 1, missing: 2 };
    const axis = [["Nov 8", "1 / span 4"], ["Nov 22", "15 / span 4"], ["Dec 7", "27 / 31"]];
    const chart = h("div", { class: "db-chart", role: "img" },
      h("div", { class: "db-track", "aria-hidden": "true" }, ...ledger.map(({ status, count }) =>
        h("div", { class: "db-day" }, ...Array.from({ length: count }, () => mark(status, layers[status]))))),
      h("div", { class: "db-axis", "aria-hidden": "true" }, ...axis.map(([label, column], i) =>
        h("span", { style: `grid-column:${column};${i === 2 ? "text-align:right" : ""}` }, label))));
    const key = (status, text) => h("span", { "data-db-from": layers[status] },
      h("span", { "aria-hidden": "true" }, mark(status)), text);
    const intro = ["One hard task. ", em("Two ways to solve it."), "Compare a single model call with a decomposed Rig workflow; file the result as an issue."];
    const title = head("Daily Rig Decomposition Benchmark", intro.slice(0, 2), intro[2]);
    const heading = title.querySelector("h2");
    const lede = title.querySelector(".ct-lede");
    const board = h("div", { class: "db-board" },
      h("div", { class: "db-meta db-line" },
        h("span", {}, `${w.runs} runs · Nov 8–Dec 7, 2026 (UTC) · one mark per run`),
        h("div", { class: "db-line" },
          link("actions/workflows/daily-rig-decomposition-bench.lock.yml?query=created%3A2026-11-08..2026-12-07", "Actions runs"),
          workflow, budget, output)),
      chart,
      h("div", { class: "db-key db-line" },
        key("install", `${w.outage} CLI install failures`),
        key("filed", `${w.issues} benchmark issues filed`),
        key("missing", `${later} later runs filed no benchmark issue`)),
      h("div", { class: "db-detail" },
        h("div", { "data-db-from": 1 }, h("h3", {}, "Filed, but neither produced a comparison"),
          h("div", { class: "db-cases" }, ...reports.map(([day, issue, finding, closure]) =>
            h("div", { class: "db-case" }, link(`issues/${issue}`, `${date(day)} · #${issue}`), finding,
              h("span", {}, `Closed: ${closure.toLowerCase()}`))))),
        h("div", { "data-db-from": 2 }, h("h3", {}, "Nov 24–Dec 7 · includes two manual runs"),
          h("p", { class: "db-check" }, `All ${later}: agent driver exit 0`),
          h("p", { class: "db-source" }, "Missing terminal safe output; Actions marked all failed. ",
            link("actions/runs/47824867518", "Dec 7 example")))),
      h("p", { class: "db-release", "data-db-from": 3 },
        h("b", {}, "Check for the issue, not just exit 0."), " Then check whether it contains a comparison."));
    const el = h("section", { class: "slide ct g-selftest db-slide" }, title, board,
      measured("gh aw logs + Actions artifacts + issues"));
    const stages = [
      intro,
      ["The benchmark filed twice ", em(`in ${w.runs} runs.`), "An issue can record a failed benchmark. Both reports did."],
      ["The agent exited cleanly. ", em("No report followed."), `Nov 24–Dec 7: 0 of ${later} runs filed the benchmark issue.`],
    ];
    const describe = step => `Timeline of ${w.runs} runs, Nov 8 to Dec 7, 2026, UTC. Each mark is one run. ${w.outage} runs failed installing the CLI through Nov 21.`
      + (step >= 1 ? " Nov 22 and Nov 23 filed issues, but neither contains a comparison." : "")
      + (step >= 2 ? ` From Nov 24, including two manual dispatches shown as stacked marks, all ${later} driver exits were 0, but the workflows failed with missing terminal safe output and filed no benchmark issue.` : "");
    const staged = board.querySelectorAll("[data-db-from]");
    const st = reveal(el, 3, { onStep(step) {
      const [setup, accent, detail] = stages[Math.min(step, 2)];
      heading.replaceChildren(setup, accent);
      lede.textContent = detail;
      chart.setAttribute("aria-label", describe(step));
      staged.forEach(node => node.setAttribute("aria-hidden", String(step < Number(node.dataset.dbFrom))));
    } });
    return {
      id: "decomp-bench",
      group: "selftest",
      el,
      ...st,
      still: () => st.reset(-1),
      notes: `What: An agent writes a Rig program that pits one model call against decomposition, typechecks it, runs it once and grades the results. The generated program has a roughly 25-minute budget; the picker uses repair() with maxTurns: 2 in the pinned spec.\nWhy: A filed issue can document a failed benchmark; a clean agent exit can omit the issue entirely. Do not infer why the later runs missed the output from the exit code or classifier alone.\nWhen: Reveal the two reports before the later run artifacts. Measured: ${w.runs} workflow runs (${w.ok} Actions successes), ${w.outage} CLI-install failures, ${w.issues} benchmark issues and ${later} later runs with driver exit 0 and missing_terminal_safe_output, including two manual dispatches; ${DATA.window[0]} to ${DATA.window[1]} UTC, snapshot ${DATA.snapshot}.`,
      reading: {
        blocks: [
          { type: "text", text: `${describe(2)} The artifacts record neither a benchmark issue nor a noop. Snapshot ${DATA.snapshot}. Sources: gh aw logs, Actions runs and agent artifacts, and GitHub issues. The classifier does not establish why the output was missed.` },
          table("The two filed reports (neither produced a comparison)", ["Date", "Issue", "What the report says", "Recorded closure"],
            reports.map(([day, issue, finding, closure]) => [date(day), `#${issue}`, finding, closure])),
          table("Run outcomes by UTC date (Actions, gh aw logs)", ["Date", "Runs", "Outcome"],
            ledger.map(({ day, count, status, report }) => [date(day), String(count),
              status === "install" ? "Failed at CLI install" : report ? `Filed #${report[1]}` : "Driver exit 0; missing terminal safe output; workflow failed"])),
        ],
      },
    };
  },
});
