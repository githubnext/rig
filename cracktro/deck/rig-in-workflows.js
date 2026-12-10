// How Rig meets the fleet: a workflow installs the skill, its agent writes a program, Rig runs it and returns checked JSON
window.CracktroDeck.slide({
  id: "rig-in-workflows",
  css: `
    .rw { display: grid; grid-template-rows: auto auto; gap: 30px; min-height: 0; }
    .rw .fm-svg { width: 100%; height: auto; --c: var(--ac); overflow: visible; }
    .rw-n { font: 700 23px var(--sans); fill: #f0f6fc; text-anchor: middle; }
    .rw-sub { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rw-tally { display: grid; grid-template-columns: 1.9fr 1fr 1fr; gap: 18px; align-items: start; }
    .rw-g { display: grid; gap: 10px; align-content: start; padding: 16px 22px; border-radius: 16px; background: #151b23d0; border: 1px solid #30363d; opacity: 0; transform: translateY(12px); transition: opacity .45s, transform .45s; }
    .rw[data-step="1"] .rw-g { opacity: 1; transform: none; }
    .rw-g:nth-child(2) { transition-delay: .15s; }
    .rw-g:nth-child(3) { transition-delay: .3s; }
    .rw-g h3 { margin: 0; display: flex; align-items: baseline; gap: 14px; font: 700 25px/1.2 var(--sans); color: #f0f6fc; }
    .rw-g h3 b { font: 800 44px/1 var(--display); color: var(--ac); }
    .rw-g h3.dim b { color: #8b949e; }
    .rw-g ul { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px 8px; }
    .rw-g li { padding: 3px 10px; border-radius: 8px; background: #0d1117; border: 1px solid #30363d; font: 500 17px/1.3 var(--mono); color: #c9d1d9; }
    @media (prefers-reduced-motion: reduce) { .rw-g { transition: none; } }
  `,
  build: ({ h, head, em, steps, sfx, table }) => {
    const { aw, s } = window.CracktroDeck;
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const Y = 70;
    const N = [
      ["rw-skill", 110, "Skill installed", "skills: [skills/rig]"],
      ["rw-agent", 470, "Workflow agent", "reads SKILL.md, writes"],
      ["rw-run", 830, "Launcher", "run_rig or node run.ts"],
      ["rw-sdk", 1170, "Copilot SDK", "a session per agent call"],
      ["rw-out", 1530, "Checked JSON", "then a safe output"],
    ];
    const markup = [
      s("defs", {}, aw.arrows("rwA")),
      aw.edges(
        [
          ["rw-e1", `M 156 ${Y} L 414 ${Y}`, "b", "prompt", 285, Y - 22],
          ["rw-e2", `M 526 ${Y} L 784 ${Y}`, "p", "program", 655, Y - 22],
          ["rw-e3", `M 876 ${Y} L 1114 ${Y}`, "p", "prompt per agent", 995, Y - 22],
          ["rw-e4", `M 1226 ${Y} L 1484 ${Y}`, "p", "typed value", 1355, Y - 22],
        ],
        { prefix: "rwA" }
      ),
      aw.box({
        id: "rw-skill",
        x: 110,
        y: Y,
        icon: "package",
        evidence: { kind: "yaml", title: "Rig Skill Integration: the skill and the shared template", file: ".github/workflows/rig-skill-integration.md", first: 17, lines: ["skills:", "  - skills/rig", "imports:", "  - shared/rig.md"], mark: [18, 20], note: "The workflow installs the checkout's Rig skill for its agent and imports the shared Rig template.", href: `https://github.com/githubnext/rig/blob/${SHA}/.github/workflows/rig-skill-integration.md?plain=1#L17-L20` },
      }),
      aw.agent({
        id: "rw-agent",
        x: 470,
        y: Y,
        evidence: { kind: "markdown", title: "Rig Skill Integration: load the skill first", file: ".github/workflows/rig-skill-integration.md", first: 62, lines: ["1. Load the installed `rig` skill. Read `.github/skills/rig/SKILL.md` and", "   `.github/skills/rig/runtime.md` with file-reading tools, not Bash commands.", "2. Call `run_rig` **once** with `{ \"source\": \"<the complete rig fence below>\" }`.", "   Copy every source line unchanged, without markdown fence markers."], mark: [62, 64], note: "The agent reads the skill, then hands one Rig program to the launcher tool.", href: `https://github.com/githubnext/rig/blob/${SHA}/.github/workflows/rig-skill-integration.md?plain=1#L62-L65` },
      }),
      aw.box({
        id: "rw-run",
        x: 830,
        y: Y,
        icon: "lock",
        evidence: { kind: "markdown", title: "Shared Rig template: how to launch", file: ".github/workflows/shared/rig.md", first: 19, lines: ["Load the installed `rig` skill and read its Running and engines reference before", "creating or running Rig programs.", "Run Rig programs with Node.js 24 or later using the installed skill's `run.ts`", "launcher and host-provisioned dependencies. Do not install packages from the", "agent prompt; report missing dependencies and stop.", "When the harness exposes `run_rig`, use it with a `source` argument instead of", "Bash. The trusted driver supplies SDK credentials through a private pipe;", "do not inspect or forward tokens yourself. Follow the workflow's launch limit.", "Otherwise, pipe literal source using", "`printf '%s\\n' ... | node <skill-dir>/run.ts`, with one single-quoted argument"], mark: [21, 24, 28], note: "Every workflow that imports the template launches Rig the same way: the run_rig tool when the driver offers it, otherwise printf piped into node run.ts.", href: `https://github.com/githubnext/rig/blob/${SHA}/.github/workflows/shared/rig.md?plain=1#L19-L28` },
      }),
      aw.agent({ id: "rw-sdk", x: 1170, y: Y, tooltip: { title: "One SDK session per agent call", text: "Each time a Rig agent runs, the Copilot SDK engine opens a session, sends the rendered prompt with the output schema, and closes the session when the agent returns. Subagents are described to it in a <subagents> section of the same prompt." } }),
      aw.box({ id: "rw-out", x: 1530, y: Y, icon: "shieldCheck", tooltip: { title: "Checked before it leaves", text: "Rig parses the reply against the agent's schema. The workflow agent sees only a typed value or an error, then reports through gh-aw safe outputs such as noop, an issue or a pull request." } }),
      N.map(([, x, n, sub]) => [s("text", { class: "rw-n", x: `${x}`, y: `${Y + 82}` }, n), s("text", { class: "rw-sub", x: `${x}`, y: `${Y + 110}` }, sub)]),
      s("circle", { class: "fm-dot", r: "9" }),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 190", label: "How a workflow uses Rig: the workflow installs the Rig skill, its agent reads SKILL.md and writes a program, the launcher runs it, the Copilot SDK answers one session per agent call, and Rig returns checked JSON that becomes a safe output." }, markup);
    const proc = aw.process({
      svg: fsvg,
      seq: [
        [null, "rw-skill", 700],
        ["rw-e1", "rw-agent"],
        ["rw-e2", "rw-run"],
        ["rw-e3", "rw-sdk", 1200],
        ["rw-e4", "rw-out"],
      ],
      pop: k => k > 0 && sfx("tick"),
      still: () => proc.light(N.map(n => n[0])),
    });
    const G = [
      ["Run the Rig skill", ["Skill Integration", "· Codex", "· DeepSeek", "· Gemini", "· Pi", "Decomposition Bench", "Sampler", "File Summarizer", "Claude Compat", "PR Clusters"], ""],
      ["Edit Rig's own code", ["Header", "Task Generator", "ESLint Rule Miner"], ""],
      ["Run the repository", ["Failure Repair", "Skills Reviewer", "Create Release"], "dim"],
    ];
    const tally = h(
      "div",
      { class: "rw-tally" },
      G.map(([t, names, cls]) => h("div", { class: "rw-g" }, h("h3", { class: cls }, h("b", {}, String(names.length)), t), h("ul", {}, names.map(n => h("li", {}, n)))))
    );
    const body = h("div", { class: "rw" }, fsvg, tally);
    const st = steps(body, 1, i => i && sfx("thud"));
    const el = h(
      "section",
      { class: "slide ct g-harness" },
      head("What is Rig", ["Agents write Rig, ", em("then run it")], "Rig ships as a skill. Thirteen of this repo's sixteen workflows use it or change it."),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "SOURCE"), h("span", {}, `.github/workflows/*.md · shared/rig.md @ ${SHA.slice(0, 7)}`))
    );
    return {
      id: "rig-in-workflows",
      group: "harness",
      notes:
        "What: The path from a workflow to a Rig answer: the workflow installs the Rig skill, its agent reads SKILL.md and writes a program, the launcher (the run_rig tool or printf piped into node run.ts) runs it, the Copilot SDK answers one session per agent call, and Rig hands back checked JSON. → shows how the sixteen workflows split: ten run the skill, three edit Rig's own code, three keep the repository running.\nWhy: This is the bridge to the rest of the talk. The fleet is mostly agents using Rig, or agents improving it, so its runs are also Rig's test bed.\nWhen: Second slide of the Rig band, right after the skill slide. Source: frontmatter of the sixteen workflow files and .github/workflows/shared/rig.md at 564f52a. Ten workflows install the skill (skills: or gh skill install); Header, Task Generator and ESLint Rule Miner change skills/rig; Failure Repair, Skills Reviewer and Create Release do neither.",
      el,
      ...st,
      enter: dir => (st.enter(dir), proc.reset()),
      tick: t => proc.tick(t),
      still: () => (proc.light(N.map(n => n[0])), (body.dataset.step = "1")),
      reading: {
        blocks: [
          { type: "text", text: "A workflow installs the Rig skill; its agent reads SKILL.md and writes a Rig program; the launcher (the run_rig tool or printf piped into node run.ts) runs it; the Copilot SDK opens a session per agent call; Rig returns checked JSON, which the workflow turns into a safe output." },
          table("How the sixteen workflows use Rig", ["Use", "Count", "Workflows"], G.map(([t, names]) => [t, names.length, names.join(", ").replace(/, · /g, ", ")])),
        ],
      },
    };
  },
});
