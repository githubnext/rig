// 2% of runs, 69% of tokens: two 100% bars share one scale; the task generator's 12-run sliver of the fleet's runs fans out into 69% of its tokens, then the four merged PRs and 21 samples those tokens bought
window.CracktroDeck.slide({
  id: "task-generator",
  css: `
    .tg { position: relative; display: grid; grid-template-rows: auto auto 1fr; gap: 6px; min-height: 0; }
    .tg-svg { width: 100%; height: auto; overflow: visible; }
    .tg-svg text { font-variant-numeric: tabular-nums; }
    .tg-row { font: 500 20px var(--mono); letter-spacing: .1em; fill: #9198a1; text-transform: uppercase; }
    .tg-tot { font: 800 52px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: #f0f6fc; }
    .tg-frame { fill: none; stroke: #30363d; stroke-width: 2; }
    .tg-seg { transform-box: fill-box; transition: transform .9s cubic-bezier(.3,0,.2,1); }
    .tg-seg.a { fill: var(--ac); transform-origin: left; }
    .tg-seg.o { fill: #484f58; transform-origin: right; }
    .tg-run.a { fill: var(--ac); }
    .tg-run.o { fill: #484f58; }
    .tg-in { font: 700 30px var(--sans); fill: #0d1117; }
    .tg-in.o { fill: #e6edf3; font-weight: 500; }
    .tg-big { font: 800 64px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: #0d1117; }
    .tg-call { font: 600 28px var(--sans); fill: var(--ac); }
    .tg-rib { transition: opacity .6s .55s; }
    .tg-rib.a { fill: var(--ac); }
    .tg-rib.o { fill: #484f58; }
    .tg-fade { transition: opacity .45s .7s; }
    .tg[data-step="0"] .tg-seg { transform: scaleX(0); }
    .tg[data-step="0"] .tg-rib, .tg[data-step="0"] .tg-fade { opacity: 0; }
    .tg:not([data-step="0"]) .tg-rib.a { opacity: .28; }
    .tg:not([data-step="0"]) .tg-rib.o { opacity: .22; }
    .tg-q { font: 500 28px var(--sans); fill: #9198a1; transition: opacity .3s; }
    .tg:not([data-step="0"]) .tg-q { opacity: 0; visibility: hidden; }
    .tg-buy { display: grid; grid-template-columns: 230px auto 1fr; align-items: center; gap: 0 20px; padding-top: 18px; transition: opacity .45s, transform .45s; }
    .tg:not([data-step="2"]) .tg-buy { opacity: 0; transform: translateY(14px); visibility: hidden; }
    .tg-buy > .tg-lab { font: 500 20px/1.3 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: #c9d1d9; }
    .tg-prs { display: flex; gap: 22px; align-items: flex-start; }
    .tg-pr { display: grid; gap: 8px; justify-items: start; }
    .tg-pr .u { display: grid; grid-template-columns: repeat(3, 30px); gap: 6px; height: 66px; align-content: end; }
    .tg-pr .u i { width: 30px; height: 30px; border-radius: 6px; background: var(--ac); opacity: 0; transform: scale(.4); transition: opacity .3s calc(.3s + var(--i) * 40ms), transform .3s calc(.3s + var(--i) * 40ms); }
    .tg[data-step="2"] .tg-pr .u i { opacity: 1; transform: none; }
    .tg-pr span { font: 600 22px/1.2 var(--mono); color: #e6edf3; }
    .tg-pr.open .u { grid-template-columns: 102px; }
    .tg-pr.open .u b { display: grid; place-items: center; height: 66px; border: 3px dashed #9198a1; border-radius: 8px; font: 600 20px var(--mono); color: #9198a1; }
    .tg-sum b { display: block; font: 800 60px/1.05 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: var(--ac); font-variant-numeric: tabular-nums; }
    .tg-sum span { display: block; margin-top: 6px; font: 500 26px/1.3 var(--sans); color: #c9d1d9; }
    .tg-sum small { display: block; margin-top: 10px; font: 600 26px/1.3 var(--sans); color: #e6edf3; }
    .tg-sum small em { font-style: normal; color: var(--ac); }
    .tg-foot { position: absolute; right: 0; bottom: -86px; display: flex; gap: 26px; align-items: center; font: 500 22px/1.4 var(--sans); color: #e6edf3; }
    .tg-proof { display: inline-flex; gap: 10px; align-items: center; }
    .tg-proof .cr-evb, .tg-proof .evb { position: static; flex: none; }
    .tg-blank { display: inline-block; border-bottom: 6px dashed transparent; transition: color .45s .55s, border-color .3s; }
    .ct[data-step="0"] .tg-blank { color: transparent; border-bottom-color: var(--ac); }
    .tg-per { font: 500 26px var(--sans); fill: #e6edf3; }
    .tg-per tspan.n { font-weight: 700; fill: var(--ac); }
    .tg-per.tg-fade { transition-delay: 1.1s; }
    @media (prefers-reduced-motion: reduce) { .tg-seg, .tg-rib, .tg-fade, .tg-q, .tg-buy, .tg-pr .u i, .tg-blank { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx, mtok, pct, fmt }) => {
    const { s, evidence } = window.CracktroDeck;
    const w = DATA.wf.tasks, T = DATA.totals;
    const others = Object.keys(DATA.wf).length - 1;
    const oRuns = T.runs - w.runs, oTok = T.tokens - w.tokens;
    if (w.perPr.reduce((a, [, n]) => a + n, 0) !== w.samples) throw new Error("task-generator: samples per PR must sum to samples");
    const X = 250, BW = 1390, R1 = 52, H1 = 60, R2 = 262, H2 = 100;
    const xr = X + (BW * w.runs) / T.runs, xt = X + (BW * w.tokens) / T.tokens;
    const shares = window.CracktroMeasurements.create({
      kind: "measured",
      snapshot: DATA.snapshot,
      window: `${DATA.window.join(" to ")} UTC · gh aw logs`,
      metrics: [
        { label: `Task generator runs (${fmt(w.runs)} of ${fmt(T.runs)})`, value: 100 * w.runs / T.runs, unit: "%", digits: 0 },
        { label: `Task generator tokens (${fmt(w.tokens)} of ${fmt(T.tokens)})`, value: 100 * w.tokens / T.tokens, unit: "%", digits: 0 },
      ],
    });
    const [[, runShare], [, tokShare]] = shares.rows;
    const perT = w.tokens / w.runs, perO = oTok / oRuns;
    const svg = s("svg", { class: "tg-svg", viewBox: "0 0 1640 380", "aria-hidden": "true" },
      s("text", { class: "tg-row", x: 0, y: R1 + 4 }, "Runs"),
      s("text", { class: "tg-tot", x: 0, y: R1 + 70 }, fmt(T.runs)),
      s("text", { class: "tg-row", x: 0, y: R2 + 22 }, "Tokens"),
      s("text", { class: "tg-tot", x: 0, y: R2 + 90 }, mtok(T.tokens)),
      s("polygon", { class: "tg-rib a", points: `${X},${R1 + H1} ${xr},${R1 + H1} ${xt},${R2} ${X},${R2}` }),
      s("polygon", { class: "tg-rib o", points: `${xr},${R1 + H1} ${X + BW},${R1 + H1} ${X + BW},${R2} ${xt},${R2}` }),
      s("rect", { class: "tg-run a", x: X, y: R1, width: xr - X, height: H1 }),
      s("rect", { class: "tg-run o", x: xr + 3, y: R1, width: X + BW - xr - 3, height: H1 }),
      s("text", { class: "tg-call", x: X, y: R1 - 16 }, `Task generator: ${w.runs} of ${fmt(T.runs)} runs · ${runShare}`),
      s("text", { class: "tg-in o", x: X + BW - 24, y: R1 + 41, "text-anchor": "end" }, `the other ${others} workflows: ${fmt(oRuns)} runs`),
      s("rect", { class: "tg-frame", x: X, y: R2, width: BW, height: H2, rx: 4 }),
      s("text", { class: "tg-q", x: X + BW / 2, y: R2 + 60, "text-anchor": "middle" }, `same 30 days, same ${T.ran} workflows`),
      s("rect", { class: "tg-seg a", x: X, y: R2, width: xt - X, height: H2 }),
      s("rect", { class: "tg-seg o", x: xt + 3, y: R2, width: X + BW - xt - 3, height: H2 }),
      s("text", { class: "tg-big tg-fade", x: X + 26, y: R2 + 73 }, tokShare),
      s("text", { class: "tg-in tg-fade", x: X + 170, y: R2 + 62 }, `task generator: ${mtok(w.tokens)} of ${mtok(T.tokens)}`),
      s("text", { class: "tg-in o tg-fade", x: X + BW - 24, y: R2 + 62, "text-anchor": "end" }, `others: ${mtok(oTok)} · ${pct(oTok, T.tokens)}`),
      s("text", { class: "tg-per tg-fade", x: X + BW - 24, y: R1 + H1 + 104, "text-anchor": "end" }, "mean tokens per run: ", s("tspan", { class: "n" }, `${mtok(perT)} vs ${Math.round(perO / 1e3)}K`), ` · ≈ ${Math.round(perT / perO)}× the rest`)
    );
    const prs = h("div", { class: "tg-prs" },
      w.perPr.map(([pr, n], p) => h("div", { class: "tg-pr" }, h("div", { class: "u" }, Array.from({ length: n }, (_, k) => h("i", { style: `--i:${p * 6 + k}` }))), h("span", {}, `${pr} · ${n}`))),
      h("div", { class: "tg-pr open" }, h("div", { class: "u" }, h("b", {}, "open")), h("span", {}, w.open))
    );
    const buy = h("div", { class: "tg-buy" },
      h("div", { class: "tg-lab" }, "What it", h("br"), "bought"),
      prs,
      h("div", { class: "tg-sum" }, h("b", {}, `${w.samples} samples`), h("span", {}, `merged in ${w.merged} of its ${w.prs} draft PRs; ${w.open} still open`), h("small", {}, `${mtok(w.tokens)} ÷ ${w.samples} ≈ `, h("em", {}, `${mtok(w.tokens / w.samples)} tokens per merged sample`), ` (all ${w.runs} runs)`))
    );
    const ev = (cfg, label) => {
      const b = evidence(cfg);
      b.setAttribute("aria-label", `Show evidence: ${label}`);
      return h("span", { class: "tg-proof" }, label, b);
    };
    const foot = h("div", { class: "tg-foot" },
      ev({ kind: "markdown", title: "Fleet refresh plan: the token baseline", file: "cracktro/refresh/aw-fleet.md", first: 67, lines: ["Baseline (snapshot 2026-12-08):", "", "| Figure | Value |", "|---|---|", "| runs / successful | 506 / 209 |", "| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |", "| outage runs (Install GitHub Copilot CLI) | 90 |", "| adoption items / accepted / human-verified / rejected / pending | 85 / 31 / 21 / 33 / 15 |", "| Task Generator tokens | 28,082,202 in 12 runs |"], mark: [71, 72, 75], note: "gh aw logs, 2026-11-08 to 2026-12-07: 506 runs of 15 workflows used 40,473,487 tokens; the Task Generator's 12 runs used 28,082,202 of them. Its mean run used about 2.34M tokens, about 93 times the 25K mean of the other 494 runs.", href: "https://github.com/githubnext/rig/blob/6f33177b09f705a1a0dbe47bf098d2c4588f378d/cracktro/refresh/aw-fleet.md?plain=1#L67-L75" }, "Token baseline"),
      ev({ kind: "markdown", title: "Task generator: the daily job", file: ".github/workflows/daily-rig-task-generator.md", first: 52, lines: ["## Task", "", "You are an agentic harness evaluator. Each day you:", "", "1. Select up to 10 tasks from an unpublished backlog and gaps in the sample catalog.", "2. Expand each task into a rig sample markdown file using the `rig-expander` subagent.", "3. Typecheck each generated program.", "4. Create a draft PR adding only passing, novel samples and refreshing `skills/rig/samples.md`.", "5. Create an analysis issue summarizing generation results and rig API improvement opportunities."], mark: [56, 57, 58, 59], note: "Up to ten tasks a day, each expanded by a subagent and typechecked; only passing, novel samples go in the PR. That expansion is where the tokens go.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-task-generator.md?plain=1#L52-L60" }, "The daily job"),
      ev({ kind: "yaml", title: "Task generator: a PR of samples, a backlog that survives runs", file: ".github/workflows/daily-rig-task-generator.md", first: 27, lines: ["tools:", "  github:", "    mode: gh-proxy", "    toolsets: [default]", "  bash: [\"*\"]", "  edit:", "  cache-memory: true", "network:", "  allowed: [defaults, github, node]", "safe-outputs:", "  create-pull-request:", "    title-prefix: \"[rig-tasks] \"", "    labels: [automation, ai-agent]", "    draft: true", "    reviewers: [copilot]", "    allowed-files:", "      - \"skills/rig/samples/*.md\"", "      - \"skills/rig/samples.md\""], mark: [33, 40, 41, 43, 44], note: "cache-memory keeps the task pool between runs; each PR is a draft that may add only sample files and the catalog, with Copilot as reviewer.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-task-generator.md?plain=1#L27-L44" }, "Draft PR rules")
    );
    const body = h("div", { class: "tg", role: "img" }, svg, buy, foot);
    const ARIA = [
      `Two 100% bars on one scale for the fleet's 30 days. Runs: ${fmt(T.runs)} runs of ${T.ran} workflows; the task generator's ${w.runs} runs are a ${runShare} sliver at the left, the other ${others} workflows ran ${fmt(oRuns)}. The tokens bar below is still empty.`,
      `The tokens bar fills: of ${fmt(T.tokens)} tokens, the task generator used ${fmt(w.tokens)}, ${tokShare}; the other ${others} workflows used ${fmt(oTok)}, ${pct(oTok, T.tokens)}. A ribbon fans the ${runShare} run sliver out to the ${tokShare} token share. Mean tokens per run: ${mtok(perT)} for the task generator against ${Math.round(perO / 1e3)}K for the rest, about ${Math.round(perT / perO)} times.`,
      `Those tokens bought ${w.samples} merged samples: ${w.perPr.map(([pr, n]) => `${pr} with ${n}`).join(", ")}; ${w.merged} of ${w.prs} draft PRs merged and ${w.open} is still open. ${mtok(w.tokens)} tokens divided by ${w.samples} merged samples is about ${mtok(w.tokens / w.samples)} per sample, counting all ${w.runs} runs.`,
    ];
    const el = h(
      "section",
      { class: "slide ct g-improve" },
      head("Daily Rig Task Generator", [em(`${runShare} of runs`), " spent ", h("span", { class: "tg-blank" }, tokShare), " of the fleet's tokens"], "Each bar is the whole fleet's month; the accent is the task generator."),
      body,
      measured()
    );
    const st = window.CracktroDeck.reveal(el, 2, {
      figure: { el: body, labels: ARIA },
      onStep(i, total, { instant }) {
        body.dataset.step = String(i);
        if (!instant && i && body.closest(".active")) sfx(i === total ? "chime" : "tick");
      },
    });
    return {
      id: "task-generator",
      group: "improve",
      notes: `What: The heading leaves the token share blank. Two bars on one scale, each the fleet's whole month. Runs first: the task generator's ${w.runs} of ${fmt(T.runs)} runs are a ${runShare} sliver. → fills the tokens bar and the blank: that sliver fans out to ${tokShare} of ${mtok(T.tokens)} tokens, and a mean run costs about ${Math.round(perT / perO)} runs of the rest. → shows what it bought: ${w.samples} samples in ${w.merged} merged PRs, ${w.open} still open.\nWhy: Cost concentrates in one workflow because each run expands up to ten tasks through a subagent and typechecks them. ${mtok(w.tokens / w.samples)} per merged sample is all ${w.runs} runs' tokens divided by ${w.samples} samples, not a per-sample measurement; the per-run means (about 2.34M vs 25K, about 93 times) are means, not a distribution.\nWhen: After the header chain in the "Rig improves itself" band; its PRs merged, so the open question is price, not acceptance. Measured: ${fmt(w.tokens)} of ${fmt(T.tokens)} tokens, ${w.runs} of ${fmt(T.runs)} runs, ${w.merged} of ${w.prs} PRs merged (gh aw logs, November 8 to December 7, 2026, snapshot December 8).`,
      el,
      ...st,
      enter(dir) { st.enter(window.CracktroDeck.reducedMotion() ? -1 : dir); },
      reading: {
        blocks: [
          ...shares.reading.blocks,
          { type: "text", text: `The other ${others} workflows ran ${fmt(oRuns)} times on ${fmt(oTok)} tokens. ${w.merged} of the task generator's ${w.prs} draft PRs merged, adding ${w.samples} samples; ${w.open} was still open. Counting all ${w.runs} runs, that averages about ${mtok(w.tokens / w.samples)} tokens per merged sample.` },
          table("Merged sample PRs (gh aw logs adoption)", ["PR", "Samples"], w.perPr),
        ],
      },
    };
  },
});
