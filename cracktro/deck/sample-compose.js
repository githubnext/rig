window.CracktroDeck.slide({
  id: "sample-compose",
  css: `
    .sm-slide { gap:28px; }
    .sm-slide h2 { font-size:70px; }
    .sm-body { display:grid; grid-template-columns:880px 1fr; gap:32px; align-items:start; min-height:0; }
    .sm-shared, .sm-choices { display:grid; gap:14px; }
    .sm-label { margin:0; font:500 20px/1.3 var(--mono); color:#9198a1; }
    .sm-code { font-size:23px; line-height:1.28; padding:18px 22px; }
    .sm-code span { display:block; min-height:1.28em; }
    .sm-choice { border-left:4px dashed #9198a1; padding-left:22px; display:grid; gap:10px; }
    .sm-choice h3 { margin:0; font:600 30px/1.2 var(--sans); color:#f0f6fc; }
    .sm-choice p { margin:0; font-size:24px; color:#c9d1d9; }
    .sm-choice .sm-code { font-size:22px; line-height:1.3; }
    .sm-explicit { border-left-style:solid; border-left-color:var(--ac); }
    .sm-choice b, .sm-code b { color:var(--ac); font-weight:500; }
    .sm-payoff { margin:0; color:var(--ac); font:600 32px/1.2 var(--sans); }
    .sm-evidence { display:flex; gap:12px; flex-wrap:wrap; font-size:20px; }
    .sm-hidden { visibility:hidden; }
    .sm-shared .sm-code { transition:opacity .2s; }
    .sm-body:not([data-step="0"]) .sm-shared .sm-code { opacity:.65; }
    @media (prefers-reduced-motion:reduce) { .sm-shared .sm-code { transition:none; } }
  `,
  build: ({ h, head, em }) => {
    const file = "src/samples/36-subagent-delegation.ts";
    const revision = "b20ffe70c26e85c285cdf5fa764464accb2fc60b";
    const shared = [
      'import { agent, s } from "rig";',
      "const researchShape = s.object({",
      "  summary: s.string, risks: s.array(s.string)",
      "});",
      "const planShape = s.object({",
      "  decision: s.string, nextSteps: s.array(s.string)",
      "});",
      "const researcher = agent({",
      '  model: "small", input: s.object({ topic: s.string }),',
      "  output: researchShape,",
      '  instructions: "Extract implementation details.",',
      "});",
      "const planner = agent({",
      '  model: "small", input: researchShape,',
      "  output: planShape,",
      '  instructions: "Turn research into next steps.",',
      "});",
    ].join("\n");
    const delegated = [
      "const delegateTask = agent({",
      '  model: "small", output: planShape,',
      '  instructions: "Research and plan.",',
      "  agents: { researcher, planner },",
      "});",
      "export default delegateTask;",
    ].join("\n");
    const explicit = [
      "const research = await researcher({",
      '  topic: "Explain runtime-visible schemas.",',
      "});",
      "await planner(research);",
    ].join("\n");
    const code = (src, highlights = []) => h("pre", { class: "ct-code sm-code" },
      ...src.split("\n").map((line, index) => h("span", {}, highlights.includes(index) ? h("b", {}, line) : line)));
    const proof = (title, first, lines, note) => window.CracktroDeck.evidence({
      kind: "markdown", title, file, first, lines, note,
      href: `https://github.com/githubnext/rig/blob/${revision}/${file}?plain=1#L${first}-L${first + lines.length - 1}`,
    });
    const specialistProof = proof("Sample 36: the shared researcher", 5, [
      "const researcher = agent({",
      '  model: "mini",',
      '  instructions: "Extract the most important implementation details from the topic.",',
      "  input: s.object({",
      "    topic: s.string,",
      "  }),",
      "  output: s.object({",
      "    summary: s.string,",
      "    risks: s.array(s.string),",
      "  }),",
      "});",
    ], "Runnable adaptation of the TypeScript catalog sample: small model alias, shorter instructions and topic, shared schema constants, compact formatting. Both views use these same researcher and planner definitions. The catalog program combines the explicit calls with the exported delegation root.");
    const delegationProof = proof("Sample 36: agents make specialists available", 39, [
      "const delegateTask = agent({",
      '  model: "mini",',
      '  instructions: "Use the provided subagents to research a topic and produce practical next steps.",',
      "  output: s.object({",
      "    decision: s.string,",
      "    nextSteps: s.array(s.string),",
      "  }),",
      "  agents: { researcher, planner },",
      "});",
      "",
      "export default delegateTask;",
    ], "Registration makes both specialists available to the root model. It does not require either call or prescribe their order. The planner input and output schemas are preserved from lines 19-30.");
    const awaitProof = proof("Sample 36: the caller awaits the research", 32, [
      "const research = await researcher({",
      '  topic: "Explain runtime-visible schemas in one paragraph.",',
      "});",
      "",
      "await planner(research);",
    ], "These explicit calls finish the researcher successfully before invoking the same planner with its checked result. A failed research call throws instead; no planner call follows.");
    const optional = h("article", { class: "sm-choice" },
      h("h3", {}, "Model chooses the calls"),
      code(delegated, [3]),
      h("p", {}, "Either specialist is available. Neither call is required."));
    const ordered = h("article", { class: "sm-choice sm-explicit" },
      h("h3", {}, "Caller requires research first"),
      code(explicit, [0, 3]),
      h("p", {}, "Research returns ", h("b", {}, "→"), " pass that result to the planner."));
    const payoff = h("p", { class: "sm-payoff" }, "Available ≠ required.");
    const body = h("div", { class: "sm-body" },
      h("div", { class: "sm-shared" },
        h("p", { class: "sm-label" }, "SAME SPECIALISTS · runnable adaptation · sample 36"),
        code(shared), h("div", { class: "sm-evidence" }, specialistProof, delegationProof, awaitProof)),
      h("div", { class: "sm-choices" }, optional, ordered, payoff));
    let step = 0;
    const show = () => {
      body.dataset.step = String(step);
      for (const [element, from] of [[optional, 1], [ordered, 2], [payoff, 3]]) {
        element.classList.toggle("sm-hidden", step < from);
        element.setAttribute("aria-hidden", String(step < from));
      }
    };
    show();
    return {
      group: "samples",
      el: h("section", { class: "slide ct g-samples sm-slide" },
        head("Rig in code", ["Await research ", em("when order matters.")], "One researcher, one planner. Change who controls the handoff."),
        body),
      notes: "What: A runnable adaptation of TypeScript catalog sample 36 keeps one typed researcher and one typed planner shared by two call sites. The delegation root registers both specialists; explicit awaits pass the research result to the same planner.\nWhy: The peak is the explicit data dependency: planner(research) follows successful research. Registration only makes tools available; it guarantees neither a specialist call nor their order. If research throws, the awaited sequence stops.\nWhen: Let the model choose optional help, or encode a prerequisite in TypeScript. This closes the samples band without a fleet claim. Adaptations: small rather than mini, shorter instructions and topic, shared schema constants and compact formatting. The runnable program, as in the catalog, places the explicit calls before the exported delegation root; the panels isolate the two control-flow mechanisms, not alternative measured executions.",
      enter(dir) { step = dir < 0 ? 3 : 0; show(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; show(); return true; },
      onPrev() { if (step === 0) return false; step--; show(); return true; },
      still: show,
      reading: { blocks: [
        { type: "code", text: `${shared}\n\n${explicit}\n\n${delegated}` },
        { type: "text", text: "The shared specialists are identical in both views. The delegation root makes researcher and planner available but does not require either call or their order. Explicit await finishes research successfully, then passes its checked result to the planner. Available is not required." },
      ] },
    };
  },
});
