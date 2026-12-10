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
    .pc-number { font: 800 82px/1 var(--display); color: var(--ac); margin-bottom: 12px; }
    .pc-side p { font-size: 27px; color: #c9d1d9; margin: 0 0 18px; }
    .pc-side .pc-limit { font-size: 23px; color: #9198a1; }
    .pc-footer { position: absolute; left: 140px; bottom: 110px; display: flex; align-items: center; gap: 18px; font-size: 22px; color: #9198a1; }
    .pc-release { margin-top: 20px; padding-top: 18px; border-top: 2px solid #6e7681; }
    @media (prefers-reduced-motion: reduce) { .pc-layer { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table }) => {
    const { s, aw, evidence } = window.CracktroDeck;
    const w = DATA.wf.clusters;
    const fixed = w.runsByDay.filter(r => r[1] === 49);
    const counts = fixed.map(r => r[3]);
    const lo = Math.min(...counts), hi = Math.max(...counts);
    const classified = fixed.map(r => r[2]);
    const x = n => 160 + n * 48;
    const y = i => 72 + i * 48;
    const labels = [
      `Seven daily reports each cover 49 merged PRs. Dot positions will show cluster counts on a common zero-to-fourteen scale.`,
      `Dot plot: cluster counts for December 1 to 7 are ${counts.join(", ")}. Each dot is one report covering 49 PRs.`,
      `The same reported input size of 49 PRs yields ${lo} to ${hi} clusters across seven reports. Classification coverage ranges from ${Math.min(...classified)} to ${Math.max(...classified)} of 49 PRs; counts do not measure cluster quality.`,
      `Seven reports covering 49 PRs yield ${lo} to ${hi} clusters. Across all ${w.issues} reports in the historical window, ${w.open} remain open at the snapshot; open status alone cannot identify a winning strategy.`,
    ];
    const coverage = s("g", { class: "pc-layer", "data-pc-at": 2 },
      fixed.map((r, i) => [
        s("line", { class: "pc-track", x1: 860, x2: 1000, y1: y(i), y2: y(i) }),
        s("line", { class: "pc-coverage", x1: 860, x2: 860 + 140 * r[2] / r[1], y1: y(i), y2: y(i) }),
        s("text", { x: 1015, y: y(i) + 8 }, `${r[2]}/${r[1]}`),
      ])
    );
    const dots = s("g", { class: "pc-layer", "data-pc-at": 1 },
      fixed.map((r, i) => [
        s("circle", { class: "pc-dot", cx: x(r[3]), cy: y(i), r: 10, "data-count": r[3] }),
        s("text", { class: "pc-value", x: x(r[3]) + 19, y: y(i) + 8 }, r[3]),
      ])
    );
    const spread = s("g", { class: "pc-layer", "data-pc-at": 2 },
      s("text", { x: 160, y: 458 }, `Dec 5: ${lo} clusters; only ${Math.min(...classified)}/49 PRs classified`)
    );
    const chart = aw.svg({ cls: "pc-chart", viewBox: "0 0 1130 480", label: labels[0] }, [
      s("text", { x: 0, y: 24 }, "REPORT"),
      s("text", { x: 160, y: 24 }, "CLUSTERS"),
      s("text", { x: 860, y: 24, class: "pc-layer", "data-pc-at": 2 }, "CLASSIFIED PRs"),
      fixed.map((r, i) => s("text", { x: 0, y: y(i) + 8 }, r[0])),
      s("line", { class: "pc-axis", x1: x(0), x2: x(14), y1: 378, y2: 378 }),
      Array.from({ length: 8 }, (_, i) => [
        s("line", { class: "pc-axis", x1: x(i * 2), x2: x(i * 2), y1: 374, y2: 384 }),
        s("text", { x: x(i * 2), y: 410, "text-anchor": "middle" }, i * 2),
      ]),
      dots, coverage, spread,
    ]);
    const side = h("div", { class: "pc-side" },
      h("div", { class: "pc-number pc-figure" }, "49 PRs"),
      h("p", { class: "pc-context" }, `${fixed.length} daily reports`, h("br"), "Dec 1-7, 2026"),
      h("div", { class: "pc-layer", "data-pc-at": 2 },
        h("p", { class: "pc-limit" }, `${Math.min(...classified)}-${Math.max(...classified)} of 49 PRs classified. Coverage varies too: this is not a quality score.`)
      ),
      h("div", { class: "pc-layer pc-release", "data-pc-at": 3 },
        h("p", {}, "Equal PR counts, not verified identical membership."),
        h("p", { class: "pc-limit" }, `${w.open} / ${w.issues} reports still open across the full window. Open status is not a quality verdict.`)
      )
    );
    const pin = "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/monthly-pr-clusters.md?plain=1";
    const workflow = evidence({
      kind: "yaml", title: "A new strategy each daily run", file: ".github/workflows/monthly-pr-clusters.md", first: 3,
      lines: ["description: >", "  Generate and run a new Rig strategy to cluster PRs merged in the trailing", "  calendar month, learn from rigs in repo-memory, and report the top three clusters.", "intent: >", "  Help maintainers understand the dominant themes in recently merged work while", "  exploring different, reproducible clustering strategies."],
      mark: [4, 5, 8], href: `${pin}#L3-L8`,
      note: "The workflow tries different reproducible strategies, not repeated runs of a fixed strategy. Runs daily at 09:00 UTC; earlier strategies are JSON files in memory/pr-cluster-rigs."
    });
    const reports = evidence({
      kind: "run", title: "Derived historical counts: all twelve reports", file: "cracktro/deck.js DATA.wf.clusters", first: 1,
      lines: ["Day | Merged PRs | Classified PRs | Clusters | Largest cluster", ...w.runsByDay.map(r => `${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4][0][0]} (${r[4][0][1]})`)],
      href: "https://github.com/githubnext/rig/issues/1045",
      note: `Transcribed historical DATA from report issues ${w.reports.map(r => "#" + r[0]).join(", ")}. Window ${DATA.window.join(" to ")}; snapshot ${DATA.snapshot}. All ${w.open}/${w.issues} reports open then. Selected December 1-7 because all seven report 49 merged PRs. Aggregate counts alone do not prove identical membership, explain the spread, or evaluate usefulness.`
    });
    const body = h("div", { class: "pc" }, chart, side,
      h("div", { class: "pc-footer" }, "New strategy daily", workflow, "Report counts and selection limits", reports)
    );
    const el = h("section", { class: "slide ct g-ops" },
      head("Monthly PR Clusters", ["Seven 49-PR reports yielded ", em("6 to 13 clusters")], "A new strategy each morning groups merged PRs and files the top themes."),
      body, measured("gh aw logs + report bodies")
    );
    let step = 0;
    const paint = () => {
      body.dataset.step = String(step);
      el.querySelector("h2").replaceChildren(...(
        step === 0 ? ["Seven daily reports each covered ", em("49 PRs")] :
        step === 1 ? ["The reported cluster counts ", em("differ each day")] :
        step === 2 ? [em("Six to thirteen clusters"), ", but coverage varies"] :
        ["Seven 49-PR reports yielded ", em("6 to 13 clusters")]
      ));
      side.querySelector(".pc-figure").textContent = step >= 2 ? `${lo}-${hi}` : "49 PRs";
      side.querySelector(".pc-context").textContent = step >= 2 ? "clusters in 7 daily reports. Each reported 49 PRs. Dec 1-7, 2026." : "7 daily reports. Dec 1-7, 2026.";
      body.querySelectorAll("[data-pc-at]").forEach(node => {
        node.hidden = Number(node.dataset.pcAt) > step;
        if (node instanceof SVGElement) node.style.display = node.hidden ? "none" : "";
      });
      dots.querySelectorAll("circle").forEach(dot => {
        const extreme = step >= 2 && [lo, hi].includes(Number(dot.dataset.count));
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
      notes: `What: Daily at 09:00 UTC, Monthly PR Clusters generates a new strategy, learns from JSON rigs in repo-memory, clusters trailing-month merged PRs and files the top themes as a report issue.\nWhy: Compare all seven December 1-7 reports that report 49 merged PRs: clusters ${counts.join(", ")}, classified ${classified.join(", ")} of 49. The range is ${lo}-${hi}; it is not a quality measure or a controlled test of one strategy. Equal input counts alone do not verify identical PR membership.\nWhen: After the reviewer timing story, this raises a different feedback limit: output variety does not select a winner. The next release slide contrasts a tightly bounded agent task. Measured: ${w.runs} runs, ${w.issues} report issues and ${w.open}/${w.issues} open at snapshot ${DATA.snapshot}; historical window ${DATA.window.join(" to ")}. Open status alone does not establish that reports were unread or unevaluated. Evidence retains all twelve report counts, largest themes and the strategy source.`,
      reading: { blocks: [
        { type: "text", text: labels[3] + " " + labels[2] },
        table("All historical reports (gh aw logs and report bodies)", ["Day", "Merged PRs", "Classified PRs", "Clusters", "Largest cluster"], w.runsByDay.map(r => [r[0], r[1], r[2], r[3], `${r[4][0][0]} (${r[4][0][1]})`])),
      ] },
    };
  },
});
