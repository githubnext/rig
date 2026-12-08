// Monthly PR Clusters as a router fan-out: the same merged PRs leave one hub each day and land in a different set of cluster bins
window.CracktroDeck.slide({
  id: "pr-clusters",
  css: `
    .pc { display: grid; grid-template-rows: auto auto; gap: 18px; min-height: 0; }
    .pc .fm-svg { width: 100%; height: auto; overflow: visible; }
    .pc-day { font: 800 40px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: #e6edf3; }
    .pc-meta { font: 500 20px var(--mono); fill: #9198a1; }
    .pc-top { font: 600 22px var(--sans); fill: var(--ac); }
    .pc-d { fill: #58a6ff; }
    .pc-d.u { fill: #6e7681; }
    .pc-d.o { fill: #ab7df8; }
    .pc-bl { font: 600 17px var(--mono); fill: #9198a1; text-anchor: middle; }
    .pc-bn { font: 800 30px var(--display); fill: #e6edf3; text-anchor: middle; }
    .pc-strip { display: grid; grid-template-columns: repeat(12, 1fr); gap: 8px; opacity: 0; transform: translateY(16px); transition: opacity .4s, transform .4s; }
    .pc[data-step="1"] .pc-strip { opacity: 1; transform: none; }
    .pc-strip div { padding: 10px 8px; border-radius: 10px; background: #161b22; border: 1px solid #30363d; text-align: center; font: 500 15px/1.35 var(--mono); color: #9198a1; }
    .pc-strip b { display: block; font: 800 30px/1.1 var(--display); color: #e6edf3; }
    .pc-strip i { display: block; font-style: normal; color: #3fb950; }
    .pc-note { grid-column: 1 / -1; font-size: 22px; color: #c9d1d9; text-align: left; }
    @media (prefers-reduced-motion: reduce) { .pc-strip { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const aw = window.CracktroDeck.aw;
    const w = DATA.wf.clusters;
    const R = w.runsByDay;
    const fixed = R.filter(r => r[1] === 49);
    const kMin = Math.min(...fixed.map(r => r[3])), kMax = Math.max(...fixed.map(r => r[3]));
    const N = Math.max(...R.map(r => r[1]));
    const HUB = [200, 250], AG = [520, 250], BX = [900, 1060, 1220, 1380, 1540], BY = 360, S = 17;
    const markup =
      `<defs>${aw.arrows("pcA")}</defs>` +
      aw.edges([["pc-e1", `M 246 250 L 420 250`, "b", "", 0, 0]], { prefix: "pcA" }) +
      aw.box({ id: "pc-hub", x: HUB[0], y: HUB[1], icon: "merge", evidence: { kind: "yaml", title: "Monthly PR Clusters: daily at 09:00", file: ".github/workflows/monthly-pr-clusters.md", first: 9, lines: ["on:","  schedule:","    - cron: \"0 9 * * *\"","  workflow_dispatch:"], mark: [11], note: "A monthly report on a daily cron. Each run collects the PRs merged in the trailing month.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/monthly-pr-clusters.md?plain=1#L9-L12" } }) +
      aw.agent({ id: "pc-agent", x: AG[0], y: AG[1], w: 200, label: "pr-clusters", engine: "copilot", evidence: { kind: "yaml", title: "Monthly PR Clusters: a new strategy every run", file: ".github/workflows/monthly-pr-clusters.md", first: 3, lines: ["description: >","  Generate and run a new Rig strategy to cluster PRs merged in the trailing","  calendar month, learn from rigs in repo-memory, and report the top three clusters.","intent: >","  Help maintainers understand the dominant themes in recently merged work while","  exploring different, reproducible clustering strategies."], mark: [4,5,8], note: "The intent asks for a new Rig strategy each run, learning from earlier ones in repo-memory.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/monthly-pr-clusters.md?plain=1#L3-L8" } }) +
      aw.box({ id: "pc-mem", x: AG[0], y: 410, icon: "repo", evidence: { kind: "yaml", title: "Monthly PR Clusters: strategies kept in repo-memory", file: ".github/workflows/monthly-pr-clusters.md", first: 42, lines: ["  repo-memory:","    - id: pr-cluster-rigs","      branch-name: memory/pr-cluster-rigs","      file-glob: [\"*.json\"]","      allowed-extensions: [\".json\"]","      max-file-size: 131072","      max-file-count: 1000","      max-patch-size: 262144"], mark: [43,44,45], note: "Earlier rigs are JSON files on the memory/pr-cluster-rigs branch.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/monthly-pr-clusters.md?plain=1#L42-L49" } }) +
      `<text class="pc-day" id="pc-day" x="760" y="70"></text>` +
      `<text class="pc-meta" id="pc-meta" x="900" y="70"></text>` +
      `<text class="pc-top" id="pc-top" x="760" y="112"></text>` +
      BX.map((x, i) => `<text class="pc-bl" x="${x}" y="${BY + 34}">${["#1", "#2", "#3", "other", "unclassified"][i]}</text><text class="pc-bn" id="pc-bn${i}" x="${x}" y="${BY + 70}"></text>`).join("") +
      Array.from({ length: N }, (_, i) => `<circle class="pc-d" id="pc-d${i}" r="7" cx="${HUB[0]}" cy="${HUB[1]}"/>`).join("");
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 440", label: `Monthly PR Clusters routes the PRs merged in the trailing month into clusters, a new strategy each run. From December 1 to 7 the same 49 PRs went into between ${kMin} and ${kMax} clusters, and the largest cluster changed from day to day.` }, markup);
    const $ = id => fsvg.querySelector("#" + id);
    const dots = Array.from({ length: N }, (_, i) => $("pc-d" + i));
    const bins = r => {
      const top = r[4].map(t => t[1]);
      return [...top, r[2] - top.reduce((a, b) => a + b, 0), r[1] - r[2]];
    };
    const ease = u => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
    let shown = -1;
    const label = di => {
      if (di === shown) return;
      shown = di;
      const r = R[di], b = bins(r);
      $("pc-day").textContent = r[0];
      $("pc-meta").textContent = `${r[1]} PRs · ${r[3]} clusters`;
      $("pc-meta").setAttribute("x", 900);
      $("pc-top").textContent = `#1 ${r[4][0][0]}`;
      b.forEach((n, i) => ($("pc-bn" + i).textContent = n));
    };
    const draw = (di, f) => {
      label(di);
      const r = R[di], b = bins(r);
      let k = 0;
      b.forEach((n, bi) => {
        for (let j = 0; j < n; j++, k++) {
          const d = dots[k];
          const tx = BX[bi] + ((j % 4) - 1.5) * S, ty = BY - Math.floor(j / 4) * S;
          const u = ease(Math.min(1, Math.max(0, (f - 0.12 - k * 0.006) / 0.45)));
          const x = (1 - u) ** 2 * HUB[0] + 2 * (1 - u) * u * AG[0] + u * u * tx;
          const y = (1 - u) ** 2 * HUB[1] + 2 * (1 - u) * u * (AG[1] - 120) + u * u * ty;
          d.setAttribute("cx", x);
          d.setAttribute("cy", y);
          d.setAttribute("class", "pc-d" + (bi === 4 ? " u" : bi === 3 ? " o" : ""));
          d.style.opacity = 1;
        }
      });
      for (; k < N; k++) dots[k].style.opacity = 0;
    };
    const DAY = 3400;
    let t0 = null, live = true, lastDay = -1;
    const strip = h(
      "div",
      { class: "pc-strip" },
      R.map((r, i) => h("div", {}, r[0], h("b", {}, r[3]), "clusters", h("i", {}, `#${w.reports[i][0]} open`))),
      h("div", { class: "pc-note" }, `${w.issues} report issues, one per run. All ${w.open} are still open. From 12-01 to 12-07 the window held the same 49 PRs; classified ranged ${Math.min(...fixed.map(r => r[2]))}–${Math.max(...fixed.map(r => r[2]))}, clusters ${kMin}–${kMax}.`)
    );
    const body = h("div", { class: "pc" }, fsvg, strip);
    const st = steps(body, 1, i => i && sfx("chime"));
    const el = h(
      "section",
      { class: "slide ct g-ops" },
      head("Monthly PR Clusters", ["The same 49 PRs, ", em(`${kMin} to ${kMax} clusters`), " in a week"], "A monthly report, run every morning with a new strategy. Twelve answers; none closed."),
      body,
      measured()
    );
    return {
      id: "pr-clusters",
      group: "ops",
      notes: `What: A router. Each day the merged PRs leave the hub, pass through the agent and land in cluster bins: the top three, the rest, and the ones it could not classify. The animation replays the ${R.length} report issues in order.\nWhy: The workflow is asked to try a new clustering strategy each run, and it does: from December 1 to 7 the same 49 PRs became ${kMin} to ${kMax} clusters and the top cluster changed. Variety is the design; nobody has closed a report, so there is no signal about which strategy helped.\nWhen: Third slide of the "Rig keeps itself running" band; → shows every run's cluster count and its open issue. Measured: ${w.runs} runs, ${w.issues} issues #951 to #1045, all open (gh aw logs, November 8 to December 7, 2026; counts from each report body).`,
      el,
      enter(dir) {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        lastDay = -1;
        shown = -1;
        st.enter(dir);
        draw(R.length - 1, 1);
      },
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      tick(t) {
        if (!live) return;
        if (t0 == null) t0 = t;
        const e = t - t0, di = Math.floor(e / DAY) % R.length;
        if (di !== lastDay) (lastDay = di), sfx("tick");
        draw(di, (e % DAY) / DAY);
      },
      still: () => (draw(R.length - 1, 1), (body.dataset.step = "1")),
      reading: {
        blocks: [
          { type: "text", text: `Monthly PR Clusters runs daily at 09:00 UTC despite its name, and is asked to generate a new clustering strategy each run. It filed ${w.issues} report issues (#951 to #1045), all still open. From December 1 to 7 every report covered the same 49 merged PRs; the number of clusters ranged from ${kMin} to ${kMax} (gh aw logs; counts from each report body).` },
          table("Each report (gh aw logs agent output)", ["Day", "Merged PRs", "Classified", "Clusters", "Largest cluster"], R.map(r => [r[0], r[1], r[2], r[3], `${r[4][0][0]} (${r[4][0][1]})`])),
        ],
      },
    };
  },
});
