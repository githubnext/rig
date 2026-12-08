// Rule miner as code against consequence: the prompt's instruction to use Actions MCP tools and never gh, beside six noops each reporting those tools were missing
window.CracktroDeck.slide({
  id: "rule-miner",
  css: `
    .rm { display: grid; grid-template-columns: minmax(0, 1fr) 120px minmax(0, 1fr); gap: 0; min-height: 0; align-items: stretch; }
    .rm-code { display: grid; gap: 18px; align-content: start; }
    .rm-code pre { margin: 0; padding: 22px 26px; border-radius: 14px; background: #0d1117; border: 1px solid #30363d; font: 500 21px/1.5 var(--mono); color: #c9d1d9; white-space: pre-wrap; }
    .rm-code pre mark { background: #d2992233; color: #f0f6fc; border-radius: 4px; padding: 0 3px; }
    .rm-code .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rm-mid { display: grid; place-items: center; }
    .rm-mid svg { width: 100%; height: 100%; overflow: visible; }
    .rm-mid path { fill: none; stroke: #e3b341; stroke-width: 3; stroke-dasharray: 8 8; opacity: 0; transition: opacity .4s calc(var(--i) * 120ms); }
    .rm[data-step="1"] .rm-mid path { opacity: .8; }
    .rm-out { display: grid; gap: 12px; align-content: start; }
    .rm-n { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 12px 20px; border-radius: 12px; background: #161b22; border-left: 4px solid #e3b341; opacity: 0; transform: translateX(24px); transition: opacity .35s calc(var(--i) * 120ms), transform .35s calc(var(--i) * 120ms); }
    .rm-n b { font: 600 17px var(--mono); color: #9198a1; margin-right: 12px; }
    .rm-n span { font-size: 21px; line-height: 1.35; color: #c9d1d9; }
    .rm[data-step="1"] .rm-n { opacity: 1; transform: none; }
    .rm-sum { font: 600 24px var(--mono); color: #e3b341; opacity: 0; transition: opacity .4s 1s; }
    .rm[data-step="1"] .rm-sum { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .rm-n, .rm-mid path, .rm-sum { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const aw = window.CracktroDeck.aw;
    const w = DATA.wf.miner;
    const fsvg = aw.svg(
      { cls: "fm-svg", viewBox: "0 0 760 120", label: "The rule miner's agent, configured with the actions toolset in gh-proxy mode, and its one output: a draft PR of at most 256 bytes." },
      `<defs>${aw.arrows("rmA")}</defs>` +
        aw.edges([["rm-e1", "M 330 60 L 560 60", "p", "≤ 256 B", 445, 38]], { prefix: "rmA" }) +
        aw.agent({ id: "rm-agent", x: 60, y: 60, w: 250, label: "miner", engine: "copilot", evidence: { kind: "yaml", title: "Rule miner: the tools it was given", file: ".github/workflows/rig-eslint-rule-miner.md", first: 22, lines: ["tools:","  github:","    mode: gh-proxy","    toolsets: [actions, repos, pull_requests]","  bash: [\"*\"]","  edit:"], mark: [24,25], note: "The GitHub tools run in gh-proxy mode with the actions toolset.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-eslint-rule-miner.md?plain=1#L22-L27" } }) +
        aw.box({ id: "rm-pr", x: 610, y: 60, icon: "pr", evidence: { kind: "yaml", title: "Rule miner: one small draft PR", file: ".github/workflows/rig-eslint-rule-miner.md", first: 30, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[rig-eslint] \"","    labels: [automation, ai-agent]","    draft: true","    reviewers: [copilot]","    max-patch-size: 256","    max-patch-files: 100","    allowed-files:","      - \"skills/rig/eslint/rules/*.js\"","      - \"skills/rig/eslint/index.js\"","      - \"skills/rig/eslint/lint.js\"","      - \"src/eslint-rules.test.js\"","      - \"src/rig.test.ts\"","      - \"src/**/*\""], mark: [34,36,39], note: "A draft PR of at most 256 bytes, limited to ESLint rule files and tests.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-eslint-rule-miner.md?plain=1#L30-L44" } })
    );
    const code = h(
      "div",
      { class: "rm-code" },
      fsvg,
      h("pre", { "aria-label": "Prompt excerpt, lines 54 to 61" }, "1. Using the ", h("mark", {}, "GitHub Actions MCP tools"), ", list up to 10\n   completed runs from the last 30 days …\n2. … Prefer ", h("mark", {}, "list_workflow_runs"), " … and\n   ", h("mark", {}, "get_job_logs"), " … ", h("mark", {}, "Do not use"), " direct\n   network requests or the ", h("mark", {}, "`gh` CLI"), " …"),
      h("pre", { "aria-label": "Prompt excerpt, lines 72 to 74" }, "If ", h("mark", {}, "logs cannot be retrieved"), " … emit `noop`\nand stop without editing files.")
    );
    const N = w.log.length;
    const mid = h("div", { class: "rm-mid", "aria-hidden": "true" });
    mid.innerHTML = `<svg viewBox="0 0 120 600" preserveAspectRatio="none">${w.log.map((_, i) => `<path style="--i:${i}" d="M 0 ${240 + (i % 2) * 120} C 60 ${240 + (i % 2) * 120}, 60 ${60 + i * 84}, 120 ${60 + i * 84}"/>`).join("")}</svg>`;
    const out = h(
      "div",
      { class: "rm-out", role: "list", "aria-label": `${N} noop messages, each saying the Actions MCP tools were not available.` },
      w.log.map(([d, m], i) => h("div", { class: "rm-n", role: "listitem", style: `--i:${i}` }, h("b", {}, d), h("span", {}, `“${m} …”`))),
      h("div", { class: "rm-sum" }, `${w.noop} of ${w.ok} successful runs · 0 rules`)
    );
    const body = h("div", { class: "rm" }, code, mid, out);
    const st = steps(body, 1, i => i && sfx("thud"));
    const el = h(
      "section",
      { class: "slide ct g-improve" },
      head("Rig ESLint Rule Miner", ["Asked for tools ", em("it never had"), `: ${w.noop} noops`], "The prompt requires Actions MCP tools and forbids gh; each successful run stopped."),
      body,
      measured()
    );
    return {
      id: "rule-miner",
      group: "improve",
      notes: `What: On the left, the prompt: use the GitHub Actions MCP tools, never the gh CLI, and noop if logs cannot be retrieved. On the right, the opening of each of the ${N} noop messages.\nWhy: The agent followed its instructions exactly; the instructions assumed tools the configured toolset did not expose. A guardrail that is correct and a capability that is missing produce the same silence.\nWhen: Last slide of the "Rig improves itself" band; → brings in the noops. Measured: ${w.runs} runs, ${w.ok} successful, ${w.noop} noops, 0 PRs (gh aw logs, November 8 to December 7, 2026).`,
      el,
      ...st,
      still: () => (body.dataset.step = "1"),
      reading: {
        blocks: [
          { type: "text", text: `Rig ESLint Rule Miner's prompt tells the agent to read Daily Rig workflow logs with the GitHub Actions MCP tools list_workflow_runs and get_job_logs, not with the gh CLI, and to emit noop if logs cannot be retrieved. All ${w.noop} of its ${w.ok} successful runs between November 8 and December 7, 2026 ended in a noop whose message says those tools were not available; it opened no PR (gh aw logs).` },
          table("Rule miner noop messages, opening words (gh aw logs)", ["Day", "Message"], w.log),
        ],
      },
    };
  },
});
