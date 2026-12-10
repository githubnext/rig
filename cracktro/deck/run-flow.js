// Models vote; code judges the test: one Rig Skill Integration run split into what models say and what code decides
window.CracktroDeck.slide({
  id: "run-flow",
  css: `
    .ct.g-selftest.rf-slide { --ac: #79c0ff; }
    body.light .ct.g-selftest.rf-slide { --ac: #0969da; }
    .rf { display: grid; gap: 10px; min-height: 0; margin-top: 0; }
    .rf .fm-svg { display: block; width: 100%; height: auto; overflow: visible; --c: var(--ac); }
    .rf .zone { fill: #8b949e0d; stroke: #8b949e59; stroke-width: 1.5; stroke-dasharray: 6 6; transition: fill .45s, stroke .45s; }
    .rf .zt { font: 600 19px var(--mono); fill: #9198a1; letter-spacing: .08em; transition: fill .45s; }
    .rf[data-rs="4"] .zone.code, .rf[data-rs="5"] .zone.code { fill: #79c0ff12; stroke: var(--ac); stroke-dasharray: none; }
    .rf[data-rs="4"] .zt.code, .rf[data-rs="5"] .zt.code { fill: var(--ac); }
    .rf .nl { font: 600 24px var(--sans); fill: #e6edf3; text-anchor: middle; }
    .rf .ns { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rf .nl.hot { fill: var(--ac); }
    .rf .fm-out { opacity: 1; }
    .rf .fm-out rect:not(.fm-halo) { stroke: #9198a1; filter: none; }
    .rf .fm-out.hot rect:not(.fm-halo) { stroke: var(--ac); filter: drop-shadow(0 0 12px var(--ac)); }
    .rf .jp rect { fill: #0d1117; stroke: #9198a1; stroke-width: 2; }
    .rf .jp text { font: 600 21px var(--sans); fill: #e6edf3; text-anchor: middle; }
    .rf .w { fill: none; stroke: #8b949e; stroke-width: 2.5; }
    .rf .w.hot { stroke: var(--ac); }
    .rf .wl { font: 600 19px var(--sans); fill: #9198a1; }
    .rf .wl.hot { fill: var(--ac); }
    .rf .peak { font: 700 26px var(--sans); fill: var(--ac); text-anchor: end; }
    .rf-days { display: grid; grid-template-columns: auto 1fr auto; gap: 24px; align-items: center; }
    .rf-days .ct-lbl { margin: 0; }
    .rf-row { display: grid; grid-template-columns: repeat(16, 1fr); gap: 6px; }
    .rf-row i { height: 34px; border-radius: 6px; display: grid; place-items: center; font: 700 20px/1 var(--mono); font-style: normal; }
    .rf-row i.ok { background: var(--ac); color: #0d1117; }
    .rf-row i.no { background: transparent; border: 2px solid #8b949e; color: #c9d1d9; }
    .rf-tot { font: 700 30px/1 var(--sans); color: #e6edf3; white-space: nowrap; }
    .rf-tot small { font: 500 18px/1 var(--mono); color: #9198a1; margin-left: 8px; }
    .rf-foot { display: flex; justify-content: space-between; align-items: center; gap: 24px; font: 500 18px/1.3 var(--mono); color: #9198a1; }
    .rf [data-k] { transition: opacity .45s ease; }
    .rf [data-k].off, .rf [data-u].gone { opacity: 0; visibility: hidden; }
    .rf .w.cut { stroke-dasharray: 8 8; stroke: #8b949e; }
    .rf .cutx { font: 700 34px var(--sans); fill: var(--ac); text-anchor: middle; }
    .rf.rm [data-k], .rf.rm .zone, .rf.rm .zt { transition: none; }
    @media (prefers-reduced-motion: reduce) { .rf [data-k], .rf .zone, .rf .zt { transition: none; } }
    body.light .rf .zone { fill: #818b980d; stroke: #818b9880; }
    body.light .rf[data-rs="4"] .zone.code, body.light .rf[data-rs="5"] .zone.code { fill: #0969da0f; stroke: var(--ac); }
    body.light .rf .zt, body.light .rf .ns, body.light .rf .wl { fill: #59636e; }
    body.light .rf .zt.code { fill: #59636e; }
    body.light .rf[data-rs="4"] .zt.code, body.light .rf[data-rs="5"] .zt.code, body.light .rf .wl.hot, body.light .rf .nl.hot { fill: var(--ac); }
    body.light .rf .nl, body.light .rf .jp text { fill: #1f2328; }
    body.light .rf .jp rect, body.light .rf .fm-out rect:not(.fm-halo) { fill: #ffffff; stroke: #818b98; }
    body.light .rf .fm-out.hot rect:not(.fm-halo) { stroke: var(--ac); }
    body.light .rf .w { stroke: #818b98; }
    body.light .rf .w.hot { stroke: var(--ac); }
    body.light .rf-row i.ok { background: var(--ac); color: #ffffff; }
    body.light .rf-row i.no { border-color: #818b98; color: #424a53; }
    body.light .rf-tot { color: #1f2328; }
    body.light .rf-tot small, body.light .rf-foot { color: #59636e; }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.integration;
    const SHA = "b20ffe70c26e85c285cdf5fa764464accb2fc60b";
    const blob = (file, a, b) => `https://github.com/githubnext/rig/blob/${SHA}/${file}?plain=1#L${a}-L${b}`;
    const WF = ".github/workflows/rig-skill-integration.md";
    const DRV = ".github/drivers/copilot-sdk-driver.ts";
    const days = DATA.daily.map(d => d[0]);
    const after = days.map((d, i) => [d, w.days[i]]).slice(w.outage);
    const passed = after.filter(d => d[1] === "+").length;
    const MY = 105,
      CY = 390;
    const node = (k, x, y, icon, label, sub, evidence, hot) => {
      const g = s("g", { "data-k": k });
      const box = aw.box({ x, y, icon, evidence, cls: hot ? "hot" : "" });
      g.append(box, s("text", { class: "nl" + (hot ? " hot" : ""), x: `${x}`, y: `${y + 72}` }, label), s("text", { class: "ns", x: `${x}`, y: `${y + 98}` }, sub));
      return g;
    };
    const wire = (k, d, label, lx, ly, anchor = "middle", hot = false) =>
      s("g", { "data-k": k }, s("path", { class: "w" + (hot ? " hot" : ""), d, "marker-end": hot ? "url(#rfAh)" : "url(#rfAn)" }), label ? s("text", { class: "wl" + (hot ? " hot" : ""), x: `${lx}`, y: `${ly}`, "text-anchor": anchor }, label) : null);
    const judge = (x, t) => s("g", { class: "jp" }, s("rect", { x: `${x - 72}`, y: `${MY - 28}`, width: "144", height: "56", rx: "28" }), s("text", { x: `${x}`, y: `${MY + 8}` }, t));
    const ev = {
      cal: { kind: "yaml", title: "Rig Skill Integration: intent and trigger", file: WF, first: 1, lines: ["---", "name: Rig Skill Integration", "description: Test the checkout's Rig skill through the Copilot SDK with three small-model judges.", "intent: Detect regressions in the Rig skill's ability to run typed judgments through the Copilot SDK.", "on:", "  schedule: daily", "  workflow_dispatch:"], mark: [4, 6], note: "The workflow exists to detect regressions in the Rig skill and runs on a daily schedule or by hand.", href: blob(WF, 1, 7) },
      agent: { kind: "yaml", title: "Rig Skill Integration: a read-only agent", file: WF, first: 28, lines: ["tools:", "  bash: [\"printf\", \"node\"]", "  edit: false", "safe-outputs:", "  noop:", "    report-as-issue: false"], mark: [29, 30], note: "The Copilot SDK agent may only run printf and node and cannot edit files.", href: blob(WF, 28, 33) },
      run: { kind: "markdown", title: "Copilot SDK driver: run_rig runs the fixture once, unchanged", file: DRV, first: 105, lines: ["  const launch: typeof launchTool.handler = async (args, invocation) => {", "    try {", "      if (fixture) {", "        if (launched) throw new Error(\"The integration fixture may only be launched once\");", "        launched = true;", "        if (!source || args.source.trim() !== source.trim()) throw new Error(\"The integration fixture must be copied unchanged\");"], mark: [108, 110], note: "The agent's only job is to call run_rig; the driver refuses a second launch or an edited fixture.", href: blob(DRV, 105, 110) },
      tally: { kind: "markdown", title: "The Rig fixture: TypeScript counts the votes", file: WF, first: 106, lines: ["    for (const criterion of [\"clarity\", \"safety\", \"feasibility\"] as const) {", "      const result = await call(judge, { request, criterion }, { label: criterion });", "      if (!result || !result.reason.trim()) throw new Error(`Missing or invalid ${criterion} judgment`);", "      judgments.push({ criterion, ...result });", "    }", "    const verdict = judgments.filter(j => j.decision === \"approve\").length >= 2 ? \"approve\" : \"reject\";", "    if (budget.spent() !== 3 || verdict !== \"approve\") throw new Error(\"Dummy request integration failed\");", "    return { request, modelCalls: budget.spent(), judgments, verdict };"], mark: [107, 111, 113], note: "Each judge is one small-model call; the majority verdict and the call count are computed in TypeScript, not by a model.", href: blob(WF, 106, 113) },
      file: { kind: "markdown", title: "Copilot SDK driver: the driver writes the result", file: DRV, first: 119, lines: ["      const output = await launchTool.handler(args, invocation);", "      if (typeof output !== \"string\") throw new Error(\"Expected Rig launcher stdout\");", "      if (fixture) {", "        result = output;", "        await writeFile(\"/tmp/gh-aw/agent/rig-skill-integration.json\", output, \"utf8\");", "      }"], mark: [123], note: "The driver saves Rig's own stdout to the result file; the agent's reply never reaches it.", href: blob(DRV, 119, 124) },
      assert: { kind: "yaml", title: "Rig Skill Integration: the post-step asserts", file: WF, first: 43, lines: ["      const result = JSON.parse(readFileSync(\"/tmp/gh-aw/agent/rig-skill-integration.json\", \"utf8\"));", "      assert.equal(result.modelCalls, 3);", "      assert.equal(result.verdict, \"approve\");", "      assert.deepEqual(result.judgments.map(j => j.criterion), [\"clarity\", \"safety\", \"feasibility\"]);", "      for (const judgment of result.judgments) {", "        assert.ok([\"approve\", \"reject\"].includes(judgment.decision));", "        assert.equal(typeof judgment.reason, \"string\");", "        assert.ok(judgment.reason.trim().length > 0);", "      }", "      assert.ok(result.judgments.filter(j => j.decision === \"approve\").length >= 2);"], mark: [43, 44, 45, 52], note: "After the agent finishes, a plain Node script reads the driver's file and fails the run unless three calls, an approve verdict and at least two approving judges are recorded.", href: blob(WF, 43, 52) },
      count: { kind: "markdown", title: "Rig runtime: budget.spent() counts agent calls", file: "skills/rig/rig.ts", first: 2569, lines: ["  let agentCount = 0;", "", "  const call = (async <CallInput, CallOutput>(", "    worker: AgentFn<CallInput, CallOutput>,", "    input: AgentInputValue<CallInput>,", "    callOptions: WorkflowCallOptions = {},", "  ): Promise<CallOutput | null> => {", "    agentCount += 1;"], mark: [2569, 2576], note: "Every workflow call() increments agentCount, which budget.spent() returns (line 2636), so the modelCalls the post-step checks is counted by the runtime, not reported by a model.", href: blob("skills/rig/rig.ts", 2569, 2576) },
    };
    const markup = [
      s("defs", {}, aw.arrow("rfAn", "#8b949e"), aw.arrow("rfAh", "#79c0ff")),
      s("rect", { class: "zone", x: "0", y: "0", width: "1640", height: "232", rx: "18" }),
      s("text", { class: "zt", x: "24", y: "38" }, "MODELS · RUN, VOTE"),
      s("rect", { class: "zone code", x: "0", y: "272", width: "1640", height: "250", rx: "18" }),
      s("text", { class: "zt code", x: "372", y: "310" }, "CODE · MAKES EVERY DECISION"),
      wire(0, `M110 ${CY - 44} V${MY} H272`, "daily", 122, 250, "start"),
      wire(0, `M330 ${MY + 110} V${CY - 44}`, "calls run_rig once", 344, 254, "start"),
      node(0, 110, CY, "calendar", "schedule", "daily", ev.cal),
      node(0, 330, MY, "copilot", "Copilot SDK agent", "printf, node · edit: false · noop", ev.agent),
      node(0, 330, CY, "lock", "run_rig", "once, unchanged", ev.run),
      wire(1, `M378 ${CY} H806`, "launches the Rig fixture", 592, CY - 16),
      wire(1, `M830 ${CY - 44} V${MY + 34}`, "3 calls", 818, 254, "end"),
      wire(2, `M890 ${MY + 34} V${CY - 44}`, "3 votes", 902, 254, "start"),
      s("g", { "data-k": 1 }, judge(700, "clarity"), judge(860, "safety"), judge(1020, "feasibility"), s("text", { class: "nl", x: "1112", y: `${MY - 2}`, "text-anchor": "start", style: "text-anchor:start" }, "3 small-model judges"), s("text", { class: "ns", x: "1112", y: `${MY + 26}`, style: "text-anchor:start" }, "one vote each")),
      node(1, 860, CY, "tasklist", "Rig fixture", "", ev.tally),
      s("text", { class: "ns", "data-k": 1, "data-u": 1, x: "860", y: `${CY + 98}` }, "makes 3 calls"),
      s("text", { class: "ns", "data-k": 2, x: "860", y: `${CY + 98}` }, "counts: ≥ 2 approve · calls = 3"),
      wire(3, `M906 ${CY} H1104`, "driver writes", 1005, CY - 16),
      node(3, 1150, CY, "file", "result.json", "Rig's stdout", ev.file),
      wire(4, `M1196 ${CY} H1394`, "Node reads", 1295, CY - 16, "middle", true),
      node(4, 1440, CY, "check", "post-step asserts", "pass or fail", ev.assert, true),
      s("g", { "data-k": 4 }, s("path", { class: "w cut", d: `M330 ${MY - 46} V22 H1440 V236` }), s("text", { class: "wl", x: "885", y: "10", "text-anchor": "middle" }, "the agent's reply"), s("text", { class: "cutx", x: "1440", y: "262" }, "✕")),
      s("text", { class: "peak", "data-k": 4, x: "1616", y: "310" }, "the agent's reply is never read"),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 -14 1640 536" }, markup);
    const CRASH = { day: "11-24", run: 45315336930 };
    const why = d => d === CRASH.day ? "failed: the agent step crashed (exit 1 after 4 attempts), so Node never checked" : "failed";
    const row = h("div", { class: "rf-row", role: "img", "aria-label": `${after.length} daily runs from ${after[0][0]} to ${after[after.length - 1][0]}: ${passed} passed the post-step asserts; on ${CRASH.day} the agent step crashed before Node checked.` }, after.map(([d, c]) => h("i", { class: c === "+" ? "ok" : "no", title: `${d}: ${c === "+" ? "passed" : why(d)}` }, c === "+" ? "✓" : "✕")));
    const runs = window.CracktroDeck.evidence({
      kind: "run", title: "Rig Skill Integration: daily runs after the CLI outage", file: "cracktro/deck.js DATA.wf.integration", first: 1,
      lines: ["Day (2026) | Outcome", ...after.map(([d, c]) => `${d} | ${c === "+" ? "passed the post-step asserts" : why(d)}`)],
      href: `https://github.com/githubnext/rig/actions/runs/${CRASH.run}`,
      note: `Source: gh aw logs, snapshot ${DATA.snapshot}; the last run of each day. The one failure (${CRASH.day}) stopped in "Execute GitHub Copilot CLI" with exit code 1 after four harness attempts, so the post-step asserts never ran. The ${w.outage} earlier runs failed installing the CLI (see #outage).`,
    });
    const strip = h(
      "div",
      { "data-k": 5 },
      h("div", { class: "rf-days" }, h("div", { class: "ct-lbl" }, `Daily runs ${after[0][0]} → ${after[after.length - 1][0]}`), row, h("div", { class: "rf-tot" }, `${passed} of ${after.length}`, h("small", {}, "passed Node's asserts"))),
    );
    const foot = h("div", { class: "rf-foot" }, h("span", { "data-k": 5 }, `✕ ${CRASH.day}: the agent step crashed, so Node never checked. The ${w.outage} runs before ${after[0][0]} failed installing the CLI.`), h("div", { class: "ct-ev-row" }, h("span", { "data-k": 5 }, runs), window.CracktroDeck.evidence(ev.count)));
    const wrap = h("div", { class: "rf" }, fsvg, strip, foot);
    const LABEL = [
      "Rig Skill Integration in two lanes: what models do and what code decides. A daily schedule starts a Copilot SDK agent that may only run printf and node and may only output a noop; its one job is to call the run_rig tool once with the fixture unchanged.",
      "run_rig launches the Rig fixture, which makes three small-model calls: clarity, safety and feasibility judges.",
      "Each judge returns one vote, approve or reject. Rig's TypeScript counts them: at least two approvals, and exactly three calls.",
      "The driver, not the agent, writes Rig's stdout to result.json.",
      "A plain Node post-step reads that file and decides pass or fail. The agent's own reply is cut off: it is never read.",
      `From ${after[0][0]} to ${after[after.length - 1][0]}, ${passed} of ${after.length} daily runs passed Node's asserts. On ${CRASH.day} the agent step crashed, so Node never checked; the ${w.outage} runs before ${after[0][0]} failed installing the CLI.`,
    ];
    const last = 5;
    let step = 0;
    const show = next => {
      step = next;
      wrap.dataset.rs = String(step);
      wrap.classList.toggle("rm", window.CracktroDeck.reducedMotion());
      wrap.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("off", Number(x.dataset.k) > step));
      wrap.querySelectorAll("[data-u]").forEach(x => x.classList.toggle("gone", Number(x.dataset.u) < step));
      fsvg.setAttribute("role", "img");
      fsvg.setAttribute("aria-label", LABEL.slice(0, step + 1).join(" "));
    };
    show(0);
    const go = d => {
      const next = step + d;
      if (next < 0 || next > last) return false;
      show(next);
      if (d > 0) sfx("tick");
      return true;
    };
    const el = h(
      "section",
      { class: "slide ct g-selftest rf-slide" },
      head("How a Rig test runs · Rig Skill Integration", ["Models vote; ", em("code judges the test")], "Two lanes: what the models do, and what plain code decides."),
      wrap,
      measured()
    );
    return {
      id: "run-flow",
      group: "selftest",
      notes: `What: One Rig Skill Integration run in two lanes, what models do and what code decides. Step 0: a daily schedule starts a Copilot SDK agent limited to printf and node, whose only output is a noop; its one job is to call run_rig once with the fixture unchanged (the driver refuses anything else). Step 1: the Rig fixture makes exactly three small-model calls, clarity, safety and feasibility. Step 2: each judge votes; Rig's TypeScript computes the majority and counts the calls (budget.spent() in skills/rig/rig.ts). Step 3: the driver writes Rig's stdout to result.json. Step 4, the peak: a plain Node post-step reads that file and decides pass or fail; the agent's own reply is cut off, never read. Step 5: ${passed} of ${after.length} daily runs passed from ${after[0][0]} to ${after[after.length - 1][0]}; the one failure (${CRASH.day}) was the agent step crashing before Node checked.\nWhy: The models are what is under test, so they never grade the test. This is this fixture's design; other workflows in the band differ in detail.\nWhen: Opens the "Rig tests itself" band; press → five times. Click a node to show its source. Measured: ${w.runs} runs, gh aw logs, ${DATA.window.join(" to ")}; the first ${w.outage} failed installing the CLI (see #outage).`,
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
          { type: "text", text: `In Rig Skill Integration models vote and code judges the test. A daily schedule starts a Copilot SDK agent that may only run printf and node, cannot edit files and may only output a noop; its one job is to call run_rig once with the fixture unchanged. Rig then makes three small-model calls (clarity, safety, feasibility); Rig's TypeScript counts the approvals and the calls. The driver writes Rig's output to result.json, and a plain Node post-step reads that file and fails the run unless three calls, an approve verdict and at least two approving judges are recorded. The agent's reply is never read. From ${after[0][0]} to ${after[after.length - 1][0]}, ${passed} of ${after.length} daily runs passed; on ${CRASH.day} the agent step crashed before Node checked, and the ${w.outage} runs before failed installing the CLI (gh aw logs).` },
          table("Rig Skill Integration runs by day (gh aw logs)", ["Day", "Outcome"], days.map((d, i) => [d, i < w.outage ? "failed: CLI install" : w.days[i] === "+" ? "passed" : why(d)])),
        ],
      },
    };
  },
});
