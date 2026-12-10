// Task generator as sand: every grain is 100K tokens from the whole fleet's month, poured into two jars; the task generator's jar dwarfs the other fourteen workflows, and 21 merged samples come out of it
window.CracktroDeck.slide({
  id: "task-generator",
  css: `
    .tg { display: grid; grid-template-rows: auto 1fr; gap: 10px; min-height: 0; }
    .tg .fm-svg { width: 100%; height: auto; overflow: visible; }
    .tg-sub { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .tg-stage { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; height: 430px; }
    .tg-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
    .tg-col { position: relative; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 30px 0; }
    .tg-lbl { display: flex; align-items: baseline; gap: 18px; }
    .tg-lbl b { font: 800 64px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: var(--ac); font-variant-numeric: tabular-nums; }
    .tg-col.o .tg-lbl b { color: #9198a1; }
    .tg-lbl span { font-size: 25px; color: #c9d1d9; }
    .tg-out { position: absolute; left: 30px; right: 30px; top: 0; display: flex; flex-wrap: wrap; gap: 10px; align-content: flex-start; }
    .tg-out i { display: inline-flex; align-items: center; justify-content: center; min-width: 76px; height: 36px; padding: 0 10px; border-radius: 9px; font: 600 16px var(--mono); font-style: normal; color: #0d1117; background: var(--ac); opacity: 0; transform: translateY(-16px); transition: opacity .3s calc(var(--i) * 45ms), transform .3s calc(var(--i) * 45ms); }
    .tg-out em { flex-basis: 100%; font: 600 24px var(--mono); font-style: normal; color: #e3b341; opacity: 0; transition: opacity .4s 1.1s; }
    .tg[data-step="1"] .tg-out i { opacity: 1; transform: none; }
    .tg[data-step="1"] .tg-out em { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .tg-out i, .tg-out em { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx, mtok, pct, fmt }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.tasks;
    const total = DATA.totals.tokens;
    const GRAIN = 1e5;
    const nT = Math.round(w.tokens / GRAIN), nO = Math.round((total - w.tokens) / GRAIN);
    const Y = 70;
    const fsvg = aw.svg(
      { cls: "fm-svg", viewBox: "0 0 1640 130", label: "Daily schedule; the agent loads a cached task pool, expands up to ten tasks through a rig-expander subagent, typechecks each program, then opens one draft PR of passing samples." },
      s("defs", {}, aw.arrows("tgA")),
        aw.edges([
          ["tg-e1", `M 196 ${Y} L 420 ${Y}`, "b", "≤ 10 tasks", 308, Y - 22],
          ["tg-e2", `M 702 ${Y} L 940 ${Y}`, "p", "programs", 821, Y - 22],
          ["tg-e3", `M 1042 ${Y} L 1380 ${Y}`, "p", "passing + novel", 1211, Y - 22],
        ], { prefix: "tgA" }),
        aw.box({ id: "tg-pool", x: 150, y: Y, icon: "package", evidence: { kind: "yaml", title: "Task generator: a backlog that survives runs", file: ".github/workflows/daily-rig-task-generator.md", first: 27, lines: ["tools:","  github:","    mode: gh-proxy","    toolsets: [default]","  bash: [\"*\"]","  edit:","  cache-memory: true"], mark: [33], note: "cache-memory keeps the task pool between runs, so published and duplicate tasks are not generated twice.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-task-generator.md?plain=1#L27-L33" } }),
        aw.agent({ id: "tg-agent", x: 470, y: Y, w: 210, label: "rig-expander", engine: "copilot", evidence: { kind: "markdown", title: "Task generator: the daily job", file: ".github/workflows/daily-rig-task-generator.md", first: 52, lines: ["## Task","","You are an agentic harness evaluator. Each day you:","","1. Select up to 10 tasks from an unpublished backlog and gaps in the sample catalog.","2. Expand each task into a rig sample markdown file using the `rig-expander` subagent.","3. Typecheck each generated program.","4. Create a draft PR adding only passing, novel samples and refreshing `skills/rig/samples.md`.","5. Create an analysis issue summarizing generation results and rig API improvement opportunities."], mark: [56,57,58,59], note: "Up to ten tasks a day, each expanded by a subagent and typechecked; only passing, novel samples go in the PR.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-task-generator.md?plain=1#L52-L60" } }),
        aw.box({ id: "tg-tc", x: 991, y: Y, icon: "check", tooltip: { title: "Typecheck every program", text: "Each generated sample's program is typechecked; failures and duplicate lessons are dropped before the PR." } }),
        aw.box({ id: "tg-pr", x: 1430, y: Y, icon: "pr", evidence: { kind: "yaml", title: "Task generator: a PR of samples, an issue for Copilot", file: ".github/workflows/daily-rig-task-generator.md", first: 36, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[rig-tasks] \"","    labels: [automation, ai-agent]","    draft: true","    reviewers: [copilot]","    allowed-files:","      - \"skills/rig/samples/*.md\"","      - \"skills/rig/samples.md\"","  create-issue:","    title-prefix: \"[rig-tasks] \"","    labels: [automation, ai-agent]","    assignees: [copilot]","    close-older-issues: true"], mark: [40,43,44,48,49], note: "The PR may add only sample files and the catalog; the analysis issue is assigned to Copilot and closes the previous one.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-task-generator.md?plain=1#L36-L49" } }),
        s("circle", { class: "fm-dot", r: "9" })
    );
    const proc = aw.process({ svg: fsvg, seq: [[null, "tg-pool", 400], ["tg-e1", "tg-agent", 900], ["tg-e2", "tg-tc"], ["tg-e3", "tg-pr"]], still: () => proc.light(["tg-pool", "tg-agent", "tg-tc", "tg-pr"]) });

    const cv = h("canvas", { class: "tg-cv", width: 1640, height: 430, "aria-hidden": "true" });
    const ctx = cv.getContext("2d");
    const COLS = 32, S = 16, JW = COLS * S, BOT = 330, TOP = 170;
    const jars = [{ x: 30 + (790 - JW) / 2, n: 0 }, { x: 850 + (790 - JW) / 2, n: 0 }];
    // Bresenham interleave so both jars fill at their true ratio while the pour runs.
    const grains = [];
    for (let k = 0, a = 0, b = 0; k < nT + nO; k++) {
      const toT = b >= nO || (a < nT && a * nO <= b * nT);
      const j = jars[toT ? 0 : 1], idx = j.n++;
      toT ? a++ : b++;
      grains.push({ jar: toT ? 0 : 1, tx: j.x + (idx % COLS) * S + 1, ty: BOT - (Math.floor(idx / COLS) + 1) * S + 1, t0: k * 7, sx: 820 + Math.sin(k * 12.9898) * 40 });
    }
    const ac = getComputedStyle(document.documentElement).getPropertyValue("--ac").trim() || "#8cf2a6";
    const draw = t => {
      ctx.clearRect(0, 0, 1640, 430);
      ctx.strokeStyle = "#30363d";
      ctx.lineWidth = 3;
      for (const j of jars) {
        ctx.beginPath();
        ctx.moveTo(j.x - 8, TOP);
        ctx.lineTo(j.x - 8, BOT + 6);
        ctx.lineTo(j.x + JW + 8, BOT + 6);
        ctx.lineTo(j.x + JW + 8, TOP);
        ctx.stroke();
      }
      for (const g of grains) {
        const u = Math.min(1, Math.max(0, (t - g.t0) / 700));
        if (u <= 0) continue;
        const e = u * u;
        const x = g.sx + (g.tx - g.sx) * u, y = -20 + (g.ty + 20) * e;
        ctx.fillStyle = g.jar ? "#6e7681" : ac;
        ctx.fillRect(x, y, S - 2, S - 2);
      }
    };
    let live = true, t0 = null;
    const end = (nT + nO) * 7 + 800;
    const samples = h(
      "div",
      { class: "tg-out" },
      w.perPr.flatMap(([pr, n], p) => Array.from({ length: n }, (_, k) => h("i", { style: `--i:${p * 6 + k}` }, k ? "sample" : pr))),
      h("em", {}, `${w.samples} merged samples · ${mtok(w.tokens / w.samples)} tokens each`)
    );
    const stage = h(
      "div",
      { class: "tg-stage", role: "img", "aria-label": `Each grain is 100,000 tokens. Daily Rig Task Generator's jar holds ${nT} grains, ${pct(w.tokens, total)} of the fleet; the other fourteen workflows together hold ${nO}. Out of it came ${w.samples} merged samples.` },
      cv,
      h("div", { class: "tg-col" }, samples, h("div", { class: "tg-lbl" }, h("b", {}, mtok(w.tokens)), h("span", {}, `Task Generator · ${pct(w.tokens, total)} of all tokens · ${w.runs} runs`))),
      h("div", { class: "tg-col o" }, h("div", { class: "tg-lbl" }, h("b", {}, mtok(total - w.tokens)), h("span", {}, "the other 14 workflows, 494 runs")))
    );
    const body = h("div", { class: "tg" }, fsvg, stage);
    const st = steps(body, 1, i => i && sfx("chime"));
    const el = h(
      "section",
      { class: "slide ct g-improve" },
      head("Daily Rig Task Generator", [`${w.runs} runs, `, em(`${pct(w.tokens, total)} of all tokens`), `, ${w.samples} samples`], "One grain = 100K tokens. Each run expands up to ten tasks and typechecks them."),
      body,
      measured()
    );
    return {
      id: "task-generator",
      group: "improve",
      notes: `What: Every grain is 100,000 tokens from the fleet's month. The task generator's jar fills with ${nT} grains; the other fourteen workflows together fill ${nO}. Then its output: ${w.samples} samples merged across four PRs.\nWhy: Cost concentrates in one workflow. ${mtok(w.tokens / w.samples)} tokens per merged sample is the number to argue about, and the agent works on a backlog it remembers through cache-memory.\nWhen: Third slide of the "Rig improves itself" band; → drops the merged samples. Measured: ${fmt(w.tokens)} of ${fmt(total)} tokens in ${w.runs} runs, ${w.merged} of ${w.prs} PRs merged, ${w.open} still open (gh aw logs, November 8 to December 7, 2026).`,
      el,
      enter(dir) {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        proc.reset();
        st.enter(dir);
        draw(live ? 0 : end);
      },
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      tick(t) {
        proc.tick(t);
        if (t0 == null) t0 = t;
        if (live && t - t0 <= end + 100) draw(t - t0);
      },
      still() {
        live = false;
        proc.light(["tg-pool", "tg-agent", "tg-tc", "tg-pr"]);
        body.dataset.step = "1";
        draw(end);
      },
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig Task Generator ran ${w.runs} times and used ${fmt(w.tokens)} tokens, ${pct(w.tokens, total)} of the ${fmt(total)} tokens all workflows used between November 8 and December 7, 2026. ${w.merged} of its ${w.prs} PRs merged, adding ${w.samples} samples; ${w.open} was still open (gh aw logs).` },
          table("Merged sample PRs (gh aw logs adoption)", ["PR", "Samples"], w.perPr),
        ],
      },
    };
  },
});
