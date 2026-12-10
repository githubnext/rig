window.CracktroDeck.slide({
  id: "rig-skill",
  css: `
    .rs { position: relative; height: 550px; --rs-line: #48515c; }
    .rs-install { margin: 0 0 28px; color: #f0f6fc; font: 500 30px/1.4 var(--mono); }
    .rs-install span { color: var(--ac); }
    .rs-folder { position: relative; border: 2px solid var(--rs-line); border-radius: 0 20px 20px; padding: 48px 36px 30px; }
    .rs-tab { position: absolute; top: -25px; left: -2px; margin: 0; padding: 5px 22px; background: #151b23; border: 2px solid var(--rs-line); border-bottom: 0; border-radius: 12px 12px 0 0; color: #c9d1d9; font: 500 23px/1.4 var(--mono); }
    .rs-trace { display: grid; grid-template-columns: 430px 100px 430px 100px 1fr; align-items: center; min-height: 240px; }
    .rs-node { align-self: stretch; padding: 18px 22px; border-left: 3px solid var(--rs-line); }
    .rs-node h3 { margin: 12px 0 18px; font: 600 32px/1.2 var(--mono); color: #f0f6fc; }
    .rs-node p { margin: 0; font-size: 25px; line-height: 1.4; color: #c9d1d9; }
    .rs-label { color: var(--ac); font: 600 19px/1.2 var(--mono); text-transform: uppercase; letter-spacing: .08em; }
    .rs-arrow { text-align: center; font: 500 52px/1 var(--sans); color: var(--ac); }
    .rs-program { border: 1px dashed var(--rs-line); border-radius: 10px; background: #0d1117; }
    .rs-program code { display: block; font-size: 23px; line-height: 1.5; white-space: pre; }
    .rs .rs-reveal { transition: opacity .3s ease; }
    .rs .rs-reveal[aria-hidden="true"] { opacity: 0; visibility: hidden; pointer-events: none; }
    .rs .rs-node.on { border-left-color: var(--ac); }
    .rs-question { position: absolute; top: 145px; left: 36px; margin: 0; font: 600 46px/1.3 var(--display); color: #c9d1d9; }
    .rs-question[aria-hidden="true"] { visibility: hidden; }
    .rs-program small { display: block; margin-top: 16px; font-size: 19px; color: #c9d1d9; }
    .rs-landing { min-height: 60px; margin: 30px 0 0; font: 700 40px/1.2 var(--display); color: var(--ac); }
    .rs-bottom { display: flex; justify-content: space-between; align-items: center; margin-top: 20px; gap: 24px; }
    .rs-bottom p { margin: 0; font-size: 23px; color: #c9d1d9; }
    .rs-evidence { display: flex; gap: 14px; }
    @media (prefers-reduced-motion: reduce) { .rs .rs-reveal { transition: none; } }
  `,
  build: ({ h, head, em, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const E = window.CracktroDeck.evidence;
    const proof = E({
      kind: "markdown",
      title: "README: copy the skill, provision dependencies separately",
      file: "README.md",
      first: 7,
      lines: ["Install the skill for your coding agent (GitHub CLI 2.90+):", "", "```bash", "gh skill install githubnext/rig rig", "```"],
      mark: [10],
      note: "README line 50: gh skill install copies the skill but does not install SDK dependencies. Find the installed directory with gh skill list and substitute it for skills/rig in launcher commands. Node.js 24+ and a configured engine are also required.",
      href: `https://github.com/githubnext/rig/blob/${SHA}/README.md?plain=1#L7-L11`,
    });
    const inventory = E({
      kind: "markdown",
      title: "Skill entry point and measured inventory at 564f52a",
      file: "skills/rig/SKILL.md",
      first: 10,
      lines: [
        "Minimal TypeScript harness for typed agents in sandboxed workflows and runnable `rig` markdown fences.",
        "",
        "Use this file for construction defaults. Load only the focused reference named by the task; do not read every reference preemptively.",
      ],
      mark: [10, 12],
      note: "Measured source inventory at commit 564f52a1111710fa71a2976d47cbeb16abbd38dd: SKILL.md has 150 lines; its Focused references section links 13 guides. skills/rig/engines has 5 provider adapters (anthropic, codex, deepseek, gemini, pi; utils.ts excluded). skills/rig/samples contains 666 program files. Reproduce with git show <commit>:skills/rig/SKILL.md and git ls-tree -r --name-only <commit> skills/rig/{engines,samples}. These are historical file counts, not installation or execution measurements.",
      href: `https://github.com/githubnext/rig/blob/${SHA}/skills/rig/SKILL.md?plain=1#L10-L12`,
    });
    const guide = h("div", { class: "rs-node rs-reveal", "data-rs-at": "1" },
      h("span", { class: "rs-label" }, "Instructions for the coding agent"),
      h("h3", {}, "SKILL.md"),
      h("p", {}, "Construction rules", h("br"), "+ the reference this task needs"));
    const program = h("div", { class: "rs-node rs-program rs-reveal", "data-rs-at": "2" },
      h("span", { class: "rs-label" }, "The agent writes \u00b7 schematic"),
      h("h3", {}, "review.ts"),
      h("code", {}, "import { agent } from \"rig\";\nexport default agent({\n  /* task + schema */\n});"),
      h("small", {}, "Generated in your workspace, not installed"));
    const runtime = h("div", { class: "rs-node rs-reveal", "data-rs-at": "3" },
      h("span", { class: "rs-label" }, "The agent launches"),
      h("h3", {}, "run.ts"),
      h("p", {}, "rig.ts executes the program", h("br"), "and checks the result"));
    const landing = h("p", { class: "rs-landing rs-reveal", "data-rs-at": "3" }, "The manual ships with the machine.");
    const question = h("p", { class: "rs-question" }, "Just a folder of instructions?");
    const body = h("div", { class: "rs" },
      h("p", { class: "rs-install" }, h("span", {}, "$ "), "gh skill install githubnext/rig rig"),
      h("div", { class: "rs-folder" },
        h("p", { class: "rs-tab" }, "Installed Rig skill folder"),
        question,
        h("div", { class: "rs-trace", role: "group", "aria-label": "From instructions to a checked result" },
          guide,
          h("div", { class: "rs-arrow rs-reveal", "data-rs-at": "2", "aria-hidden": "true" }, "\u2192"),
          program,
          h("div", { class: "rs-arrow rs-reveal", "data-rs-at": "3", "aria-hidden": "true" }, "\u2192"),
          runtime),
        landing),
      h("div", { class: "rs-bottom" },
        h("p", {}, "Copies files, not SDK dependencies. Provision Node + SDKs + engine access separately."),
        h("div", { class: "rs-evidence" }, proof, inventory)));
    const el = h("section", { class: "slide ct g-harness" },
      head("What is Rig", ["Install the instructions. ", em("Get the harness.")]),
      body,
      h("div", { class: "ct-meas ill" }, h("b", {}, "SOURCE"),
        h("span", {}, `README + skills/rig/ @ ${SHA.slice(0, 7)} \u00b7 schematic, not an execution trace`)));
    let step = 0;
    const paint = () => {
      body.dataset.step = String(step);
      question.setAttribute("aria-hidden", String(step !== 0));
      body.querySelectorAll("[data-rs-at]").forEach(node => {
        const shown = Number(node.dataset.rsAt) <= step;
        node.setAttribute("aria-hidden", String(!shown));
        node.classList.toggle("on", shown);
      });
    };
    paint();
    return {
      id: "rig-skill",
      group: "harness",
      el,
      notes: "What: The install copies a skill folder containing both construction guidance and executable harness code. Step through its instructions, an illustrative generated program, then its launcher and checked result. review.ts is an illustrative schematic, not a file shipped in the skill, and its body is intentionally elided; a generated program can be saved outside the skill folder. No SDK installation or model call is shown.\nWhy: The documentation is not a separate SDK tutorial: the coding agent can read guidance and launch through code distributed together. The same delivery mechanism serves the repository's own workflow agents, examined next.\nWhen: After the prose-versus-checked-value introduction; before workflow adoption and the real typed-agent example. Installation alone is insufficient: Node.js 24+, SDK dependencies and engine access must be provisioned. Source README.md lines 7-50 and skills/rig/SKILL.md at 564f52a1111710fa71a2976d47cbeb16abbd38dd. Historical measured inventory preserved under Show evidence: 150 SKILL.md lines, 13 focused references, 5 provider adapters excluding utils.ts, 666 sample programs. None measures adoption or execution success.",
      enter(dir) { step = dir < 0 ? 3 : 0; paint(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; paint(); return true; },
      onPrev() { if (step === 0) return false; step--; paint(); return true; },
      still() { paint(); },
      reading: { blocks: [
        { type: "text", text: "Install the instructions. Get the harness. The manual ships with the machine." },
        { type: "code", text: "gh skill install githubnext/rig rig" },
        table("From instructions to a checked value", ["Artifact", "Role"], [
          ["SKILL.md + focused reference", "The coding agent reads construction rules and task-specific guidance."],
          ["review.ts (illustrative, body elided)", "The coding agent writes a program; it need not live in the skill folder."],
          ["run.ts + rig.ts", "The launcher runs the program through the harness, which checks its output."],
        ]),
        { type: "text", text: "Installation copies files, not SDK dependencies. Provision Node.js 24+, SDKs and engine access separately. Source: README.md and skills/rig at commit " + SHA + ". Historical inventory: 150 SKILL.md lines, 13 focused references, 5 provider adapters, 666 sample programs." },
      ] },
    };
  },
});
