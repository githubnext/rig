window.CracktroDeck.slide({
  id: "sample-contract",
  css: `
    .sc-body { display:grid; grid-template-columns: 890px 1fr; gap:38px; align-items:start; min-height:0; }
    .sc-code { font-size:23px; line-height:1.3; padding:20px 24px; }
    .sc-line { display:block; min-height:1.3em; color:#9198a1; transition:color .2s; }
    .sc-line.on { color:#f0f6fc; }
    .sc-line.on.sc-schema { color:var(--ac); }
    .sc-aside { display:grid; gap:16px; }
    .sc-label { margin:0; font:500 19px/1.3 var(--mono); color:#c9d1d9; }
    .sc-outcome { padding:20px 24px; border-left:4px solid var(--ac); background:#151b23; border-radius:0 14px 14px 0; }
    .sc-outcome h3 { margin:0 0 12px; font-size:30px; color:#f0f6fc; }
    .sc-outcome pre { margin:0; font:400 24px/1.4 var(--mono); color:#e6edf3; white-space:pre-wrap; }
    .sc-outcome p { margin:12px 0 0; font-size:24px; color:#c9d1d9; }
    .sc-blocked { border-left-style:dashed; }
    .sc-blocked b { color:var(--ac); font-weight:500; }
    .sc-payoff { margin:0; font-size:28px; font-weight:600; color:var(--ac); }
    .sc-hidden { visibility:hidden; }
    @media (prefers-reduced-motion:reduce) { .sc-line { transition:none; } }
  `,
  build: ({ h, head, em, table }) => {
    const file = "src/samples/02-review-git-diff.ts";
    const src = [
      'import { agent, s } from "rig";',
      "",
      "const reviewDiff = agent({",
      '  model: "small",',
      '  instructions: "Review the repository diff.",',
      "  input: s.object({ diff: s.string }),",
      "  output: s.object({",
      "    summary: s.string,",
      "    findings: s.array(s.object({",
      "      file: s.string,",
      "      line: s.optional(s.number),",
      "      message: s.string,",
      "    })),",
      "  }),",
      "});",
      "",
      'const result = await reviewDiff({ diff: "+ fix()" });',
      "console.log(result.summary);",
      "export default reviewDiff;",
    ].join("\n");
    const revision = "b20ffe70c26e85c285cdf5fa764464accb2fc60b";
    const ev = window.CracktroDeck.evidence({
      kind: "markdown", title: "Catalog sample 02: typed diff reviewer", file, first: 12,
      lines: [
        "  output: s.object({", "    summary: s.string,", "    findings: s.array(s.object({",
        "      file: s.string,", "      line: s.optional(s.number),", "      message: s.string,",
        "    })),", "  }),", "});",
      ],
      href: `https://github.com/githubnext/rig/blob/${revision}/${file}?plain=1#L12-L20`,
      note: "Runnable adaptation: one diff input instead of diff + status, shorter instructions, small model alias, and a literal input invocation. Output schema preserved.",
    });
    const validation = window.CracktroDeck.evidence({
      kind: "markdown", title: "Runtime: return checked output or throw", file: "skills/rig/rig.ts", first: 2165,
      lines: [
        "        if (context.response !== undefined) {",
        "          const analysis = analyzeResponse(context.response, context.outputSchema, context.spec.name, context.turn);",
        "          if (analysis.ok) {",
        "            debugAgentComplete({ agent: normalizedSpec.name, turn, output: analysis.output });",
        "            return analysis.output;",
        "          }",
        "          debugAgentError({ agent: normalizedSpec.name, turn, error: analysis.error });",
        "          throw analysis.error;",
        "        }",
      ],
      href: `https://github.com/githubnext/rig/blob/${revision}/skills/rig/rig.ts?plain=1#L2165-L2173`,
      note: "Without a repair addon, a reply that fails parsing or output validation throws AgentError. This displayed program does not install repair(). Validation checks shape, not whether the review is correct.",
    });
    const accepted = h("div", { class: "sc-outcome" },
      h("h3", {}, "MATCH → result"),
      h("pre", {}, '{\n  summary: "Guard added.",\n  findings: []\n}'),
      h("p", {}, "result.summary is a string."));
    const blocked = h("div", { class: "sc-outcome sc-blocked" },
      h("h3", {}, "MISMATCH → throws"),
      h("pre", {}, 'findings[0].line: "twelve"'),
      h("p", {}, "Reply excerpt: line must be a number or absent."),
      h("p", {}, h("b", {}, "AgentError · validation"), " — no result returned."));
    const payoff = h("p", { class: "sc-payoff" }, "A checked shape. Not a correctness guarantee.");
    const aside = h("div", { class: "sc-aside" },
      h("p", { class: "sc-label" }, "ILLUSTRATIVE REPLIES · catalog sample 02"),
      accepted, blocked, payoff,
      h("div", {}, ev, validation));
    const code = h("pre", { class: "ct-code sc-code", "aria-label": "Runnable TypeScript adaptation of catalog sample 02" },
      ...src.split("\n").map((line, index) => h("span", {
        class: `sc-line${index >= 6 && index <= 13 ? " sc-schema" : ""}`,
        "data-line": String(index),
      }, line || "\u00a0")));
    const body = h("div", { class: "sc-body" }, code, aside);
    let step = 0;
    const show = () => {
      body.dataset.step = String(step);
      for (const [element, from] of [[accepted, 1], [blocked, 2], [payoff, 3]]) {
        element.classList.toggle("sc-hidden", step < from);
        element.setAttribute("aria-hidden", String(step < from));
      }
      code.querySelectorAll(".sc-line").forEach(line => {
        const n = Number(line.dataset.line);
        line.classList.toggle("on", step === 0 ? n >= 6 && n <= 13
          : step === 1 ? n === 16 || n === 17
          : step === 2 ? n === 10 : n >= 6 && n <= 17);
      });
    };
    show();
    return {
      group: "samples",
      el: h("section", { class: "slide ct g-samples" },
        head("Rig in code", ["Declare the shape. ", em("Get checked data.")], "The output schema decides what crosses back to your caller."),
        body),
      notes: "What: Follow the output schema to a matching illustrative result, then a mismatched reply whose line is a string. The final beat separates checked shape from review correctness.\nWhy: Without a repair addon, an invalid reply throws AgentError rather than returning unchecked data. Optional means absent or a number, not any value. Both replies are synthetic, not measured runs.\nWhen: Use this boundary before consuming a review in code. The adaptation preserves sample 02's output schema, uses small instead of mini, omits status, shortens instructions and supplies a literal diff. Next, replace that literal with workspace context.",
      enter(dir) { step = dir < 0 ? 3 : 0; show(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; show(); return true; },
      onPrev() { if (step === 0) return false; step--; show(); return true; },
      still: show,
      reading: { blocks: [{ type: "code", text: src }, table("Illustrative outcomes at the caller", ["Reply", "Consequence"], [["Matching summary and findings", "Returns a checked object; result.summary is a string"], ['findings[0].line is "twelve"', "Throws AgentError with kind validation; no result returned"], ["Shape passes", "Does not establish review correctness"]])] },
    };
  },
});
