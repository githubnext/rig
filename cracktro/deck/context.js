// One cell per downloaded run; presenter steps isolate Repair, then put its share in perspective.
window.CracktroDeck.slide({
  id: "context",
  css: `
    .cx { display: grid; grid-template-columns: 1056px 1fr; gap: 64px; align-content: start; }
    .cx-total { display: flex; align-items: baseline; gap: 24px; margin-bottom: 28px; }
    .cx-total b { font: 800 112px/1 var(--display); color: #f0f6fc; font-variant-numeric: tabular-nums; }
    .cx-total span { max-width: 430px; font: 500 28px/1.3 var(--sans); color: #c9d1d9; }
    .cx-units { display: block; width: 1056px; height: 253px; }
    .cx-units rect { fill: #6e7681; transition: fill .45s; }
    .cx:not([data-step="0"]) .cx-units .repair { fill: var(--ac); }
    .cx-labels { display: flex; gap: 36px; margin-top: 20px; font: 600 26px/1.3 var(--sans); color: #c9d1d9; }
    .cx-labels b { color: var(--ac); }
    .cx-key { margin-top: 18px; font: 400 21px/1.4 var(--mono); color: #9198a1; }
    .cx-detail { padding-top: 6px; }
    .cx-detail h3 { margin: 0 0 14px; font: 600 32px/1.2 var(--sans); color: #f0f6fc; }
    .cx-count { font: 700 42px/1.3 var(--mono); color: #c9d1d9; font-variant-numeric: tabular-nums; }
    .cx-share { margin-top: 24px; }
    .cx-share b { display: block; font: 800 112px/1 var(--display); color: var(--ac); font-variant-numeric: tabular-nums; }
    .cx-share span { display: block; margin-top: 12px; font: 500 25px/1.35 var(--sans); color: #c9d1d9; }
    .cx-release { grid-column: 1 / -1; margin: -20px 0 0; padding-top: 22px; border-top: 1px solid #6e7681; font: 500 31px/1.3 var(--sans); color: #f0f6fc; }
    .cx [data-from] { transition: opacity .4s, visibility .4s; }
    .cx [data-from][aria-hidden="true"] { opacity: 0; visibility: hidden; }
    .cx-evidence { position: absolute; right: 140px; bottom: 112px; display: flex; align-items: center; gap: 12px; font: 500 21px/1.3 var(--sans); color: #c9d1d9; }
    @media (prefers-reduced-motion: reduce) { .cx-units rect, .cx [data-from] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, svg }) => {
    const total = DATA.totals.runs;
    const repair = DATA.wf.repair.runs;
    const others = total - repair;
    const share = ((100 * repair) / total).toFixed(1);
    const rows = Object.values(DATA.wf).sort((a, b) => b.runs - a.runs);
    const units = svg("cx-units", "0 0 1056 253", "");
    for (let i = 0; i < total; i++) {
      const cell = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      for (const [key, value] of Object.entries({ x: (i % 46) * 23, y: Math.floor(i / 46) * 23, width: 18, height: 18, rx: 2 })) cell.setAttribute(key, String(value));
      if (i < repair) cell.classList.add("repair");
      units.append(cell);
    }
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
        h("div", { class: "cx-total" }, h("b", { class: "cx-final-total" }, String(total)), h("span", {}, "downloaded workflow runs with artifacts")),
        units,
        h("div", { class: "cx-labels", "data-from": 1 }, h("b", {}, `${repair} Repair`), h("span", {}, `${others} all other workflows`)),
        h("div", { class: "cx-key" }, "1 cell = 1 run · grouped, not chronological")),
      h("div", { class: "cx-detail", "data-from": 1 },
        h("h3", {}, "Action Failure Repair"),
        h("div", { class: "cx-count" }, `${repair} / ${total} runs`),
        h("div", { class: "cx-share", "data-from": 2 }, h("b", {}, `${share}%`), h("span", {}, "of downloaded runs", h("br"), "Largest single-workflow share."))),
      h("p", { class: "cx-release", "data-from": 2 }, "Nearly one run in three was Repair. Activity is not impact."));
    const el = h("section", { class: "slide ct g-intro" },
      head("Context · githubnext/rig", ["Repair drove ", em("nearly 30% of runs")],
        "A month of measured activity, not a count of fixes or a success rate."),
      board, h("div", { class: "cx-evidence" }, h("span", {}, "Show evidence"), evidence), measured());
    const descriptions = [
      `${total} downloaded workflow runs with artifacts. One equally sized cell per run, arranged in groups, not chronological order; every cell is initially grey.`,
      `${repair} Action Failure Repair runs are highlighted; ${others} runs from all other workflows remain grey, out of ${total} downloaded runs. Repair is the largest single workflow by run count.`,
      `${repair} divided by ${total} is ${share}%: nearly one run in three was Repair. This counts runs, including failures, not successful repairs or impact.`,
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
      notes: `What: An exact unit chart of ${total} downloaded workflow runs with artifacts, one cell per run, grouped rather than chronological. Press right to isolate Action Failure Repair's ${repair} runs, then again to reveal ${share}% and the activity-not-impact limit.\nWhy: One repair loop accounts for nearly a third of measured activity; the number of runs alone says nothing about useful fixes. The next slide explains the outage before the inventory maps the fleet.\nWhen: Historical UTC window ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}. The refresh ledger records 561 runs in the window, of which 506 downloaded with artifacts; the denominator here is the downloaded subset, not all Actions runs. DATA.totals.runs, summed DATA.wf runs and summed DATA.daily success plus failure counts all equal ${total}. The other ${others} runs remain visible in grey. Repair's ${repair} includes failed runs and is not a success rate. Ancillary resource totals and the full workflow ranking are retained in the reading view, not competing KPIs.`,
      describe: () => descriptions.slice(0, step + 1).join(" "),
      enter(dir) { step = dir < 0 ? 2 : 0; paint(); },
      steps: () => [step, 2],
      onNext() { if (step === 2) return false; step++; paint(); return true; },
      onPrev() { if (step === 0) return false; step--; paint(); return true; },
      reading: { blocks: [
        { type: "text", text: `${total} downloaded workflow runs with artifacts, ${DATA.window[0]} to ${DATA.window[1]} UTC, snapshot ${DATA.snapshot}. Action Failure Repair: ${repair}/${total} (${share}%); all other workflows: ${others}/${total}. Runs include failures. The historical ledger records 561 runs in the window; 506 downloaded with artifacts. This slide measures only the downloaded subset.` },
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
