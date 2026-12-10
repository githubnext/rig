// 13 of 16: one tile per workflow file sorts into those that install the Rig skill, those whose PR allow-list names Rig's files, and the rest; the heading's blank fills at the peak
window.CracktroDeck.slide({
  id: "rig-in-workflows",
  css: `
    .rw { position: relative; height: 450px; }
    .rw-row { position: absolute; left: 0; display: flex; gap: 14px; align-items: center; font: 600 20px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: #c9d1d9; transition: opacity .45s .35s; }
    .rw-row b { color: var(--ac); font: 800 26px/1 var(--display); letter-spacing: 0; }
    .rw-row.c b { color: #8b949e; }
    .rw-row .evb { position: static; flex: none; }
    .rw-row.off { opacity: 0; visibility: hidden; transition: none; }
    .rw-p { position: absolute; left: 0; top: 0; transform: translateX(var(--x)); transition: transform .45s cubic-bezier(.3,0,.2,1) var(--dx); }
    .rw-t { position: relative; width: 158px; height: 88px; padding: 10px 12px 9px; border-radius: 12px; display: grid; align-content: space-between;
      background: #151b23; border: 2px solid #30363d; transform: translateY(var(--y)); transition: transform .45s cubic-bezier(.3,0,.2,1) var(--dy), background-color .45s .3s, border-color .45s .3s; }
    .rw-jump .rw-p, .rw-jump .rw-t { transition: none; }
    .rw-t span { font: 600 18px/1.15 var(--sans); color: #e6edf3; }
    .rw-t code { font: 500 13.5px/1 var(--mono); color: #9198a1; white-space: nowrap; }
    .rw-t:not(.a, .b, .c) code { visibility: hidden; }
    .rw-t.a { background: var(--ac); border-color: var(--ac); }
    .rw-t.a span, .rw-t.a code { color: #0d1117; }
    .rw-t.b { border: 2px dashed var(--ac); background: #151b23; }
    .rw-t.b code { color: var(--ac); }
    .rw-t.c span { color: #c9d1d9; font-weight: 500; }
    .rw-peak { position: absolute; left: 560px; top: 214px; width: 1080px; display: grid; grid-template-columns: auto 1fr; gap: 6px 30px; align-items: center; transition: opacity .5s .5s, transform .5s .5s; }
    .rw:not([data-step="3"]) .rw-peak { opacity: 0; transform: translateY(12px); visibility: hidden; transition: none; }
    .rw-five { position: absolute; left: 820px; top: 142px; width: 814px; display: grid; justify-items: center; gap: 4px; font: 600 21px/1.2 var(--sans); color: var(--ac); transition: opacity .5s .9s; }
    .rw-five::before { content: ""; justify-self: stretch; height: 12px; border: 3px solid var(--ac); border-top: 0; border-radius: 0 0 8px 8px; }
    .rw:not([data-step="3"]) .rw-five { opacity: 0; visibility: hidden; transition: none; }
    .rw-peak .n { grid-row: span 2; font: 800 128px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: var(--ac); font-variant-numeric: tabular-nums; }
    .rw-peak .n small { font-size: 54px; color: #8b949e; }
    .rw-peak p { margin: 0; font: 500 27px/1.3 var(--sans); color: #e6edf3; }
    .rw-peak p { font-weight: 600; }
    .rw-blank { display: inline-block; border-bottom: 6px dashed transparent; transition: border-color .3s; }
    .ct[data-rws]:not([data-rws="3"]) .rw-blank { border-bottom-color: var(--ac); }
    @media (prefers-reduced-motion: reduce) { .rw-p, .rw-t, .rw-row, .rw-peak, .rw-five, .rw-blank { transition: none; } }
  `,
  build: ({ h, head, em, sfx, table }) => {
    const { evidence } = window.CracktroDeck;
    const SHA = "564f52a1111710fa71a2976d47cbeb16abbd38dd";
    const BLOB = `https://github.com/githubnext/rig/blob/${SHA}/.github/workflows/`;
    // [file, tile name, how (tag), group: a installs the skill, b PR allow-list names skills/rig, c neither, evidence line]
    const W = [
      ["action-failure-repair.md", "Failure Repair", "allowed: **", "c", 43],
      ["create-release.md", "Create Release", "publishes it", "c", 75],
      ["daily-rig-claude-compat.md", "Claude Compat", "gh skill install", "a", 36],
      ["daily-rig-decomposition-bench.md", "Decomposition Bench", "skills: pinned", "a", 32],
      ["daily-rig-file-summarizer.md", "File Summarizer", "gh skill install", "a", 29],
      ["daily-rig-header.md", "Header Updater", "allowed-files", "b", 43],
      ["daily-rig-sampler.md", "Sample Report", "gh skill install", "a", 28],
      ["daily-rig-task-generator.md", "Task Generator", "allowed-files", "b", 43],
      ["mattpocock-skills-reviewer.md", "Skills Reviewer", "other skills", "c", 26],
      ["monthly-pr-clusters.md", "PR Clusters", "skills:", "a", 24],
      ["rig-eslint-rule-miner.md", "ESLint Rule Miner", "allowed-files", "b", 39],
      ["rig-skill-integration-codex.md", "Integration · Codex", "skills:", "a", 67],
      ["rig-skill-integration-deepseek.md", "Integration · DeepSeek", "skills:", "a", 23],
      ["rig-skill-integration-gemini.md", "Integration · Gemini", "skills:", "a", 14],
      ["rig-skill-integration-pi.md", "Integration · Pi", "skills:", "a", 23],
      ["rig-skill-integration.md", "Skill Integration", "skills:", "a", 17],
    ];
    const n = g => W.filter(w => w[3] === g).length;
    const NA = n("a"), NB = n("b"), NC = n("c"), TOTAL = W.length, HIT = NA + NB;
    if (TOTAL !== 16 || NA !== 10 || NB !== 3 || NC !== 3) throw new Error("rig-in-workflows: tally drifted from the workflow files");
    const PX = 164, ROW = [48, 196, 344];
    // The step-0 pool (rows 1 and 2, eight columns) is arranged so every later move runs along an empty lane: installers in
    // row 1 rise straight up; the two in row 2 slide right past column 7, then rise; the editors rise into the emptied row 1,
    // then slide left. No tile ever passes over another.
    const POOL = [
      "daily-rig-claude-compat.md", "daily-rig-decomposition-bench.md", "daily-rig-file-summarizer.md", "daily-rig-sampler.md", "monthly-pr-clusters.md", "rig-skill-integration-codex.md", "rig-skill-integration-deepseek.md", "rig-skill-integration-gemini.md",
      "action-failure-repair.md", "create-release.md", "mattpocock-skills-reviewer.md", "daily-rig-header.md", "daily-rig-task-generator.md", "rig-eslint-rule-miner.md", "rig-skill-integration-pi.md", "rig-skill-integration.md",
    ];
    if (POOL.length !== TOTAL || POOL.some(f => !W.some(w => w[0] === f))) throw new Error("rig-in-workflows: pool must list every workflow once");
    const group = f => W.find(w => w[0] === f)[3];
    const place = (f, step) => {
      const k = POOL.indexOf(f), row = k < 8 ? 1 : 2, col = k % 8, g = group(f);
      if (step >= 1 && g === "a") return [row === 1 ? col : col + 2, 0];
      if (step >= 2 && g === "b") return [col - 3, 1];
      return [col, row];
    };
    const tiles = W.map(([file, name, how]) => h("div", { class: "rw-p", "data-f": file }, h("div", { class: "rw-t" }, h("span", {}, name), h("code", {}, how))));
    const ev = (cfg, label) => {
      const b = evidence(cfg);
      b.setAttribute("aria-label", `Show evidence: ${label}`);
      return b;
    };
    const rowA = h("div", { class: "rw-row a", style: `top:${ROW[0] - 40}px` }, h("b", {}, String(NA)), "install the Rig skill",
      ev({ kind: "yaml", title: "Rig Skill Integration: the skill in frontmatter", file: ".github/workflows/rig-skill-integration.md", first: 17, lines: ["skills:", "  - skills/rig", "imports:", "  - shared/rig.md"], mark: [17, 18], note: "Seven workflows list the Rig skill under skills: in their frontmatter (the five Skill Integration variants, Decomposition Bench and PR Clusters). gh-aw installs it for the agent before the run.", href: `${BLOB}rig-skill-integration.md?plain=1#L17-L20` }, "skills: frontmatter"),
      ev({ kind: "yaml", title: "Daily Rig Sample Report: a gh skill install step", file: ".github/workflows/daily-rig-sampler.md", first: 24, lines: ["steps:", "  - name: Install rig skill from local path", "    env:", "      GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}", "    run: gh skill install . rig --from-local --force"], mark: [28], note: "Three workflows install the skill from the checkout with a gh skill install step instead (Sample Report, File Summarizer, Claude Compat).", href: `${BLOB}daily-rig-sampler.md?plain=1#L24-L28` }, "gh skill install step"),
      ev({ kind: "markdown", title: "Shared Rig template: how an installed skill runs", file: ".github/workflows/shared/rig.md", first: 19, lines: ["Load the installed `rig` skill and read its Running and engines reference before", "creating or running Rig programs.", "Run Rig programs with Node.js 24 or later using the installed skill's `run.ts`", "launcher and host-provisioned dependencies. Do not install packages from the", "agent prompt; report missing dependencies and stop.", "When the harness exposes `run_rig`, use it with a `source` argument instead of", "Bash. The trusted driver supplies SDK credentials through a private pipe;", "do not inspect or forward tokens yourself. Follow the workflow's launch limit.", "Otherwise, pipe literal source using", "`printf '%s\\n' ... | node <skill-dir>/run.ts`, with one single-quoted argument"], mark: [19, 21, 24, 28], note: "Once installed, the agent reads the skill, writes a Rig program and runs it through the run_rig tool or the skill's run.ts launcher; Rig hands back a schema-checked value.", href: `${BLOB}shared/rig.md?plain=1#L19-L28` }, "how the skill runs")
    );
    const rowB = h("div", { class: "rw-row b", style: `top:${ROW[1] - 40}px` }, h("b", {}, String(NB)), "may edit Rig: PR allow-list names skills/rig",
      ev({ kind: "yaml", title: "Daily Rig Header Updater: a PR fenced to rig.ts", file: ".github/workflows/daily-rig-header.md", first: 35, lines: ["safe-outputs:", "  create-pull-request:", "    title-prefix: \"[rig-header] \"", "    labels: [automation, ai-agent]", "    draft: true", "    reviewers: [copilot]", "    max-patch-size: 4096", "    allowed-files:", "      - \"skills/rig/rig.ts\""], mark: [42, 43], note: "Header Updater may change only skills/rig/rig.ts. Task Generator's list names skills/rig/samples; ESLint Rule Miner's names skills/rig/eslint plus test files under src/. None of the three installs the skill. Claude Compat's allow-list also names Rig files; it counts once, as an installer.", href: `${BLOB}daily-rig-header.md?plain=1#L35-L43` }, "PR allow-list")
    );
    const rowC = h("div", { class: "rw-row c", style: `top:${ROW[2] - 40}px` }, h("b", {}, String(NC)), "neither",
      ev({ kind: "yaml", title: "Action Failure Repair: any file, nothing Rig-specific", file: ".github/workflows/action-failure-repair.md", first: 35, lines: ["safe-outputs:", "  create-pull-request:", "    title-prefix: \"[action-failure-repair] \"", "    draft: true", "    max: 1", "    expires: 7d", "    fallback-as-issue: false", "    base-branch: ${{ github.event.repository.default_branch }}", "    allowed-files: [\"**\"]"], mark: [43], note: "Failure Repair may patch any file but names none of Rig's; Skills Reviewer installs five other skills; Create Release publishes the Rig skill with gh skills publish but never installs or edits it.", href: `${BLOB}action-failure-repair.md?plain=1#L35-L43` }, "the other three")
    );
    const peak = h("div", { class: "rw-peak" },
      h("div", { class: "n" }, String(HIT), h("small", {}, ` / ${TOTAL}`)),
      h("p", {}, "This repo's own agents are Rig users.")
    );
    const five = h("div", { class: "rw-five" }, "5 of them test Rig with Rig, on five engine adapters");
    const body = h("div", { class: "rw", role: "img", "data-step": "0" }, rowA, rowB, rowC, ...tiles, five, peak);
    const ARIA = [
      `A tile chart of the ${TOTAL} agentic workflow files in .github/workflows, two rows of eight, grey, named only. The heading leaves the count blank: how many install Rig or may edit it?`,
      `${NA} tiles move up into the first row, light in the accent and show how they install the Rig skill: 7 through skills: in their frontmatter (one pinned to a commit) and 3 with a gh skill install step. The other ${TOTAL - NA} wait below.`,
      `The rest split: ${NB} dashed tiles, Header Updater, Task Generator and ESLint Rule Miner, have a pull-request allow-list that names files under skills/rig, so they may edit Rig; Claude Compat, already counted as an installer, has one too; ${NC} grey tiles, Failure Repair, Skills Reviewer and Create Release, do neither.`,
      `Peak: ${HIT} of ${TOTAL} workflows install Rig or may edit it, ${NA} plus ${NB}. A bracket marks 5 of the installers, the Skill Integration workflows, each of which runs a three-judge Rig test through a different engine adapter: Copilot SDK, Codex, DeepSeek Harness, Gemini CLI and Pi. This repository's own agents are Rig users. Configuration, not run counts.`,
    ];
    const LAST = 3;
    let i = 0, el;
    const blank = h("span", { class: "rw-blank" });
    let prev = 0;
    const paint = () => {
      // Installers move x then y on 0→1 (y then x back); editors y then x on 1→2 (x then y back).
      const xFirst = (prev === 0 && i === 1) || (prev === 2 && i === 1);
      tiles.forEach(p => {
        const f = p.dataset.f, [col, row] = place(f, i), g = group(f), t = p.firstChild;
        const c = (g === "a" && i >= 1) || (g !== "a" && i >= 2) ? g : "";
        p.style.setProperty("--x", `${col * PX}px`);
        t.style.setProperty("--y", `${ROW[row]}px`);
        p.style.setProperty("--dx", xFirst ? "0s" : ".45s");
        t.style.setProperty("--dy", xFirst ? ".45s" : "0s");
        t.className = "rw-t" + (c ? " " + c : "");
      });
      prev = i;
      rowA.classList.toggle("off", i < 1);
      rowB.classList.toggle("off", i < 2);
      rowC.classList.toggle("off", i < 2);
      body.dataset.step = String(i);
      body.setAttribute("aria-label", ARIA[i]);
      if (el) el.dataset.rws = String(i);
      blank.textContent = i === LAST ? String(HIT) : "\u2007\u2007";
    };
    // Local stepper: forward entry starts at step 0 even under reduced motion (the kit helper jumps to the last step there).
    const go = (k, cue) => {
      i = k;
      if (!cue) body.classList.add("rw-jump");
      paint();
      if (!cue) (void body.offsetWidth, body.classList.remove("rw-jump"));
      if (cue && body.closest(".active")) sfx(i === LAST ? "chime" : "tick");
    };
    paint();
    el = h(
      "section",
      { class: "slide ct g-harness", "data-rws": "0" },
      head("What is Rig", [blank, " of 16 workflows ", em("install Rig or may edit it")], "One tile per agentic workflow file in this repo's .github/workflows."),
      body,
      h("div", { class: "ct-meas", "aria-hidden": "true" }, h("b", {}, "COUNTED"), h("span", {}, `frontmatter of ${TOTAL} .github/workflows/*.md @ ${SHA.slice(0, 7)} · configuration, not run counts`))
    );
    return {
      id: "rig-in-workflows",
      group: "harness",
      notes: `What: Every agentic workflow in the repository, one tile each, names only, with the count in the heading left blank: ask the room to guess. → ${NA} tiles rise and light, and their tags show how they install the Rig skill (7 by skills: frontmatter, one of them pinned to a commit; 3 by a gh skill install step). → the rest split: ${NB} dashed tiles never install it, but their pull-request allow-list names files under skills/rig (Header Updater, Task Generator, ESLint Rule Miner); ${NC} grey tiles do neither. → the blank fills: ${HIT} of ${TOTAL}, and a bracket marks the five Skill Integration workflows, each of which runs a three-judge Rig test through a different engine adapter (Copilot SDK, Codex, DeepSeek Harness, Gemini CLI, Pi; in several variants the judges themselves run on Copilot).\nWhy: The agents in Rig's own repository are its users: ten install it the way any user would, and three more may edit it. The next slide shows what such a program looks like.\nWhen: After the skill slide, before the typed-agent slide. Counted from the frontmatter of the ${TOTAL} .github/workflows/*.md files at ${SHA.slice(0, 7)} (unchanged at the time of writing). Configuration, not run counts: this says what each workflow is set up to do, not how often it ran or whether an edit merged. Claude Compat both installs the skill and names Rig files in its allow-list; it counts once. Failure Repair may patch any file (allowed-files **) but names none of Rig's; Skills Reviewer installs other skills; Create Release publishes the Rig skill with gh skills publish but does not install or edit it.`,
      el,
      enter(dir) {
        go(dir < 0 ? LAST : 0, false);
      },
      steps: () => [i, LAST],
      onNext() {
        if (i >= LAST) return false;
        go(i + 1, true);
        return true;
      },
      onPrev() {
        if (i <= 0) return false;
        go(i - 1, true);
        return true;
      },
      still() {
        go(LAST, false);
      },
      reading: {
        blocks: [
          { type: "text", text: `${HIT} of this repository's ${TOTAL} agentic workflows install Rig or may edit it (frontmatter of .github/workflows/*.md at ${SHA.slice(0, 7)}; configuration, not run counts). ${NA} install the Rig skill, 7 through skills: frontmatter and 3 with a gh skill install step; ${NB} more have a pull-request allow-list naming files under skills/rig. Claude Compat does both and counts once. Five of the installers, the Skill Integration workflows, each run a three-judge Rig test through a different engine adapter. Once installed, an agent reads the skill, writes a Rig program and runs it with the run_rig tool or the skill's run.ts launcher.` },
          table("How each workflow file relates to Rig", ["Workflow file", "Group", "Evidence"], W.map(([file, , how, g, line]) => [file, { a: "installs the Rig skill", b: "allow-list names skills/rig", c: "neither" }[g], `${how} (line ${line})`])),
        ],
      },
    };
  },
});
