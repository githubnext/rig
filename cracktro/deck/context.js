// One cell per downloaded run, one row per workflow ranked by volume; steps light Repair, then its successful runs.
window.CracktroDeck.slide({
  id: "context",
  css: `
    .cx { display: grid; grid-template-columns: 1056px 1fr; gap: 64px; align-content: start; }
    .cx-denom { margin-bottom: 18px; font: 500 28px/1.3 var(--sans); color: #c9d1d9; }
    .cx-denom b { color: #f0f6fc; font-weight: 700; }
    .cx-rows { display: grid; grid-template-columns: 290px 766px; row-gap: 4px; align-items: center; }
    .cx-rows > span { font: 500 18px/1 var(--sans); color: #9198a1; white-space: nowrap; transition: color .45s; }
    .cx:not([data-step="0"]) .cx-rows > .lead { color: var(--ac); font-weight: 700; }
    .cx-rows svg { display: block; width: 766px; height: 14px; }
    .cx-rows rect { fill: #6e7681; transition: fill .45s, opacity .45s; }
    .cx:not([data-step="0"]) .cx-rows .repair { fill: var(--ac); }
    .cx[data-step="2"] .cx-rows .repair:not(.ok) { opacity: .3; }
    .cx-key { margin-top: 16px; font: 400 21px/1.4 var(--mono); color: #9198a1; }
    .cx-detail { padding-top: 52px; }
    .cx-detail h3 { margin: 0 0 8px; font: 600 32px/1.2 var(--sans); color: #f0f6fc; }
    .cx-share b { display: block; font: 800 128px/1.375 var(--display); color: var(--ac); font-variant-numeric: tabular-nums; }
    .cx-share span { display: block; margin-top: 12px; font: 500 25px/1.35 var(--sans); color: #c9d1d9; }
    .cx-release { grid-column: 1 / -1; margin: 0; padding-top: 22px; border-top: 1px solid #6e7681; font: 500 31px/1.3 var(--sans); color: #f0f6fc; }
    .cx-release b { color: var(--ac); }
    .cx [data-from] { transition: opacity .4s, visibility .4s; }
    .cx [data-from][aria-hidden="true"] { opacity: 0; visibility: hidden; }
    .cx-evidence { position: absolute; right: 140px; bottom: 112px; display: flex; align-items: center; gap: 12px; font: 500 21px/1.3 var(--sans); color: #c9d1d9; }
    @media (prefers-reduced-motion: reduce) { .cx-rows rect, .cx-rows > span, .cx [data-from] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, svg }) => {
    const total = DATA.totals.runs;
    const rows = Object.values(DATA.wf).sort((a, b) => b.runs - a.runs);
    const [lead, next] = rows;
    if (lead !== DATA.wf.repair) throw new Error("context: Repair is no longer the largest workflow");
    const repair = lead.runs, ok = lead.ok;
    const share = ((100 * repair) / total).toFixed(1);
    const ratio = Math.round(repair / next.runs);
    const short = {
      "Action Failure Repair": "Action Failure Repair", "Matt Pocock Skills Reviewer": "Skills Reviewer", "Daily Rig Decomposition Benchmark": "Decomposition Benchmark",
      "Monthly PR Clusters": "PR Clusters", "Rig Skill Integration - Codex": "Skill Integration · Codex", "Daily Rig File Summarizer": "File Summarizer",
      "Rig Skill Integration": "Skill Integration · Copilot", "Rig Skill Integration - DeepSeek Harness": "Skill Integration · DeepSeek", "Rig Skill Integration - Pi": "Skill Integration · Pi",
      "Daily Rig Sample Report": "Sample Report", "Daily Rig Claude Dynamic Workflow Compatibility": "Claude Compatibility", "Daily Rig Task Generator": "Task Generator",
      "Daily Rig Header Updater": "Header Updater", "Rig ESLint Rule Miner": "ESLint Rule Miner", "Create Release": "Create Release",
    };
    const PITCH = 766 / repair;
    const chart = h("div", { class: "cx-rows", role: "img" });
    for (const r of rows) {
      const isLead = r === lead;
      chart.append(h("span", { class: isLead ? "lead" : "" }, short[r.name] || r.name));
      const bar = svg("", "0 0 766 14", "");
      bar.setAttribute("aria-hidden", "true");
      for (let k = 0; k < r.runs; k++) {
        const cell = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        for (const [key, value] of Object.entries({ x: (k * PITCH).toFixed(2), y: 0, width: (PITCH * 0.72).toFixed(2), height: 14 })) cell.setAttribute(key, String(value));
        if (isLead) cell.classList.add("repair");
        if (isLead && k < ok) cell.classList.add("ok");
        bar.append(cell);
      }
      chart.append(bar);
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
        h("div", { class: "cx-denom" }, h("b", { class: "cx-final-total" }, String(total)), " downloaded workflow runs with artifacts"),
        chart,
        h("div", { class: "cx-key" }, "1 cell = 1 run, including failures · ranked by workflow")),
      h("div", { class: "cx-detail", "data-from": 1 },
        h("h3", {}, "Action Failure Repair"),
        h("div", { class: "cx-share" }, h("b", {}, `${share}%`), h("span", {}, `of downloaded runs: about ${ratio}× the next workflow`))),
      h("p", { class: "cx-release", "data-from": 2 }, "Busy is not fixed: only ", h("b", {}, `${ok} of Repair's ${repair} runs`), " succeeded."));
    const el = h("section", { class: "slide ct g-intro" },
      head("Context · githubnext/rig", ["One repair loop ", em("outran every other workflow")],
        "A month of agentic workflow runs, one cell each, ranked by workflow."),
      board, h("div", { class: "cx-evidence" }, h("span", {}, "Show evidence"), evidence), measured());
    const ranking = rows.map(r => `${short[r.name] || r.name} ${r.runs}`).join(", ");
    const descriptions = [
      `${total} downloaded workflow runs with artifacts, one equally sized grey cell per run, in one row per workflow ranked by run count: ${ranking}.`,
      `Action Failure Repair's row is highlighted: ${share}% of downloaded runs, about ${ratio} times the next workflow, ${next.name}.`,
      `Only the first ${ok} of Repair's ${repair} cells stay bright: those runs succeeded; the other ${repair - ok} failed or did not complete. Busy is not fixed.`,
    ];
    let step = 0;
    const paint = () => {
      board.dataset.step = String(step);
      board.querySelectorAll("[data-from]").forEach(node => node.setAttribute("aria-hidden", String(step < Number(node.dataset.from))));
      chart.setAttribute("aria-label", descriptions.slice(0, step + 1).join(" "));
    };
    paint();
    return {
      id: "context",
      group: "intro",
      el,
      notes: `What: An exact unit chart of ${total} downloaded workflow runs with artifacts: one cell per run, one row per workflow, ranked by run count. Press right to light Action Failure Repair (${share}% of downloaded runs, about ${ratio}× ${next.name}'s ${next.runs}). Press again to dim Repair's unsuccessful runs, leaving ${ok} of ${repair} bright.\nWhy: One repair loop dominated measured activity, yet most of its runs did not succeed; run volume says nothing about useful fixes. The next slide explains the outage before the inventory maps the fleet.\nWhen: Historical UTC window ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}. The refresh ledger records 561 runs in the window, of which 506 downloaded with artifacts; the denominator here is the downloaded subset, not all Actions runs. DATA.totals.runs, summed DATA.wf runs and summed DATA.daily success plus failure counts all equal ${total}. "Succeeded" is the run conclusion, not a verified repair. Resource totals and the full workflow table are in the reading view.`,
      describe: () => descriptions.slice(0, step + 1).join(" "),
      enter(dir) { step = dir < 0 ? 2 : 0; paint(); },
      steps: () => [step, 2],
      onNext() { if (step === 2) return false; step++; paint(); return true; },
      onPrev() { if (step === 0) return false; step--; paint(); return true; },
      reading: { blocks: [
        { type: "text", text: `${total} downloaded workflow runs with artifacts, ${DATA.window[0]} to ${DATA.window[1]} UTC, snapshot ${DATA.snapshot}. Action Failure Repair: ${repair}/${total} (${share}%), about ${ratio}× the next workflow (${next.name}, ${next.runs}/${total}); ${ok}/${repair} Repair runs succeeded. Runs include failures. The historical ledger records 561 runs in the window; 506 downloaded with artifacts. This slide measures only the downloaded subset.` },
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
