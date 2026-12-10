// Matt Pocock Skills Reviewer as a side-by-side race on one minutes axis: the pull request closes within 90 s, the review run needs 12.2 min, so 36 of 39 reviews arrive after the PR has closed
window.CracktroDeck.slide({
  id: "reviewer",
  css: `
    .rv { min-height: 0; }
    .rv .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rv-cap { font: 600 18px var(--mono); fill: #9198a1; letter-spacing: .08em; }
    .rv-lane { font: 600 26px var(--sans); fill: #e6edf3; }
    .rv-ax { stroke: #6e7681; stroke-width: 2; }
    .rv-grid { stroke: #30363d; stroke-width: 1; stroke-dasharray: 2 8; }
    .rv-tk { font: 500 18px var(--mono); fill: #9198a1; text-anchor: middle; font-variant-numeric: tabular-nums; }
    .rv-track { fill: #161b22; stroke: #30363d; stroke-width: 1.5; }
    .rv-pr { fill: #8b949e55; stroke: #8b949e; stroke-width: 2; }
    .rv-rv { fill: #6e7681; transition: fill .3s; }
    .rv[data-step="0"] .rv-rv { fill: #6e768133; stroke: #8b949e; stroke-width: 2; stroke-dasharray: 6 5; }
    .rv-ph { stroke: #f0f6fc; stroke-width: 2; }
    .rv-clock { font: 700 26px var(--mono); fill: #f0f6fc; text-anchor: middle; font-variant-numeric: tabular-nums; }
    .rv-lbl { font: 600 22px var(--mono); fill: #e6edf3; }
    .rv-lbl.k { fill: var(--ac); }
    .rv-lbl.d { fill: #f0f6fc; }
    .rv-lbl.b { font-weight: 700; }
    .rv-run { fill: #9198a1; opacity: 0; transition: opacity .3s; }
    .rv[data-step="0"] .rv-run { opacity: 1; }
    .rv-gap { stroke: var(--ac); stroke-width: 2; stroke-dasharray: 6 6; fill: none; }
    .rv-cell { transition: opacity .35s ease; transition-delay: calc(var(--i) * 18ms); }
    .rv-drop { fill: none; stroke: var(--ac); stroke-width: 2; }
    .rv-drop-x { stroke: var(--ac); stroke-width: 2; }
    .rv-post { fill: #e6edf3; }
    .rv-none { fill: none; stroke: #8b949e; stroke-width: 1.5; stroke-dasharray: 3 3; }
    .rv-brk { stroke: #8b949e; stroke-width: 2; fill: none; }
    .rv-brk.k { stroke: var(--ac); }
    .rv-note { font: 500 17px var(--mono); fill: #8b949e; }
    .rv-trig { stroke: var(--ac); stroke-width: 4; }
    .rv-tl { font: 600 22px var(--mono); fill: #c9d1d9; }
    .rv-strike { fill: #8b949e; text-decoration: line-through; }
    .rv-fix { fill: var(--ac); }
    .rv-clock, .rv-gap, .rv-gl { transition: opacity .45s ease, stroke .45s ease, fill .45s ease; }
    .rv[data-step="2"] .rv-clock, .rv[data-step="3"] .rv-clock { opacity: .45; }
    .rv[data-step="3"] .rv-gap { stroke: #8b949e; }
    .rv[data-step="3"] .rv-gl { fill: #8b949e; }
    .rv-units { transition: opacity .45s ease; }
    .rv-out { font: 600 22px var(--mono); fill: #c9d1d9; }
    .rv-out.k { fill: var(--ac); }
    .rv [data-at] { transition: opacity .45s ease; }
    .rv [data-at]:not(.on) { opacity: 0; transform: none; }
    .rv .fm-out { opacity: 1; }
    .rv .fm-out rect:not(.fm-halo) { fill: #0d1117; stroke: #9198a1; }
    .g-ops .ct-lede[data-at]:not(.on) { opacity: 0; }
    @media (prefers-reduced-motion: reduce) { .rv [data-at], .rv-cell { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, at, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.reviewer;
    const CLOSE = 1.5, REV = w.reviewMinutes, MAX = 13, GAP = +(REV - CLOSE).toFixed(1);
    const X0 = 300, X1 = 1600, PY = 120, RY = 240, BH = 50, AY = 300, CY = 470, CS = 24, CG = 6;
    const x = m => X0 + (X1 - X0) * (m / MAX);
    const dropped = w.skipped, posted = w.landed.length, none = w.runs - w.ran;
    const UX = 126, cx = k => UX + k * (CS + CG);

    const prBar = s("rect", { class: "rv-pr", x: X0, y: PY - BH / 2, width: 0, height: BH, rx: 6 });
    const rvBar = s("rect", { class: "rv-rv", x: X0, y: RY - BH / 2, width: 0, height: BH, rx: 6 });
    const ph = s("line", { class: "rv-ph", x1: X0, x2: X0, y1: 54, y2: AY });
    const clock = s("text", { class: "rv-clock", x: X0, y: 42 }, "0.0 min");

    const axis = [
      s("text", { class: "rv-cap", x: X0, y: AY + 64 }, "MINUTES AFTER THE PR IS MARKED READY · 90 S BOUND VS MEDIAN RUN, NOT PER-RUN PAIRS"),
      Array.from({ length: MAX + 1 }, (_, m) => [
        s("line", { class: "rv-grid", x1: x(m), x2: x(m), y1: 64, y2: AY }),
        s("text", { class: "rv-tk", x: x(m), y: AY + 28 }, String(m)),
      ]),
      s("line", { class: "rv-ax", x1: X0, x2: X1, y1: AY, y2: AY }),
      s("rect", { class: "rv-track", x: X0, y: PY - BH / 2, width: X1 - X0, height: BH, rx: 6 }),
      s("rect", { class: "rv-track", x: X0, y: RY - BH / 2, width: X1 - X0, height: BH, rx: 6 }),
    ];
    const lanes = [
      aw.box({ id: "rv-prbox", x: 60, y: PY, icon: "pr", tooltip: { title: `In ${w.mergedWithin90s} of ${w.runs} runs, the PR closed within 90 s`, text: `In ${w.mergedWithin90s} of the ${w.runs} runs, the pull request it was asked to review had closed within 90 seconds of being marked ready.` } }),
      s("text", { class: "rv-lane", x: 126, y: PY + 9 }, "Pull request"),
      aw.agent({ id: "rv-agent", x: 60, y: RY, label: "reviewer", engine: "copilot", evidence: { kind: "yaml", title: "Matt Pocock Skills Reviewer: read-only, on ready for review", file: ".github/workflows/mattpocock-skills-reviewer.md", first: 5, lines: ["on:","  pull_request:","    types: [ready_for_review]","  slash_command:","    strategy: centralized","    name: matt","    events: [pull_request_comment, pull_request_review_comment]","permissions:","  contents: read","  pull-requests: read","  copilot-requests: write","engine:","  id: copilot","  version: \"1.0.103\"","  max-continuations: 6","env:","  NPM_CONFIG_MIN_RELEASE_AGE: \"3\"","imports:","  - uses: shared/pr-review-base.md","    with:","      min-integrity: approved","skills:","  - mattpocock/skills/skills/engineering/diagnosing-bugs@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/tdd@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/codebase-design@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/improve-codebase-architecture@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/grill-with-docs@6fd947921b935b7e1e69293a200400f0fdd5c15f"], mark: [7,13,14,27], note: "Triggered when a PR is marked ready for review, with read-only repository and PR permissions and five engineering skills.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/mattpocock-skills-reviewer.md?plain=1#L5-L31" } }),
      s("text", { class: "rv-lane", x: 126, y: RY + 9 }, "Review run"),
    ];
    const closeLbl = s("text", { class: "rv-lbl", x: x(CLOSE) + 18, y: PY + 8 }, s("tspan", {}, "closed by the 90 s bound · "), s("tspan", { class: "rv-lbl b" }, `${w.mergedWithin90s} of ${w.runs} runs`));
    const bound = s("g", {},
      s("text", { class: "rv-note", x: x(CLOSE) - 10, y: PY + BH / 2 + 30, "text-anchor": "end" }, "≤ 90 s"));
    const running = s("text", { class: "rv-lbl rv-run", x: x(CLOSE) + 18, y: RY + 8 }, "still running →");
    const revLbl = at(1, s("text", { class: "rv-lbl d", x: x(REV) - 16, y: RY + 8, "text-anchor": "end" }, "median run"));
    const gap = at(1, s("g", {},
      s("path", { class: "rv-gap", d: `M${x(CLOSE)} ${PY + BH / 2 + 10} V${PY + BH / 2 + 22} H${x(REV)} V${PY + BH / 2 + 10}` }),
      s("text", { class: "rv-lbl k rv-gl", x: (x(CLOSE) + x(REV)) / 2, y: PY + BH / 2 + 50, "text-anchor": "middle" }, `median run ends ${GAP} min after the 90 s bound`)));

    const cells = Array.from({ length: w.runs }, (_, k) => {
      const X = cx(k), Y = CY - CS / 2;
      const kind = k < none ? "none" : k < none + dropped ? "drop" : "post";
      return s("g", { class: "rv-cell", style: `--i:${k}` },
        kind === "none" ? s("rect", { class: "rv-none", x: X + 1, y: Y + 1, width: CS - 2, height: CS - 2, rx: 4 })
          : kind === "post" ? s("rect", { class: "rv-post", x: X, y: Y, width: CS, height: CS, rx: 4 })
          : [s("rect", { class: "rv-drop", x: X + 1, y: Y + 1, width: CS - 2, height: CS - 2, rx: 4 }), s("line", { class: "rv-drop-x", x1: X + 5, y1: Y + CS - 5, x2: X + CS - 5, y2: Y + 5 })]);
    });
    const span = (a, b) => [cx(a), cx(b) + CS];
    const [nx0, nx1] = span(0, none - 1), [dx0, dx1] = span(none, none + dropped - 1), [px0, px1] = span(none + dropped, w.runs - 1), [rx0] = span(none, 0);
    const outcome = at(2, s("g", { class: "rv-units" },
      aw.box({ id: "rv-gate", x: 60, y: CY + 70, icon: "shieldCheck", evidence: { kind: "yaml", title: "Matt Pocock Skills Reviewer: what may cross the boundary", file: ".github/workflows/mattpocock-skills-reviewer.md", first: 57, lines: ["safe-outputs:","  add-comment:","    hide-older-comments: true","    max: 1","  create-pull-request-review-comment:","    max: 10","  submit-pull-request-review:","    max: 1"], mark: [61,62,63,64], note: `Up to ten line comments and one review per run, posted by the safe-outputs job. ${dropped} of ${w.ran} runs ended with: "${w.skipMsg}" (run 45622941066).`, href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/mattpocock-skills-reviewer.md?plain=1#L57-L64" } }),
      s("text", { class: "rv-note", x: 68, y: CY + 128, "text-anchor": "middle" }, "safe outputs"),
      s("line", { class: "rv-grid", x1: 20, x2: 1620, y1: AY + 92, y2: AY + 92, style: "stroke-dasharray:none" }),
      s("text", { class: "rv-cap", x: UX, y: CY - 42 }, `${w.runs} RUNS · ONE SQUARE EACH`),
      s("path", { class: "rv-brk", d: `M${rx0} ${CY - 22} V${CY - 30} H${px1} V${CY - 22}` }),
      s("text", { class: "rv-out", x: (rx0 + px1) / 2, y: CY - 42, "text-anchor": "middle" }, `${w.ran} produced review output`),
      cells,
      s("path", { class: "rv-brk", d: `M${nx0} ${CY + 22} V${CY + 30} H${nx1} V${CY + 22}` }),
      s("text", { class: "rv-out", x: nx0, y: CY + 60 }, `${none} no output`),
      s("path", { class: "rv-brk k", d: `M${dx0} ${CY + 22} V${CY + 30} H${dx1} V${CY + 22}` }),
      s("text", { class: "rv-out k", x: (dx0 + dx1) / 2, y: CY + 60, "text-anchor": "middle" }, `${dropped} of ${w.ran} dropped: PR already closed`),
      s("path", { class: "rv-brk", d: `M${px0} ${CY + 22} V${CY + 30} H${px1} V${CY + 22}` }),
      s("text", { class: "rv-out", x: px1, y: CY + 60, "text-anchor": "end" }, `${posted} posted`),
      s("text", { class: "rv-note", x: px1, y: CY + 86, "text-anchor": "end" }, w.landed.map(n => `#${n}`).join(" "))));
    const release = at(3, s("g", {},
      s("line", { class: "rv-trig", x1: X0, x2: X0, y1: PY - BH / 2 - 14, y2: AY }),
      s("text", { class: "rv-tl", x: X0, y: PY - BH / 2 - 26 }, s("tspan", { class: "rv-strike" }, "on: ready_for_review"), s("tspan", { class: "rv-fix", dx: 18 }, "→ on: /matt, already in the workflow: starts when someone asks"))));

    const describe = i => [
      `Race chart on one axis, minutes after a pull request is marked ready for review, 0 to ${MAX}. Two lanes: the pull request and the Matt Pocock Skills Reviewer's run. In ${w.mergedWithin90s} of ${w.runs} runs the pull request closed within 90 seconds; the bar shows that 90-second upper bound, not one run, while the review is still running.`,
      ` The median review run takes ${REV} minutes, so the median run ends at least ${GAP} minutes after the 90-second bound.`,
      ` Below, one square per run: ${none} of ${w.runs} runs produced no output; ${w.ran} produced review output, and ${dropped} of those ${w.ran} were dropped because their pull request had already closed; ${posted} posted, on #${w.landed.join(", #")}.`,
      ` The trigger fires when the PR is marked ready, and here the PR usually closes within 90 seconds of that. The workflow already declares a /matt slash command, which starts a review when someone asks; ready_for_review is the trigger to drop.`,
    ].slice(0, i + 1).join("");
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 540", label: describe(0) }, axis, lanes, prBar, rvBar, bound, closeLbl, running, revLbl, gap, ph, clock, outcome, release);
    const body = h("div", { class: "rv" }, fsvg);
    const header = head("Matt Pocock Skills Reviewer", [`${dropped} of ${w.ran} outputs arrived `, em("after the PR closed")], "The workflow already has a /matt command; ready_for_review is the trigger to drop.");
    const h2 = header.querySelector("h2");
    const TITLES = [
      [`In ${w.mergedWithin90s} of ${w.runs} runs, the PR closed within 90 s`],
      [`The median review run needs ${REV} minutes`],
      [`${dropped} of ${w.ran} outputs arrived `, em("after the PR closed")],
      ["Start it on ", em("/matt"), ", not on ready"],
    ];
    const lede = header.querySelector(".ct-lede");
    if (lede) at(3, lede);
    const el = h("section", { class: "slide ct g-ops" }, header, body, measured());

    const TARGET = [CLOSE, REV, REV, REV], DUR = [1100, 2600, 0, 0];
    const N = 3;
    let i = 0, m = 0, from = 0, to = 0, t0 = null, dur = 0, live = true;
    const draw = v => {
      m = v;
      prBar.setAttribute("width", Math.max(0, x(Math.min(v, CLOSE)) - X0));
      rvBar.setAttribute("width", Math.max(0, x(Math.min(v, REV)) - X0));
      const px = x(v);
      ph.setAttribute("x1", px);
      ph.setAttribute("x2", px);
      clock.setAttribute("x", Math.max(X0 + 40, px));
      clock.textContent = `${v.toFixed(1)} min`;
    };
    const paint = () => {
      body.dataset.step = String(i);
      el.querySelectorAll("[data-at]").forEach(n => n.classList.toggle("on", Number(n.getAttribute("data-at")) <= i));
      fsvg.setAttribute("aria-label", describe(i));
      if (h2) h2.replaceChildren(...TITLES[i].map(n => (typeof n === "string" ? n : n.cloneNode(true))));
    };
    const settle = () => { t0 = null; dur = 0; draw(TARGET[i]); };
    const go = d => {
      const j = i + d;
      if (j < 0 || j > N) return false;
      i = j;
      paint();
      if (d > 0 && live && DUR[i]) { from = m; to = TARGET[i]; dur = DUR[i]; t0 = window.CracktroDeck.now(); }
      else settle();
      if (d > 0) sfx(i === 2 ? "thud" : i === 3 ? "chime" : "tick");
      return true;
    };
    paint();
    draw(CLOSE);

    return {
      id: "reviewer",
      group: "ops",
      notes: `What: A race on one clock, minutes after a PR is marked ready for review. The PR lane closes at its 90 s bound as the slide opens. → the review lane runs to the median, ${REV} minutes; the dashed bracket is the gap between the median run and that bound. → one square per run: ${none} produced no output, ${dropped} reviews dropped, ${posted} posted (the last step marks the trigger at 0 and names the fix from the workflow's own YAML: keep the /matt slash command, drop ready_for_review). Headings change per step and land on the finding.\nWhy: The workflow fires on ready_for_review, and in this repository a PR marked ready usually closes within 90 seconds. The safe-outputs freshness check did its job (the guardrails slide covers it); the trigger was wrong for how quickly PRs close here. Any reviewer, however good, loses this race.\nWhen: Second slide of the "Rig keeps itself running" band. Measured with gh aw logs, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}: ${w.runs} runs; in ${w.mergedWithin90s} of ${w.runs} the PR closed within 90 s of the trigger; median run ${REV} min; ${w.ran} runs produced review output (${w.reviews} reviews and ${w.comments} line comments written), ${dropped} skipped as obsolete ("${w.skipMsg}", run 45622941066), ${posted} landed on #${w.landed.join(", #")}. The ${GAP}-minute gap compares the median run with the 90-second bound; per-run timings are not shown. Verdicts written: ${w.verdicts.APPROVE} approve, ${w.verdicts.COMMENT} comment, ${w.verdicts.REQUEST_CHANGES} request changes.`,
      el,
      steps: () => [i, N],
      onNext: () => go(1),
      onPrev: () => go(-1),
      enter(dir) {
        live = !window.CracktroDeck.reducedMotion();
        i = dir < 0 ? N : 0;
        paint();
        if (live && dir > 0) { from = 0; to = CLOSE; dur = DUR[0]; t0 = window.CracktroDeck.now(); draw(0); }
        else settle();
      },
      tick(t) {
        if (t0 == null || !dur) return;
        const u = Math.min(1, Math.max(0, (window.CracktroDeck.now() - t0) / dur)), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        draw(from + (to - from) * e);
        if (u >= 1) settle();
      },
      remaining: () => (t0 == null || !dur ? 0 : Math.max(1, dur - (window.CracktroDeck.now() - t0))),
      still: () => ((i = N), paint(), settle()),
      reading: {
        blocks: [
          { type: "text", text: `${describe(N)} Measured with gh aw logs, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}. The Matt Pocock Skills Reviewer ran ${w.runs} times; ${w.runs - w.ran} runs produced no output. The safe-outputs job skipped ${dropped} reviews with "${w.skipMsg}" (wording from run 45622941066).` },
          table("Reviews written vs posted (gh aw logs safe-output executions)", ["Output", "Written", "Posted"], [["Line comments", w.comments, w.postedComments], ["Reviews", w.reviews, w.postedReviews]]),
        ],
      },
    };
  },
});
