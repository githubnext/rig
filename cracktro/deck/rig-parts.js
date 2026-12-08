// Rig's vocabulary as a guide board: six parts, each with a one-line snippet and what it is for
window.CracktroDeck.slide({
  id: "rig-parts",
  css: `
    .rp { display: grid; grid-template-rows: auto auto; gap: 14px; min-height: 0; }
    .rp-board { display: grid; gap: 8px; }
    .rp-row { display: grid; grid-template-columns: 250px 690px 1fr; gap: 28px; align-items: center; padding: 6px 24px; border-radius: 14px; background: #0d1117d8; border: 1px solid #21262d;
      opacity: 0; transform: rotateX(70deg); transform-origin: 50% 0; transition: opacity .35s, transform .45s cubic-bezier(.2,.9,.3,1.2); }
    .rp-row.on { opacity: 1; transform: none; }
    .rp-k { font: 700 30px/1.1 var(--mono); color: var(--ac); white-space: nowrap; }
    .rp-c { font: 500 19px/1.35 var(--mono); color: #c9d1d9; white-space: pre; overflow: hidden; }
    .rp-c b { color: var(--ac); font-weight: 500; }
    .rp-w { font-size: 23px; line-height: 1.3; color: #e6edf3; }
    .rp-w small { display: block; font: 500 17px/1.3 var(--mono); color: #8b949e; letter-spacing: .04em; margin-top: 2px; }
    .rp-foot { margin: 0; padding: 10px 20px; border-left: 4px solid var(--ac); background: #161b22; font-size: 22px; line-height: 1.35; color: #c9d1d9; }
    .rp-foot b { color: #f0f6fc; }
    @media (prefers-reduced-motion: reduce) { .rp-row { transition: none; } }
  `,
  build: ({ h, head, em, sfx, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const R = [
      ["s.*", 's.object({ risk: s.<b>enum</b>("low", "high") })', "Schemas", "the typed contract for input and output", "s.string · s.int · s.path · s.array · s.record"],
      ["p`…`", "p`Review ${p.<b>bash</b>(\"git diff\")}`", "Prompt intents", "tell the model what to read or run; Rig never runs them itself", "p.read · p.bash · p.glob · p.writeOutput"],
      ["agents", "agents: { <b>summarize</b>, critique }", "Subagents", "a parent delegates to named, typed children", "every child reachable from the root"],
      ["workflow", "<b>parallel</b>(files.map(f => () => call(summarize, f)))", "Workflows", "plain TypeScript control flow around agent calls", "call · pipeline · parallel · until"],
      ["addons", "addons: [<b>steering</b>(), <b>repair</b>()]", "Addons", "re-prompt a bad reply; warn before the last turn", "middleware around each turn"],
      ["engines", "<b>copilotEngine</b>() · anthropicEngine() · …", "Engines", "Copilot SDK by default, five others on request", "Anthropic · Codex · DeepSeek · Gemini · Pi"],
    ];
    const rows = R.map(([k, c, w, d, sm]) => {
      const cEl = h("div", { class: "rp-c" });
      cEl.innerHTML = c;
      return h("div", { class: "rp-row" }, h("div", { class: "rp-k" }, k), cEl, h("div", { class: "rp-w" }, h("b", {}, w), ": ", d, h("small", {}, sm)));
    });
    const board = h("div", { class: "rp-board", role: "img", "aria-label": "Rig's six parts: " + R.map(r => `${r[2]}, ${r[3]}`).join("; ") + "." }, rows);
    const foot = h("p", { class: "rp-foot" }, "One exported agent or workflow per program. ", h("b", {}, "666 sample programs"), " in skills/rig/samples show each part; an agent reads SKILL.md, then writes one.");
    const body = h("div", { class: "rp" }, board, foot);
    let t0 = null,
      live = true,
      shown = 0;
    const paint = ms => rows.forEach((r, i) => r.classList.toggle("on", ms >= i * 300));
    const el = h(
      "section",
      { class: "slide ct g-harness" },
      head("What is Rig", ["Six parts ", em("cover most programs")], "Schemas, intents, subagents, workflows, addons, engines; defineTool adds custom tools."),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "SOURCE"), h("span", {}, `skills/rig/SKILL.md · skills/rig/rig.ts · skills/rig/engines @ ${SHA.slice(0, 7)}`))
    );
    return {
      id: "rig-parts",
      group: "harness",
      notes:
        "What: A guide board of Rig's six parts. Each row gives the name, a one-line snippet and what it is for: schemas, prompt intents, subagents, workflows, addons and engines.\nWhy: The workflows later in the talk name these parts constantly: the decomposition bench picks between agents and workflows, the Claude compatibility check ports workflows, the integration tests swap engines. One look here makes those slides readable.\nWhen: Last slide of the Rig band, just before The setting. Source: SKILL.md construction rules and decision table, rig.ts exports (s, p, agent, workflow, repair, steering, copilotEngine) and skills/rig/engines at 564f52a; 666 .md files in skills/rig/samples.",
      el,
      enter: () => {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        shown = 0;
        paint(live ? -1 : 1e6);
      },
      tick: t => {
        if (!live) return;
        if (t0 === null) t0 = t;
        const ms = t - t0;
        paint(ms);
        const n = rows.filter(r => r.classList.contains("on")).length;
        if (n > shown) sfx("tick");
        shown = n;
        if (n === rows.length) live = false;
      },
      still: () => paint(1e6),
      reading: {
        blocks: [
          { type: "text", text: "Rig's six parts, from skills/rig/SKILL.md and the exports of skills/rig/rig.ts. 666 sample programs in skills/rig/samples show each one." },
          table("Rig's parts", ["Part", "Snippet", "What it is for"], R.map(([k, c, w, d]) => [`${w} (${k})`, c.replace(/<\/?b>/g, ""), d])),
        ],
      },
    };
  },
});
