window.CracktroDeck.slide({
  id: "sample-intents",
  css: `
    .si-body { display:grid; gap:24px; align-content:start; }
    .si-program { position:relative; }
    .si-program .ct-code { font-size:28px; line-height:1.55; padding:24px 30px; }
    .si-program-label { margin-bottom:12px; color:#9198a1; font:500 20px var(--mono); }
    .si-program b { color:var(--ac); }
    .si-flow { display:grid; grid-template-columns:1fr 140px 470px; min-height:200px; align-items:center; }
    .si-request { border-left:5px solid var(--ac); padding:6px 26px; }
    .si-label { color:var(--ac); font:500 21px var(--mono); text-transform:uppercase; letter-spacing:.06em; }
    .si-request blockquote { margin:12px 0 0; font-size:31px; line-height:1.4; color:#e6edf3; max-width:860px; }
    .si-crossing { text-align:center; font-size:60px; color:var(--ac); }
    .si-engine { border-left:2px dashed #9198a1; padding:16px 0 16px 30px; }
    .si-engine h3 { margin:12px 0; font:700 37px var(--display); }
    .si-engine p { margin:0; color:#c9d1d9; font-size:25px; }
    .si-peak { margin:0; font:700 47px/1.2 var(--display); color:#f0f6fc; }
    .si-peak em { color:var(--ac); font-style:normal; }
    .si-footer { min-height:38px; }
    .si-body [data-at]:not(.on) { visibility:hidden; opacity:0; transform:none; }
    .si-body [data-at].on { visibility:visible; }
  `,
  build: ({ h, head, em }) => {
    const revision = "72ec9d1a39a9e84f43675e014f6fbbefe8e6bb61";
    const file = "skills/rig/samples/02-review-git-diff.md";
    const src = [
      'import { p } from "rig";',
      "",
      "export default p`Review ${p.bash(\"git diff --stat\")} and",
      '  ${p.bash("git status --short")} and return a concise',
      "  summary with key findings.`;",
    ].join("\n");
    const reveal = (step, ...children) => h("div", { "data-at": step }, ...children);
    const catalog = window.CracktroDeck.evidence({
      kind: "markdown", title: "Catalog sample 02: complete prompt program", file, first: 3,
      lines: ["```rig", 'import { p } from "rig";', "", "// Agent role: review the repository diff and return a structured summary.", "", 'export default p`Review ${p.bash("git diff --stat")} and ${p.bash("git status --short")} and return a concise summary with key findings.`;', "```"],
      href: `https://github.com/githubnext/rig/blob/${revision}/${file}?plain=1#L3-L9`,
      note: "The complete runnable catalog program. Displayed line breaks add whitespace to the prompt, not new behavior. This prompt-only form declares no output schema.",
    });
    const renderer = window.CracktroDeck.evidence({
      kind: "markdown", title: "Rig renders the intent into an instruction",
      file: "skills/rig/rig.ts", first: 3126,
      lines: [
        "function renderPromptIntentInstruction(intent: PromptIntent): string {",
        "  const options = formatPromptIntentOptions(intent.options);",
        "  switch (intent.mode) {",
        '    case "prompt.text":',
        "      return `Run bash command and return stdout as text: ${intent.command}${promptExecutionContext()}${options}`;",
      ],
      href: `https://github.com/githubnext/rig/blob/${revision}/skills/rig/rig.ts?plain=1#L3126-L3130`,
      note: "The displayed instruction is this renderer's prefix plus the first command. Workflow execution context and any options may append instructions. Tools and permissions belong to the engine; template construction does not spawn a shell.",
    });
    const body = h("div", { class: "si-body" },
      h("div", { class: "si-program" },
        h("div", { class: "si-program-label" }, "CATALOG SAMPLE 02 · complete program · line-wrapped"),
        h("pre", { class: "ct-code" },
          'import { p } from "rig";\n\nexport default p`Review ${',
          h("b", {}, 'p.bash("git diff --stat")'), "} and\n  ${",
          h("b", {}, 'p.bash("git status --short")'),
          "} and return a concise\n  summary with key findings.`;")),
      h("div", { class: "si-flow" },
        reveal(1, h("div", { class: "si-request" },
          h("div", { class: "si-label" }, "Rig renders a prompt instruction"),
          h("blockquote", {}, "Run bash command and return stdout as text: git diff --stat"))),
        reveal(2, h("div", { class: "si-crossing", "aria-label": "Prompt handed to engine" }, "→")),
        reveal(2, h("div", { class: "si-engine" },
          h("div", { class: "si-label" }, "Execution boundary"),
          h("h3", {}, "The engine's tools"),
          h("p", {}, "Run the command, if allowed.")))),
      reveal(2, h("p", { class: "si-peak" }, "The template ", h("em", {}, "requests"), ". It does not execute.")),
      h("div", { class: "si-footer" },
        reveal(3, h("p", { class: "ct-note" }, "Tool availability and permissions still apply. This prompt-only program declares no output schema."))),
      h("div", { class: "ct-ev-row" }, catalog, renderer));
    let step = 0;
    const last = 3;
    const paint = () => {
      body.dataset.step = String(step);
      body.querySelectorAll("[data-at]").forEach(node => {
        const visible = Number(node.dataset.at) <= step;
        node.classList.toggle("on", visible);
        node.setAttribute("aria-hidden", String(!visible));
      });
    };
    paint();
    return {
      group: "samples",
      el: h("section", { class: "slide ct g-samples" },
        head("Rig in code", ["Request shell work ", em("without running it")], "p.bash puts an instruction in the prompt, not a process in the harness."),
        body),
      notes: "What: One complete program from Markdown catalog sample 02, with only projection-friendly line wrapping. Both p.bash calls become prompt instructions; the diagram follows the first one, not a measured tool trace.\nWhy: The peak separates request from execution: constructing a template does not run git. Rig renders an instruction, then the engine's tools may execute it under their availability and permissions. The excerpt shows the instruction prefix; workflow execution context and options can append text. Unlike the preceding typed contract, this prompt-only program declares no output schema and does not promise checked output.\nWhen: Use a prompt template for a concise task that requests workspace context. Run with node skills/rig/rig.ts skills/rig/samples/02-review-git-diff.md. Illustrative mechanism, not a recorded execution or result.",
      enter(dir) { step = dir < 0 ? last : 0; paint(); },
      steps: () => [step, last],
      onNext() { if (step >= last) return false; step++; paint(); return true; },
      onPrev() { if (step <= 0) return false; step--; paint(); return true; },
      still() { step = last; paint(); },
      reading: { blocks: [
        { type: "code", text: src },
        { type: "text", text: "Rig renders p.bash into a prompt instruction: Run bash command and return stdout as text: git diff --stat. The engine's tools may execute that request, if allowed. The template requests; it does not execute. Tool availability and permissions still apply. This prompt-only program declares no output schema." },
      ] },
    };
  },
});
