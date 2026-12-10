window.CracktroDeck.slide({
  id: "sample-compose",
  css: `
    .sm-body { display:grid; grid-template-columns:940px 1fr; gap:36px; align-items:start; min-height:0; }
    .sm-body > .ct-code { font-size:22px; line-height:1.36; }
    .sm-side { display:grid; gap:14px; }
    .sm-side .ct-card { padding:18px 24px; gap:10px; }
    .sm-side .ct-card p { font-size:22px; line-height:1.3; }
    .sm-side .ct-code { font-size:20px; line-height:1.35; padding:16px 20px; }
    .sm-side .ct-note, .sm-side > a { font-size:22px; }
  `,
  build: ({ h, head, em, card, at, steps }) => {
    const file = "skills/rig/samples/36-subagent-delegation.md";
    const src = [
      'import { agent, s } from "rig";',
      "const researcher = agent({",
      '  model: "small",',
      "  output: s.object({",
      "    summary: s.string, risks: s.array(s.string)",
      "  }),",
      '  instructions: "Extract implementation details.",',
      "});",
      "const planner = agent({",
      '  model: "small",',
      "  instructions: `Plan the next steps.",
      "    Use the researcher when helpful.`,",
      "  output: s.object({",
      "    decision: s.string, nextSteps: s.array(s.string)",
      "  }),",
      "  agents: { researcher },",
      "});",
      "export default planner;",
    ].join("\n");
    const explicit = 'const research = await researcher({\n  topic: "Explain runtime-visible schemas in one paragraph.",\n});\nawait planner(research);';
    const ev = window.CracktroDeck.evidence({
      kind: "markdown", title: "Catalog sample 36: model-driven delegation", file, first: 12,
      lines: ["const planner = agent({", '  model: "mini",', '  instructions: "Plan the next steps for explaining runtime-visible schemas in one paragraph. Use the researcher when helpful.",', "  output: s.object({ decision: s.string, nextSteps: s.array(s.string) }),", "  agents: { researcher },", "});", "export default planner;"],
      href: `https://github.com/githubnext/rig/blob/b20ffe70c26e85c285cdf5fa764464accb2fc60b/${file}?plain=1#L12-L18`,
      note: "Runnable adaptation of sample 36: small aliases, shorter instructions and expanded formatting. The root may delegate to its named researcher; a child call is not guaranteed.",
    });
    const body = h("div", { class: "sm-body" },
      h("pre", { class: "ct-code" }, src),
      h("div", { class: "sm-side" },
        at(1, card("Model chooses the handoff", "agents: { researcher }", h("p", {}, "The planner can ask a named specialist for help, then return its own checked result."))),
        at(2, card("You choose the order", "Plain TypeScript composes calls", h("pre", { class: "ct-code", style: "white-space:pre-wrap;overflow-wrap:anywhere" }, explicit), h("p", {}, "Excerpt from the TypeScript sample 36; uses its declared input schemas."))),
        at(3, h("p", { class: "ct-note" }, h("b", {}, "From program to fleet: "), "the workflows ahead write and run these same small programs.")),
        ev,
        h("a", { href: "https://github.com/githubnext/rig/blob/b20ffe70c26e85c285cdf5fa764464accb2fc60b/src/samples/36-subagent-delegation.ts#L37-L41", target: "_blank", rel: "noopener" }, "Explicit composition source")));
    return {
      group: "samples",
      el: h("section", { class: "slide ct g-samples" }, head("Rig samples / composition", ["Keep the contract. ", em("Add a specialist.")], "Choose model-driven delegation or explicit awaited calls; they are different control flows."), body),
      notes: "What: An adapted, runnable Markdown sample 36 registers a researcher under a planner. The side panel contrasts explicit sequencing from its TypeScript counterpart, not a second invocation of the displayed Markdown definitions.\nWhy: Registering a child makes delegation available; it does not force the model to call it. If order matters, await the calls yourself and pass the typed result onward. Source models are mini; the adaptation uses small.\nWhen: Add specialists for distinct jobs, then use the fleet story to see who writes, runs and evaluates these programs.",
      ...steps(body, 3),
      still: () => body.querySelectorAll("[data-at]").forEach(x => x.classList.add("on")),
      reading: { blocks: [{ type: "code", text: src }, { type: "text", text: "The planner may delegate through agents: { researcher }. For deterministic order, the TypeScript counterpart declares matching input schemas and explicitly awaits each call." }, { type: "code", text: explicit }] },
    };
  },
});
