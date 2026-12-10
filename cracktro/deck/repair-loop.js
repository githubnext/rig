// Every refused repair lacked one permission: Action Failure Repair as a loop with a unit chart of its 18 repair pushes; 3 merged, 15 refused at push, 9 of them the same model pin, all for want of the workflows permission
window.CracktroDeck.slide({
  id: "repair-loop",
  css: `
    .rl { min-height: 0; }
    .rl .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rl .fm-out { opacity: 1; }
    .rl .fm-out rect:not(.fm-halo) { fill: #0d1117; stroke: #9198a1; }
    .rl .fm-out path { fill: #c9d1d9; }
    .rl .fm-task { opacity: 1; }
    .rl-node { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rl-wire { fill: none; stroke: #6e7681; stroke-width: 2.5; }
    .rl-wl { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; }
    .rl-mk { fill: #6e7681; }
    .rl-mk.k { fill: var(--ac); }
    .rl-arc { fill: none; stroke: var(--ac); stroke-width: 3; stroke-dasharray: 10 8; opacity: 0; transition: opacity .45s ease; }
    .rl:not([data-step="0"]) .rl-arc { opacity: 1; }
    .rl[data-step="1"] .rl-arc, .rl[data-step="2"] .rl-arc { animation: rl-run 1.2s linear infinite; }
    @keyframes rl-run { to { stroke-dashoffset: -36; } }
    .rl-arcl { font: 700 22px var(--mono); fill: var(--ac); text-anchor: middle; }
    .rl #rl-gate rect:not(.fm-halo) { transition: stroke .45s ease; }
    .rl[data-step="3"] #rl-gate rect:not(.fm-halo) { stroke: var(--ac); }
    .rl[data-step="3"] .rl-arcl { fill: #9198a1; }
    .rl-lead { fill: none; stroke: var(--ac); stroke-width: 2.5; }
    .rl-cap { font: 600 18px var(--mono); fill: #9198a1; letter-spacing: .08em; }
    .rl-u { transition: transform .7s cubic-bezier(.4,0,.2,1); transition-delay: calc(var(--i) * 25ms); }
    .rl-u rect { stroke-width: 2.5; transition: fill .45s ease, stroke .45s ease; }
    .rl-u.m rect { fill: #8b949e; stroke: #8b949e; }
    .rl-u.r rect { fill: none; stroke: #8b949e; stroke-dasharray: 5 4; }
    .rl-u.r line { stroke: #8b949e; stroke-width: 2.5; opacity: 0; transition: opacity .45s ease, stroke .45s ease; }
    .rl:not([data-step="0"]) .rl-u.r rect { stroke-dasharray: none; }
    .rl:not([data-step="0"]) .rl-u.r line { opacity: 1; }
    .rl[data-step="1"] .rl-u.r rect, .rl[data-step="1"] .rl-u.r line,
    .rl[data-step="2"] .rl-u.k rect, .rl[data-step="2"] .rl-u.k line { stroke: var(--ac); }
    .rl-t { font: 600 22px var(--mono); fill: #c9d1d9; }
    .rl-t.k { fill: var(--ac); }
    .rl-t.n { font: 500 18px var(--mono); fill: #8b949e; }
    .rl-row { font: 500 23px var(--sans); fill: #c9d1d9; text-anchor: end; }
    .rl-row.k { fill: #f0f6fc; font-weight: 600; }
    .rl-x { font: 800 40px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: #8b949e; }
    .rl-x.k { font-size: 64px; }
    .rl[data-step="2"] .rl-x.k { fill: var(--ac); }
    .rl-brk { fill: none; stroke: #8b949e; stroke-width: 2; }
    .rl-brk.k { stroke: var(--ac); }
    .rl-log rect { fill: #0d1117; stroke: #30363d; stroke-width: 1.5; }
    .rl-log text { font: 500 18px var(--mono); fill: #c9d1d9; white-space: pre; }
    .rl-log .k { fill: var(--ac); font-weight: 700; }
    .rl-log .n { fill: #8b949e; }
    .rl [data-show] { transition: opacity .45s ease; }
    .rl [data-show]:not(.on) { opacity: 0; }
    @media (prefers-reduced-motion: reduce) { .rl-arc { animation: none !important; } .rl [data-show], .rl-u, .rl-u rect, .rl-u line, .rl-arc { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.repair;
    const refused = w.rejected.reduce((n, [, k]) => n + k, 0);
    const pushes = w.merged + refused;
    const [fix, times] = w.rejected[0];
    const Y = 130, S = 42, G = 14, UX = 560, Y1 = 340, RY = 290, RH = 68;
    const show = (steps, node) => (node.setAttribute("data-show", steps), node);
    const wire = (d, k = "") => s("path", { class: "rl-wire", d, "marker-end": `url(#rlM${k})` });

    const loop = [
      s("defs", {},
        s("marker", { id: "rlM", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, s("path", { class: "rl-mk", d: "M0 0L10 5L0 10z" })),
        s("marker", { id: "rlMk", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" }, s("path", { class: "rl-mk k", d: "M0 0L10 5L0 10z" }))),
      wire(`M 126 ${Y} L 276 ${Y}`),
      wire(`M 554 ${Y} L 774 ${Y}`),
      s("text", { class: "rl-wl", x: 664, y: Y - 18 }, "one repair"),
      wire(`M 866 ${Y} L 1034 ${Y}`),
      wire(`M 1126 ${Y} L 1314 ${Y}`),
      s("text", { class: "rl-wl", x: 1220, y: Y - 18 }, "draft PR"),
      s("path", { class: "rl-arc", d: `M 1080 ${Y - 50} C 1080 0, 330 0, 330 ${Y - 52}`, "marker-end": "url(#rlMk)" }),
      show("1 2 3", s("text", { class: "rl-arcl", x: 705, y: 66 }, `${refused} refused · the next run tries again`)),
      aw.box({ id: "rl-cal", x: 80, y: Y, icon: "stopwatch", evidence: { kind: "yaml", title: "Action Failure Repair: every two hours, one PR at a time", file: ".github/workflows/action-failure-repair.md", first: 1, lines: ["---","name: Action Failure Repair","description: Every two hours, repair one recent actionable default-branch Actions failure with at most one open repair PR.","intent: Keep default-branch automation healthy through small, evidence-backed repairs that learn from previous review outcomes.","on:","  schedule:","    - cron: \"0 */2 * * *\"","  workflow_dispatch:","  skip-if-match: 'is:pr is:open \"gh-aw-workflow-id: action-failure-repair\" in:body'"], mark: [3,7,9], note: `A cron every two hours, skipped while any repair PR is open; ${w.openPrNoop} runs ended in noop for that reason.`, href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L1-L9" } }),
      s("text", { class: "rl-node", x: 80, y: Y + 76 }, "every 2 h"),
      aw.agent({ id: "rl-agent", x: 330, y: Y, w: 220, label: "repair", engine: "copilot", evidence: { kind: "markdown", title: "Action Failure Repair: PR history is the memory", file: ".github/workflows/action-failure-repair.md", first: 80, lines: ["3. Read the five most recently closed repair PRs matching","   `is:pr is:closed \"gh-aw-workflow-id: action-failure-repair\" in:body` (or all","   if fewer), their merged/closed status, and relevant review comments. Learn","   which fixes were accepted or rejected. Do not repeat a rejected fix unless","   new concrete evidence addresses the rejection; explain that evidence.","   This PR history is the memory; do not create persistent memory files."], mark: [80,83,85], note: "The agent learns from closed repair PRs. A push refused before a PR exists leaves no PR to learn from.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L80-L85" } }),
      aw.box({ id: "rl-push", x: 820, y: Y, icon: "branch", evidence: { kind: "yaml", title: "Action Failure Repair: the PR it may push", file: ".github/workflows/action-failure-repair.md", first: 35, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[action-failure-repair] \"","    draft: true","    max: 1","    expires: 7d","    fallback-as-issue: false","    base-branch: ${{ github.event.repository.default_branch }}","    allowed-files: [\"**\"]","    protected-files: allowed","    exclude-lock-yml: true","    excluded-files: [\"*.lock.yml\", \"**/*.lock.yml\"]"], mark: [38,39,40,43,44], note: "The configuration allows any file, protected files included; the token that pushes the branch must also hold the workflows permission to change a workflow file.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/action-failure-repair.md?plain=1#L35-L46" } }),
      s("text", { class: "rl-node", x: 820, y: Y + 76 }, "push branch"),
      aw.box({ id: "rl-gate", x: 1080, y: Y, icon: "lock", tooltip: { title: `${refused} pushes refused`, text: `The safe-outputs job failed ${refused} times, each time with the same refusal, for example: ${w.refusal}. The refusals name a file under .github/workflows/: daily-rig-decomposition-bench.md ${times} times (first run 45630559477 on Nov 25, last run 47838117197 on Dec 7), rig-skill-integration-pi.md 4 times, daily-rig-task-generator.md twice. ${w.incomplete} runs reported incomplete; ${w.permission} of those reports cite the workflows permission (first on ${w.firstPermission}).` } }),
      s("text", { class: "rl-node", x: 1080, y: Y + 76 }, "push check"),
      show("3", s("path", { class: "rl-lead", d: `M 1080 ${Y + 88} V 268 H 1300 V 300` })),
      aw.box({ id: "rl-merge", x: 1360, y: Y, icon: "merge", tooltip: { title: `${w.merged} repairs merged`, text: w.repaired.map(([n, d, what]) => `#${n} (${d}): ${what}`).join("\n") } }),
      s("text", { class: "rl-node", x: 1360, y: Y + 76 }, "human merges"),
    ];

    const units = [
      ...w.repaired.map(([n]) => ({ kind: "m", row: 0, tip: `#${n}` })),
      ...w.rejected.flatMap(([, k], r) => Array.from({ length: k }, () => ({ kind: "r", row: r + 1, key: r === 0 }))),
    ];
    const rowIndex = units.map((u, k) => units.slice(0, k).filter(v => v.row === u.row).length);
    const pos = (k, i) => (i < 2 ? [UX + k * (S + G), Y1] : [UX + rowIndex[k] * (S + G), RY + units[k].row * RH]);
    const cells = units.map((u, k) => {
      const g = s("g", { class: `rl-u ${u.kind}${u.key ? " k" : ""}`, style: `--i:${k}` },
        s("rect", { x: 1.25, y: 1.25, width: S - 2.5, height: S - 2.5, rx: 6 }),
        u.kind === "r" ? s("line", { x1: 8, y1: S - 8, x2: S - 8, y2: 8 }) : null);
      return g;
    });
    const place = i => cells.forEach((g, k) => { const [x, y] = pos(k, i); g.style.transform = `translate(${x}px, ${y}px)`; });

    const end = k => UX + k * (S + G) - G;
    const single = [
      show("0 1", s("text", { class: "rl-cap", x: UX, y: Y1 - 26 }, `${pushes} REPAIR PUSHES · ONE SQUARE EACH`)),
      show("0 1", s("path", { class: "rl-brk", d: `M${UX} ${Y1 + S + 10} V${Y1 + S + 18} H${end(w.merged)} V${Y1 + S + 10}` })),
      show("0 1", s("text", { class: "rl-t", x: UX, y: Y1 + S + 50 }, `${w.merged} merged`)),
      show("0 1", s("text", { class: "rl-t n", x: UX, y: Y1 + S + 76 }, w.repaired.map(([n]) => `#${n}`).join(" "))),
      show("0", s("path", { class: "rl-brk", d: `M${end(w.merged) + G} ${Y1 + S + 10} V${Y1 + S + 18} H${end(pushes)} V${Y1 + S + 10}` })),
      show("0", s("text", { class: "rl-t", x: end(pushes), y: Y1 + S + 50, "text-anchor": "end" }, `${refused} not merged`)),
      show("1", s("path", { class: "rl-brk k", d: `M${end(w.merged) + G} ${Y1 + S + 10} V${Y1 + S + 18} H${end(pushes)} V${Y1 + S + 10}` })),
      show("1", s("text", { class: "rl-t k", x: end(pushes), y: Y1 + S + 50, "text-anchor": "end" }, `${refused} refused at push, before any review`)),
    ];
    const rowY = r => RY + r * RH + S / 2 + 8;
    const rows = [
      show("2 3", s("text", { class: "rl-row", x: UX - 24, y: rowY(0) }, "merged: code and test fixes")),
      show("2 3", s("text", { class: "rl-x", x: end(w.merged) + 22, y: rowY(0) + 12 }, String(w.merged))),
      ...w.rejected.flatMap(([t, k], r) => [
        show("2 3", s("text", { class: `rl-row${r ? "" : " k"}`, x: UX - 24, y: rowY(r + 1) }, t)),
        show("2 3", s("text", { class: `rl-x${r ? "" : " k"}`, x: end(k) + 22, y: rowY(r + 1) + (r ? 12 : 20) }, `${k}×`)),
      ]),
    ];
    const LX = 1180, LY = 300;
    const log = show("3", s("g", { class: "rl-log" },
      s("rect", { x: LX, y: LY, width: 450, height: 266, rx: 12 }),
      s("text", { x: LX + 22, y: LY + 38, class: "n" }, `! [remote rejected] × ${refused}`),
      s("text", { x: LX + 22, y: LY + 72 }, "refusing to allow a GitHub App"),
      s("text", { x: LX + 22, y: LY + 100 }, "to create or update workflow"),
      ...[["daily-rig-decomposition-bench.md", times], ["rig-skill-integration-pi.md", 4], ["daily-rig-task-generator.md", 2]].map(([f, k], r) =>
        s("text", { x: LX + 22, y: LY + 132 + r * 28, class: "n" }, `  ${f} ${k}×`)),
      s("text", { x: LX + 22, y: LY + 238, class: "k" }, "without `workflows` permission")));

    const describe = i => [
      `Loop diagram: every two hours a schedule starts the Copilot repair agent (${w.runs} runs, ${w.ok} succeeded), which pushes one repair branch; a push check lets it through to a draft PR that a human merges. Below, a unit chart with one square per repair push: ${pushes} pushes, ${w.merged} merged (#${w.repaired.map(([n]) => n).join(", #")}).`,
      ` The other ${refused} pushes were refused at the push check, before any review; an arc returns from the check to the agent, which tries again on its next run.`,
      ` The ${refused} refused squares regroup by the repair they carried: ${w.rejected.map(([t, k]) => `${t}, ${k}`).join("; ")}. ${times} refusals were the same fix.`,
      ` Every refusal is the same message, a GitHub App may not update a workflow file without the workflows permission; for example: ${w.refusal}. Each refused push edited a workflow file; the ${w.merged} merged repairs edited code and tests. Every refused repair lacked one permission.`,
    ].slice(0, i + 1).join("");
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 580", label: describe(0) }, loop, cells, single, rows, log);
    const body = h("div", { class: "rl" }, fsvg);
    const LEDES = [
      `Every two hours it tries to repair one failed run: ${w.runs} runs, ${pushes} pushed a repair branch.`,
      "Refused pushes never became pull requests, so no reviewer ever saw them.",
      "Each new run diagnosed the same failure and pushed the same fix.",
      `All ${refused} edited .github/workflows/; the ${w.merged} merges edited code and tests.`,
    ];
    const header = head("Action Failure Repair", [`${pushes} repair pushes, ${w.merged} merged`], LEDES[0]);
    const h2 = header.querySelector("h2");
    const lede = header.querySelector(".ct-lede");
    const TITLES = [
      [`${pushes} repair pushes, ${w.merged} merged`],
      [`${refused} of ${pushes} repair pushes were refused`],
      ["One fix, ", em(`refused ${["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][times] ?? times} times`)],
      ["Every refused repair lacked ", em("one permission")],
    ];
    const el = h("section", { class: "slide ct g-ops rl-s" }, header, body, measured());

    const N = 3;
    let i = 0;
    const paint = () => {
      body.dataset.step = String(i);
      el.querySelectorAll("[data-show]").forEach(n => n.classList.toggle("on", n.getAttribute("data-show").split(" ").includes(String(i))));
      if (lede) lede.textContent = LEDES[i];
      place(i);
      fsvg.setAttribute("aria-label", describe(i));
      if (h2) h2.replaceChildren(...TITLES[i].map(n => (typeof n === "string" ? n : n.cloneNode(true))));
    };
    const go = d => {
      const j = i + d;
      if (j < 0 || j > N) return false;
      i = j;
      paint();
      if (d > 0) sfx(i === 2 ? "thud" : i === 3 ? "chime" : "tick");
      return true;
    };
    paint();

    return {
      id: "repair-loop",
      group: "ops",
      notes: `What: The repair loop and its ${pushes} repair pushes, one square each. Opens on ${w.merged} merged. → the other ${refused} light up as refused at the push check, and the arc shows the loop coming round. → they regroup by repair: ${times} were the same fix, "${fix}". → the push check lights and the log names all three workflow files refused for the same workflows permission; the lede contrasts workflow-file pushes with the code-and-test merges.\nWhy: The agent kept diagnosing the benchmark correctly; the fix could never land, and because the push failed before a PR existed, its PR-history memory never saw a rejection to learn from. A loop is only as strong as its narrowest permission.\nWhen: Opens the "Rig keeps itself running" band. Measured with gh aw logs, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}: ${w.runs} runs, ${w.ok} succeeded; ${refused} safe-outputs push failures, all with the workflows-permission refusal (${times} for daily-rig-decomposition-bench.md, Nov 25 to Dec 7); ${w.merged} merged repairs (#${w.repaired.map(([n]) => n).join(", #")}) touched only code and tests (gh pr view); ${w.incomplete} incomplete reports, ${w.permission} citing the permission. Pushes are safe-outputs create-pull-request attempts; runs that ended in noop or report_incomplete pushed nothing.`,
      el,
      steps: () => [i, N],
      onNext: () => go(1),
      onPrev: () => go(-1),
      enter(dir) {
        i = dir < 0 ? N : 0;
        paint();
      },
      still: () => ((i = N), paint()),
      reading: {
        blocks: [
          { type: "text", text: `${describe(N)} Measured with gh aw logs, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}. Action Failure Repair ran ${w.runs} times and ${w.ok} runs succeeded. ${w.incomplete} runs reported incomplete, ${w.permission} of them citing the missing workflows permission (first on ${w.firstPermission}); ${w.openPrNoop} ended in noop because a repair PR was open.` },
          table("Refused repair pushes (gh aw logs safe-output errors)", ["Repair", "Times refused"], w.rejected),
          table("Merged repairs (gh aw logs adoption)", ["PR", "Merged", "Fix"], w.repaired.map(([n, d, x]) => [`#${n}`, d, x])),
        ],
      },
    };
  },
});
