// Claude compatibility: eight patches as bars on the calendar, then the one that stayed open and the skip-if-match gate that stopped the loop
window.CracktroDeck.slide({
  id: "claude-compat",
  css: `
    .cc2 { display: grid; grid-template-rows: auto 1fr; gap: 16px; min-height: 0; }
    .cc2 .fm-svg { width: 100%; height: auto; overflow: visible; }
    .cc2-ch { width: 100%; height: auto; overflow: visible; }
    .cc2-ch text { font: 500 17px var(--mono); fill: #9198a1; }
    .cc2-ch .d { text-anchor: middle; }
    .cc2-ch .day { fill: #21262d; }
    .cc2-ch .day.ok { fill: color-mix(in srgb, var(--ac) 30%, #21262d); }
    .cc2-ch .day.out { fill: #f8514940; }
    .cc2-ch .add { fill: var(--ac); }
    .cc2-ch .del { fill: #f85149; }
    .cc2-ch .bar { transform-box: fill-box; transform-origin: bottom; transform: scaleY(0); transition: transform .5s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 90ms); }
    .cc2-ch .num { font: 700 19px var(--mono); fill: #f0f6fc; text-anchor: middle; opacity: 0; transition: opacity .3s calc(var(--i) * 90ms + 300ms); }
    .cc2-ch .hrs { font-size: 15px; text-anchor: middle; opacity: 0; transition: opacity .3s calc(var(--i) * 90ms); }
    .cc2-ch .ae { text-anchor: end; } .cc2-ch .as { text-anchor: start; }
    .cc2-ch .open { fill: #d29922; transform-box: fill-box; transform-origin: left; transform: scaleX(0); transition: transform 1.2s ease-out; }
    .cc2-ch .gap { fill: #d2992218; stroke: #d29922; stroke-dasharray: 6 6; opacity: 0; transition: opacity .4s .9s; }
    .cc2-ch .gl { fill: #e3b341; font: 600 21px var(--mono); opacity: 0; transition: opacity .4s 1s; }
    .cc2[data-step="1"] .bar, .cc2[data-step="2"] .bar, .cc2[data-step="3"] .bar { transform: none; }
    .cc2[data-step="1"] .num, .cc2[data-step="2"] .num, .cc2[data-step="3"] .num { opacity: 1; }
    .cc2[data-step="2"] .hrs, .cc2[data-step="3"] .hrs { opacity: 1; }
    .cc2[data-step="3"] .open { transform: none; }
    .cc2[data-step="3"] .gap, .cc2[data-step="3"] .gl { opacity: 1; }
    .cc2 .fm-svg { opacity: .35; transition: opacity .5s; }
    .cc2[data-step="3"] .fm-svg { opacity: 1; }
    @media (prefers-reduced-motion: reduce) { .cc2-ch *, .cc2 .fm-svg { transition: none !important; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.claude;
    const opened = { 927: "11-24", 941: "11-25", 955: "11-25", 965: "11-26", 973: "11-27", 981: "11-28", 990: "11-29", 1012: "12-01" };
    const days = DATA.daily.map(d => d[0]).slice(12);
    const first = 12;
    const X0 = 70, DW = 84, BASE = 300, K = 7.5;
    const xOf = d => X0 + days.indexOf(d) * DW;
    const slot = {};
    const svg = [];
    days.forEach((d, i) => {
      const c = w.days[first + i];
      svg.push(s("rect", { class: `day ${c === "+" ? "ok" : c === "-" ? "out" : ""}`, x: X0 + i * DW + 4, y: BASE + 12, width: DW - 8, height: 20, rx: 4 }));
      if (i % 2 === 0 || i === days.length - 1) svg.push(s("text", { class: "d", x: X0 + i * DW + DW / 2, y: BASE + 58 }, d));
    });
    const perDay = {};
    w.pr.forEach(([n]) => (perDay[opened[n]] = (perDay[opened[n]] || 0) + 1));
    w.pr.forEach(([n, a, del, hrs], i) => {
      const d = opened[n];
      const k = (slot[d] = (slot[d] || 0) + 1) - 1;
      const bw = 30, x = xOf(d) + 8 + k * (bw + 6);
      const pair = perDay[d] > 1, tx = pair ? (k ? x : x + bw) : x + bw / 2, ta = pair ? (k ? " as" : " ae") : "";
      const ha = a * K, hd = del * K;
      svg.push(
        s(
          "g",
          { style: `--i:${i}` },
          s("rect", { class: "bar add", x, y: BASE - ha - hd, width: bw, height: ha, rx: 3 }),
          s("rect", { class: "bar del", x, y: BASE - hd, width: bw, height: hd, rx: 3 }),
          s("text", { class: `num${ta}`, x: tx, y: BASE - ha - hd - 30 }, `#${n}`),
          s("text", { class: `num${ta}`, style: "font-size:16px;fill:#9198a1", x: tx, y: BASE - ha - hd - 10 }, `+${a}/−${del}`),
          hrs < 100 ? s("text", { class: `hrs${ta}`, x: tx, y: BASE + 88, style: `--i:${i}` }, `${hrs}h`) : null
        )
      );
    });
    const o = xOf("12-01") + 8, end = X0 + days.length * DW;
    svg.push(
      s("rect", { class: "open", x: o, y: BASE - 18, width: end - o, height: 12, rx: 6 }),
      s("rect", { class: "gap", x: xOf("12-02") + 2, y: 40, width: end - xOf("12-02") - 4, height: BASE - 30, rx: 10 }),
      s("text", { class: "gl", x: (xOf("12-02") + end) / 2, y: 120, "text-anchor": "middle" }, `#1012 open ${Math.round(w.pr[7][3])} h`),
      s("text", { class: "gl", x: (xOf("12-02") + end) / 2, y: 152, "text-anchor": "middle", style: "font-size:18px;fill:#d29922" }, "0 runs for 6 days"),
      s("text", { x: X0, y: BASE + 88, style: "font-size:15px" }, "merge")
    );
    const chart = h("div", { role: "img", "aria-label": `Bars for ${w.merged} merged compatibility PRs between November 24 and December 1, each a few dozen lines; all but the last merged within 4 hours. The last, #1012, stayed open 152 hours and no run happened for the next six days.` }, s("svg", { class: "cc2-ch", viewBox: `0 0 ${end + 20} 400`, "aria-hidden": "true" }, svg));
    const fsvg = aw.svg(
      { cls: "fm-svg", viewBox: "0 0 1640 130", label: "Daily schedule, then a skip-if-match gate on any open rig-claude PR, then the Copilot agent, then one draft PR." },
      s("defs", {}, aw.arrows("clcA")),
      aw.edges([
        ["clc-e1", "M 196 65 L 480 65", "b", "daily", 338, 44],
        ["clc-e2", "M 582 65 L 860 65", "b", "no open PR", 721, 44],
        ["clc-e3", "M 1100 65 L 1380 65", "p", "≤ 4096 B, 40 files", 1240, 44],
      ], { prefix: "clcA" }),
      aw.box({ id: "clc-cal", x: 150, y: 65, icon: "calendar", tooltip: { title: "Daily schedule", text: "The workflow is scheduled once a day and can also be started by hand." } }),
      aw.box({ id: "clc-gate", x: 531, y: 65, icon: "lock", evidence: { kind: "yaml", title: "Claude compat: the open-PR gate", file: ".github/workflows/daily-rig-claude-compat.md", first: 7, lines: ["on:","  schedule: daily","  workflow_dispatch:","  skip-if-match: 'is:pr is:open in:title \"[rig-claude]\"'"], mark: [8,10], note: "skip-if-match stops the run while any open PR carries the [rig-claude] title prefix, so only one patch is ever in review.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-claude-compat.md?plain=1#L7-L10" } }),
      aw.agent({ id: "clc-agent", x: 900, y: 65, w: 180, label: "audit + patch", engine: "copilot", tooltip: { title: "One improvement per day", text: "The agent audits Rig's APIs, docs and samples against Claude dynamic-workflow patterns and applies one high-confidence compatibility change." } }),
      aw.box({ id: "clc-pr", x: 1430, y: 65, icon: "pr", evidence: { kind: "yaml", title: "Claude compat: the draft PR it may open", file: ".github/workflows/daily-rig-claude-compat.md", first: 39, lines: ["safe-outputs:","  create-pull-request:","    title-prefix: \"[rig-claude] \"","    labels: [automation, ai-agent]","    draft: true","    reviewers: [copilot]","    max-patch-size: 4096","    max-patch-files: 40","    allowed-files:","      - \"README.md\"","      - \"skills/rig/SKILL.md\"","      - \"skills/rig/*.md\""], mark: [43,45,46,47], note: "A draft PR of at most 4096 bytes across 40 files, limited to Rig docs, samples, rig.ts, the Anthropic engine and their tests.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-claude-compat.md?plain=1#L39-L50" } })
    );
    const box = h("div", { class: "cc2" }, fsvg, chart);
    const st = steps(box, 3, i => i === 3 && sfx("thud"));
    const el = h(
      "section",
      { class: "slide ct g-improve" },
      head("Daily Rig Claude Dynamic Workflow Compatibility", ["Eight small patches merged, then ", em("one open PR"), " paused the loop"], "One Claude fix a day, merged within hours; its gate lets one PR wait at a time."),
      box,
      measured()
    );
    return {
      id: "claude-compat",
      group: "improve",
      notes: `What: The ${w.merged} merged compatibility PRs as bars on the calendar, green added and red deleted lines, then hours to merge, then #1012 open for ${Math.round(w.pr[7][3])} hours with no runs behind it.\nWhy: The loop's throughput is set by review, not by the agent: skip-if-match lets one PR wait at a time, so one slow review stops the daily schedule.\nWhen: Opens the "Rig improves itself" band. Step through the three reveals; click the lock for the gate. Measured: ${w.runs} runs, ${w.merged} merged PRs, all merged by pelikhan, seven within 4 hours (gh aw logs, November 8 to December 7, 2026).`,
      el,
      ...st,
      still: () => (box.dataset.step = "3"),
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig Claude Dynamic Workflow Compatibility opened one small draft PR a day from November 24. ${w.merged} merged; seven of them within 4 hours. #1012, opened December 1, waited 152 hours, and because skip-if-match blocks a new run while a [rig-claude] PR is open, no run happened from December 2 to 7 (gh aw logs adoption).` },
          table("Merged compatibility PRs (gh aw logs adoption)", ["PR", "Opened", "Added", "Deleted", "Hours to merge"], w.pr.map(([n, a, d, hrs]) => [`#${n}`, opened[n], a, d, hrs])),
        ],
      },
    };
  },
});
