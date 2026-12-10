window.CracktroDeck.slide({
  id: "rig-parts",
  css: `
    .rp { position: relative; height: 550px; }
    .rp-contract { position: absolute; inset: 20px 0 110px; border-block: 2px solid #6e7681; transition: border-color .4s, border-width .4s; }
    .rp[data-step="3"] .rp-contract { border-color: var(--ac); border-width: 4px; }
    .rp-invariant { position: absolute; top: -19px; left: 36px; padding: 0 16px; background: #0d1117; color: var(--ac); font: 600 24px/1.5 var(--mono); }
    .rp-port { position: absolute; top: 170px; width: 280px; text-align: center; }
    .rp-port strong { display: block; font: 700 35px/1.3 var(--display); }
    .rp-port code { display: block; margin-top: 10px; font-size: 25px; }
    .rp-port.out { right: 0; }
    .rp-work { position: absolute; left: 340px; top: 72px; width: 960px; height: 290px; border: 2px dashed #6e7681; border-radius: 28px; }
    .rp-scope { position: absolute; top: -20px; left: 30px; padding: 0 15px; background: #0d1117; font: 600 27px/1.4 var(--sans); color: #c9d1d9; }
    .rp-scope code { color: inherit; }
    .rp-agent { position: absolute; left: 300px; top: 60px; width: 360px; padding: 25px; border-radius: 18px; border: 2px solid var(--ac); background: #151b23; text-align: center; }
    .rp-agent b { display: block; font: 700 40px/1.2 var(--display); }
    .rp-agent code { display: block; margin-top: 12px; font-size: 26px; }
    .rp-support { position: absolute; top: 225px; width: 100%; text-align: center; color: #c9d1d9; font-size: 25px; }
    .rp-support code { color: inherit; }
    .rp-join { position: absolute; top: 214px; width: 60px; height: 2px; background: var(--ac); }
    .rp-join.left { left: 280px; } .rp-join.right { right: 280px; }
    .rp-release { position: absolute; left: 0; right: 0; bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
    .rp-release b { font: 700 37px/1.2 var(--display); }
    .rp-release a { color: var(--ac); font-size: 27px; text-underline-offset: 7px; }
    .rp [data-at]:not(.on) { opacity: 0; transform: none; visibility: hidden; }
    .rp-work { transition: border-color .4s; }
    .rp[data-step="0"] .rp-work { border-color: transparent; }
    .rp[data-step="0"] .rp-join { width: 360px; }
    .rp[data-step="0"] .rp-join.left { left: 280px; }
    .rp[data-step="0"] .rp-join.right { right: 280px; }
    @media (prefers-reduced-motion: reduce) { .rp-work, .rp-contract { transition: none; } }
  `,
  build: ({ h, head, em, at, steps, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const R = [
      ["s.*", 's.object({ risk: s.<b>enum</b>("low", "high") })', "Schemas", "the typed contract for input and output", "s.string · s.int · s.path · s.array · s.record"],
      ["p`…`", "p`Review ${p.<b>bash</b>(\"git diff\")}`", "Prompt intents", "tell the model what to read or run; Rig never runs them itself", "p.read · p.bash · p.glob · p.writeOutput"],
      ["agents", "agents: { <b>summarize</b>, critique }", "Subagents", "a parent delegates to named, typed children", "every child reachable from the root"],
      ["workflow", "<b>parallel</b>(files.map(f => () => call(summarize, f)))", "Workflows", "plain TypeScript control flow around agent calls", "call · pipeline · parallel · until"],
      ["addons", "addons: [<b>steering</b>(), <b>repair</b>()]", "Addons", "re-prompt a bad reply; warn before the last turn", "middleware around each turn"],
      ["engines", "<b>copilotEngine</b>() · anthropicEngine() · …", "Engines", "Copilot SDK by default, five others on request", "Anthropic · Codex · DeepSeek · Gemini · Pi"],
    ];
    const body = h("div", { class: "rp" },
      h("div", { class: "rp-contract" },
        h("span", { class: "rp-invariant" }, "TYPED IN. CHECKED OUT."),
        h("div", { class: "rp-port" }, h("strong", {}, "Input"), h("code", {}, "s.*")),
        h("div", { class: "rp-join left", "aria-hidden": "true" }),
        h("div", { class: "rp-work" },
          at(1, h("div", { class: "rp-scope" }, h("code", {}, "agents"), " + ", h("code", {}, "workflow"), " / compose the work")),
          h("div", { class: "rp-agent" }, h("b", {}, "Agent"), h("code", {}, "p`instructions`")),
          at(2, h("div", { class: "rp-support" }, h("code", {}, "addons"), " / guide turns", "    ·    ", h("code", {}, "engines"), " / run the model"))),
        h("div", { class: "rp-join right", "aria-hidden": "true" }),
        h("div", { class: "rp-port out" }, h("strong", {}, "Output"), h("code", {}, "s.*"))),
      at(3, h("div", { class: "rp-release" }, h("b", {}, "Add capability, not a new mental model."),
        h("a", { href: "#rig-samples" }, "Try the runnable progression →"))));
    const descriptions = [
      "A schematic typed program: schema-defined input and checked output enclose one agent with prompt instructions.",
      "The same input and output stay anchored while named subagents and TypeScript workflow composition surround the agent.",
      "Addons guide turns and engines run model requests inside that program. The typed boundary remains.",
      "The complete schematic keeps its typed boundary. Follow the runnable progression to learn the parts in use.",
    ];
    const st = steps(body, 3, i => body.setAttribute("aria-label", descriptions[i]));
    body.setAttribute("role", "group");
    const el = h(
      "section",
      { class: "slide ct g-harness" },
      head("What is Rig", ["Grow the program. ", em("Keep the contract.")], "Start with an agent. Add the parts when the work needs them."),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "SCHEMATIC"), h("span", {}, `skills/rig/SKILL.md · skills/rig/rig.ts · skills/rig/engines @ ${SHA.slice(0, 7)}`))
    );
    return {
      id: "rig-parts",
      group: "harness",
      notes:
        "What: An illustrative program enclosure, not a runtime call graph. The schema-defined input and checked output stay anchored as composition, turn guidance and engine choice are introduced. A composed program can declare different schemas; the invariant is the typed boundary, not identical fields across every agent.\nWhy: The six parts are capabilities to add as needed, not six prerequisites. The peak is the unchanged outer contract after the interior gains capability. Prompt intents instruct the model; Rig does not execute them in-process. Delegation is available, not guaranteed. The API lookup and original sample count remain in reading.\nWhen: Closes the Rig band. The runnable progression follows without previewing its concrete examples. Sources: SKILL.md construction rules and decision table, rig.ts exports, engines at 564f52a.",
      el,
      ...st,
      still: () => {
        while (st.onNext()) {}
      },
      reading: {
        blocks: [
          { type: "text", text: "Grow the program while keeping schema-defined boundaries: begin with one agent, compose calls or expose named children as needed, and add turn middleware or choose an engine independently. This is an illustrative capability map, not an execution order or a promise that every program shares identical schemas." },
          { type: "text", text: "API reference from skills/rig/SKILL.md, skills/rig/rig.ts and skills/rig/engines at 564f52a1111710fa71a2976d47cbeb16abbd38dd. At that source snapshot, 666 Markdown sample programs in skills/rig/samples illustrate the parts. Export one agent or workflow per program. defineTool adds custom tools." },
          table("Rig's parts", ["Part", "Snippet", "What it is for", "Related API"], R.map(([k, c, w, d, sm]) => [`${w} (${k})`, c.replace(/<\/?b>/g, ""), d, sm])),
        ],
      },
    };
  },
});
