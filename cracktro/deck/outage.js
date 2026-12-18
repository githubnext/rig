// 90 runs failed before any agent started: daily runs, the outage layer lit in the one accent, then the recovery with its caveat
window.CracktroDeck.slide({
  id: "outage",
  css: `
    .ct.g-intro.ou-slide { --ac: #f0883e; }
    body.light .ct.g-intro.ou-slide { --ac: #bc4c00; }
    .ou { display: grid; grid-template-columns: 1fr 470px; gap: 52px; align-items: start; min-height: 0; margin-top: 8px; }
    .ou svg { display: block; width: 100%; height: auto; overflow: visible; }
    .ou .ax { font: 500 20px var(--mono); fill: #8b949e; }
    .ou .axl { font: 500 18px var(--mono); fill: #8b949e; letter-spacing: .06em; }
    .ou .base { stroke: #6e7681; stroke-width: 2; }
    .ou rect.s { fill: #c9d1d9; }
    .ou rect.f, .ou rect.o { fill: #8b949e2e; stroke: #8b949e; stroke-width: 1.5; }
    .ou rect.o { transition: fill .5s, stroke .5s; }
    .ou[data-rs="2"] rect.o, .ou[data-rs="3"] rect.o { fill: var(--ac); stroke: var(--ac); }
    .ou .br { fill: none; stroke: #8b949e; stroke-width: 2; }
    .ou .bt { font: 600 23px var(--sans); fill: #e6edf3; }
    .ou .bt tspan.m { font: 500 20px var(--mono); fill: #9198a1; }
    .ou .br.hot { stroke: var(--ac); }
    .ou .bt.hot { fill: var(--ac); }
    .ou-key { display: flex; gap: 28px; margin-top: 10px; font: 500 19px/1 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .ou-key i { display: inline-block; width: 16px; height: 16px; border-radius: 3px; margin-right: 10px; vertical-align: -2px; }
    .ou-key .ks { background: #c9d1d9; }
    .ou-key .kf { background: #8b949e2e; border: 1.5px solid #8b949e; }
    .ou-key .ko { background: var(--ac); }
    .ou-side { display: grid; gap: 16px; }
    .ou-side .ct-card { padding: 18px 26px; }
    .ou-side .ct-note { font-size: 20px; line-height: 1.35; margin: 4px 0 0; }
    .ou-num { font: 700 72px/1 var(--sans); color: #e6edf3; letter-spacing: -.02em; }
    .ou-num.hot { color: var(--ac); }
    .ou-side .ou-q { background: transparent; }
    .ou-q .ct-lbl { color: #9198a1; }
    .ou-q .ou-num { font-size: 52px; color: #c9d1d9; }
    .ou-q .ou-num small { font-size: 24px; }
    .ou-num small { font: 600 30px/1 var(--sans); color: #9198a1; margin-left: 10px; letter-spacing: 0; }
    .ou [data-k] { transition: opacity .45s ease, transform .45s cubic-bezier(.2,.9,.2,1); }
    .ou [data-k].off { opacity: 0; visibility: hidden; transform: translateY(10px); }
    .ou svg [data-k].off { transform: none; }
    .ou.rm [data-k], .ou.rm rect.o { transition: none; transform: none; }
    @media (prefers-reduced-motion: reduce) { .ou [data-k], .ou rect.o { transition: none; transform: none; } }
    body.light .ou rect.s, body.light .ou-key .ks { fill: #59636e; background: #59636e; }
    body.light .ou rect.f, body.light .ou rect.o, body.light .ou-key .kf { fill: #818b981f; stroke: #818b98; border-color: #818b98; background: #818b981f; }
    body.light .ou[data-rs="2"] rect.o, body.light .ou[data-rs="3"] rect.o { fill: var(--ac); stroke: var(--ac); }
    body.light .ou .ax, body.light .ou .axl, body.light .ou .bt tspan.m { fill: #59636e; }
    body.light .ou .bt { fill: #1f2328; }
    body.light .ou .bt.hot { fill: var(--ac); }
    body.light .ou .br { stroke: #818b98; }
    body.light .ou .br.hot { stroke: var(--ac); }
    body.light .ou-key, body.light .ou-num small { color: #59636e; }
    body.light .ou-num { color: #1f2328; }
    body.light .ou-num.hot { color: var(--ac); }
    body.light .ou-q .ct-lbl { color: #59636e; }
    body.light .ou-q .ou-num { color: #424a53; }
  `,
  build: ({ h, head, em, card, DATA, measured, svg, table, pct, sfx }) => {
    const D = DATA.daily;
    const out = D.filter(d => d[3] > 0);
    const after = D.filter(d => d[3] === 0);
    const sum = (rows, i) => rows.reduce((a, r) => a + r[i], 0);
    const bOk = sum(out, 1),
      bFail = sum(out, 2),
      bAll = bOk + bFail,
      aOk = sum(after, 1),
      aAll = aOk + sum(after, 2),
      runs = DATA.outage.runs,
      stepName = DATA.outage.step;
    const first = out[0][0],
      lastOut = out[out.length - 1][0],
      firstAfter = after[0][0],
      lastDay = D[D.length - 1][0];
    const X0 = 70,
      BW = 32,
      GAP = 10,
      Y0 = 560,
      K = 12,
      PITCH = BW + GAP;
    const W = X0 + D.length * PITCH;
    const max = Math.max(...D.map(d => d[1] + d[2]));
    const chart = svg("", `0 0 ${W} 606`, "");
    const { s } = window.CracktroDeck;
    for (let v = 10; v <= max; v += 10) chart.append(s("text", { class: "ax", x: X0 - 14, y: Y0 - v * K + 7, "text-anchor": "end" }, String(v)));
    chart.append(s("text", { class: "axl", x: X0 - 14, y: Y0 - 40 * K - 34, "text-anchor": "end" }, "RUNS/DAY"));
    D.forEach(([day, ok, fail, o], i) => {
      const x = X0 + i * PITCH;
      let y = Y0;
      const seg = (n, cls) => {
        if (!n) return;
        y -= n * K;
        chart.append(s("rect", { class: cls, x, y: y + 1, width: BW, height: n * K - 2, rx: 3 }));
      };
      seg(ok, "s");
      seg(fail - o, "f");
      seg(o, "o");
      if (i % 7 === 0) chart.append(s("text", { class: "ax", x: x + BW / 2, y: Y0 + 34, "text-anchor": "middle" }, day));
    });
    chart.append(s("line", { class: "base", x1: X0 - 6, x2: W, y1: Y0, y2: Y0 }));
    const bracket = (i0, i1, y, cls, k, lines) => {
      const x1 = X0 + i0 * PITCH - 2,
        x2 = X0 + i1 * PITCH + BW + 2;
      return s("g", { "data-k": k },
        s("path", { class: `br ${cls}`, d: `M${x1} ${y + 12}V${y}H${x2}V${y + 12}` }),
        s("text", { class: `bt ${cls}`, x: x1, y: y - 40 }, lines[0]),
        s("text", { class: "bt", x: x1, y: y - 12 }, s("tspan", { class: "m" }, lines[1]))
      );
    };
    const bTop = Y0 - Math.max(...out.map(d => d[1] + d[2])) * K - 30;
    const aTop = Y0 - Math.max(...after.map(d => d[1] + d[2])) * K - 30;
    const bY = Math.min(bTop, Y0 - 12 * K - 30);
    chart.append(
      bracket(0, out.length - 1, bY, "", 1, [`${bOk} of ${bAll} runs succeeded`, `${first} → ${lastOut}`]),
      s("g", { "data-k": 2 },
        s("text", { class: "bt hot", x: X0 - 2, y: bY - 112 }, `failed at “${stepName}”`),
        s("text", { class: "bt", x: X0 - 2, y: bY - 84 }, s("tspan", { class: "m" }, "before any agent started"))
      ),
      bracket(out.length, D.length - 1, aTop, "", 3, [`${aOk} of ${aAll} runs succeeded`, `${firstAfter} → ${lastDay}`])
    );
    const evidence = window.CracktroDeck.evidence({
      kind: "markdown",
      title: "Historical run ledger: the CLI-install outage",
      file: "cracktro/refresh/aw-fleet.md",
      first: 69,
      lines: [
        "| Figure | Value |",
        "|---|---|",
        "| runs / successful | 506 / 209 |",
        "| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |",
        "| outage runs (Install GitHub Copilot CLI) | 90 |",
      ],
      mark: [71, 73],
      note: `UTC window ${DATA.window[0]} to ${DATA.window[1]}; snapshot ${DATA.snapshot}; 506 downloaded runs with artifacts. A run counts as outage when its failure cluster signal is "${stepName}" (pitfalls, line 105). Daily splits come from aw-fleet.mjs: ${bOk} of ${bAll} runs succeeded from ${first} to ${lastOut} and ${aOk} of ${aAll} from ${firstAfter} to ${lastDay}. New workflows started after ${lastOut}, so the two periods are not like-for-like.`,
      href: "https://github.com/githubnext/rig/blob/dd686b5eb4f83bbd8761e360858202bfba7842c3/cracktro/refresh/aw-fleet.md?plain=1#L69-L73",
    });
    const peak = card(
      `${first} → ${lastOut}`,
      null,
      h("div", { class: "ou-num hot" }, String(runs), h("small", {}, `of ${bFail} failures`)),
      h("p", { class: "ct-note" }, `${pct(runs, bFail)} of that fortnight's failures stopped at the install step, before any agent ran. The one success each day came from Codex, which brings its own CLI.`)
    );
    peak.dataset.k = "2";
    const release = card(
      `${firstAfter} → ${lastDay}`,
      null,
      h("div", { class: "ou-num" }, pct(aOk, aAll), h("small", {}, `vs ${pct(bOk, bAll)} before`)),
      h("p", { class: "ct-note" }, `succeeded once the install step recovered. New workflows also joined, so read it as recovery, not a like-for-like gain.`)
    );
    release.dataset.k = "3";
    release.classList.add("ou-q");
    const okey = h("span", { "data-k": "2" }, h("i", { class: "ko" }), "failed installing the CLI");
    const wrap = h(
      "div",
      { class: "ou" },
      h("div", {}, chart, h("div", { class: "ou-key", "aria-hidden": "true" }, h("span", {}, h("i", { class: "ks" }), "succeeded"), h("span", {}, h("i", { class: "kf" }), "failed"), okey)),
      h("div", { class: "ou-side" }, peak, release, h("div", { class: "ct-ev-row" }, evidence))
    );
    const el = h(
      "section",
      { class: "slide ct g-intro ou-slide" },
      head("The first two weeks", [em(`${runs} runs`), " failed before any agent started"], `For ${DATA.outage.days} days, Copilot-engine runs died installing their CLI. Every later success rate carries it.`),
      wrap,
      measured()
    );
    const LABEL = [
      `Stacked bars of workflow runs per day, ${first} to ${lastDay} 2026: solid bars succeeded, outlined bars failed. The first two weeks are almost all failures; from ${firstAfter} most days have between 7 and 29 successes.`,
      `From ${first} to ${lastOut}, only ${bOk} of ${bAll} runs succeeded, one a day.`,
      `${runs} of those ${bFail} failures, ${pct(runs, bFail)}, failed at the "${stepName}" step, before any agent started.`,
      `From ${firstAfter} to ${lastDay}, ${aOk} of ${aAll} runs succeeded, ${pct(aOk, aAll)} against ${pct(bOk, bAll)} before; new workflows also joined, so the periods are not like-for-like.`,
    ];
    const last = 3;
    let step = 0;
    const show = next => {
      step = next;
      wrap.dataset.rs = String(step);
      wrap.classList.toggle("rm", window.CracktroDeck.reducedMotion());
      wrap.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("off", Number(x.dataset.k) > step));
      chart.setAttribute("aria-label", LABEL.slice(0, step + 1).join(" "));
    };
    show(0);
    const go = d => {
      const next = step + d;
      if (next < 0 || next > last) return false;
      show(next);
      if (d > 0) sfx("tick");
      return true;
    };
    return {
      id: "outage",
      group: "intro",
      notes: `What: Runs per day across the window, success solid, failures outlined. Step 1 brackets the first fourteen days: ${bOk} of ${bAll} runs succeeded. Step 2, the peak, lights the outage layer: ${runs} of the ${bFail} failures stopped at "${stepName}" before any agent started. Step 3 brackets the recovery: ${aOk} of ${aAll} succeeded from ${firstAfter}.\nWhy: Any success rate later in this talk is depressed by those two weeks. The before/after gap is not like-for-like, because new workflows started after ${lastOut}; it shows recovery, not improvement.\nWhen: Right after the context. Press → three times. Measured: gh aw logs, ${DATA.window.join(" to ")} UTC, snapshot ${DATA.snapshot}; outage runs are those whose failure cluster signal is "${stepName}" (cracktro/refresh/aw-fleet.md). Show evidence opens the ledger.`,
      el,
      enter(dir = 1) {
        show(dir < 0 ? last : 0);
      },
      steps: () => [step, last],
      onNext: () => go(1),
      onPrev: () => go(-1),
      still: () => show(last),
      reading: {
        blocks: [
          { type: "text", text: `One install step failed ${runs} runs before any agent started. From ${first} to ${lastOut} 2026, ${bOk} of ${bAll} runs succeeded; ${runs} of the ${bFail} failures (${pct(runs, bFail)}) stopped at "${stepName}". From ${firstAfter} to ${lastDay}, ${aOk} of ${aAll} runs succeeded (${pct(aOk, aAll)}); new workflows also joined, so the two periods are not like-for-like. Source: gh aw logs, ${DATA.window.join(" to ")} UTC, snapshot ${DATA.snapshot}.` },
          table("Runs per day (gh aw logs)", ["Day", "Successful", "Failed", "Failed at CLI install"], D.map(d => [d[0], d[1], d[2], d[3]])),
        ],
      },
    };
  },
});
