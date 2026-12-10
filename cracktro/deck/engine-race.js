// Four engines run the same Rig skill fixture every day; the board fills day by day and Codex is the only lane green before the outage lifts
window.CracktroDeck.slide({
  id: "engine-race",
  css: `
    .er { display: grid; gap: 18px; min-height: 0; }
    .er .fm-svg { width: 100%; height: auto; overflow: visible; }
    .er-c { fill: #ffffff0d; transition: fill .25s calc(var(--d) * 26ms); }
    .er[data-step="1"] .er-c.a1, .er[data-step="2"] .er-c.a1, .er[data-step="2"] .er-c.a2 { fill: var(--f); }
    .er-n { font: 700 40px var(--display); fill: #f0f6fc; font-variant-numeric: tabular-nums; text-anchor: end; }
    .er-s { font: 500 17px var(--mono); fill: #9198a1; text-anchor: end; letter-spacing: .04em; }
    .er-d { font: 500 16px var(--mono); fill: #6e7681; text-anchor: middle; }
    .er-cut { stroke: #f0f6fc; stroke-width: 2; stroke-dasharray: 6 8; opacity: 0; transition: opacity .4s .3s; }
    .er[data-step="2"] .er-cut { opacity: .55; }
    .er-key { display: flex; gap: 28px; font: 500 18px/1 var(--mono); color: #9198a1; text-transform: uppercase; letter-spacing: .06em; }
    .er-key i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 9px; vertical-align: -1px; }
    @media (prefers-reduced-motion: reduce) { .er-c, .er-cut { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const days = DATA.daily.map(d => d[0]);
    const OK = "#5fed83", BAD = "#f85149b0";
    const lanes = [
      {
        k: "codex",
        label: "Codex",
        node: y => aw.agent({ id: "er-codex", x: 50, y, w: 190, label: "Codex", engine: "codex", evidence: { kind: "yaml", title: "Codex: the engine block", file: ".github/workflows/rig-skill-integration-codex.md", first: 11, lines: ["engine:","  id: codex","  version: \"0.169.0\"","  model-provider: github"], mark: [12,13,14], note: "The Codex variant pins the Codex CLI version and routes its model through the GitHub provider.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration-codex.md?plain=1#L11-L14" } }),
      },
      {
        k: "integration",
        label: "Copilot SDK",
        node: y => aw.agent({ id: "er-copilot", x: 50, y, w: 190, label: "Copilot", engine: "copilot", evidence: { kind: "yaml", title: "Copilot SDK: the engine block", file: ".github/workflows/rig-skill-integration.md", first: 11, lines: ["engine:","  id: copilot","  version: \"1.0.113\"","  checksums-sha256: 854036b59b745d4f4b44a169327ffc0eab007f39e74b3dc3670f4d609a6c1072","  copilot-sdk: true","  driver: .github/drivers/copilot-sdk-driver.ts","skills:","  - skills/rig"], mark: [12,15,16], note: "The original variant runs the Copilot engine through its SDK driver with the checkout's Rig skill.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration.md?plain=1#L11-L18" } }),
      },
      {
        k: "deepseek",
        label: "DeepSeek",
        node: y => [aw.box({ id: "er-deepseek", x: 50, y, icon: "package", evidence: { kind: "yaml", title: "DeepSeek harness: the engine block", file: ".github/workflows/rig-skill-integration-deepseek.md", first: 13, lines: ["model: copilot/gpt-5.3-codex","engine:","  id: deepseek-harness","  version: \"0.2.0-rc.2\"","  cooldown: 3"], mark: [13,15,16], note: "This variant runs a release-candidate harness engine with a Copilot-hosted model and a cooldown between calls.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration-deepseek.md?plain=1#L13-L17" } }), s("text", { class: "er-s", x: 252, y: y + 6, style: "text-anchor:end" }, "DeepSeek")],
      },
      {
        k: "pi",
        label: "Pi",
        node: y => aw.agent({ id: "er-pi", x: 50, y, w: 190, label: "Pi", engine: "pi", evidence: { kind: "yaml", title: "Pi: the engine block", file: ".github/workflows/rig-skill-integration-pi.md", first: 11, lines: ["engine:","  id: pi","  version: \"1.5.2\"","  driver: pi_agent_core_driver.cjs"], mark: [12,13,14], note: "The Pi variant runs the Pi agent engine through its own driver script.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/rig-skill-integration-pi.md?plain=1#L11-L14" } }),
      },
    ];
    const X0 = 300, CW = 40, GAP = 6, RY = 118, Y0 = 70;
    const cut = X0 + 14 * (CW + GAP) - GAP / 2;
    const m = [];
    lanes.forEach((l, r) => {
      const y = Y0 + r * RY;
      const w = DATA.wf[l.k];
      m.push(l.node(y));
      [...w.days].forEach((c, i) => {
        m.push(s("rect", { class: `er-c a${i < 14 ? 1 : 2}`, x: X0 + i * (CW + GAP), y: y - 30, width: CW, height: 60, rx: 7, style: `--d:${i};--f:${c === "+" ? OK : BAD}` }, s("title", {}, `${l.label} ${days[i]}: ${c === "+" ? "passed" : "failed"}`)));
      });
      m.push(s("text", { class: "er-n", x: 1790, y: y + 6 }, `${w.ok}/${w.runs}`), s("text", { class: "er-s", x: 1790, y: y + 32 }, "passed"));
    });
    [0, 7, 14, 21, 29].forEach(i => m.push(s("text", { class: "er-d", x: X0 + i * (CW + GAP) + CW / 2, y: Y0 + 4 * RY - 50 }, days[i])));
    m.push(s("line", { class: "er-cut", x1: cut, y1: Y0 - 50, x2: cut, y2: Y0 + 3 * RY + 40 }));
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1800 560", label: `Daily outcomes of four engines running the same Rig skill fixture. Codex passed ${DATA.wf.codex.ok} of ${DATA.wf.codex.runs} runs, the Copilot SDK ${DATA.wf.integration.ok} of ${DATA.wf.integration.runs}, DeepSeek ${DATA.wf.deepseek.ok} of ${DATA.wf.deepseek.runs} and Pi ${DATA.wf.pi.ok} of ${DATA.wf.pi.runs}.` }, m);
    const board = h("div", { class: "er" }, fsvg, h("div", { class: "er-key", "aria-hidden": "true" }, h("span", {}, h("i", { style: `background:${OK}` }), "day's last run passed"), h("span", {}, h("i", { style: `background:${BAD}` }), "failed"), h("span", {}, "→ first 14 days, then the rest")));
    const el = h(
      "section",
      { class: "slide ct g-selftest" },
      head("Engine race · four Rig Skill Integration variants", ["One fixture, four engines: ", em("only Codex"), " ran green from day one"], "The same three-judge test on four engines. Only Codex passed for the first two weeks."),
      board,
      measured()
    );
    const st = steps(board, 2, i => i && sfx("tick"));
    const W = DATA.wf;
    return {
      id: "engine-race",
      group: "selftest",
      notes: `What: Four copies of the same integration test, one per engine, filling in day by day. Step once for the first fourteen days, again for the rest.\nWhy: The engines are the variable: the fixture and the asserts are identical, so a red lane is an engine or harness problem, not a Rig problem.\nWhen: After the flow explainer; click an engine to show its engine block. Measured: Codex ${W.codex.ok}/${W.codex.runs}, Copilot SDK ${W.integration.ok}/${W.integration.runs}, DeepSeek ${W.deepseek.ok}/${W.deepseek.runs}, Pi ${W.pi.ok}/${W.pi.runs} runs passed (gh aw logs, November 8 to December 7, 2026). Pi's failures split ${W.pi.cli} at the CLI and ${W.pi.assert} at the asserts.`,
      el,
      ...st,
      reading: {
        blocks: [
          { type: "text", text: `Four Rig Skill Integration variants run the same fixture on different engines. Between November 8 and December 7, 2026: Codex passed ${W.codex.ok} of ${W.codex.runs} runs, the Copilot SDK ${W.integration.ok} of ${W.integration.runs}, the DeepSeek harness ${W.deepseek.ok} of ${W.deepseek.runs} and Pi ${W.pi.ok} of ${W.pi.runs} (gh aw logs).` },
          table("Each day's last run, by engine (gh aw logs)", ["Day", ...lanes.map(l => l.label)], days.map((d, i) => [d, ...lanes.map(l => (W[l.k].days[i] === "+" ? "passed" : "failed"))])),
        ],
      },
    };
  },
});
