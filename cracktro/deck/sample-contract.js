window.CracktroDeck.slide({
  id: "sample-contract",
  css: `
    .sc-body { display:grid; grid-template-columns: 880px 1fr; gap:40px; align-items:start; min-height:0; }
    .sc-code { font-size:22px; line-height:1.35; }
    .sc-aside { display:grid; gap:20px; }
    .sc-aside .ct-card { padding:22px 26px; }
    .sc-aside .ct-card p { font-size:25px; }
  `,
  build: ({ h, head, em, card, at, steps, table }) => {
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
    const ev = window.CracktroDeck.evidence({
      kind: "markdown", title: "Catalog sample 02: typed diff reviewer", file, first: 12,
      lines: [
        "  output: s.object({", "    summary: s.string,", "    findings: s.array(s.object({",
        "      file: s.string,", "      line: s.optional(s.number),", "      message: s.string,",
        "    })),", "  }),", "});",
      ],
      href: `https://github.com/githubnext/rig/blob/b20ffe70c26e85c285cdf5fa764464accb2fc60b/${file}?plain=1#L12-L20`,
      note: "Runnable adaptation: one diff input instead of diff + status, shorter instructions, small model alias, and a literal input invocation. Output schema preserved.",
    });
    const aside = h("div", { class: "sc-aside" },
      at(1, card("1 / declare", "s.* is the contract", h("p", {}, "An object in, an object out. Arrays and optional fields stay explicit."))),
      at(2, card("2 / invoke", "await returns checked data", h("p", {}, "TypeScript infers result.summary and result.findings from the output schema."))),
      at(3, card("3 / reuse", "Start from a real sample", h("p", {}, "Sample 02 contains the complete workspace reviewer. This adaptation supplies a literal diff."))),
      ev);
    const body = h("div", { class: "sc-body" }, h("pre", { class: "ct-code sc-code" }, src), aside);
    return {
      group: "samples",
      el: h("section", { class: "slide ct g-samples" },
        head("Rig samples / contract", ["Declare the shape. ", em("Call the agent.")], "A runnable adaptation of catalog sample 02, with the same structured output."),
        body),
      notes: "What: A compact adaptation of the catalog's typed diff reviewer, with a literal input so the call is visible. Walk from s.object and s.array to the awaited result.\nWhy: Schemas serve both TypeScript and runtime validation; an optional line number is not an untyped escape hatch. The example uses small rather than the source fixture's mini alias and omits its status field.\nWhen: Start here when a caller needs a predictable review record. The evidence opens the canonical source; this is code, not a measured model result.",
      ...steps(body, 3),
      still: () => body.querySelectorAll("[data-at]").forEach(x => x.classList.add("on")),
      reading: { blocks: [{ type: "code", text: src }, table("From declaration to call", ["Syntax", "Meaning"], [["s.object / s.array", "Runtime-checked structured input and output"], ["s.optional(s.number)", "A finding may omit its line number"], ["await reviewDiff({ diff })", "Returns the inferred output type or throws"]])] },
    };
  },
});
