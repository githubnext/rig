// Sixteen workflows in three jobs, staged: the jobs, then how each starts, then the days each ran and the one empty lane
window.CracktroDeck.slide({
  id: "inventory",
  css: `
    .iv { display: grid; grid-template-columns: 772px 772px; gap: 0 76px; align-items: start; min-height: 0; margin-top: 8px; }
    .iv-lede { min-height: 2.8em; }
    .iv-col { display: grid; gap: 30px; align-content: start; }
    .iv-job { display: grid; gap: 4px; }
    .iv-job > header { display: grid; grid-template-columns: auto 1fr 300px; align-items: baseline; gap: 14px; padding-bottom: 8px; margin-bottom: 4px; border-bottom: 2px solid #ffffff26; }
    .iv-job > header b { font: 800 48px/1 var(--sans); color: #f0f6fc; }
    .iv-job > header > span:not(.iv-ax) { font: 600 25px/1.1 var(--sans); color: #c9d1d9; }
    .iv-ax { display: flex; justify-content: space-between; align-self: end; font: 500 16px/1 var(--mono); color: #9198a1; opacity: 0; transition: opacity .4s; }
    .iv-w { display: grid; grid-template-columns: 276px 166px 300px; align-items: center; gap: 0 16px; height: 40px; transition: opacity .4s; }
    .iv-w b { font: 500 21px/1.1 var(--sans); color: #c9d1d9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .4s, opacity .4s; }
    .iv-k { justify-self: start; padding: 2px 12px; border: 1.5px solid #8b949e; border-radius: 999px; font: 600 16px/1.3 var(--mono); color: #9198a1; opacity: 0; transition: opacity .4s calc(var(--i) * 30ms), color .4s, border-color .4s; }
    .iv-w.man .iv-k { border-style: dashed; color: #e6edf3; }
    .iv-d { position: relative; display: grid; grid-template-columns: repeat(30, 1fr); gap: 2px; height: 22px; }
    .iv-d em { position: absolute; left: 4px; top: 50%; translate: 0 -50%; padding: 0 6px; font: 600 14px/1 var(--mono); font-style: normal; color: #9198a1; background: #0d1117; opacity: 0; transition: opacity .4s 1s; }
    .iv:is([data-step="2"], [data-step="3"]) .iv-d em { opacity: 1; }
    .iv-d i { border-radius: 2px; border: 1px solid #8b949e55; opacity: 0; transition: opacity .25s calc(var(--d) * 28ms), background .25s calc(var(--d) * 28ms); }
    .iv-d i.on { background: #8b949e; border-color: transparent; }
    .iv:not([data-step="0"]) .iv-k { opacity: 1; }
    .iv:is([data-step="2"], [data-step="3"]) .iv-ax, .iv:is([data-step="2"], [data-step="3"]) .iv-d i { opacity: 1; }
    .iv:is([data-step="2"], [data-step="3"]) .iv-w:not(.idle) .iv-d i { opacity: .55; }
    .iv[data-step="3"] .iv-w:not(.man) .iv-d i { opacity: .25; }
    .iv[data-step="3"] .iv-w:not(.man) .iv-d em { opacity: .45; }
    .iv[data-step="3"] .iv-w:not(.man) b, .iv[data-step="3"] .iv-w:not(.man) .iv-k { opacity: .45; }
    .iv[data-step="3"] .iv-w.idle b, .iv[data-step="3"] .iv-w.idle .iv-k { color: var(--ac); font-weight: 700; border-color: var(--ac); }
    .iv-w.idle .iv-d { border-radius: 3px; outline: 2px dashed transparent; outline-offset: -1px; transition: outline-color .4s; }
    .iv-w.idle .iv-d i { visibility: hidden; }
    .iv[data-step="2"] .iv-w.idle .iv-d i { visibility: visible; }
    .iv[data-step="3"] .iv-w.idle .iv-d { outline-color: var(--ac); }
    .iv-call { position: relative; display: grid; gap: 6px; margin-top: -14px; padding: 14px 22px; border-left: 4px solid var(--ac); background: #0d1117cc; opacity: 0; translate: 0 -10px; transition: opacity .5s .5s, translate .5s .5s; }
    .ct .iv .iv-call:not(.on) { opacity: 0; }
    .iv-call.on { opacity: 1; translate: 0 0; }
    .iv-call-h { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .iv-call b { font: 700 26px/1.2 var(--sans); color: var(--ac); }
    .iv-call span { font: 500 21px/1.35 var(--sans); color: #e6edf3; }
    @media (prefers-reduced-motion: reduce) { .iv-ax, .iv-w, .iv-w b, .iv-k, .iv-d i, .iv-call { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps }) => {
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
    ].map(([k, nm, cl, eng, trig, hr], i) => ({ k, nm, cl, eng, trig, hr, i, runs: W[k] ? W[k].runs : 0 }))
      .map(r => ({ ...r, kind: /^manual/.test(r.trig) ? "manual" : /^ready/.test(r.trig) ? "event" : "schedule", chip: (/^manual/.test(r.trig) ? "manual" : /^ready/.test(r.trig) ? "PR events" : /^every/.test(r.trig) ? "every 2 h" : /^weekly/.test(r.trig) ? "weekly" : "daily") + (/skip if PR open/.test(r.trig) ? " · gated" : "") }));
    const T = DATA.totals;
    const idle = rows.filter(r => !r.runs);
    const ran = rows.length - idle.length;
    const total = rows.reduce((a, r) => a + r.runs, 0);
    const count = cl => rows.filter(r => r.cl === cl).length;
    const hour = r => (r.hr == null ? "event-driven" : `${String(r.hr).padStart(2, "0")}:00`);
    const [gem] = idle;
    const rel = rows.find(r => r.k === "release");
    const kinds = k => rows.filter(r => r.kind === k).length;
    const auto = rows.filter(r => r.kind !== "manual");
    const ndays = DATA.daily.length;
    const active = r => (W[r.k] && W[r.k].days ? [...W[r.k].days].map(c => c !== ".") : Array(ndays).fill(false));
    const added = { repair: "added 11-24" };
    const lane = r => h("span", { class: "iv-d", "aria-hidden": "true" }, active(r).map((on, d) => h("i", { class: on ? "on" : "", style: `--d:${d}` })), added[r.k] ? h("em", {}, added[r.k]) : null);
    const job = cl =>
      h("div", { class: "iv-job", role: "list", "aria-label": `${count(cl)} workflows ${JOB[cl]}` },
        h("header", {}, h("b", {}, String(count(cl))), h("span", {}, JOB[cl]), h("span", { class: "iv-ax", "aria-hidden": "true" }, h("span", {}, DATA.window[0].slice(5)), h("span", {}, DATA.window[1].slice(5)))),
        rows.filter(r => r.cl === cl).map(r =>
          h("div", { class: "iv-w" + (r.kind === "manual" ? " man" : "") + (r.runs ? "" : " idle"), role: "listitem", "aria-label": `${r.nm}: ${r.chip}, ${r.runs} runs on ${active(r).filter(Boolean).length} of ${ndays} days`, style: `--i:${r.i}` },
            h("b", {}, r.nm), h("span", { class: "iv-k" }, r.chip), lane(r))));
    const ev = window.CracktroDeck.evidence({
      kind: "yaml", title: "Skill Integration · Gemini: manual dispatch only",
      file: ".github/workflows/rig-skill-integration-gemini.md", first: 1,
      lines: ["---", "name: Rig Skill Integration - Gemini", "description: Test Rig's headless Gemini CLI adapter with three typed judges.", "intent: Detect regressions in typed Rig judgments through the Gemini CLI.", "on:", "  workflow_dispatch:"],
      mark: [5, 6], note: "Its only trigger is workflow_dispatch: no schedule or repository event starts it, so it runs only when someone dispatches it by hand.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration-gemini.md?plain=1#L1-L6",
    });
    const call = h("div", { class: "iv-call", "data-at": "3" },
      h("div", { class: "iv-call-h" }, h("b", {}, "Waiting for a person"), ev),
      h("span", {}, `Its only trigger is a manual dispatch; nobody sent one. ${rel.nm} is manual too and ran ${rel.runs} times.`));
    const grid = h("div", { class: "iv" }, h("div", { class: "iv-col" }, job("improve"), job("ops")), h("div", { class: "iv-col" }, job("test"), call));
    const lede = h("p", { class: "ct-lede iv-lede" });
    const ledes = [
      `${T.defined} agentic workflows in .github/workflows, grouped by job: ${count("improve")} improve Rig, ${count("ops")} run the repository, ${count("test")} test Rig.`,
      `How each one starts: ${kinds("schedule")} on a schedule, ${kinds("event")} on pull-request events, ${kinds("manual")} only when a person dispatches them.`,
      `Each square is a day with at least one run, whatever its outcome: all ${auto.length} self-starting workflows fired, ${total} runs in all.`,
      "The one workflow that never ran is a button nobody pressed: idle here means not asked, not broken.",
    ];
    const header = head("Inventory · .github/workflows", [`${T.ran} of ${T.defined} workflows ran; `, em("nobody started the 16th")], ledes[0]);
    header.querySelector(".ct-lede").replaceWith(lede);
    const describe = i => [...ledes.slice(0, i + 1), i > 2 ? `${gem.nm} is the exception: 0 runs, manual only and never dispatched; ${rel.nm} is manual too and was dispatched ${rel.runs} times.` : ""].filter(Boolean).join(" ");
    const st = steps(grid, 3, i => {
      lede.textContent = ledes[i];
      grid.setAttribute("aria-label", describe(i));
    });
    grid.setAttribute("role", "group");
    const el = h("section", { class: "slide ct g-intro" }, header, grid, measured());
    return {
      id: "inventory",
      group: "intro",
      notes:
        `What: All ${T.defined} agentic workflows in .github/workflows, grouped by what they do: ${count("test")} test Rig, ${count("improve")} improve it, ${count("ops")} run the repository. Chips show each trigger from frontmatter; each lane has one square per day of the window, filled when the workflow started at least one run that day, whatever the outcome, so it says nothing about success (the outage slide gives success rates). Empty squares on a scheduled lane are days without a run: Action Failure Repair was added on 11-24, and the four gated workflows (skip-if-match in frontmatter) skip while their own PR is open; gh aw logs does not say why each other gap occurred. Run counts per workflow are in the reading table.\nWhy: It maps the fleet before we zoom in, and shows that five engines are set up to run the same skill test (four ran) while four workflows write changes back.\nWhen: End of the setting band. Press → three times: how each workflow starts; the day lanes fill in muted grey (every self-starting workflow fired); then the two manual workflows stay lit and the one empty lane is outlined and called out. Measured: ${T.ran} of ${T.defined} workflows ran (${total} runs, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}); ${gem.nm} is manual-only and was never dispatched; ${rel.nm} is manual too and was dispatched ${rel.runs} times. Triggers, engines and usual start hours (created_at hour in gh aw logs) are in the reading table; Action Failure Repair runs every two hours.`,
      el,
      describe: i => describe(i),
      enter: st.enter,
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      reading: {
        blocks: [
          { type: "text", text: `${T.defined} agentic workflows are defined; ${T.ran} ran between ${DATA.window[0]} and ${DATA.window[1]} (snapshot ${DATA.snapshot}), ${total} runs in all, counted whatever their outcome. ${count("test")} test Rig, ${count("improve")} improve it and ${count("ops")} run the repository. The one idle workflow, ${gem.nm}, is ${gem.trig} and was never dispatched; ${rel.nm} is also manual and was dispatched ${rel.runs} times.` },
          table("The sixteen agentic workflows (trigger and engine from frontmatter, runs from gh aw logs)", ["Workflow", "Job", "Trigger", "Engine", "Usual start (UTC)", "Runs"], rows.map(r => [r.nm, JOB[r.cl], r.trig, r.eng, hour(r), r.runs])),
        ],
      },
    };
  },
});
