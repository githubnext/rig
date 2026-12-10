window.CracktroDeck.slide({
  id: "pr-clusters",
  css: `
    .pc { min-height: 0; display: grid; grid-template-columns: 1130px 1fr; gap: 48px; align-content: start; }
    .pc-chart { width: 1130px; height: 480px; overflow: visible; }
    .pc-chart text { fill: #c9d1d9; font: 500 23px var(--mono); }
    .pc-chart .pc-axis { stroke: #6e7681; stroke-width: 2; }
    .pc-chart .pc-dot { fill: #9198a1; }
    .pc-chart .pc-extreme { fill: #e3b341; }
    .pc-chart .pc-value { fill: #f0f6fc; font-weight: 800; }
    .pc-chart .pc-coverage { stroke: #9198a1; stroke-width: 7; }
    .pc-chart .pc-track { stroke: #6e7681; stroke-width: 1; }
    .pc-layer { transition: opacity .35s ease; }
    .pc-layer[hidden] { display: none; }
    .pc-side { padding-top: 20px; }
    .pc-number { font: 800 82px/1 var(--display); color: inherit; margin-bottom: 12px; }
    .pc-side p { font-size: 27px; color: #c9d1d9; margin: 0 0 18px; }
    .pc-chart .pc-small { font-size: 18px; fill: #9198a1; }
    .pc-chart .pc-cell { fill: none; stroke: #9198a1; stroke-width: 3; }
    .pc-chart .pc-cell.on { fill: #9198a1; }
    .pc-chart .pc-units .pc-cell { stroke: var(--ac); }
    .pc-chart .pc-x { stroke: #9198a1; stroke-width: 3; stroke-linecap: round; }
    .pc-chart .pc-units text { fill: var(--ac); font-weight: 800; }
    .pc[data-step="2"] .pc-note { fill: var(--ac); font-weight: 800; }
    .pc[data-step="2"] .pc-peak { stroke: var(--ac); }
    .pc[data-step="3"] .pc-past { opacity: .4; }
    .pc-past { transition: opacity .35s ease; }
    .pc-footer { position: absolute; left: 140px; bottom: 110px; display: flex; align-items: center; gap: 18px; font-size: 22px; color: #9198a1; }
    @media (prefers-reduced-motion: reduce) { .pc-layer, .pc-past { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table }) => {
    const { s, aw, evidence } = window.CracktroDeck;
    const w = DATA.wf.clusters;
    const fixed = w.runsByDay.filter(r => r[1] === 49);
    const counts = fixed.map(r => r[3]);
    const lo = Math.min(...counts), hi = Math.max(...counts);
    const classified = fixed.map(r => r[2]);
    const statusOf = key => fixed.map(r => (DATA.wf[key].reports.find(x => x[1] === r[0]) || [])[2] || "pending");
    const verdicts = key => statusOf(key).map(v => v !== "pending");
    const statuses = { sample: statusOf("sampler"), files: statusOf("summarizer"), clusters: statusOf("clusters") };
    const cols = [["sampler", "sample"], ["summarizer", "files"], ["clusters", "clusters"]].map(([k, label]) => [label, verdicts(k)]);
    const tally = v => v.filter(Boolean).length;
    const [mine, sample, files] = [cols[2][1], cols[0][1], cols[1][1]].map(tally);
    const x = n => 160 + n * 48;
    const y = i => 72 + i * 48;
    const labels = [
      `Seven daily reports each cover 49 merged PRs. Dot positions will show cluster counts on a common zero-to-fourteen scale.`,
      `Dot plot: cluster counts for December 1 to 7 are ${counts.join(", ")}. Each dot is one report covering 49 PRs.`,
      `Dot plot: cluster counts ${counts.join(", ")}. The low, December 5 with ${lo} clusters, is highlighted: its report classified only ${Math.min(...classified)} of 49 PRs, while coverage elsewhere ranges up to ${Math.max(...classified)} of 49.`,
      `Verdict grid for December 1 to 7 (accepted or rejected in gh aw adoption tracking): Sample Report ${sample} of 7, File Summarizer ${files} of 7, PR Clusters ${mine} of 7. Cluster counts are greyed out; coverage moves to the evidence table.`,
    ];
    const verdictGrid = s("g", { class: "pc-layer", "data-pc-at": 3 },
      s("text", { x: 880, y: 24 }, "VERDICT"),
      cols.map(([label, v], c) => s("g", { class: c === 2 ? "pc-units" : "" },
        s("text", { class: c === 2 ? "" : "pc-small", x: 892 + c * 90, y: 52, "text-anchor": "middle", style: c === 2 ? "font-size: 18px" : "" }, label),
        v.map((on, i) => {
          const x0 = 881 + c * 90, y0 = y(i) - 11, st = statuses[label][i];
          return st === "rejected" ? [
            s("rect", { class: "pc-cell", x: x0, y: y0, width: 22, height: 22, rx: 3 }),
            s("line", { class: "pc-x", x1: x0 + 5, y1: y0 + 5, x2: x0 + 17, y2: y0 + 17 }),
            s("line", { class: "pc-x", x1: x0 + 17, y1: y0 + 5, x2: x0 + 5, y2: y0 + 17 }),
          ] : s("rect", { class: on ? "pc-cell on" : "pc-cell", x: x0, y: y0, width: 22, height: 22, rx: 3 });
        }),
        s("text", { class: c === 2 ? "" : "pc-small", x: 892 + c * 90, y: 418, "text-anchor": "middle", style: c === 2 ? "font-size: 20px" : "" }, `${tally(v)}/${v.length}`)
      ))
    );
    const coverage = s("g", { class: "pc-layer pc-past pc-cov", "data-pc-at": 2 },
      fixed.map((r, i) => [
        s("line", { class: "pc-track", x1: 860, x2: 960, y1: y(i), y2: y(i) }),
        s("line", { class: r[2] === Math.min(...classified) ? "pc-coverage pc-peak" : "pc-coverage", x1: 860, x2: 860 + 100 * r[2] / r[1], y1: y(i), y2: y(i) }),
        s("text", { x: 972, y: y(i) + 8 }, `${r[2]}/${r[1]}`),
      ])
    );
    const dots = s("g", { class: "pc-layer pc-past", "data-pc-at": 1 },
      fixed.map((r, i) => [
        s("circle", { class: "pc-dot", cx: x(r[3]), cy: y(i), r: 10, "data-count": r[3] }),
        s("text", { class: "pc-value", x: x(r[3]) + 19, y: y(i) + 8 }, r[3]),
      ])
    );
    const spread = s("g", { class: "pc-layer pc-past pc-cov", "data-pc-at": 2 },
      s("text", { class: "pc-note", x: 160, y: 458 }, `Dec 5: ${lo} clusters; only ${Math.min(...classified)}/49 PRs classified`)
    );
    const chart = aw.svg({ cls: "pc-chart", viewBox: "0 0 1130 480", label: labels[0] }, [
      s("text", { x: 0, y: 24 }, "REPORT"),
      s("text", { x: 160, y: 24 }, "CLUSTERS"),
      s("text", { x: 860, y: 24, class: "pc-layer pc-past pc-cov", "data-pc-at": 2 }, "CLASSIFIED PRs"),
      fixed.map((r, i) => s("text", { x: 0, y: y(i) + 8 }, r[0])),
      s("line", { class: "pc-axis", x1: x(0), x2: x(14), y1: 378, y2: 378 }),
      Array.from({ length: 8 }, (_, i) => [
        s("line", { class: "pc-axis", x1: x(i * 2), x2: x(i * 2), y1: 374, y2: 384 }),
        s("text", { x: x(i * 2), y: 410, "text-anchor": "middle" }, i * 2),
      ]),
      dots, coverage, spread, verdictGrid,
      s("text", { class: "pc-layer pc-small", "data-pc-at": 3, x: 880, y: 452 },
        [Object.values(statuses).flat().includes("accepted") ? "■ accepted" : null, "✕ rejected", "□ no verdict"].filter(Boolean).join("  ")),
    ]);
    const side = h("div", { class: "pc-side" },
      h("div", { class: "pc-number pc-figure" }),
      h("p", { class: "pc-context" })
    );
    const context = [
      "Each row is one daily report, Dec 1-7, 2026. Dots will mark its cluster count.",
      "Each dot is one report's cluster count, on a scale from zero.",
      `clusters across ${fixed.length} reports, with ${Math.min(...classified)}-${Math.max(...classified)} of 49 PRs classified`,
      `cluster reports judged, Dec 1-7; sibling daily reports on the same days: ${sample}/7 and ${files}/7`,
    ];
    const pin = "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/monthly-pr-clusters.md?plain=1";
    const workflow = evidence({
      kind: "yaml", title: "A new strategy each daily run", file: ".github/workflows/monthly-pr-clusters.md", first: 3,
      lines: ["description: >", "  Generate and run a new Rig strategy to cluster PRs merged in the trailing", "  calendar month, learn from rigs in repo-memory, and report the top three clusters.", "intent: >", "  Help maintainers understand the dominant themes in recently merged work while", "  exploring different, reproducible clustering strategies."],
      mark: [4, 5, 8], href: `${pin}#L3-L8`,
      note: "The workflow tries different reproducible strategies, not repeated runs of a fixed strategy. Runs daily at 09:00 UTC; earlier strategies are JSON files in memory/pr-cluster-rigs."
    });
    const reports = evidence({
      kind: "run", title: "Derived historical counts: all twelve reports", file: "cracktro/deck.js DATA.wf.clusters", first: 1,
      lines: ["Day | Merged PRs | Classified PRs | Clusters | Largest cluster | Adoption", ...w.runsByDay.map(r => `${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4][0][0]} (${r[4][0][1]}) | ${(w.reports.find(x => x[1] === r[0]) || [])[2] || "-"}`)],
      href: "https://github.com/githubnext/rig/issues/1045",
      note: `Transcribed historical DATA from report issues ${w.reports.map(r => "#" + r[0]).join(", ")}. Window ${DATA.window.join(" to ")}; snapshot ${DATA.snapshot}. All ${w.open}/${w.issues} reports open then. Selected December 1-7 because all seven report 49 merged PRs. Adoption is the gh aw logs adoption status (tracked from 11-24); on Dec 1-7 the Sample Report had ${sample}/7 and the File Summarizer ${files}/7 accepted or rejected. Aggregate counts alone do not prove identical membership, explain the spread, or evaluate usefulness.`
    });
    const body = h("div", { class: "pc" }, chart, side,
      h("div", { class: "pc-footer" }, "New strategy daily", workflow, "Report counts and selection limits", reports)
    );
    const el = h("section", { class: "slide ct g-ops" },
      head("Monthly PR Clusters", ["Seven strategies, ", em("zero verdicts"), ", no winner"], "A new strategy each morning groups merged PRs and files the top themes."),
      body, measured("gh aw logs + report bodies")
    );
    let step = 0;
    const paint = () => {
      body.dataset.step = String(step);
      el.querySelector("h2").replaceChildren(...(
        step === 0 ? ["Seven mornings, seven strategies, ", em("49 PRs each")] :
        step === 1 ? ["Equal 49-PR inputs, ", em("a new cluster count daily")] :
        step === 2 ? ["Dec 5's 6 clusters ", em("covered only 26 of 49 PRs")] :
        ["Seven strategies, ", em(mine ? `${mine} verdicts` : "zero verdicts"), ", no winner"]
      ));
      side.querySelector(".pc-figure").textContent = step === 3 ? `${mine}/${fixed.length}` : step === 2 ? `${lo}-${hi}` : "";
      side.querySelector(".pc-context").textContent = context[step];
      body.querySelectorAll("[data-pc-at]").forEach(node => {
        node.hidden = Number(node.dataset.pcAt) > step;
        if (node instanceof SVGElement) node.style.display = node.hidden ? "none" : "";
      });
      body.querySelectorAll(".pc-cov").forEach(node => { if (step === 3) node.style.display = "none"; });
      body.querySelectorAll(".pc-dot").forEach(dot => {
        const extreme = step === 2 && Number(dot.dataset.count) === lo;
        dot.classList.toggle("pc-extreme", extreme);
        dot.setAttribute("r", extreme ? 14 : 10);
      });
      chart.setAttribute("aria-label", labels[step]);
    };
    paint();
    return {
      id: "pr-clusters", group: "ops", el,
      enter(dir) { step = dir < 0 ? 3 : 0; paint(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; paint(); return true; },
      onPrev() { if (step === 0) return false; step--; paint(); return true; },
      still() { step = 3; paint(); },
      notes: `What: Daily at 09:00 UTC, Monthly PR Clusters generates a new strategy, learns from JSON rigs in repo-memory, clusters trailing-month merged PRs and files the top themes as a report issue.\nWhy: Compare all seven December 1-7 reports that report 49 merged PRs: clusters ${counts.join(", ")}, classified ${classified.join(", ")} of 49. The range is ${lo}-${hi}; it is not a quality measure or a controlled test of one strategy. Equal input counts alone do not verify identical PR membership.\nWhen: After the reviewer timing story, this raises a different feedback limit: output variety does not select a winner. The next release slide contrasts a tightly bounded agent task. Measured: ${w.runs} runs, ${w.issues} report issues and ${w.open}/${w.issues} open at snapshot ${DATA.snapshot}; historical window ${DATA.window.join(" to ")}. Open status alone does not establish that reports were unread; the adoption verdicts (gh aw logs adoption, tracked from 11-24) show none of the 7 charted cluster reports accepted or rejected (none of all 12), while on the same days the Sample Report had ${sample}/7 and the File Summarizer ${files}/7. Evidence retains all twelve report counts, largest themes and the strategy source.`,
      reading: { blocks: [
        { type: "text", text: labels[3] + " " + labels[2] },
        table("All historical reports (gh aw logs and report bodies)", ["Day", "Merged PRs", "Classified PRs", "Clusters", "Largest cluster"], w.runsByDay.map(r => [r[0], r[1], r[2], r[3], `${r[4][0][0]} (${r[4][0][1]})`])),
      ] },
    };
  },
});
