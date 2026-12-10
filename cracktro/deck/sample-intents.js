window.CracktroDeck.slide({
  id: "sample-intents",
  css: `
    .si-body { display:grid; gap:24px; align-content:start; }
    .si-body .ct-code { font-size:27px; line-height:1.5; }
    .si-row { display:grid; grid-template-columns:1fr 1fr; gap:28px; }
    .si-row .ct-code { font-size:22px; white-space:pre-wrap; overflow-wrap:anywhere; }
    .si-row .ct-card { gap:16px; }
  `,
  build: ({ h, head, em, card, at, steps }) => {
    const file = "skills/rig/samples/02-review-git-diff.md";
    const src = [
      'import { p } from "rig";',
      "",
      "export default p`Review ${p.bash(\"git diff --stat\")} and",
      '  ${p.bash("git status --short")} and return a concise',
      "  summary with key findings.`;",
    ].join("\n");
    const command = "echo 'Review this workspace' | node skills/rig/rig.ts \\\n  skills/rig/samples/02-review-git-diff.md";
    const typed = 'await reviewDiff({\n  diff: p.bash("git diff --stat"),\n  status: p.bash("git status --short"),\n});';
    const ev = window.CracktroDeck.evidence({
      kind: "markdown", title: "Catalog sample 02: prompt template and intents", file, first: 3,
      lines: ["```rig", 'import { p } from "rig";', "", "// Agent role: review the repository diff and return a structured summary.", "", 'export default p`Review ${p.bash("git diff --stat")} and ${p.bash("git status --short")} and return a concise summary with key findings.`;', "```"],
      href: `https://github.com/githubnext/rig/blob/b20ffe70c26e85c285cdf5fa764464accb2fc60b/${file}?plain=1#L3-L9`,
      note: "The complete Markdown program; on-slide line breaks are for readability. Its TypeScript counterpart supplies the same intents as typed input fields.",
    });
    const body = h("div", { class: "si-body" },
      h("pre", { class: "ct-code" }, src),
      h("div", { class: "si-row" },
        at(1, card("Run the catalog program", "The launcher accepts Markdown", h("pre", { class: "ct-code" }, command))),
        at(2, card("Same intent / typed input", "Or pass intents to the agent", h("pre", { class: "ct-code" }, typed)))),
      at(3, h("p", { class: "ct-note" }, h("b", {}, "A request, not local execution. "), "p.bash describes work for the model's tools; Rig does not execute this shell command in-process.")),
      h("div", { class: "ct-ev-row" }, ev, h("a", { href: "https://github.com/githubnext/rig/blob/b20ffe70c26e85c285cdf5fa764464accb2fc60b/src/samples/02-review-git-diff.ts#L22-L25", target: "_blank", rel: "noopener" }, "Typed invocation source")));
    return {
      group: "samples",
      el: h("section", { class: "slide ct g-samples" }, head("Rig samples / context", ["Prompt templates ", em("carry intent")], "Use p`...` to compose instructions with requests for workspace context."), body),
      notes: "What: The complete prompt-template program from Markdown sample 02, wrapped across lines for projection. The lower panels show its real launcher command and the typed invocation in its TypeScript counterpart.\nWhy: p.bash is declarative: it asks the model to use its tools, rather than running a process inside the harness. Availability and permissions still depend on the engine. A prompt-only program does not declare the typed result contract shown previously.\nWhen: Use this form for a concise task, or put the same intents in typed inputs when another caller needs checked data.",
      ...steps(body, 3),
      still: () => body.querySelectorAll("[data-at]").forEach(x => x.classList.add("on")),
      reading: { blocks: [{ type: "code", text: src }, { type: "code", text: command }, { type: "code", text: typed }, { type: "text", text: "p.bash is a declarative instruction for the model's tools, not in-process shell execution. The typed invocation uses reviewDiff from the complete TypeScript sample 02." }] },
    };
  },
});
