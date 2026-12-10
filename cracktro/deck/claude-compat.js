// Eight detailed PRs merged: seven within hours, one after 151.9 hours.
window.CracktroDeck.slide({
  id: "claude-compat",
  css: `
    .cc3 { position: relative; min-height: 0; }
    .cc3-slide h2 { font-size: 70px; }
    .cc3 svg { width: 100%; height: auto; overflow: visible; }
    .cc3 svg text { fill: #c9d1d9; font: 500 21px var(--mono); }
    .cc3 svg .muted { fill: #9198a1; }
    .cc3 svg .strong { fill: #f0f6fc; font-weight: 700; }
    .cc3 svg .accent { fill: var(--ac); }
    .cc3 .axis { stroke: #6e7681; stroke-width: 2; }
    .cc3 .merge { fill: #c9d1d9; }
    .cc3 .open-dot { fill: #0d1117; stroke: var(--ac); stroke-width: 4; }
    .cc3 .wait { fill: none; stroke: var(--ac); stroke-width: 5; stroke-dasharray: 10 8; }
    .cc3 .empty { fill: none; stroke: #9198a1; stroke-width: 2; stroke-dasharray: 5 5; }
    .cc3 .recorded { fill: #9198a126; stroke: #9198a1; stroke-width: 2; }
    .cc3 [data-reveal] { opacity: 0; visibility: hidden; transition: opacity .35s ease; }
    .cc3 [data-reveal].on { opacity: 1; visibility: visible; }
    .cc3-beat { margin: 0 0 14px; min-height: 48px; color: var(--ac); font: 600 32px var(--sans); }
    .cc3-foot { display: flex; align-items: center; gap: 22px; margin-top: 8px; }
    .cc3-foot > span { color: #9198a1; font: 500 21px var(--mono); }
    .cc3 details { position: absolute; z-index: 3; right: 0; bottom: 0; font: 400 21px var(--mono); }
    .cc3 details:not([open]) > :not(summary) { display: none; }
    .cc3 summary { cursor: pointer; color: var(--ac); }
    .cc3 details[open] { width: 1100px; padding: 24px; background: #0d1117; border: 2px solid var(--ac); border-radius: 12px; }
    .cc3 details p { font: 400 20px/1.4 var(--sans); margin: 12px 0; }
    .cc3 table { width: 100%; border-collapse: collapse; font-size: 20px; }
    .cc3 th, .cc3 td { padding: 5px 14px; text-align: left; border-bottom: 1px solid #30363d; }
    @media (prefers-reduced-motion: reduce) { .cc3 [data-reveal] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx }) => {
    const { s, evidence } = window.CracktroDeck;
    const w = DATA.wf.claude;
    const opened = { 927: "11-24", 941: "11-25", 955: "11-25", 965: "11-26", 973: "11-27", 981: "11-28", 990: "11-29", 1012: "12-01" };
    const fast = w.pr.filter(([n]) => n !== 1012);
    const slow = w.pr.find(([n]) => n === 1012);
    const dates = DATA.daily.map(([d]) => d).filter(d => d >= "11-24" || d.startsWith("12-"));
    const absent = dates.filter((d, i) => d >= "12-02" && w.days[DATA.daily.length - dates.length + i] === ".");
    const x = d => 110 + dates.indexOf(d) * 112;
    const median = [...fast.map(row => row[3])].sort((a, b) => a - b)[Math.floor(fast.length / 2)];
    const beats = [
      "A daily audit opens one bounded compatibility patch for review.",
      `${fast.length} of ${w.pr.length} detailed PRs merged in under 4 hours.`,
      `The eighth merged on Dec 7, after ${slow[3]} hours. Small patch, long wait.`,
      `${absent.length} consecutive dates without a recorded run, while the eighth awaited merge.`,
    ];
    const layer = (step, ...children) => s("g", { "data-reveal": step }, ...children);
    const duplicate = {};
    const marks = fast.map(([n, , , hrs]) => {
      const lane = duplicate[opened[n]] || 0;
      duplicate[opened[n]] = lane + 1;
      const y = lane ? 180 : 106;
      return s("g", {},
        s("line", { class: "axis", x1: x(opened[n]), x2: x(opened[n]), y1: y + 10, y2: 238 }),
        s("circle", { class: "merge", cx: x(opened[n]), cy: y, r: 9 }),
        s("text", { x: x(opened[n]) + 17, y: y + 6, class: "strong" }, `#${n}`),
        s("text", { x: x(opened[n]) + 17, y: y + 32, class: "muted", style: "font-size:19px" }, `${hrs}h`)
      );
    });
    const chart = h("div", { role: "img" },
      s("svg", { viewBox: "0 0 1660 530", "aria-hidden": "true" },
        s("text", { x: 0, y: 30, class: "muted" }, "PR OPENED DATE (UTC)"),
        layer(1,
          s("text", { x: 850, y: 90, class: "strong", style: "font-size:32px" }, `${fast.length} fast merges / ${w.pr.length} detailed PRs`),
          s("text", { x: 850, y: 127, class: "muted" }, `Fast cohort: 0.2-3.8h; median ${median}h (n=${fast.length})`),
          ...marks
        ),
        s("line", { class: "axis", x1: x(dates[0]), x2: x(dates.at(-1)), y1: 238, y2: 238 }),
        ...dates.map(d => s("g", {},
          s("line", { class: "axis", x1: x(d), x2: x(d), y1: 231, y2: 246 }),
          s("text", { x: x(d), y: 274, "text-anchor": "middle", class: "muted", style: "font-size:18px" }, d)
        )),
        layer(2,
          s("circle", { class: "open-dot", cx: x("12-01"), cy: 238, r: 12 }),
          s("path", { class: "wait", d: `M ${x("12-01")} 282 V 292 H ${x(dates.at(-1))}` }),
          s("circle", { class: "merge", cx: x(dates.at(-1)), cy: 292, r: 8 }),
          s("text", { x: 110, y: 334, class: "accent", style: "font-size:30px" }, `#${slow[0]} MERGED: ${slow[3]}h`),
          s("text", { x: 110, y: 370, class: "muted" }, "Time to merge / +20, -1 lines"),
          s("text", { x: 110, y: 414, class: "strong" }, `${w.pr.length} merged / ${w.pr.length} detailed PRs by Dec 7`)
        ),
        layer(3,
          ...dates.filter(d => !absent.includes(d)).map(d => s("g", {},
            s("rect", { class: "recorded", x: x(d) - 25, y: 450, width: 50, height: 40, rx: 5 }),
            s("text", { x: x(d), y: 478, "text-anchor": "middle" }, "+")
          )),
          ...absent.map(d => s("g", {},
            s("rect", { class: "empty", x: x(d) - 25, y: 450, width: 50, height: 40, rx: 5 }),
            s("text", { x: x(d), y: 478, "text-anchor": "middle" }, "0")
          )),
          s("text", { x: x("12-04") + 56, y: 392, "text-anchor": "middle", class: "accent", style: "font-size:29px;font-weight:700" }, `${absent.length} days / 0 recorded runs`),
          s("text", { x: 110, y: 522, class: "muted", style: "font-size:19px" }, "Nov 24-Dec 1: 8/8 dates with runs (+)"),
          s("text", { x: x("12-04") + 56, y: 522, "text-anchor": "middle", class: "muted", style: "font-size:19px" }, "Dec 2-7: 0/6 dates with runs")
        )
      )
    );
    const gate = evidence({
      kind: "yaml", title: "Show evidence: one open PR holds the gate",
      file: ".github/workflows/daily-rig-claude-compat.md", first: 7,
      lines: ["on:", "  schedule: daily", "  workflow_dispatch:", "  skip-if-match: 'is:pr is:open in:title \"[rig-claude]\"'"],
      mark: [8, 10],
      note: "The configured gate skips execution while a matching PR is open. The six absent dates are observed; per-day skip decisions were not recorded.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-claude-compat.md?plain=1#L7-L10",
    });
    const limits = evidence({
      kind: "yaml", title: "Show evidence: the bounded draft PR",
      file: ".github/workflows/daily-rig-claude-compat.md", first: 39,
      lines: ["safe-outputs:", "  create-pull-request:", "    title-prefix: \"[rig-claude] \"", "    labels: [automation, ai-agent]", "    draft: true", "    reviewers: [copilot]", "    max-patch-size: 4096", "    max-patch-files: 40", "    allowed-files:", "      - \"README.md\""],
      mark: [43, 45, 46],
      note: "One draft patch, at most 4096 bytes across 40 files, restricted to configured Rig source, docs, samples and tests.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-claude-compat.md?plain=1#L39-L48",
    });
    const rows = w.pr.map(([n, a, d, hrs]) => [`#${n}`, opened[n], `+${a} / -${d}`, "Merged", `${hrs}h`]);
    const details = h("details", {},
      h("summary", {}, `Show ${w.pr.length}-PR cohort`),
      h("p", {}, "Historical DATA.pr detail + gh pr view. All eight rows merged in the window. Hours mean open-to-merge, including the last row."),
      h("table", {}, h("thead", {}, h("tr", {}, ...["PR", "Opened", "Lines", "Outcome", "Hours"].map(t => h("th", {}, t)))),
        h("tbody", {}, ...rows.map(row => h("tr", {}, ...row.map(t => h("td", {}, t)))))),
      h("p", {}, "Scope: eight detailed PRs, not all workflow outputs. GitHub records #1012 opened Dec 1 at 13:50:53 UTC and merged Dec 7 at 21:47:14 UTC, before the Dec 8 snapshot. Chart positions show calendar dates, not time of day. Run cells encode presence, not run counts: + means at least one recorded run; 0 means none. No claim of untouched review or measured skip decisions.")
    );
    const beat = h("p", { class: "cc3-beat", "aria-live": "polite" });
    const box = h("div", { class: "cc3" }, beat, chart,
      h("div", { class: "cc3-foot" }, gate, limits, h("span", {}, "Show evidence: daily audit > bounded draft > review gate")), details);
    let step = 0;
    const paint = () => {
      box.dataset.step = String(step);
      box.querySelectorAll("[data-reveal]").forEach(node => node.classList.toggle("on", Number(node.dataset.reveal) <= step));
      beat.textContent = beats[step];
      chart.setAttribute("aria-label", `Timeline by PR opened date, November 24 to December 7, 2026; positions encode calendar dates, not time of day. ${beats[step]} ${step >= 1 ? `Seven upper dots mark the fast merged PRs: 0.2 to 3.8 hours, median ${median} hours, n=7.` : ""} ${step >= 2 ? `The hollow dot marks #1012 opening on Dec 1; its dashed line ends at its Dec 7 merge, after ${slow[3]} hours. All eight detailed PRs merged before the December 8 snapshot.` : ""} ${step >= 3 ? "Eight plus cells mark at least one recorded run per date, November 24 to December 1, a baseline of 8/8 dates. Six dashed cells mark zero recorded runs per day, December 2-7, 0/6 dates with runs. The gate configuration is consistent with the gap, not a measured per-day skip audit." : ""}`);
    };
    paint();
    return {
      id: "claude-compat", group: "improve",
      el: h("section", { class: "slide ct g-improve cc3-slide" },
        head("Claude compatibility / review throughput", ["Seven patches merged in hours; ", em("one took 151.9h")], "A compatibility patch can be tiny and still wait for review."),
        box, measured("gh aw logs + gh pr view")),
      enter(dir) { step = dir < 0 ? 3 : 0; details.open = false; paint(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; paint(); if (step === 3) sfx("thud"); return true; },
      onPrev() { if (!step) return false; step--; paint(); return true; },
      still: paint,
      notes: `What: A daily audit proposes bounded Claude-compatibility draft patches. All ${w.pr.length} detailed PRs merged. Seven took under 4 hours (0.2-3.8h, fast-cohort median ${median}h, n=7); the eighth took ${slow[3]}h. Source: gh pr view 1012 --repo githubnext/rig --json createdAt,mergedAt confirms Dec 1 13:50:53 UTC to Dec 7 21:47:14 UTC, before snapshot. It was not still open at snapshot. The slow patch changed 20 added and 1 deleted line; the fast patches range from 2 to 30 changed lines.\nWhy: skip-if-match gates execution on any open [rig-claude] PR. Dec 2-7 contains ${absent.length} absent dates and zero recorded runs, consistent with the gate while #1012 awaited merge until late Dec 7; individual skip decisions were not measured. Nov 30 had a recorded run but no PR in this detailed cohort. This does not establish untouched review.\nWhen: First chapter after the improve-band header, before header-chain. Four beats: mechanism, seven fast merges, slow-merge exception, six empty dates. Ask next whether a maintenance run should always produce a patch.\nMeasured: historical window ${DATA.window.join(" to ")}, snapshot ${DATA.snapshot}. Scope is eight detailed DATA.wf.claude.pr rows, not all workflow outputs. Full workflow: ${w.runs} runs, ${w.ok} successful, ${w.outage} CLI-install outages; other runs are not assigned an outcome here. Source and refresh: cracktro/refresh/aw-fleet.md.`,
      reading: { blocks: [
        { type: "text", text: `All eight detailed compatibility PRs merged. Seven took 0.2-3.8 hours (fast-cohort median ${median}h, n=7). The eighth, #1012, merged after ${slow[3]}h on Dec 7 at 21:47:14 UTC (gh pr view). There were no recorded runs on Dec 2-7. The configured open-PR gate is consistent with that six-day gap, but per-day skip decisions were not measured. Nov 30 had a recorded run but no PR in this cohort. Historical window ${DATA.window.join(" to ")}; snapshot ${DATA.snapshot}.` },
        table("Eight detailed compatibility PRs; all durations are time to merge", ["PR", "Opened (2026 UTC)", "Changed lines", "Outcome", "Hours to merge"], rows),
      ] },
    };
  },
});
