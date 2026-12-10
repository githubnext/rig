// Sixteen workflows in three jobs, staged: the jobs, then a month of runs, then the one workflow that never ran
window.CracktroDeck.slide({
  id: "inventory",
  css: `
    .iv { display: grid; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: auto auto auto; gap: 22px 28px; align-items: start; min-height: 0; }
    .iv-job:first-child { grid-row: 1 / 3; }
    .iv-job { display: grid; gap: 8px; }
    .iv-job > header { display: flex; align-items: baseline; gap: 14px; padding-bottom: 10px; border-bottom: 3px solid var(--c); }
    .iv-job > header b { font: 800 56px/1 var(--sans); color: var(--c); }
    .iv-job > header span { font: 600 26px/1.1 var(--sans); color: #f0f6fc; }
    .iv-w { position: relative; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; height: 50px; padding: 0 16px; border-radius: 10px; background: #151b23d0; border: 1px solid #ffffff14; overflow: hidden; transition: opacity .4s, border-color .4s; }
    .iv-w::before { content: ""; position: absolute; inset: 0 auto 0 0; width: calc(var(--f) * 100%); background: var(--c); opacity: 0; transition: opacity .5s calc(var(--i) * 35ms); }
    .iv-w b { position: relative; align-self: center; font: 600 21px/1.1 var(--sans); color: #e6edf3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .iv-w .n { position: relative; align-self: center; font: 700 21px var(--mono); color: #f0f6fc; opacity: 0; transition: opacity .4s calc(var(--i) * 35ms); }
    .iv[data-step="1"] .iv-w::before, .iv[data-step="2"] .iv-w::before { opacity: .32; }
    .iv[data-step="1"] .iv-w .n, .iv[data-step="2"] .iv-w .n { opacity: 1; }
    .iv:not([data-step="0"]) .iv-w.idle { background: transparent; border: 2px dashed #6e7681; }
    .iv-w.idle .n { color: #9198a1; }
    .iv[data-step="2"] .iv-w:not(.idle) { opacity: .35; }
    .iv[data-step="2"] .iv-w.idle { border-color: #ff7b72; }
    .iv[data-step="2"] .iv-w.idle b, .iv[data-step="2"] .iv-w.idle .n { color: #ff7b72; }
    .iv-call { grid-column: 2 / 4; grid-row: 2; align-self: end; display: grid; gap: 8px; padding: 22px 26px; border-radius: 14px; border: 2px solid #ff7b72; background: #2d1214d0; opacity: 0; translate: 0 14px; transition: opacity .5s, translate .5s; }
    .ct .iv .iv-call:not(.on), .ct .iv .iv-tot:not(.on) { opacity: 0; }
    .iv-call.on { opacity: 1; translate: 0 0; }
    .iv-call b { font: 700 30px/1.2 var(--sans); color: #ffa198; }
    .iv-call span { font: 500 22px/1.35 var(--sans); color: #e6edf3; }
    .iv-tot { grid-column: 1 / 4; grid-row: 3; padding-top: 12px; font: 500 21px/1.3 var(--mono); color: #9198a1; opacity: 0; transition: opacity .4s; }
    .iv-tot.on { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .iv-w, .iv-w::before, .iv-w .n, .iv-call, .iv-tot { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps }) => {
    const C = { test: "#79c0ff", improve: "#d2a8ff", ops: "#e3b341" };
    const JOB = { test: "test Rig", improve: "improve Rig", ops: "run the repo" };
    // [key, short name, job, engine, trigger, usual start hour UTC (gh aw logs created_at)]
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
    const T = DATA.totals;
    const idle = rows.filter(r => !r.runs);
    const ran = rows.length - idle.length;
    const total = rows.reduce((a, r) => a + r.runs, 0);
    const max = Math.max(...rows.map(r => r.runs));
    const count = cl => rows.filter(r => r.cl === cl).length;
    const hour = r => (r.hr == null ? "event-driven" : `${String(r.hr).padStart(2, "0")}:00`);
    const [gem] = idle;
    const cols = Object.keys(C).map(cl =>
      h("div", { class: "iv-job", role: "list", "aria-label": `${count(cl)} workflows ${JOB[cl]}`, style: `--c:${C[cl]}` },
        h("header", {}, h("b", {}, String(count(cl))), h("span", {}, JOB[cl])),
        rows.filter(r => r.cl === cl).map(r =>
          h("div", { class: "iv-w" + (r.runs ? "" : " idle"), role: "listitem", style: `--c:${r.c};--f:${r.runs / max};--i:${r.i}` },
            h("b", {}, r.nm), h("span", { class: "n" }, r.runs ? String(r.runs) : "0 runs")))));
    const call = h("div", { class: "iv-call", "data-at": "2" },
      h("b", {}, `${gem.nm}: 0 runs`),
      h("span", {}, `The only workflow that never ran. It is ${gem.trig}, so nothing in the window started it; the other ${ran} run on schedules or repository events.`));
    const tot = h("div", { class: "iv-tot", "data-at": "1" }, `Bar length = runs in the window (longest: Action Failure Repair, ${max}). ${ran} of ${rows.length} ran, ${total} runs in all.`);
    const grid = h("div", { class: "iv" }, ...cols, call, tot);
    const lede = h("p", { class: "ct-lede" });
    const ledes = [
      `${T.defined} agentic workflows in .github/workflows, grouped by job: ${count("test")} test Rig, ${count("improve")} improve it, ${count("ops")} run the repository.`,
      `${ran} of the ${T.defined} ran in the month, ${total} runs in all; bars show each workflow's run count.`,
      `One sat idle: ${gem.nm}, ${gem.trig}, was never started.`,
    ];
    const header = head("Inventory · .github/workflows", [em(`${T.ran} of ${T.defined}`), " workflows ran; only one sat idle"], ledes[0]);
    header.querySelector(".ct-lede").replaceWith(lede);
    const describe = i => ledes.slice(0, i + 1).join(" ");
    const st = steps(grid, 2, i => {
      lede.textContent = ledes[i];
      grid.setAttribute("aria-label", describe(i));
    });
    grid.setAttribute("role", "group");
    const el = h("section", { class: "slide ct g-intro" }, header, grid, measured());
    return {
      id: "inventory",
      group: "intro",
      notes:
        `What: All ${T.defined} agentic workflows in .github/workflows, grouped by what they do: ${count("test")} test Rig, ${count("improve")} improve it, ${count("ops")} run the repository. Bars are run counts in the window.\nWhy: It maps the fleet before we zoom in, and shows that four engines test the same skill while four workflows write changes back.\nWhen: End of the setting band. Press → twice: first the run counts, then the idle workflow. Measured: ${T.ran} of ${T.defined} workflows ran (${total} runs, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}); ${gem.nm} is manual-only and has no runs. Triggers, engines and usual start hours (created_at hour in gh aw logs) are in the reading table; Action Failure Repair runs every two hours.`,
      el,
      describe: i => describe(i),
      enter: st.enter,
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      reading: {
        blocks: [
          { type: "text", text: `${T.defined} agentic workflows are defined; ${T.ran} ran between ${DATA.window[0]} and ${DATA.window[1]} (snapshot ${DATA.snapshot}), ${total} runs in all. ${count("test")} test Rig, ${count("improve")} improve it and ${count("ops")} run the repository. The one idle workflow, ${gem.nm}, is ${gem.trig} and was never dispatched.` },
          table("The sixteen agentic workflows (trigger and engine from frontmatter, runs from gh aw logs)", ["Workflow", "Job", "Trigger", "Engine", "Usual start (UTC)", "Runs"], rows.map(r => [r.nm, JOB[r.cl], r.trig, r.eng, hour(r), r.runs])),
        ],
      },
    };
  },
});
