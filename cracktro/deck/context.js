// A month, 506 agent runs, one small harness: four counters climb, then fifteen workflows rank by how often they ran
window.CracktroDeck.slide({
  id: "context",
  css: `
    .cx { display: grid; grid-template-columns: 560px 1fr; gap: 60px; min-height: 0; }
    .cx-kpis { display: grid; gap: 14px; align-content: start; }
    .cx-kpi { display: grid; gap: 4px; padding: 14px 26px; border-left: 4px solid var(--ac); background: #151b23c0; border-radius: 0 16px 16px 0; }
    .cx-kpi b { font: 800 64px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: #f0f6fc; font-variant-numeric: tabular-nums; }
    .cx-kpi span { font: 500 21px/1.2 var(--mono); color: #9198a1; letter-spacing: .06em; text-transform: uppercase; }
    .cx-bars { display: grid; gap: 7px; align-content: start; }
    .cx-bar { display: grid; grid-template-columns: 380px 1fr 70px; gap: 18px; align-items: center; font-size: 22px; color: #c9d1d9; }
    .cx-bar .nm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cx-bar .tr { height: 26px; border-radius: 6px; background: #ffffff08; overflow: hidden; }
    .cx-bar .tr i { display: block; height: 100%; width: var(--w); border-radius: 6px; background: var(--c); transform-origin: left; transform: scaleX(0); transition: transform .9s cubic-bezier(.2,.9,.2,1) calc(var(--i) * 45ms); }
    .slide.active .cx-bar .tr i { transform: scaleX(1); }
    .cx-bar .n { font: 600 22px var(--mono); color: #e6edf3; text-align: right; font-variant-numeric: tabular-nums; }
    .cx-key { display: flex; gap: 26px; margin-top: 12px; font: 500 19px/1 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .cx-key i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 9px; vertical-align: -1px; }
    @media (prefers-reduced-motion: reduce) { .cx-bar .tr i { transition: none; transform: scaleX(1); } }
  `,
  build: ({ h, head, em, DATA, measured, fmt, mtok, table }) => {
    const C = { test: "#79c0ff", improve: "#d2a8ff", ops: "#e3b341" };
    const cluster = { integration: "test", codex: "test", deepseek: "test", pi: "test", bench: "test", sampler: "test", summarizer: "test", claude: "improve", header: "improve", tasks: "improve", miner: "improve", repair: "ops", reviewer: "ops", clusters: "ops", release: "ops" };
    const rows = Object.entries(DATA.wf).map(([k, w]) => ({ k, ...w, c: C[cluster[k]] })).sort((a, b) => b.runs - a.runs);
    const max = rows[0].runs;
    const T = DATA.totals;
    const kpis = [
      [T.runs, "workflow runs", v => fmt(Math.round(v))],
      [T.hours, "hours of agent time", v => v.toFixed(1)],
      [T.tokens, "tokens", v => mtok(v)],
      [T.minutes, "Actions minutes", v => fmt(Math.round(v))],
    ].map(([v, label, f]) => ({ v, f, b: h("b", {}, f(v)), label }));
    const el = h(
      "section",
      { class: "slide ct g-intro" },
      head("Context · githubnext/rig", ["A month, ", em("506 agent runs"), ", one small harness"], "Rig builds typed agents in TypeScript. Fifteen agentic workflows ran against it: they test it, improve it and keep it running."),
      h(
        "div",
        { class: "cx" },
        h("div", { class: "cx-kpis" }, kpis.map(k => h("div", { class: "cx-kpi" }, k.b, h("span", {}, k.label)))),
        h(
          "div",
          { class: "cx-bars", role: "img", "aria-label": `Runs per workflow: ${rows.map(r => `${r.name} ${r.runs}`).join(", ")}.` },
          rows.map((r, i) => h("div", { class: "cx-bar", "aria-hidden": "true" }, h("span", { class: "nm" }, r.name.replace(/^(Daily )?Rig /, "").replace("Dynamic Workflow Compatibility", "Compat")), h("span", { class: "tr" }, h("i", { style: `--w:${(100 * r.runs) / max}%;--c:${r.c};--i:${i}` })), h("span", { class: "n" }, String(r.runs)))),
          h("div", { class: "cx-key", "aria-hidden": "true" }, h("span", {}, h("i", { style: `background:${C.test}` }), "tests Rig"), h("span", {}, h("i", { style: `background:${C.improve}` }), "improves Rig"), h("span", {}, h("i", { style: `background:${C.ops}` }), "runs the repo"))
        )
      ),
      measured()
    );
    let t0 = 0,
      done = false;
    const set = u => kpis.forEach(k => (k.b.textContent = k.f(k.v * (1 - (1 - u) ** 3))));
    return {
      id: "context",
      group: "intro",
      notes:
        "What: Four counters for the month and a ranking of the fifteen workflows that ran, coloured by what they do: test Rig, improve Rig or run the repository.\nWhy: The scale sets expectations: one repair loop ran 150 times, while the code-writing workflows ran a handful of times each.\nWhen: Open the setting with it. Measured: 506 runs, 55.8 agent hours, 40.5 million tokens and 3,608 Actions minutes from gh aw logs between November 8 and December 7, 2026.",
      el,
      enter() {
        t0 = 0;
        done = window.CracktroDeck.reducedMotion();
        set(window.CracktroDeck.reducedMotion() ? 1 : 0);
      },
      tick(t) {
        if (done) return;
        if (!t0) t0 = t;
        const u = Math.min(1, (t - t0) / 1400);
        set(u);
        done = u >= 1;
      },
      still() {
        done = true;
        set(1);
      },
      reading: { blocks: [table("Runs per workflow, November 8 to December 7, 2026 (gh aw logs)", ["Workflow", "Runs", "Successful", "Tokens"], rows.map(r => [r.name, r.runs, r.ok, r.tokens]))] },
    };
  },
});
