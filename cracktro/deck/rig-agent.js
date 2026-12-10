// What Rig is: review.ts declares an output schema; three model replies meet Rig's schema check and only the matching one reaches the caller
window.CracktroDeck.slide({
  id: "rig-agent",
  css: `
    .ra { display: grid; grid-template-columns: 600px 1fr; gap: 56px; min-height: 0; align-items: start; }
    .ra-left { display: grid; gap: 12px; justify-items: start; }
    .ra-left .ct-code { font-size: 19px; line-height: 1.5; width: 100%; padding: 18px 22px; }
    .ra-left .ct-code u { text-decoration: none; color: var(--ac); }
    .ra-left .ct-code .ra-out { display: inline-block; margin: 0 -8px; padding: 0 8px; border-left: 3px solid var(--ac); }
    .ra-gate { display: grid; grid-template-columns: 430px 52px 1fr; column-gap: 20px; row-gap: 16px; align-items: center; }
    .ra-gate > .ra-hd { font: 500 18px/1.2 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: #9198a1; }
    .ra-gate > .ra-hd.chk { grid-column: 2; justify-self: center; }
    .ra-reply { margin: 0; padding: 14px 18px; border-radius: 12px; border: 1px dashed #3d444d; font: 500 18px/1.4 var(--mono); color: #9198a1; white-space: pre-wrap; }
    .ra-mark { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; border: 2px solid #6e7681; color: #9198a1; font: 700 24px/1 var(--sans); justify-self: center; }
    .ra-res { display: grid; gap: 4px; }
    .ra-res b { font: 700 26px/1.2 var(--sans); color: #c9d1d9; }
    .ra-res span { font: 500 17px/1.35 var(--mono); color: #9198a1; }
    .ra-lane.ok .ra-reply { border: 1px solid #3d444d; color: #e6edf3; }
    .ra-lane.ok .ra-mark { border-color: var(--ac); color: var(--ac); background: color-mix(in srgb, var(--ac) 14%, transparent); }
    .ra-lane.ok .ra-res b { font-family: var(--mono); font-size: 25px; color: var(--ac); }
    .ra-lane.ok .ra-res span { color: #c9d1d9; }
    .ra-lane { display: contents; }
    .ra-loop { grid-column: 1 / -1; margin: 8px 0 0; padding: 14px 20px; border-top: 1px solid #30363d; font: 400 22px/1.4 var(--sans); color: #9198a1; }
    .ra-loop code { font-size: 20px; color: #e6edf3; }
    .ra-loop i { font-style: normal; color: #e6edf3; margin-right: 10px; }
    .ra [data-k] { transition: opacity .45s ease, transform .45s cubic-bezier(.2,.9,.2,1); }
    .ra [data-k].off { opacity: 0; visibility: hidden; transform: translateY(12px); }
    .ra.rm [data-k] { transition: none; transform: none; }
    @media (prefers-reduced-motion: reduce) { .ra [data-k] { transition: none; transform: none; } }
    body.light .ra-gate > .ra-hd, body.light .ra-reply, body.light .ra-res span, body.light .ra-loop { color: #59636e; }
    body.light .ra-reply { border-color: #afb8c1; background: #ffffffb3; }
    body.light .ra-mark { border-color: #818b98; color: #59636e; }
    body.light .ra-res b, body.light .ra-loop code, body.light .ra-loop i { color: #1f2328; }
    body.light .ra-lane.ok .ra-reply { border-color: #818b98; color: #1f2328; }
    body.light .ra-lane.ok .ra-res span { color: #424a53; }
    body.light .ra-loop { border-color: #d1d9e0; }
    body.light .ct.g-harness.ra-slide { --ac: #bc4c00; }
  `,
  build: ({ h, head, em, sfx, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const blob = (file, a, b) => `https://github.com/githubnext/rig/blob/${SHA}/${file}?plain=1#L${a}-L${b}`;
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
    const shown = [src[0], "", ...src.slice(3, 6), "@@OUT@@", src[10].replace('change. ', 'change.\n    '), src[11]];
    const code = h("pre", { class: "ct-code", "aria-label": "review.ts from Rig's README. The output field declares an object with a summary string and a risk of low, medium or high." });
    code.innerHTML = shown
      .map(l => (l === "@@OUT@@" ? "@@OUT@@" : esc(l).replace(/\b(agent|s\.string)\b/g, "<b>$1</b>")))
      .join("\n")
      .replace("@@OUT@@", `<span class="ra-out"><u>output</u>: s.object({\n    summary: s.string,\n    risk: s.enum("low", "medium", "high"),\n  }),</span>`);
    const readme = window.CracktroDeck.evidence({
      kind: "markdown",
      title: "README: the first Rig program",
      file: "README.md",
      first: 21,
      lines: ["Save this as `review.ts`:", "", "```ts", ...src, "```"],
      mark: [30, 31, 32, 33],
      note: "The output field is the promise: an object with a summary string and a risk that must be low, medium or high.",
      href: blob("README.md", 21, 36),
    });
    const loop = window.CracktroDeck.evidence({
      kind: "markdown",
      title: "skills/rig/rig.ts: check, then return or throw",
      file: "skills/rig/rig.ts",
      first: 2165,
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
      mark: [2166, 2169, 2172],
      note: "Without addons, the agent loop checks the reply once: a match is returned, anything else throws the AgentError. The three error lines on the slide are analyzeResponse's real messages for these replies at 564f52a.",
      href: blob("skills/rig/rig.ts", 2165, 2173),
    });
    const retry = window.CracktroDeck.evidence({
      kind: "markdown",
      title: "skills/rig/rig.ts: repair() re-asks until maxTurns",
      file: "skills/rig/rig.ts",
      first: 1543,
      lines: [
        "    const analysis = analyzeResponse(context.response, context.outputSchema, context.spec.name, context.turn);",
        "    if (analysis.ok) {",
        "      context.completed = true;",
        "      context.output = analysis.output;",
        "      return;",
        "    }",
        "    if (context.turn >= context.maxTurns) {",
        "      context.error = analysis.error;",
        "      return;",
        "    }",
        "    context.nextPrompt = defaultRepairPrompt(context.spec, analysis.error);",
      ],
      mark: [1549, 1550, 1553],
      note: "With repair(), a failed check becomes the next prompt (the error, the schema and the previous reply) until the turn limit; maxTurns defaults to 4 (line 3266). The last failure still throws.",
      href: blob("skills/rig/rig.ts", 1543, 1553),
    });
    const L = [
      { k: 1, reply: "Looks fine to me, low risk.", mark: "✗", res: "throws AgentError", why: "returned invalid JSON: No JSON value found." },
      { k: 2, reply: '{ "summary": "New login form",\n  "risk": "severe" }', mark: "✗", res: "throws AgentError", why: '$.risk: expected "low" | "medium" | "high", got string ("severe")' },
      { k: 3, reply: '{ "summary": "New login form",\n  "risk": "medium" }', mark: "✓", res: '{ summary, risk: "medium" }', why: 'typed: risk is "low" | "medium" | "high"', ok: true },
    ];
    const lanes = L.map(l =>
      h("div", { class: "ra-lane" + (l.ok ? " ok" : "") },
        h("pre", { class: "ra-reply", "data-k": String(l.k) }, l.reply),
        h("i", { class: "ra-mark", "data-k": String(l.k), "aria-hidden": "true" }, l.mark),
        h("div", { class: "ra-res", "data-k": String(l.k) }, h("b", {}, l.res), h("span", {}, l.why)))
    );
    const loopNote = h("p", { class: "ra-loop", "data-k": "4" }, h("i", { "aria-hidden": "true" }, "↻"), "Add ", h("code", {}, "repair()"), " and each ✗ goes back to the model with its error, up to 4 turns. The caller still gets a value or an error.");
    const gate = h("div", { class: "ra-gate", role: "img" },
      h("div", { class: "ra-hd" }, "Model reply"), h("div", { class: "ra-hd chk", "aria-label": "check" }, "✓✗"), h("div", { class: "ra-hd" }, "Your code gets"),
      ...lanes, loopNote);
    const body = h("div", { class: "ra" },
      h("div", { class: "ra-left" }, h("div", { class: "ct-lbl" }, "review.ts · the promise"), code, h("div", { class: "ct-ev-row" }, readme, loop, retry)),
      gate);
    const el = h(
      "section",
      { class: "slide ct g-harness ra-slide" },
      head("What is Rig", ["Only a reply that matches ", em("reaches your code")], "Declare the output schema; Rig checks every model reply against it and returns a typed value or throws."),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "ILLUSTRATIVE"), h("span", {}, `replies invented · errors are rig.ts's own · README.md · skills/rig/rig.ts @ ${SHA.slice(0, 7)}`))
    );
    const LABEL = [
      "Rig's schema check, waiting for model replies.",
      'Reply 1, plain prose "Looks fine to me, low risk.": not JSON, so Rig throws an AgentError.',
      'Reply 2, JSON with risk "severe": risk must be low, medium or high, so Rig throws an AgentError.',
      'Reply 3, JSON with risk "medium": it matches, so your code gets a typed object. Only this reply gets through.',
      "With repair(), each failed reply is sent back with its error, up to 4 turns; the caller still gets a value or an error.",
    ];
    const last = 4;
    let step = 0;
    const show = next => {
      step = next;
      body.dataset.rs = String(step);
      body.classList.toggle("rm", window.CracktroDeck.reducedMotion());
      body.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("off", Number(x.dataset.k) > step));
      gate.setAttribute("aria-label", LABEL.slice(0, step + 1).join(" "));
    };
    show(0);
    const go = d => {
      const next = step + d;
      if (next < 0 || next > last) return false;
      show(next);
      if (d > 0) sfx("tick");
      return true;
    };
    return {
      id: "rig-agent",
      group: "harness",
      notes:
        "What: review.ts from the README declares its output: a summary string and a risk of low, medium or high. Three replies meet Rig's check. Prose is not JSON: AgentError. JSON with risk severe fails the enum: AgentError. JSON with risk medium matches, and that is the only reply the caller ever sees. Last step: repair() sends each failure back with its error, up to maxTurns (4).\nWhy: This is the contract every later slide relies on. The model writes text; Rig decides what reaches your code, and it is a value of the declared type or an error, never loose text. It checks the shape, not whether the review is right.\nWhen: After the workflow path, opening the contract. Illustrative replies; the error strings are analyzeResponse's actual messages for them at 564f52a. Sources: README.md lines 21 to 36; skills/rig/rig.ts lines 2165 to 2173 (no addons: return or throw), 1543 to 1553 (repair) and 3266 (maxTurns default 4).",
      el,
      enter(dir = 1) {
        show(dir < 0 ? last : 0);
      },
      steps: () => [step, last],
      onNext: () => go(1),
      onPrev: () => go(-1),
      still: () => show(last),
      reading: {
        blocks: [
          { type: "text", text: "review.ts, the first program in Rig's README. Its output field is the promise:" },
          { type: "code", text: src.join("\n") },
          table("Three illustrative replies meet Rig's schema check", ["Model reply", "Check", "Your code gets"], L.map(l => [l.reply.replace(/\n/g, " "), l.mark, `${l.res}: ${l.why}`])),
          { type: "text", text: "With repair(), each failed reply goes back to the model with its error, up to maxTurns (4). The caller still gets a value of the declared type or an error, never loose text." },
        ],
      },
    };
  },
});
