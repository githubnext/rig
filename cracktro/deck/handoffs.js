// Who held the baton: a two-lane relay (agents, maintainer) shows every report-to-release chain crossing the maintainer three times, then four measured chains on one clock and a baton-share bar where agents hold 36 of 3,028 minutes
window.CracktroDeck.slide({
  id: "handoffs",
  css: `
    .ho { min-height: 0; }
    .ho .fm-svg { width: 100%; height: auto; overflow: visible; }
    .ho-lane { fill: #161b22; stroke: #30363d; stroke-width: 1.5; }
    .ho-ln { font: 700 21px var(--mono); fill: #e6edf3; letter-spacing: .06em; }
    .ho-ls { font: 500 15px var(--mono); fill: #9198a1; }
    .ho .fm-out { opacity: 1; }
    .ho .fm-out rect { fill: #0d1117; stroke: #6e7681; }
    .ho .fm-out.ag rect { stroke: var(--ac); stroke-width: 3; }
    .ho-nl { font: 600 19px var(--sans); fill: #e6edf3; }
    .ho-e { fill: none; stroke: #6e7681; stroke-width: 3; stroke-dasharray: 7 6; }
    .ho-e.ag { stroke: var(--ac); stroke-dasharray: none; }
    .ho-el { font: 600 17px var(--mono); fill: #c9d1d9; text-anchor: middle; }
    .ho-pill { fill: #0d1117; stroke: #6e7681; stroke-width: 1.5; stroke-dasharray: 5 4; }
    .ho-pill.ag { stroke: var(--ac); stroke-dasharray: none; }
    .ho-el.ag { fill: var(--ac); }
    .ho-baton { fill: #e6edf3; stroke: var(--ac); stroke-width: 3; }
    .ho-cap { font: 600 18px var(--mono); fill: #9198a1; }
    .ho-grid { stroke: #30363d; stroke-width: 1; stroke-dasharray: 3 6; }
    .ho-ax { stroke: #6e7681; stroke-width: 2; }
    .ho-tk { font: 500 16px var(--mono); fill: #9198a1; text-anchor: middle; }
    .ho-row { font: 700 19px var(--mono); fill: #e6edf3; text-anchor: end; }
    .ho-sub { font: 500 14px var(--mono); fill: #9198a1; text-anchor: end; }
    .ho-w { fill: #484f58; }
    .ho-a { fill: var(--ac); }
    .ho-bar { transform-box: view-box; transform-origin: 330px 0; transform: scaleX(0); transition: transform .8s cubic-bezier(.3,1,.4,1); transition-delay: calc(var(--i) * 90ms); }
    .ho[data-step="1"] .ho-bar, .ho[data-step="2"] .ho-bar, .ho[data-step="3"] .ho-bar { transform: none; }
    .ho-tot { font: 700 19px var(--mono); fill: #e6edf3; }
    .ho-key { font: 700 17px var(--mono); fill: var(--ac); }
    .ho-big { font: 800 30px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: var(--ac); }
    .ho-in { font: 700 18px var(--mono); fill: #e6edf3; }
    .ho-note { font: 600 22px var(--sans); fill: #e6edf3; }
    .ho-note tspan.k { fill: var(--ac); font-weight: 800; }
    .ct .ho [data-at]:not(.on) { opacity: 0; transform: none; }
    .ho[data-step="2"] .ho-w.r, .ho[data-step="3"] .ho-w.r { opacity: .6; }
    @media (prefers-reduced-motion: reduce) { .ho-bar { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx, at }) => {
    const { aw, s } = window.CracktroDeck;
    const rows = DATA.handoffs;
    // Per chain, from the Copilot PR and Create Release run timelines (UTC): [copilot_work_finished, Create Release dispatched by the maintainer]
    const MORE = { 901: ["11-24 05:05", "11-24 06:09"], 930: ["11-24 18:34", "11-24 19:06"], 944: ["11-25 06:46", "11-25 13:24"], 975: ["11-28 00:42", "11-28 14:53"] };
    const REPORTS = 56; // agent-written report issues filed in the window (github-actions, not gh-aw [aw] failure issues)
    const WF = { bench: "Decomposition Benchmark", sampler: "Sample Report", tasks: "Task Generator" };
    const M = v => Math.round(Date.parse(`2026-${v.replace(" ", "T")}:00Z`) / 6e4);
    const chains = rows.map(r => {
      const [done, disp] = MORE[r[0]];
      const t0 = M(r[2]), pr = M(r[4]) - t0, fix = M(done) - t0, merge = M(r[5]) - t0, go = M(disp) - t0, rel = M(r[7]) - t0;
      const segs = [["w", 0, pr], ["a", pr, fix], ["w", fix, merge], ["w", merge, go], ["a", go, rel]];
      return { r, done, disp, segs, rel, agent: fix - pr + (rel - go), wait: [pr, merge - fix, go - merge], copilot: fix - pr, run: rel - go };
    });
    const sum = f => chains.reduce((n, c) => n + f(c), 0);
    const TOTAL = sum(c => c.rel), AGENT = sum(c => c.agent), HELD = TOTAL - AGENT;
    const hm = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`);
    const hr = m => (m < 60 ? `${m} min` : `${(m / 60).toFixed(1)} h`);
    const span = (a, b) => (b < 60 ? `${a}–${b} min` : a >= 60 ? `${(a / 60).toFixed(1)}–${(b / 60).toFixed(1)} h` : `${hr(a)}–${hr(b)}`);
    const range = f => { const v = chains.map(f); return [Math.min(...v), Math.max(...v)]; };
    const share = m => `${((100 * m) / TOTAL).toFixed(1)}%`;
    const fmtN = n => n.toLocaleString("en-US");

    // Lanes
    const LX = 240, LW = 1390, AY = 46, MY = 150;
    const NX = { report: 330, assign: 560, fix: 800, merge: 1010, disp: 1290, rel: 1470 };
    const lane = (y, name, sub) => [s("rect", { class: "ho-lane", x: LX, y: y - 44, width: LW, height: 88, rx: 16 }), s("text", { class: "ho-ln", x: 0, y: sub ? y - 2 : y + 8 }, name), sub ? s("text", { class: "ho-ls", x: 0, y: y + 22 }, sub) : null];
    const [cp0, cp1] = range(c => c.copilot), [w10, w11] = range(c => c.wait[0]), [w20, w21] = range(c => c.wait[1]), [w30, w31] = range(c => c.wait[2]), [rr0, rr1] = range(c => c.run);
    const node = (id, x, y, icon, label, ag, extra) => [aw.box({ id: `ho-${id}`, x, y, icon, cls: ag ? "ag" : "", ...extra }), s("text", { class: "ho-nl", x: x + 46, y: y + 7 }, label)];
    const EDGES = [
      [NX.report, AY, NX.assign, MY, false, span(w10, w11)],
      [NX.assign, MY, NX.fix, AY, true, span(cp0, cp1)],
      [NX.fix, AY, NX.merge, MY, false, span(w20, w21)],
      [NX.merge, MY, NX.disp, MY, false, `${span(w30, w31)}`],
      [NX.disp, MY, NX.rel, AY, true, rr0 === rr1 ? `${rr0} min` : `${rr0}–${rr1} min`],
    ];
    const edgeD = ([x0, y0, x1, y1]) => (y0 === y1 ? `M ${x0 + 150} ${y0} L ${x1 - 44} ${y1}` : `M ${x0 + (x1 > x0 ? 24 : 0)} ${y0 + (y1 > y0 ? 36 : -36)} C ${x0 + 60} ${(y0 + y1) / 2}, ${x1 - 60} ${(y0 + y1) / 2}, ${x1 - 24} ${y1 + (y1 > y0 ? -36 : 36)}`);
    const edges = EDGES.map((e, i) => {
      const [x0, y0, x1, y1, ag, label] = e;
      const lx = y0 === y1 ? (x0 + 150 + x1 - 44) / 2 : (x0 + x1) / 2, ly = y0 === y1 ? y0 + 6 : (y0 + y1) / 2 + 6;
      const w = label.length * 10.4 + 20;
      return { line: s("path", { class: `ho-e${ag ? " ag" : ""}`, id: `ho-e${i}`, d: edgeD(e) }), tag: [s("rect", { class: `ho-pill${ag ? " ag" : ""}`, x: lx - w / 2, y: ly - 20, width: w, height: 28, rx: 14 }), s("text", { class: `ho-el${ag ? " ag" : ""}`, x: lx, y: ly }, label)] };
    });
    const baton = s("circle", { class: "ho-baton", r: 9, cx: NX.report, cy: AY });
    const swim = [
      lane(AY, "AGENTS", ""),
      lane(MY, "MAINTAINER", ""),
      edges.map(e => e.line),
      baton,
      node("report", NX.report, AY, "issue", "files report", true, { evidence: { kind: "yaml", title: "Daily Rig Sample Report: the agent may only file an issue", file: ".github/workflows/daily-rig-sampler.md", first: 36, lines: ["safe-outputs:", "  create-issue:", "    title-prefix: \"[rig-sampler] \"", "    labels: [automation, ai-agent]", "    close-older-issues: true", "    expires: 7d"], mark: [37, 38, 40, 41], note: "The workflow's one write is a labelled report issue. Nothing in it starts another workflow: what happens next is up to a person.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-sampler.md?plain=1#L36-L41" } }),
      node("assign", NX.assign, MY, "person", "assigns Copilot", false, { tooltip: { title: "The maintainer assigns the report", text: "Each of the four reports was assigned to Copilot by the maintainer; Copilot opened its draft pull request seconds later." } }),
      node("fix", NX.fix, AY, "copilot", "Copilot fixes", true, { tooltip: { title: "Copilot coding agent", text: `From assignment to copilot_work_finished on each pull request timeline: ${chains.map(c => `#${c.r[3]} ${c.copilot} min`).join(", ")}.` } }),
      node("merge", NX.merge, MY, "merge", "merges", false, { tooltip: { title: "The maintainer merges", text: "The maintainer marked each draft ready and merged it; no workflow merged a pull request in these chains." } }),
      node("disp", NX.disp, MY, "tag", "dispatches", false, { tooltip: { title: "The maintainer dispatches Create Release", text: "Create Release runs only on workflow_dispatch. All four release runs were dispatched by the maintainer." } }),
      node("rel", NX.rel, AY, "package", "release", true, { tooltip: { title: "Create Release publishes", text: `Each dispatched run published its release in ${rr0 === rr1 ? rr0 : `${rr0}–${rr1}`} minutes: ${chains.map(c => c.r[6]).join(", ")}.` } }),
      edges.map(e => e.tag),
    ];

    // Timeline: hours since the agent filed its report
    const X0 = 330, X1 = 1590, MAXM = 24 * 60, TY = 262, DY = 44, BH = 24;
    const xm = m => X0 + ((X1 - X0) * m) / MAXM;
    const YA = TY + chains.length * DY - 6;
    const ticks = [0, 4, 8, 12, 16, 20, 24].map(v => [s("line", { class: "ho-grid", x1: xm(v * 60), y1: TY - 24, x2: xm(v * 60), y2: YA }), s("text", { class: "ho-tk", x: xm(v * 60), y: YA + 24 }, `${v} h`)]);
    const bars = chains.map((c, i) => {
      const y = TY + i * DY;
      return [
        s("text", { class: "ho-row", x: X0 - 20, y: y + 3 }, `#${c.r[0]} → ${c.r[6]}`),
        s("text", { class: "ho-sub", x: X0 - 20, y: y + 19 }, WF[c.r[1]]),
        s("g", { class: "ho-bar", style: `--i:${i}` }, ...c.segs.map(([k, a, b]) => s("rect", { class: k === "a" ? "ho-a" : "ho-w r", x: xm(a), y: y - BH / 2 - 2, width: Math.max(k === "a" ? 5 : 0, xm(b) - xm(a)), height: BH }))),
        at(1, s("text", { class: "ho-tot", x: xm(c.rel) + 14, y: y + 6 }, hr(c.rel))),
        i ? null : s("text", { class: "ho-in", x: X0 + 14, y: y + 5 }, "grey: waiting on the maintainer"),
        i === 1 ? s("text", { class: "ho-key", x: xm(c.rel) + 96, y: y + 6 }, "← accent: agents working") : null,
      ];
    });
    const timeline = at(1, s("g", {}, s("text", { class: "ho-cap", x: X0, y: TY - 34 }, `Elapsed hours since the report · ${chains.length} of ${REPORTS} agent reports, those assigned to Copilot`), ticks, s("line", { class: "ho-ax", x1: X0, y1: YA, x2: X1, y2: YA }), bars));

    // Peak: everyone's baton time on one bar
    const BY = 528, bx = m => X0 + ((X1 - X0) * m) / TOTAL;
    const peak = at(2, s("g", {},
      s("text", { class: "ho-row", x: X0 - 20, y: BY + 3 }, "All 4 chains"),
      s("text", { class: "ho-sub", x: X0 - 20, y: BY + 21 }, `${hm(TOTAL)} = 100%`),
      s("rect", { class: "ho-w", x: bx(AGENT), y: BY - BH / 2 - 2, width: X1 - bx(AGENT), height: BH + 4 }),
      s("rect", { class: "ho-a", x: X0, y: BY - BH / 2 - 2, width: Math.max(6, bx(AGENT) - X0), height: BH + 4 }),
      s("text", { class: "ho-in", x: bx(AGENT) + 18, y: BY + 7 }, `waiting on the maintainer: ${hm(HELD)} · ${share(HELD)}`),
      s("text", { class: "ho-big", x: X0, y: BY - 26 }, `agents: ${AGENT} min · ${share(AGENT)}`)
    ));
    const release = at(3, s("text", { class: "ho-note", x: X0, y: BY + 58 }, s("tspan", {}, `Instant agents would cut ${hm(TOTAL)} by at most `), s("tspan", { class: "k" }, `${AGENT} min`), s("tspan", {}, ". The hand-off sets the pace.")));

    const describe = i => [
      "Swimlane relay with two lanes, agents and the maintainer. Every chain runs: an agent files a report, the maintainer assigns Copilot, Copilot fixes it, the maintainer merges and dispatches Create Release, which publishes. No arrow runs from one agent step straight to another.",
      ` Below, the ${chains.length} measured chains (of ${REPORTS} agent reports, the ones assigned to Copilot) on one clock in hours since the report: ${chains.map(c => `issue #${c.r[0]} to ${c.r[6]} in ${hr(c.rel)}`).join("; ")}. Grey segments are time with the maintainer; accent slivers are agent work.`,
      ` Summed over all ${fmtN(TOTAL)} minutes, agents worked ${AGENT} minutes (${share(AGENT)}: Copilot ${sum(c => c.copilot)}, Create Release ${sum(c => c.run)}) and the baton sat with the maintainer for ${hm(HELD)} (${share(HELD)}).`,
      ` Instant agents would have saved at most ${AGENT} minutes.`,
    ].slice(0, i + 1).join("");
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 596", label: describe(0) }, s("defs", {}), swim, timeline, peak, release);
    const body = h("div", { class: "ho" }, fsvg);
    const header = head("Fleet hand-offs", "", "Four agent reports became releases; the maintainer made every hand-off.");
    const h2 = header.querySelector("h2");
    const [lo, hi] = range(c => c.rel);
    const TITLES = [
      ["No agent passed the baton ", em("to another agent.")],
      [`Four reports shipped ${hr(lo)} to ${hr(hi)} after filing.`],
      [em(`Agents worked ${AGENT} min;`), ` hand-offs waited ${Math.round(HELD / 60)} h.`],
    ];
    const N = 3;
    let i = 0;
    const paint = () => {
      body.dataset.step = String(i);
      body.querySelectorAll("[data-at]").forEach(x => x.classList.toggle("on", Number(x.getAttribute("data-at")) <= i));
      fsvg.setAttribute("aria-label", describe(i));
      if (h2) h2.replaceChildren(...TITLES[Math.min(i, 2)].map(x => (typeof x === "string" ? x : x.cloneNode(true))));
    };
    const go = d => {
      const j = i + d;
      if (j < 0 || j > N) return false;
      i = j;
      paint();
      if (d > 0) sfx(i === 2 ? "chime" : "tick");
      return true;
    };
    paint();

    // The baton walks the relay in order; ordinal, not to scale (the timeline below is).
    const path = [[NX.report, AY], [NX.assign, MY], [NX.fix, AY], [NX.merge, MY], [NX.disp, MY], [NX.rel, AY]];
    const HOP = 900, PAUSE = 1400, CYCLE = (path.length - 1) * HOP + PAUSE;
    let t0 = null, live = true;
    const place = t => {
      const u = Math.min(path.length - 1, t / HOP), k = Math.min(path.length - 2, Math.floor(u)), f = u - k, e = f * f * (3 - 2 * f);
      baton.setAttribute("cx", path[k][0] + (path[k + 1][0] - path[k][0]) * e);
      baton.setAttribute("cy", path[k][1] + (path[k + 1][1] - path[k][1]) * e);
    };

    const el = h("section", { class: "slide ct g-fleet" },
      header,
      body,
      measured("issue, PR and Create Release run timelines, gh release list"));
    return {
      id: "handoffs",
      group: "fleet",
      notes: `What: Two lanes. Every report-to-release chain crosses into the maintainer's lane three times: assign Copilot, merge, dispatch Create Release. → four chains on one clock (hours since the report). → the baton-share bar. → the consequence.\nWhy: No workflow in the fleet triggers another. The agents' own work is fast; the elapsed time is the person's queue, which is also where judgement happens. Do not read the waits as slowness or neglect: they are the hand-off.\nWhen: First slide of the fleet band. Measured, ${chains.length} chains: of ${REPORTS} agent-written report issues filed in the window (excluding gh-aw [aw] failure issues), these are the ones the maintainer assigned to Copilot, and all four shipped: ${chains.map(c => `#${c.r[0]} → #${c.r[3]} → ${c.r[6]}: ${c.rel} min, Copilot ${c.copilot} min, release run ${c.run} min`).join("; ")}. Totals: ${fmtN(TOTAL)} min, agents ${AGENT} min (${share(AGENT)}), with the maintainer ${HELD} min (${share(HELD)}). Copilot time runs from assignment to copilot_work_finished; release time from the maintainer's workflow_dispatch to publication. Minute precision, UTC. Sources: issue and PR timelines (assigned, copilot_work_finished, ready_for_review, merged), Create Release run actors, gh release list; ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}.`,
      el,
      steps: () => [i, N],
      onNext: () => go(1),
      onPrev: () => go(-1),
      enter: dir => {
        i = dir < 0 ? N : 0;
        paint();
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        place(live ? 0 : (path.length - 1) * HOP);
      },
      tick: t => {
        if (!live) return;
        if (t0 === null) t0 = t;
        place((t - t0) % CYCLE);
      },
      still: () => ((i = N), paint(), place((path.length - 1) * HOP)),
      reading: {
        blocks: [
          { type: "text", text: `${describe(N)} The four chains are the agent-written reports, of ${REPORTS} filed in the window, that the maintainer assigned to Copilot. No workflow in this repository triggers another: the maintainer assigned each report to Copilot, merged the fix and dispatched Create Release. Measured ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}.` },
          table("Report to release (UTC, minute precision)", ["Report", "Workflow", "Filed", "Assigned / PR", "Copilot done", "Merged", "Dispatched", "Release", "Published", "Agent min", "Total"], chains.map(c => [`#${c.r[0]}`, WF[c.r[1]], c.r[2], `${c.r[4]} (#${c.r[3]})`, c.done, c.r[5], c.disp, c.r[6], c.r[7], String(c.agent), hr(c.rel)])),
        ],
      },
    };
  },
});
