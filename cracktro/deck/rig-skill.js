// Rig is a harness as a skill: one gh skill install puts the runtime, launcher and docs in the coding agent's skills folder
window.CracktroDeck.slide({
  id: "rig-skill",
  css: `
    .rs { display: grid; grid-template-columns: 780px 1fr; gap: 56px; min-height: 0; align-items: start; }
    .rs-left { display: grid; gap: 14px; justify-items: start; }
    .rs-left .ct-code { font-size: 21px; line-height: 1.5; width: 100%; margin: 0; }
    .rs-cmd { font: 600 26px/1.3 var(--mono); color: #f0f6fc; padding: 16px 24px; border-radius: 14px; background: #0d1117; border: 1px solid color-mix(in srgb, var(--ac) 55%, #30363d); width: 100%; box-sizing: border-box; }
    .rs-cmd i { font-style: normal; color: var(--ac); }
    .rs-tree em { font-style: normal; color: #f0f6fc; }
    .rs-tree span { color: #9198a1; }
    .rs-ev { display: flex; gap: 12px; flex-wrap: wrap; }
    .rs-run { display: grid; gap: 14px; margin: 0; padding: 0; list-style: none; }
    .rs-st { display: grid; grid-template-columns: 54px 1fr; gap: 4px 18px; align-items: start; padding: 14px 22px; border-radius: 16px; background: #151b23d0; border: 1px solid #30363d; }
    .rs-st.on { border-color: color-mix(in srgb, var(--ac) 55%, #30363d); }
    .rs-st > i { grid-row: span 2; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; border: 2px solid var(--ac); color: var(--ac); font: 700 22px var(--mono); font-style: normal; }
    .rs-st b { font: 700 27px/1.2 var(--sans); color: #f0f6fc; }
    .rs-st span { font-size: 21px; line-height: 1.35; color: #9198a1; }
    .rs-st code { font-size: 19px; }
  `,
  build: ({ h, head, em, at, steps, sfx, table }) => {
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const TREE = [
      ["skills/rig/", ""],
      ["├─ SKILL.md", "150 lines · read first"],
      ["├─ 13 references", "read only when needed"],
      ["├─ rig.ts", "the harness runtime"],
      ["├─ run.ts", "the launcher"],
      ["├─ engines/", "5 provider adapters"],
      ["└─ samples/", "666 sample programs"],
    ];
    const cmd = h("div", { class: "rs-cmd", "aria-label": "gh skill install githubnext/rig rig" });
    cmd.innerHTML = "<i>$</i> gh skill install githubnext/rig rig";
    const tree = h("pre", { class: "ct-code rs-tree", "aria-label": "What the skill installs" });
    tree.innerHTML = TREE.map(([a, b]) => (b ? `<em>${a.padEnd(18)}</em><span>${b}</span>` : `<em>${a}</em>`)).join("\n");
    const E = window.CracktroDeck.evidence;
    const evs = h(
      "div",
      { class: "rs-ev" },
      E({
        kind: "markdown",
        title: "README: install the skill",
        file: "README.md",
        first: 7,
        lines: ["Install the skill for your coding agent (GitHub CLI 2.90+):", "", "```bash", "gh skill install githubnext/rig rig", "```"],
        mark: [7, 10],
        note: "Getting started with Rig is installing a skill: the GitHub CLI copies skills/rig into the coding agent's skills folder.",
        href: `https://github.com/githubnext/rig/blob/${SHA}/README.md?plain=1#L7-L11`,
      }),
      E({
        kind: "markdown",
        title: "SKILL.md: the entry point",
        file: "skills/rig/SKILL.md",
        first: 1,
        lines: [
          "---",
          "name: rig",
          "description: Create, review, and run typed TypeScript agents and workflows with Rig. Use when writing Rig programs, generating runnable rig markdown fences, defining agent schemas and prompt intents, or configuring Rig engines and addons.",
          "license: MIT",
          "compatibility: Requires Node.js 24 or later and preinstalled skill dependencies. …",
          "---",
          "",
          "# rig",
          "",
          "Minimal TypeScript harness for typed agents in sandboxed workflows and runnable `rig` markdown fences.",
        ],
        mark: [2, 3, 10],
        note: "The frontmatter tells a coding agent when to load the skill; the first line of the body says what it is: a minimal TypeScript harness.",
        href: `https://github.com/githubnext/rig/blob/${SHA}/skills/rig/SKILL.md?plain=1#L1-L10`,
      })
    );
    const S = [
      ["1", "Install", "<code>gh skill install</code> copies the folder into your coding agent's skills. No npm package: Rig's package.json is private."],
      ["2", "Read SKILL.md", "About 150 lines: construction rules and one canonical program."],
      ["3", "Load one reference", "Each of the 13 focused references says when to read it; the agent loads only what the task needs."],
      ["4", "Write and run", "The agent writes a program and runs it with <code>node run.ts</code>. The harness ships in the same folder."],
    ];
    const run = h(
      "ol",
      { class: "rs-run" },
      S.map(([n, t, d]) => {
        const sp = h("span", {});
        sp.innerHTML = d;
        return at(Number(n), h("li", { class: "rs-st" }, h("i", {}, n), h("b", {}, t), sp));
      })
    );
    const body = h(
      "div",
      { class: "rs" },
      h("div", { class: "rs-left" }, h("div", { class: "ct-lbl" }, "Install"), cmd, h("div", { class: "ct-lbl" }, "What lands in the agent's skills"), tree, evs),
      run
    );
    const st = steps(body, 4, i => i && sfx("tick"));
    const el = h(
      "section",
      { class: "slide ct g-harness" },
      head("What is Rig", ["Rig is ", em("a harness as a skill")], "Not a library you add: a folder your coding agent installs, reads and runs."),
      body,
      h("div", { class: "ct-meas ill", "aria-hidden": "true" }, h("b", {}, "SOURCE"), h("span", {}, `README.md · skills/rig/ @ ${SHA.slice(0, 7)}`))
    );
    return {
      id: "rig-skill",
      group: "harness",
      notes:
        "What: Rig ships as an agent skill. Left: the one install command and what it puts in the coding agent's skills folder. Right, → walks how an agent uses it: install, read SKILL.md, load one focused reference, write and run a program with the bundled launcher.\nWhy: This is the frame for the whole talk. Rig is not a package you import; it is a harness a coding agent picks up as a skill, so the agents in the fleet use Rig the same way a developer's agent would.\nWhen: First slide of the band, before the agent contract. Source: README.md lines 7 to 11 and 50; skills/rig/SKILL.md (150 lines, 13 focused references); skills/rig/package.json is private; 5 engine adapters in skills/rig/engines; 666 programs in skills/rig/samples, all at 564f52a.",
      el,
      ...st,
      still: () => (body.dataset.step = "4", body.querySelectorAll("[data-at]").forEach(x => x.classList.add("on"))),
      reading: {
        blocks: [
          { type: "text", text: "Rig is a harness as a skill. Install it with the GitHub CLI:" },
          { type: "code", text: "gh skill install githubnext/rig rig" },
          table("What the skill installs", ["Path", "Role"], TREE.slice(1).map(([a, b]) => [a.replace(/^[├└]─ /, ""), b])),
          table("How a coding agent uses it", ["Step", "What happens"], S.map(([n, t, d]) => [`${n}. ${t}`, d.replace(/<\/?code>/g, "")])),
        ],
      },
    };
  },
});
