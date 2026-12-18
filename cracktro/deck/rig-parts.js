window.CracktroDeck.slide({
  id: "rig-parts",
  css: `
    .rp { position: relative; height: 560px; margin-top: 56px; }
    .rp-stage { position: absolute; left: 0; top: 0; width: 1640px; height: 430px; }
    .rp-frame { position: absolute; left: 50px; top: 8px; width: 1540px; height: 410px; border: 2px dashed #6e7681; border-radius: 28px; }
    .rp-frame > span { position: absolute; top: -20px; left: 30px; padding: 0 14px; background: #0d1117; font: 600 25px/1.4 var(--sans); color: #c9d1d9; }
    .rp-frame code, .rp-wrap code, .rp-del code { color: inherit; }
    .rp-edges { position: absolute; inset: 0; width: 1640px; height: 430px; overflow: visible; }
    .rp-edges path { fill: none; stroke: #8b949e; stroke-width: 3; transition: stroke .4s; }
    .rp-edges .del { stroke-dasharray: 6 8; }
    .rp-n { position: absolute; width: 250px; height: 92px; display: grid; place-items: center; border: 2px solid #8b949e; border-radius: 16px; background: #151b23; color: #f0f6fc; font: 700 30px/1 var(--display); transition: left .6s, top .6s, color .4s, border-color .4s; }
    .rp-n::before, .rp-n::after { content: ""; position: absolute; top: 50%; width: 18px; height: 18px; margin-top: -11px; border: 3px solid var(--ac); border-radius: 4px; background: #0d1117; transition: background .4s, box-shadow .4s; }
    .rp-n::before { left: -12px; } .rp-n::after { right: -12px; }
    .rp-n.a1 { left: 140px; top: 110px; } .rp-n.a2 { left: 695px; top: 30px; } .rp-n.a3 { left: 695px; top: 200px; } .rp-n.a4 { left: 1250px; top: 110px; } .rp-n.a5 { left: 140px; top: 300px; }
    .rp[data-step="0"] .rp-n.a1 { left: 695px; }
    .rp-pl { position: absolute; top: 132px; font: 600 28px/1.6 var(--mono); color: var(--ac); }
    .rp-pl.in { right: 975px; } .rp-pl.out { left: 975px; }
    .rp-pl small { font: 500 23px var(--sans); color: #9198a1; margin: 0 12px; }
    .rp-del { position: absolute; left: 288px; top: 262px; font: 500 23px/1.3 var(--sans); color: #c9d1d9; }
    .rp-wrap { position: absolute; left: 520px; top: 398px; padding: 0 16px; background: #0d1117; font: 500 24px/1.6 var(--sans); color: #c9d1d9; white-space: nowrap; transition: color .4s; }
    .rp-wrap i { font-style: normal; color: #6e7681; margin: 0 14px; }
    .rp-peak { position: absolute; left: 0; right: 0; top: 462px; text-align: center; font: 700 34px/1.3 var(--display); color: var(--ac); }
    .rp-release { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: center; }
    .rp-release a { color: var(--ac); font-size: 28px; font-weight: 600; text-underline-offset: 7px; }
    .rp :is(.s0, .s1, .s2, .s3, .s4) { transition: opacity .4s; }
    .rp[data-step="0"] :is(.s1, .s2, .s3, .s4), .rp[data-step="1"] :is(.s0, .s2, .s3, .s4), .rp[data-step="2"] :is(.s0, .s3, .s4), .rp[data-step="3"] :is(.s0, .s4), .rp[data-step="4"] .s0 { opacity: 0; visibility: hidden; }
    .rp-n { outline: 2px dashed transparent; outline-offset: 9px; transition: left .6s, top .6s, color .4s, border-color .4s, outline-color .4s; }
    .rp[data-step="3"] .rp-n { outline-color: #8b949e; }
    .rp[data-step="4"] .rp-n { outline-color: #484f58; }
    .rp[data-step="4"] .rp-n { color: #9198a1; border-color: #484f58; }
    .rp[data-step="4"] .rp-n::before, .rp[data-step="4"] .rp-n::after { background: var(--ac); box-shadow: 0 0 0 7px color-mix(in srgb, var(--ac) 30%, transparent); }
    .rp[data-step="4"] .rp-edges path { stroke: #484f58; }
    .rp[data-step="4"] :is(.rp-wrap, .rp-del, .rp-frame > span) { color: #9198a1; }
    .rp[data-step="4"] .rp-frame { border-color: #484f58; }
    @media (prefers-reduced-motion: reduce) { .rp *, .rp *::before, .rp *::after { transition: none !important; } }
  `,
  build: ({ h, head, em, steps, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const R = [
      ["s.*", 's.object({ risk: s.enum("low", "high") })', "Schemas", "the typed contract for input and output", "s.string · s.int · s.path · s.array · s.record"],
      ["p`…`", 'p`Review ${p.bash("git diff")}`', "Prompt intents", "tell the model what to read or run; Rig never runs them itself", "p.read · p.bash · p.glob · p.writeOutput"],
      ["agents", "agents: { summarize, critique }", "Subagents", "a parent delegates to named, typed children", "every child reachable from the root"],
      ["workflow", "parallel(files.map(f => () => call(summarize, f)))", "Workflows", "plain TypeScript control flow around agent calls", "call · pipeline · parallel · until"],
      ["addons", "addons: [steering(), repair()]", "Addons", "re-prompt a bad reply; warn before the last turn", "middleware around each turn"],
      ["engines", "copilotEngine() · anthropicEngine() · …", "Engines", "Copilot SDK by default, five others on request", "Anthropic · Codex · DeepSeek · Gemini · Pi"],
    ];
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "rp-edges");
    svg.setAttribute("viewBox", "0 0 1640 430");
    svg.setAttribute("aria-hidden", "true");
    for (const [cls, d] of [
      ["s1", "M402 156 C 550 156, 550 76, 683 76"],
      ["s1", "M402 156 C 550 156, 550 246, 683 246"],
      ["s1", "M957 76 C 1100 76, 1100 156, 1238 156"],
      ["s1", "M957 246 C 1100 246, 1100 156, 1238 156"],
      ["s2 del", "M265 202 L 265 300"],
    ]) {
      const path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute("class", cls);
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
    const node = (cls, label) => h("div", { class: `rp-n ${cls}` }, label);
    const body = h("div", { class: "rp" },
      h("div", { class: "rp-stage" },
        h("div", { class: "rp-frame s1" }, h("span", {}, h("code", {}, "workflow"), " · plain TypeScript: ", h("code", {}, "call"), " · ", h("code", {}, "parallel"))),
        svg,
        h("div", { class: "rp-pl in s0" }, "s.*", h("small", {}, "typed in")),
        h("div", { class: "rp-pl out s0" }, h("small", {}, "checked out"), "s.*"),
        node("a1", "agent"),
        h("div", { class: "s1" }, node("a2", "agent"), node("a3", "agent"), node("a4", "agent")),
        h("div", { class: "s2" },
          node("a5", "specialist"),
          h("div", { class: "rp-del" }, h("code", {}, "agents:"), " the model may delegate")),
        h("div", { class: "s3" },
          h("div", { class: "rp-wrap" }, "around every agent: ", h("code", {}, "addons"), " guide turns", h("i", {}, "·"), h("code", {}, "engine"), " runs the model"))),
      h("div", { class: "rp-peak s4" }, "5 agents. 5 contracts. Every reply checked."),
      h("div", { class: "rp-release s4" }, h("a", { href: "#rig-samples" }, "Build it up in three runnable steps →")));
    const descriptions = [
      "One agent: schema-typed input on the left, output checked against its schema on the right.",
      "The agent slides left as a TypeScript workflow adds three more agents through call and parallel. Each new agent carries its own input and output ports.",
      "A specialist the model may delegate to joins the first agent through a dotted link.",
      "A dashed ring wraps every agent: addons guide each turn and the engine runs the model, around each agent rather than inside it.",
      "The interior dims and all ten ports light up: five agents, five contracts, every reply checked. Next, build it up in three runnable steps.",
    ];
    const st = steps(body, 4, i => body.setAttribute("aria-label", descriptions[i]));
    body.setAttribute("role", "group");
    const el = h(
      "section",
      { class: "slide ct g-harness" },
      head("What is Rig", ["Grow the program. ", em("Keep every contract.")]),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "SCHEMATIC"), h("span", {}, `skills/rig/SKILL.md · skills/rig/rig.ts · skills/rig/engines @ ${SHA.slice(0, 7)}`))
    );
    return {
      id: "rig-parts",
      group: "harness",
      notes:
        "What: An illustrative schematic, not a runtime trace or a specific sample. One agent grows into a workflow of four agents plus a specialist the model may delegate to; addons wrap turns and an engine runs the model. Each agent declares its own input and output schemas, so the ports are contracts per agent, not one shared schema.\nWhy: Growth adds orchestration around agents; it does not replace the agent contract. The peak is the final step: interior dims and every port lights, five agents and five contracts, every reply checked against its own schema (repair can re-prompt a failing reply up to maxTurns). Prompt intents instruct the model; Rig does not run them in-process. Delegation is available, not guaranteed.\nWhen: Closes the What is Rig band and invites the runnable sample band without previewing its examples. Sources: SKILL.md construction rules and decision table, rig.ts exports (agent, workflow, call, parallel, steering, repair), engines at 564f52a. The API table remains in reading.",
      el,
      ...st,
      still: () => {
        while (st.onNext()) {}
      },
      reading: {
        blocks: [
          { type: "text", text: "Grow the program while every agent keeps its own contract: begin with one agent, compose calls in a TypeScript workflow or expose named children the model may delegate to, and add turn middleware or choose an engine independently. Each agent validates its reply against its own output schema. The slide is an illustrative schematic, not an execution order, and agents in one program usually declare different schemas." },
          { type: "text", text: "API reference from skills/rig/SKILL.md, skills/rig/rig.ts and skills/rig/engines at 564f52a1111710fa71a2976d47cbeb16abbd38dd. At that source snapshot, 666 Markdown sample programs in skills/rig/samples illustrate the parts. Export one agent or workflow per program. defineTool adds custom tools." },
          table("Rig's parts", ["Part", "Snippet", "What it is for", "Related API"], R.map(([k, c, w, d, sm]) => [`${w} (${k})`, c.replace(/<\/?b>/g, ""), d, sm])),
        ],
      },
    };
  },
});
