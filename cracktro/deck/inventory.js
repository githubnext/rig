// Sixteen workflows on a 24-hour clock: when each wakes, what engine it runs, and the one that never ran
window.CracktroDeck.slide({
  id: "inventory",
  css: `
    .iv { display: grid; grid-template-rows: auto 1fr; gap: 30px; min-height: 0; }
    .iv-clock { position: relative; height: 110px; border-radius: 14px; background: #151b23c0; border: 1px solid #ffffff14; }
    .iv-clock .hr { position: absolute; bottom: 8px; font: 500 16px var(--mono); color: #6e7681; translate: -50% 0; }
    .iv-clock .tk { position: absolute; top: 0; bottom: 30px; width: 1px; background: #ffffff12; }
    .iv-clock .dt { position: absolute; top: calc(10px + var(--r) * 13px); width: 16px; height: 12px; border-radius: 6px; translate: -50% 0; background: var(--c); opacity: 0; transition: opacity .4s calc(var(--i) * 30ms); }
    .slide.active .iv-clock .dt { opacity: .9; }
    .iv-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; align-content: start; }
    .iv-t { display: grid; gap: 6px; padding: 14px 18px; border-radius: 14px; background: #151b23d0; border: 1px solid #ffffff14; border-top: 4px solid var(--c); opacity: 0; translate: 0 18px; transition: opacity .5s, translate .5s; transition-delay: calc(var(--i) * 45ms); }
    .slide.active .iv-t { opacity: 1; translate: 0 0; }
    .iv-t b { font: 700 22px/1.15 var(--sans); color: #f0f6fc; }
    .iv-t span { font: 500 17px/1.25 var(--mono); color: #9198a1; }
    .iv-t .n { font: 700 17px var(--mono); color: var(--c); }
    .iv-t.never { border-style: dashed; border-top-style: dashed; background: transparent; }
    .slide.active .iv-t.never { opacity: .75; }
    .iv-t.never .n { color: #ff7b72; }
    .iv-key { display: flex; gap: 26px; font: 500 19px/1 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .iv-key i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 9px; vertical-align: -1px; }
    @media (prefers-reduced-motion: reduce) { .iv-t, .iv-clock .dt { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table }) => {
    const C = { test: "#79c0ff", improve: "#d2a8ff", ops: "#e3b341" };
    // [key, short name, cluster, engine, trigger, usual start hour UTC (gh aw logs created_at), runs]
    const W = DATA.wf;
    const rows = [
      ["integration", "Skill Integration", "test", "copilot sdk", "daily", 2],
      ["pi", "Skill Integration · Pi", "test", "pi 1.5.2", "daily", 2],
      ["bench", "Decomposition Bench", "test", "copilot sdk", "daily", 12],
      ["summarizer", "File Summarizer", "test", "copilot sdk", "daily", 14],
      ["deepseek", "Skill Integration · DeepSeek", "test", "deepseek-harness", "daily", 15],
      ["sampler", "Sample Report", "test", "copilot sdk", "daily", 16],
      ["codex", "Skill Integration · Codex", "test", "codex 0.169.0", "daily", 20],
      ["gemini", "Skill Integration · Gemini", "test", "gemini 0.68.0", "manual only", null],
      ["header", "Header Updater", "improve", "copilot", "daily · skip if PR open", 2],
      ["miner", "ESLint Rule Miner", "improve", "copilot", "weekly · skip if PR open", 2],
      ["claude", "Claude Compat", "improve", "copilot", "daily · skip if PR open", 13],
      ["tasks", "Task Generator", "improve", "copilot", "daily · skip if PR open", 13],
      ["repair", "Action Failure Repair", "ops", "copilot", "every 2 hours", null],
      ["clusters", "Monthly PR Clusters", "ops", "copilot sdk", "daily at 09:00", 9],
      ["reviewer", "Matt Pocock Reviewer", "ops", "copilot", "ready for review · /matt", null],
      ["release", "Create Release", "ops", "copilot", "manual · admins", null],
    ].map(([k, nm, cl, eng, trig, hr], i) => ({ k, nm, cl, eng, trig, hr, i, runs: W[k] ? W[k].runs : 0, c: C[cl] }));
    const clock = h("div", { class: "iv-clock", "aria-hidden": "true" });
    for (let hr = 0; hr <= 24; hr += 3) {
      clock.append(h("div", { class: "tk", style: `left:${(100 * hr) / 24}%` }));
      if (hr < 24) clock.append(h("div", { class: "hr", style: `left:${(100 * hr) / 24}%` }, `${String(hr).padStart(2, "0")}:00`));
    }
    const row = {};
    rows.filter(r => r.hr != null).forEach(r => {
      const lane = (row[r.hr] = (row[r.hr] || 0) + 1) - 1;
      clock.append(h("div", { class: "dt", title: r.nm, style: `left:${(100 * (r.hr + 0.5)) / 24}%;--c:${r.c};--r:${lane};--i:${r.i}` }));
    });
    for (let k = 0; k < 12; k++) clock.append(h("div", { class: "dt", style: `left:${(100 * (2 * k + 0.5)) / 24}%;--c:${C.ops};--r:4;--i:${k};width:10px` }));
    const tiles = rows.map(r =>
      h("div", { class: "iv-t" + (r.runs ? "" : " never"), style: `--c:${r.c};--i:${r.i}` }, h("b", {}, r.nm), h("span", {}, `${r.trig} · ${r.eng}`), h("span", { class: "n" }, r.runs ? `${r.runs} runs` : "0 runs · never triggered"))
    );
    const el = h(
      "section",
      { class: "slide ct g-intro" },
      head("Inventory · .github/workflows", [em("Sixteen"), " workflows, fifteen ran"], "Eight test Rig, four improve it, four run the repo. Clock: usual start, UTC."),
      h(
        "div",
        { class: "iv" },
        h("div", { style: "display:grid;gap:12px" }, clock, h("div", { class: "iv-key", "aria-hidden": "true" }, h("span", {}, h("i", { style: `background:${C.test}` }), "tests Rig"), h("span", {}, h("i", { style: `background:${C.improve}` }), "improves Rig"), h("span", {}, h("i", { style: `background:${C.ops}` }), "runs the repo"))),
        h("div", { class: "iv-grid", role: "list", "aria-label": "The sixteen agentic workflows" }, tiles.map(t => (t.setAttribute("role", "listitem"), t)))
      ),
      measured()
    );
    return {
      id: "inventory",
      group: "intro",
      notes:
        "What: All sixteen agentic workflows in .github/workflows, grouped by what they do, with their trigger, engine and run count, and a 24-hour clock of when the scheduled ones usually start.\nWhy: It maps the fleet before we zoom in, and shows that four engines test the same skill while four workflows write changes back.\nWhen: End of the setting band. Measured: fifteen workflows ran in the window; Skill Integration · Gemini is manual-only and has no runs. Start hours are the usual created_at hour in gh aw logs; Action Failure Repair runs every two hours.",
      el,
      reading: { blocks: [table("The sixteen agentic workflows (trigger from frontmatter, runs from gh aw logs)", ["Workflow", "Role", "Trigger", "Engine", "Usual start (UTC)", "Runs"], rows.map(r => [r.nm, r.cl, r.trig, r.eng, r.hr == null ? "event-driven" : `${String(r.hr).padStart(2, "0")}:00`, r.runs]))] },
    };
  },
});
