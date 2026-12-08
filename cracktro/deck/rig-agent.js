// What Rig is: the README's review.ts beside the four things Rig does when it runs, read from skills/rig/rig.ts
window.CracktroDeck.slide({
  id: "rig-agent",
  css: `
    .ra { display: grid; grid-template-columns: 760px 1fr; gap: 56px; min-height: 0; align-items: start; }
    .ra-left { display: grid; gap: 14px; justify-items: start; }
    .ra-left .ct-code { font-size: 21px; line-height: 1.48; width: 100%; }
    .ra-left .ct-code u { text-decoration: none; color: #f0f6fc; background: color-mix(in srgb, var(--ac) 22%, transparent); border-radius: 5px; padding: 0 3px; transition: background .4s; }
    .ra-run { display: grid; gap: 14px; counter-reset: ra; }
    .ra-st { display: grid; grid-template-columns: 54px 1fr; gap: 4px 18px; align-items: start; padding: 14px 22px; border-radius: 16px; background: #151b23d0; border: 1px solid #30363d; }
    .ra-st.on { border-color: color-mix(in srgb, var(--ac) 55%, #30363d); }
    .ra-st > i { grid-row: span 2; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; border: 2px solid var(--ac); color: var(--ac); font: 700 22px var(--mono); font-style: normal; }
    .ra-st b { font: 700 27px/1.2 var(--sans); color: #f0f6fc; }
    .ra-st span { font-size: 21px; line-height: 1.35; color: #9198a1; }
    .ra-st code { font-size: 19px; }
    .ra-st pre { grid-column: 2; margin: 4px 0 0; font: 500 17px/1.45 var(--mono); color: #c9d1d9; white-space: pre; }
    .ra-st pre em { font-style: normal; color: var(--ac); }
  `,
  build: ({ h, head, em, at, steps, sfx, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const src = [
      'import { agent, s } from "rig";',
      "",
      "// Agent role: assess a proposed change.",
      "export default agent({",
      '  model: "small",',
      "  input: s.string,",
      "  output: s.object({",
      "    summary: s.string,",
      '    risk: s.enum("low", "medium", "high"),',
      "  }),",
      '  instructions: "Review the proposed change. Summarize it and assess its risk.",',
      "});",
    ];
    const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const code = h("pre", { class: "ct-code", "aria-label": "review.ts, the README's first Rig program" });
    code.innerHTML = src
      .map(l => esc(l))
      .map(l => l.replace(/^(\/\/.*)$/, "<i>$1</i>").replace(/\b(agent|s\.object|s\.string|s\.enum)\b/g, "<b>$1</b>").replace(/^(  )(output|instructions)(:)/, "$1<u>$2</u>$3"))
      .join("\n")
      .replace(/^  <u>instructions<\/u>: "Review the proposed change. Summarize it and assess its risk.",$/m, '  <u>instructions</u>: "Review the proposed change.\n    Summarize it and assess its risk.",');
    const ev = window.CracktroDeck.evidence({
      kind: "markdown",
      title: "README: the first Rig program",
      file: "README.md",
      first: 21,
      lines: ["Save this as `review.ts`:", "", "```ts", ...src.slice(0, 10), '  instructions: "Review the proposed change. Summarize it and assess its risk.",', "});", "```"],
      mark: [27, 30, 31, 32, 34],
      note: "One default-exported agent: a model alias, a string input, an object output with an enum field, and plain-English instructions.",
      href: `https://github.com/githubnext/rig/blob/${SHA}/README.md?plain=1#L21-L36`,
    });
    const S = [
      ["1", "Render one prompt", "Instructions, the output schema and the input become tagged sections:", "<em>&lt;instructions&gt;</em>Review the proposed change…\n<em>&lt;output_schema&gt;</em>{ summary: string, risk: low|medium|high }\n<em>&lt;input&gt;</em>\"Replace the login form\""],
      ["2", "Ask an engine", "A Copilot SDK session by default; Anthropic, Codex, DeepSeek, Gemini or Pi on request."],
      ["3", "Parse and check the reply", "The JSON must match the schema. With repair(), a bad reply is sent back with the error, up to maxTurns (4)."],
      ["4", "Return a typed value", "The caller gets { summary, risk } typed by TypeScript, or an error; never unchecked text."],
    ];
    const run = h(
      "ol",
      { class: "ra-run", style: "margin:0;padding:0;list-style:none" },
      S.map(([n, t, d, pre]) => {
        const li = at(Number(n), h("li", { class: "ra-st" }, h("i", {}, n), h("b", {}, t), h("span", {}, d)));
        if (pre) {
          const p = h("pre", {});
          p.innerHTML = pre;
          li.append(p);
        }
        return li;
      })
    );
    const body = h("div", { class: "ra" }, h("div", { class: "ra-left" }, h("div", { class: "ct-lbl" }, "review.ts · from the README"), code, ev), run);
    const st = steps(body, 4, i => i && sfx("tick"));
    const el = h(
      "section",
      { class: "slide ct g-harness" },
      head("What is Rig", ["An agent is ", em("a typed function")], "Rig is a small TypeScript harness: declare the input, output and instructions; Rig runs it."),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "SOURCE"), h("span", {}, `README.md · skills/rig/rig.ts @ ${SHA.slice(0, 7)}`))
    );
    return {
      id: "rig-agent",
      group: "harness",
      notes:
        "What: The README's first program on the left: one agent with a string input, an object output and one line of instructions. On the right, → walks the four things Rig does when it runs: render one prompt, ask an engine, parse and check the reply, return a typed value.\nWhy: Everything later in the talk is built from this. The fleet's agents write and run programs like this one, so a reader needs the contract first: the schema is the promise, and Rig checks the model kept it.\nWhen: After the workflow path, opening the contract. Source: README.md lines 21 to 36; renderPrompt, analyzeResponse and repair() in skills/rig/rig.ts at 564f52a. Defaults from SKILL.md: model small, maxTurns 4, no addons.",
      el,
      ...st,
      still: () => (body.dataset.step = "4", body.querySelectorAll("[data-at]").forEach(x => x.classList.add("on"))),
      reading: {
        blocks: [
          { type: "text", text: "review.ts, the first program in Rig's README:" },
          { type: "code", text: src.join("\n") },
          table("What Rig does when the agent runs", ["Step", "What happens"], S.map(([n, t, d]) => [`${n}. ${t}`, d])),
        ],
      },
    };
  },
});
