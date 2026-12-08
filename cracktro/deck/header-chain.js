// Header updater as a transform pipeline: nine daily runs enter at the SHA check; six stop at the 10% gate and three pass, each moving the @last-analyzed SHA one link along
window.CracktroDeck.slide({
  id: "header-chain",
  css: `
    .hc { display: grid; grid-template-rows: auto auto; gap: 26px; min-height: 0; }
    .hc .fm-svg { width: 100%; height: auto; overflow: visible; }
    .hc-sub { font: 500 19px var(--mono); fill: #9198a1; text-anchor: middle; }
    .hc-runs { display: grid; grid-template-columns: repeat(9, 1fr); gap: 12px; }
    .hc-r { padding: 14px 12px 16px; border-radius: 12px; background: #161b22; border: 1px solid #30363d; text-align: center; transition: transform .45s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 60ms), opacity .45s calc(var(--i) * 60ms), border-color .3s; }
    .hc-r b { display: block; font: 600 17px var(--mono); color: #9198a1; }
    .hc-r strong { display: block; margin: 6px 0 4px; font: 800 30px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: #f0f6fc; }
    .hc-r span { display: block; font-size: 17px; line-height: 1.25; color: #9198a1; min-height: 44px; }
    .hc-r code { display: block; margin-top: 10px; font: 600 16px var(--mono); color: var(--ac); opacity: 0; transition: opacity .3s; }
    .hc[data-step="1"] .hc-r.no, .hc[data-step="2"] .hc-r.no { transform: translateY(14px); background: transparent; border-style: dashed; }
    .hc[data-step="1"] .hc-r.no strong, .hc[data-step="2"] .hc-r.no strong { color: #9198a1; }
    .hc[data-step="1"] .hc-r.pr, .hc[data-step="2"] .hc-r.pr { border-color: var(--ac); }
    .hc[data-step="2"] .hc-r code { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .hc-r, .hc-r code { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const aw = window.CracktroDeck.aw;
    const w = DATA.wf.header;
    const sha = Object.fromEntries(w.chain.map(([pr, a, b]) => [pr, `${a} → ${b}`]));
    const Y = 92;
    const fsvg = aw.svg(
      { cls: "fm-svg", viewBox: "0 0 1640 170", label: "Daily schedule, then compare the header's @last-analyzed SHA with rig.ts HEAD, then the Copilot agent rewrites the header, then a gate keeps the PR only if 10% of lines changed or a new export appeared, then one draft PR." },
      `<defs>${aw.arrows("hcA")}</defs>` +
        aw.edges([
          ["hc-e1", `M 196 ${Y} L 440 ${Y}`, "b", "daily", 318, Y - 22],
          ["hc-e2", `M 542 ${Y} L 700 ${Y}`, "b", "SHA differs", 621, Y - 22],
          ["hc-e3", `M 920 ${Y} L 1100 ${Y}`, "p", "new header", 1010, Y - 22],
          ["hc-e4", `M 1202 ${Y} L 1430 ${Y}`, "p", "rig.ts only", 1316, Y - 22],
        ], { prefix: "hcA" }) +
        aw.box({ id: "hc-cal", x: 150, y: Y, icon: "calendar", evidence: { kind: "yaml", title: "Header updater: schedule and open-PR gate", file: ".github/workflows/daily-rig-header.md", first: 10, lines: ["on:","  schedule: daily","  workflow_dispatch:","  skip-if-match: 'is:pr is:open in:title \"[rig-header]\"'"], mark: [11,13], note: "Daily, and skipped while a [rig-header] PR is open.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L10-L13" } }) +
        aw.box({ id: "hc-sha", x: 491, y: Y, icon: "branch", evidence: { kind: "markdown", title: "Header updater: is the header current?", file: ".github/workflows/daily-rig-header.md", first: 67, lines: ["### Step 2 — Check whether the header is current","","```bash","git log --format=\"%H %aI\" -1 -- skills/rig/rig.ts","```","","This prints `<full-sha> <ISO-timestamp>` for the last commit that touched the file.","Extract the **short SHA** (first 7 characters) and the **timestamp**.","","Compare the extracted `@last-analyzed` short SHA against the current short SHA:","","- If they match → the header is already up to date. Emit `noop` and stop.","- If they differ (or the header is absent) → proceed to Step 3."], mark: [70,78,79], note: "The agent compares the header's @last-analyzed SHA with the last commit that touched rig.ts; a match ends the run.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L67-L79" } }) +
        aw.agent({ id: "hc-agent", x: 750, y: Y, w: 150, label: "rewrite", engine: "copilot", tooltip: { title: "A header for agents", text: "The agent reads rig.ts and writes a dense block comment so an agent reading only the first 150 lines knows the whole API." } }) +
        aw.box({ id: "hc-gate", x: 1151, y: Y, icon: "shieldCheck", evidence: { kind: "markdown", title: "Header updater: the 10% gate", file: ".github/workflows/daily-rig-header.md", first: 163, lines: ["```","old_lines = number of lines in the existing header (0 if absent)","new_lines = number of lines in the new header","changed_lines = number of lines in the new header that differ from the old header","change_ratio = changed_lines / max(old_lines, new_lines)","has_new_api = true if any [NEW] export was identified in Step 4","```","","Decision rules:","- If `has_new_api` is true → **always** proceed to Step 6 (create PR regardless of ratio).","- If `change_ratio >= 0.10` → proceed to Step 6.","- If `change_ratio < 0.10` AND `has_new_api` is false → emit `noop` and stop."], mark: [167,172,173,174], note: "A PR only when a new export appeared or at least 10% of header lines changed; otherwise noop.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L163-L174" } }) +
        aw.box({ id: "hc-pr", x: 1480, y: Y, icon: "pr", evidence: { kind: "yaml", title: "Header updater: what the PR may touch", file: ".github/workflows/daily-rig-header.md", first: 35, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[rig-header] \"","    labels: [automation, ai-agent]","    draft: true","    reviewers: [copilot]","    max-patch-size: 4096","    allowed-files:","      - \"skills/rig/rig.ts\""], mark: [39,41,43], note: "A draft PR of at most 4096 bytes that may change only skills/rig/rig.ts.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L35-L43" } }) +
        `<text class="hc-sub" x="491" y="${Y + 76}">@last-analyzed vs HEAD</text><text class="hc-sub" x="1151" y="${Y + 76}">≥ 10% or [NEW]</text><text class="hc-sub" x="1480" y="${Y + 76}">${w.prs} of ${w.runs} runs</text>` +
        `<circle class="fm-dot" r="9"/>`
    );
    const proc = aw.process({
      svg: fsvg,
      seq: [[null, "hc-cal", 500], ["hc-e1", "hc-sha"], ["hc-e2", "hc-agent", 900], ["hc-e3", "hc-gate"], ["hc-e4", "hc-pr"]],
      pop: k => k > 0 && sfx("tick"),
      still: () => proc.light(["hc-cal", "hc-sha", "hc-agent", "hc-gate", "hc-pr"]),
    });
    const runs = h(
      "div",
      { class: "hc-runs", role: "list", "aria-label": `${w.runs} daily runs: ${w.noop} noops and ${w.prs} PRs.` },
      w.log.map(([d, out, why], i) => h("div", { class: "hc-r " + (out === "noop" ? "no" : "pr"), role: "listitem", style: `--i:${i}` }, h("b", {}, d), h("strong", {}, out), h("span", {}, why), sha[out] ? h("code", {}, sha[out]) : null))
    );
    const body = h("div", { class: "hc" }, fsvg, runs);
    const st = steps(body, 2, i => i && sfx("tick"));
    const el = h(
      "section",
      { class: "slide ct g-improve" },
      head("Daily Rig Header Updater", ["Nine runs, ", em("three PRs"), ": the 10% gate decides, not the schedule"], "The agent rewrites rig.ts's summary header daily, but proposes it only when the API or a tenth of the header changed. All three PRs merged."),
      body,
      measured()
    );
    return {
      id: "header-chain",
      group: "improve",
      notes: `What: The header pipeline, then its ${w.runs} runs: ${w.noop} stopped at the gate, ${w.prs} became PRs, each moving @last-analyzed one commit along.\nWhy: A self-limiting agent: most days the right answer is no PR. In ${w.absent} noops the agent said the old SHA was not in its clone and compared exports instead, which is a shallow-checkout gap worth fixing.\nWhen: Second slide of the "Rig improves itself" band. Measured: ${w.runs} runs, ${w.prs} merged PRs (#906 for two new exports, #961 at ratio 0.53, #998 at 0.66), #998 open ${Math.round(w.openHours)} hours (gh aw logs, November 8 to December 7, 2026).`,
      el,
      enter: dir => (proc.reset(), st.enter(dir)),
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      tick: t => proc.tick(t),
      still: () => (proc.light(["hc-cal", "hc-sha", "hc-agent", "hc-gate", "hc-pr"]), (body.dataset.step = "2")),
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig Header Updater ran ${w.runs} times from November 22 to 30, 2026. ${w.noop} runs ended in noop and ${w.prs} opened PRs, all merged: #906 added two new exports, #961 changed 53% of the header and #998 66%. In ${w.absent} noops the agent reported that the previous @last-analyzed SHA was not present in its clone (gh aw logs).` },
          table("Header updater runs (gh aw logs)", ["Day", "Output", "Agent's stated reason", "SHA"], w.log.map(([d, o, why]) => [d, o, why, sha[o] || ""])),
        ],
      },
    };
  },
});
