// One cell per downloaded run, grouped by workflow; steps reveal Repair against its nearest rivals, then its share.
window.CracktroDeck.slide({
  id: "context",
  css: `
    .cx { display: grid; grid-template-columns: 1056px 1fr; gap: 64px; align-content: start; }
    .cx-denom { margin-bottom: 22px; font: 500 28px/1.3 var(--sans); color: #c9d1d9; }
    .cx-denom b { color: #f0f6fc; font-weight: 700; }
    .cx-plot { position: relative; width: 1056px; }
    .cx-units { display: block; width: 1056px; height: 264px; }
    .cx-units rect { fill: #6e7681; transition: fill .45s; }
    .cx:not([data-step="0"]) .cx-units .s-repair { fill: var(--ac); }
    .cx:not([data-step="0"]) .cx-units .s-a { fill: #b1bac4; }
    .cx:not([data-step="0"]) .cx-units .s-b { fill: #8b949e; }
    .cx:not([data-step="0"]) .cx-units .s-rest { fill: #3d444d; }
    .cx-seg { position: relative; height: 96px; margin-top: 4px; }
    .cx-seg span { position: absolute; padding-left: 8px; border-left: 2px solid #6e7681; font: 500 22px/1.2 var(--sans); color: #c9d1d9; white-space: nowrap; }
    .cx-seg .lo { top: 0; height: 30px; padding-top: 6px; }
    .cx-seg .hi { top: 0; height: 74px; padding-top: 50px; }
    .cx-seg .end { box-sizing: border-box; padding: 6px 8px 0 0; border-left: 0; border-right: 2px solid #6e7681; text-align: right; }
    .cx-seg .repair { font-weight: 700; color: var(--ac); border-color: var(--ac); }
    .cx-key { margin-top: 6px; font: 400 21px/1.4 var(--mono); color: #9198a1; }
    .cx-detail { padding-top: 58px; }
    .cx-detail h3 { margin: 0 0 12px; font: 600 32px/1.2 var(--sans); color: #f0f6fc; }
    .cx-cmp { font: 500 27px/1.35 var(--sans); color: #c9d1d9; }
    .cx-share { margin-top: 30px; }
    .cx-share b { display: block; font: 800 128px/1 var(--display); color: var(--ac); font-variant-numeric: tabular-nums; }
    .cx-share span { display: block; margin-top: 12px; font: 500 25px/1.35 var(--sans); color: #c9d1d9; }
    .cx-release { grid-column: 1 / -1; margin: -12px 0 0; padding-top: 22px; border-top: 1px solid #6e7681; font: 500 31px/1.3 var(--sans); color: #f0f6fc; }
    .cx [data-from] { transition: opacity .4s, visibility .4s; }
    .cx [data-from][aria-hidden="true"] { opacity: 0; visibility: hidden; }
    .cx-evidence { position: absolute; right: 140px; bottom: 112px; display: flex; align-items: center; gap: 12px; font: 500 21px/1.3 var(--sans); color: #c9d1d9; }
    @media (prefers-reduced-motion: reduce) { .cx-units rect, .cx [data-from] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, svg }) => {
    const total = DATA.totals.runs;
    const rows = Object.values(DATA.wf).sort((a, b) => b.runs - a.runs);
    const [lead, ...rest] = rows;
    const repair = DATA.wf.repair.runs;
    if (lead !== DATA.wf.repair) throw new Error("context: Repair is no longer the largest workflow");
    const share = ((100 * repair) / total).toFixed(1);
    const next = rest.slice(0, 3);
    const tail = rest.slice(3);
    const tailRuns = tail.reduce((sum, r) => sum + r.runs, 0);
    const ratio = Math.round(repair / next[0].runs);
    const short = { "Action Failure Repair": "Repair", "Matt Pocock Skills Reviewer": "Reviewer", "Daily Rig Decomposition Benchmark": "Benchmark", "Monthly PR Clusters": "PR Clusters" };
    const segments = [
      { label: short[lead.name], runs: repair, cls: "s-repair" },
      ...next.map((r, i) => ({ label: short[r.name] || r.name, runs: r.runs, cls: i % 2 ? "s-b" : "s-a" })),
      { label: `${tail.length} other workflows`, runs: tailRuns, cls: "s-rest" },
    ];
    const ROWS = 12, CELL = 22, GAP = 10;
    const units = svg("cx-units", "0 0 1056 264", "");
    const labels = h("div", { class: "cx-seg", "data-from": 1 });
    let x0 = 0;
    segments.forEach((seg, n) => {
      const width = Math.ceil(seg.runs / ROWS) * CELL - (CELL - 18);
      const last = n === segments.length - 1;
      labels.append(h("span", { class: `${n === 1 || n === 2 ? "hi" : "lo"}${n ? "" : " repair"}${last ? " end" : ""}`, style: last ? `left:${x0}px;width:${width}px` : `left:${x0}px` }, seg.label));
      for (let k = 0; k < seg.runs; k++) {
        const cell = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        for (const [key, value] of Object.entries({ x: x0 + Math.floor(k / ROWS) * CELL, y: (k % ROWS) * CELL, width: 18, height: 18, rx: 2 })) cell.setAttribute(key, String(value));
        cell.classList.add(seg.cls);
        if (!n) cell.classList.add("repair");
        units.append(cell);
      }
      x0 += Math.ceil(seg.runs / ROWS) * CELL + GAP;
    });
    const evidence = window.CracktroDeck.evidence({
      kind: "markdown",
      title: "Historical run ledger: denominator and Repair subset",
      file: "cracktro/refresh/aw-fleet.md",
      first: 69,
      lines: [
        "| Figure | Value |",
        "|---|---|",
        "| runs / successful | 506 / 209 |",
        "| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |",
        "| outage runs (Install GitHub Copilot CLI) | 90 |",
        "| adoption items / accepted / human-verified / rejected / pending | 85 / 31 / 21 / 33 / 15 |",
        "| Task Generator tokens | 28,082,202 in 12 runs |",
        "| Action Failure Repair runs / successful | 150 / 21 |",
      ],
      mark: [71, 76],
      note: "UTC window 2026-11-08 to 2026-12-07; snapshot 2026-12-08. These are 506 downloaded runs with artifacts, not every Actions run. Repair's 150 runs include failures: run volume is not successful repairs.",
      href: "https://github.com/githubnext/rig/blob/dd686b5eb4f83bbd8761e360858202bfba7842c3/cracktro/refresh/aw-fleet.md?plain=1#L69-L76",
    });
    const board = h("div", { class: "cx" },
      h("div", {},
        h("div", { class: "cx-denom" }, h("b", { class: "cx-final-total" }, String(total)), " downloaded workflow runs with artifacts"),
        h("div", { class: "cx-plot" }, units, labels),
        h("div", { class: "cx-key" }, "1 cell = 1 run, including failures · grouped by workflow")),
      h("div", { class: "cx-detail", "data-from": 1 },
        h("h3", {}, "Action Failure Repair"),
        h("div", { class: "cx-cmp" }, `About ${ratio}× the runs of the next workflow, the Skills Reviewer.`),
        h("div", { class: "cx-share", "data-from": 2 }, h("b", {}, `${share}%`), h("span", {}, "of all downloaded runs"))),
      h("p", { class: "cx-release", "data-from": 2 }, "Activity is not impact: runs include failures, not successful repairs."));
    const el = h("section", { class: "slide ct g-intro" },
      head("Context · githubnext/rig", ["One repair loop ", em("outran every other workflow")],
        "A month of measured activity, not a count of fixes or a success rate."),
      board, h("div", { class: "cx-evidence" }, h("span", {}, "Show evidence"), evidence), measured());
    const breakdown = segments.map(seg => `${seg.label} ${seg.runs}`).join(", ");
    const descriptions = [
      `${total} downloaded workflow runs with artifacts. One equally sized cell per run, including failures, grouped by workflow in columns; every cell is initially grey.`,
      `Workflows are now shaded and labelled: ${breakdown}. Action Failure Repair is highlighted and has about ${ratio} times the runs of the next workflow, ${next[0].name}.`,
      `Repair's ${repair} of ${total} downloaded runs is ${share}%. This counts runs, including failures, not successful repairs or impact.`,
    ];
    let step = 0;
    const paint = () => {
      board.dataset.step = String(step);
      board.querySelectorAll("[data-from]").forEach(node => node.setAttribute("aria-hidden", String(step < Number(node.dataset.from))));
      units.setAttribute("aria-label", descriptions.slice(0, step + 1).join(" "));
    };
    paint();
    return {
      id: "context",
      group: "intro",
      el,
      notes: `What: An exact unit chart of ${total} downloaded workflow runs with artifacts, one cell per run, grouped by workflow rather than chronological. Press right to shade the workflows: Repair in the accent, the next three (${next.map(r => `${r.name} ${r.runs}`).join(", ")}) in muted greys, and the remaining ${tail.length} workflows (${tailRuns} runs) dark. Press again to reveal ${share}% and the activity-not-impact limit.\nWhy: One repair loop ran about ${ratio} times as often as any other workflow, ${share}% of measured activity; the number of runs alone says nothing about useful fixes. The next slide explains the outage before the inventory maps the fleet.\nWhen: Historical UTC window ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}. The refresh ledger records 561 runs in the window, of which 506 downloaded with artifacts; the denominator here is the downloaded subset, not all Actions runs. DATA.totals.runs, summed DATA.wf runs and summed DATA.daily success plus failure counts all equal ${total}. Repair's ${repair} includes failed runs and is not a success rate. Ancillary resource totals and the full workflow ranking are retained in the reading view.`,
      describe: () => descriptions.slice(0, step + 1).join(" "),
      enter(dir) { step = dir < 0 ? 2 : 0; paint(); },
      steps: () => [step, 2],
      onNext() { if (step === 2) return false; step++; paint(); return true; },
      onPrev() { if (step === 0) return false; step--; paint(); return true; },
      reading: { blocks: [
        { type: "text", text: `${total} downloaded workflow runs with artifacts, ${DATA.window[0]} to ${DATA.window[1]} UTC, snapshot ${DATA.snapshot}. Action Failure Repair: ${repair}/${total} (${share}%), about ${ratio}× the next workflow (${next[0].name}, ${next[0].runs}/${total}); all other workflows: ${total - repair}/${total}. Runs include failures. The historical ledger records 561 runs in the window; 506 downloaded with artifacts. This slide measures only the downloaded subset.` },
        table(`Resources for the ${total} downloaded workflow runs (gh aw logs)`, ["Measure", "Value", "Denominator"], [
          ["Agent time", `${DATA.totals.hours} hours`, `${total} downloaded runs`],
          ["Tokens", DATA.totals.tokens, `${total} downloaded runs`],
          ["Actions minutes", DATA.totals.minutes, `${total} downloaded runs`],
        ]),
        table("Runs per workflow in the historical window (gh aw logs)", ["Workflow", "Runs", "Successful", "Tokens"], rows.map(r => [r.name, r.runs, r.ok, r.tokens])),
      ] },
    };
  },
});
