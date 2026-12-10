// Matt Pocock Skills Reviewer as a boundary map: review packets leave the read-only sandbox and cross the safe-outputs boundary, but the pull request has usually merged before they arrive
window.CracktroDeck.slide({
  id: "reviewer",
  css: `
    .rv { display: grid; grid-template-rows: auto auto; gap: 20px; min-height: 0; }
    .rv .fm-svg { width: 100%; height: auto; overflow: visible; }
    .rv-zone { fill: #161b22; stroke: #30363d; stroke-width: 2; }
    .rv-wall { fill: #e3b34114; stroke: #e3b341; stroke-width: 2; stroke-dasharray: 8 8; }
    .rv-cap { font: 600 17px var(--mono); fill: #9198a1; letter-spacing: .06em; }
    .rv-clock { font: 800 44px var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); fill: #e6edf3; text-anchor: middle; }
    .rv-state { font: 700 22px var(--mono); text-anchor: middle; fill: #3fb950; }
    .rv-state.m { fill: #ab7df8; }
    .rv-pk { fill: #58a6ff; transition: fill .2s; }
    .rv-pk.x { fill: #6e7681; }
    .rv-ax { stroke: #30363d; stroke-width: 2; }
    .rv-tk { font: 500 16px var(--mono); fill: #6e7681; text-anchor: middle; }
    .rv-mk { font: 700 18px var(--mono); text-anchor: middle; }
    .rv-out { display: grid; grid-template-columns: auto 1fr; gap: 36px; align-items: center; opacity: 0; transform: translateY(16px); transition: opacity .4s, transform .4s; }
    .rv[data-step="1"] .rv-out { opacity: 1; transform: none; }
    .rv-grid { display: grid; grid-template-columns: repeat(13, 34px); gap: 6px; }
    .rv-grid i { height: 34px; border-radius: 6px; background: #30363d; font: 600 11px/34px var(--mono); font-style: normal; color: #0d1117; text-align: center; }
    .rv-grid i.ok { background: var(--ac); }
    .rv-out code { display: block; padding: 16px 20px; border-radius: 12px; background: #0d1117; border: 1px solid #30363d; font: 500 19px/1.45 var(--mono); color: #c9d1d9; }
    .rv-out p { margin: 10px 0 0; font-size: 22px; color: #9198a1; }
    @media (prefers-reduced-motion: reduce) { .rv-out, .rv-pk { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.reviewer;
    const MAX = 13, AX0 = 120, AX1 = 1520, AY = 372;
    const ax = m => AX0 + (AX1 - AX0) * (m / MAX);
    const PK = [0, 1, 2, 3];
    const ticks = Array.from({ length: MAX + 1 }, (_, m) => s("text", { class: "rv-tk", x: `${ax(m)}`, y: `${AY + 26}` }, `${m}`));
    const markup = [
      s("rect", { class: "rv-zone", x: "20", y: "20", width: "620", height: "290", rx: "16" }),
      s("text", { class: "rv-cap", x: "44", y: "54" }, "SANDBOX · contents: read · pull-requests: read"),
      s("rect", { class: "rv-wall", x: "680", y: "20", width: "200", height: "290", rx: "16" }),
      s("text", { class: "rv-cap", x: "780", y: "54", "text-anchor": "middle" }, "SAFE OUTPUTS"),
      s("rect", { class: "rv-zone", x: "920", y: "20", width: "700", height: "290", rx: "16" }),
      s("text", { class: "rv-cap", x: "944", y: "54" }, "PULL REQUEST"),
      aw.agent({ id: "rv-agent", x: 230, y: 180, w: 220, label: "reviewer", engine: "copilot", evidence: { kind: "yaml", title: "Matt Pocock Skills Reviewer: read-only, on ready for review", file: ".github/workflows/mattpocock-skills-reviewer.md", first: 5, lines: ["on:","  pull_request:","    types: [ready_for_review]","  slash_command:","    strategy: centralized","    name: matt","    events: [pull_request_comment, pull_request_review_comment]","permissions:","  contents: read","  pull-requests: read","  copilot-requests: write","engine:","  id: copilot","  version: \"1.0.103\"","  max-continuations: 6","env:","  NPM_CONFIG_MIN_RELEASE_AGE: \"3\"","imports:","  - uses: shared/pr-review-base.md","    with:","      min-integrity: approved","skills:","  - mattpocock/skills/skills/engineering/diagnosing-bugs@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/tdd@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/codebase-design@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/improve-codebase-architecture@6fd947921b935b7e1e69293a200400f0fdd5c15f","  - mattpocock/skills/skills/engineering/grill-with-docs@6fd947921b935b7e1e69293a200400f0fdd5c15f"], mark: [7,13,14,27], note: "Triggered when a PR is marked ready for review, with read-only repository and PR permissions and five engineering skills.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/mattpocock-skills-reviewer.md?plain=1#L5-L31" } }),
      aw.box({ id: "rv-wallbox", x: 780, y: 180, icon: "shieldCheck", evidence: { kind: "yaml", title: "Matt Pocock Skills Reviewer: what may cross the boundary", file: ".github/workflows/mattpocock-skills-reviewer.md", first: 57, lines: ["safe-outputs:","  add-comment:","    hide-older-comments: true","    max: 1","  create-pull-request-review-comment:","    max: 10","  submit-pull-request-review:","    max: 1"], mark: [61,62,63,64], note: "Up to ten line comments and one review per run. The safe-outputs job posts them, after checking the PR is still the one that triggered the run.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/mattpocock-skills-reviewer.md?plain=1#L57-L64" } }),
      aw.box({ id: "rv-pr", x: 1100, y: 180, icon: "pr", tooltip: { title: `${w.mergedWithin90s} of ${w.runs} PRs closed within 90 s`, text: "Most PRs it was asked to review were marked ready and merged in the same minute." } }),
      aw.box({ id: "rv-human", x: 1460, y: 180, icon: "person", tooltip: { title: "The merge button", text: "Each review run starts on ready_for_review. The merge usually follows seconds later." } }),
      s("text", { class: "rv-state", id: "rv-state", x: "1100", y: "262" }, "OPEN"),
      s("text", { class: "rv-clock", id: "rv-clock", x: "1280", y: "120" }, "0:00"),
      PK.map(i => s("rect", { class: "rv-pk", id: `rv-pk${i}`, x: "0", y: "0", width: "34", height: "22", rx: "5" })),
      s("line", { class: "rv-ax", x1: `${AX0}`, y1: `${AY}`, x2: `${AX1}`, y2: `${AY}` }), ticks,
      s("text", { class: "rv-tk", x: `${AX1 + 60}`, y: `${AY + 26}` }, "min"),
      s("text", { class: "rv-mk", x: `${ax(0.1) + 40}`, y: `${AY - 14}`, fill: "#ab7df8" }, "merged"),
      s("text", { class: "rv-mk", x: `${ax(w.reviewMinutes)}`, y: `${AY - 14}`, fill: "#58a6ff" }, `review ready · ${w.reviewMinutes} min`),
    ];
    const fsvg = aw.svg({ cls: "fm-svg", viewBox: "0 0 1640 410", label: `The Matt Pocock Skills Reviewer writes its review inside a read-only sandbox. The median run takes ${w.reviewMinutes} minutes; the pull request it reviews has usually merged within seconds, so the safe-outputs job drops the review as obsolete. ${w.skipped} of ${w.ran} reviews were dropped this way; ${w.landed.length} landed.` }, markup);
    const $ = id => fsvg.querySelector("#" + id);
    const pks = PK.map(i => $("rv-pk" + i)), clock = $("rv-clock"), state = $("rv-state");
    const CYCLE = 7000;
    let last = -1;
    const draw = f => {
      const m = Math.min(MAX, f * MAX * 1.08);
      const done = m >= w.reviewMinutes;
      clock.textContent = `${Math.floor(Math.min(m, w.reviewMinutes))}:${String(Math.round((Math.min(m, w.reviewMinutes) % 1) * 60)).padStart(2, "0")}`;
      const merged = m >= 0.1;
      state.textContent = merged ? "MERGED" : "OPEN";
      state.classList.toggle("m", merged);
      const u = Math.min(1, m / w.reviewMinutes);
      pks.forEach((p, i) => {
        const x = 330 + (762 - 330) * Math.min(1, Math.max(0, u * 1.1 - i * 0.03));
        const drop = done ? Math.min(90, (m - w.reviewMinutes) * 160) : 0;
        p.setAttribute("x", x - 17);
        p.setAttribute("y", 120 + i * 32 + drop);
        p.classList.toggle("x", done);
      });
      const k = done ? 1 : 0;
      if (k !== last) (last = k) && sfx("thud");
    };
    let t0 = null, live = true;
    const out = h(
      "div",
      { class: "rv-out" },
      h("div", { class: "rv-grid", role: "img", "aria-label": `${w.ran} reviews: ${w.skipped} dropped, ${w.landed.length} delivered to #${w.landed.join(", #")}` }, Array.from({ length: w.ran }, (_, i) => (i < w.landed.length ? h("i", { class: "ok" }, `#${w.landed[i]}`) : h("i", {})))),
      h("div", {}, h("code", {}, w.skipMsg), h("p", {}, `${w.skipped} of ${w.ran} reviews ended like this. ${w.postedComments} line comments and ${w.postedReviews} reviews were posted; ${w.comments - w.postedComments} comments were written and dropped.`))
    );
    const body = h("div", { class: "rv" }, fsvg, out);
    const st = steps(body, 1, i => i && sfx("chime"));
    const el = h(
      "section",
      { class: "slide ct g-ops" },
      head("Matt Pocock Skills Reviewer", ["A 12-minute review, ", em("a merge in seconds")], `${w.skipped} of ${w.ran} reviews arrived after their PR merged; safe outputs dropped them.`),
      body,
      measured()
    );
    return {
      id: "reviewer",
      group: "ops",
      notes: `What: A boundary map. The reviewer works in a read-only sandbox; its line comments and review travel to the safe-outputs job, which posts them only if the pull request is still open. The clock is the median run: ${w.reviewMinutes} minutes. The PR merges almost at once.\nWhy: The workflow fires on ready_for_review, and most PRs here were marked ready and merged in the same minute. The boundary did its job. The trigger was wrong for how this repo merges.\nWhen: Second slide of the "Rig keeps itself running" band; → shows all ${w.ran} outcomes and the verbatim skip message. Measured: ${w.runs} runs, ${w.ran} produced output, ${w.skipped} dropped, reviews landed on #924, #993 and #996, verdicts written ${w.verdicts.APPROVE} approve / ${w.verdicts.COMMENT} comment / ${w.verdicts.REQUEST_CHANGES} request changes (gh aw logs, November 8 to December 7, 2026; skip reason from the safe_outputs job log of run 45622941066).`,
      el,
      enter(dir) {
        live = !window.CracktroDeck.reducedMotion();
        t0 = null;
        last = -1;
        st.enter(dir);
        if (!live) draw(1);
      },
      steps: st.steps,
      onNext: st.onNext,
      onPrev: st.onPrev,
      tick(t) {
        if (!live) return;
        if (t0 == null) t0 = t;
        draw(((t - t0) % CYCLE) / CYCLE);
      },
      still: () => (draw(1), (body.dataset.step = "1")),
      reading: {
        blocks: [
          { type: "text", text: `The Matt Pocock Skills Reviewer ran ${w.runs} times. ${w.runs - w.ran} early runs failed before producing output. Of the ${w.ran} that wrote a review, ${w.skipped} were dropped by the safe-outputs job with "${w.skipMsg}" (wording from run 45622941066). In ${w.mergedWithin90s} runs the pull request closed within 90 seconds of the ready_for_review trigger; the median run took ${w.reviewMinutes} minutes. Reviews landed on #924, #993 and #996: ${w.postedComments} line comments and ${w.postedReviews} reviews (gh aw logs).` },
          table("Reviews written vs posted (gh aw logs safe-output executions)", ["Output", "Written", "Posted"], [["Line comments", w.comments, w.postedComments], ["Reviews", w.reviews, w.postedReviews]]),
        ],
      },
    };
  },
});
