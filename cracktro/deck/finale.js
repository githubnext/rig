window.CracktroDeck.slide({
  id: "finale",
  css: `
    .fi { position: absolute; inset: 100px 140px 150px; color: #e6edf3; }
    .fi-kicker { font: 600 21px var(--mono); color: #9198a1; letter-spacing: .08em; }
    .fi h2 { margin: 24px 0 52px; max-width: 1540px; font: 700 76px/1.1 var(--display); text-wrap: balance; }
    .fi h2 em { color: var(--ac); font-style: normal; }
    .fi-crossing { display: grid; grid-template-columns: 1fr 1.15fr 1fr; align-items: center; gap: 38px; min-height: 230px; }
    .fi-bank { padding: 28px 0; border-top: 4px solid #6e7681; }
    .fi-bank b { display: block; font: 700 37px/1.2 var(--display); }
    .fi-bank span { display: block; margin-top: 14px; font: 500 25px/1.3 var(--sans); color: #9198a1; }
    .fi-gap { border-bottom: 4px dashed var(--ac); padding: 0 0 28px; text-align: center; }
    .fi-gap b { display: block; font: 800 72px/1 var(--display); color: var(--ac); }
    .fi-gap span { display: block; margin-top: 12px; font: 500 25px/1.3 var(--sans); }
    .fi-release { margin-top: 42px; }
    .fi-release b { font: 700 45px/1.2 var(--display); color: var(--ac); }
    .fi-release p { margin: 16px 0; font: 500 29px/1.3 var(--sans); }
    .fi-release small { font: 500 20px var(--mono); color: #9198a1; }
    .fi [data-at]:not(.on) { opacity: 0; visibility: hidden; }
    .fi [data-at] { transition: opacity .35s; }
    .fi-evidence { position: absolute; right: 140px; bottom: 106px; font: 500 21px/1.4 var(--sans); color: #c9d1d9; }
    .fi-evidence summary { cursor: pointer; color: var(--ac); }
    .fi-evidence:not([open]) > :not(summary) { display: none; }
    .fi-evidence[open] { z-index: 5; width: 1400px; max-height: 720px; overflow-y: auto; padding: 28px 36px; border: 2px solid #30363d; border-radius: 16px; background: #0d1117; box-shadow: 0 12px 40px #0006; }
    .fi-evidence p { margin: 14px 0; }
    .fi-evidence a { color: var(--ac); }
    @media (prefers-reduced-motion: reduce) { .fi [data-at] { transition: none; } }
  `,
  build: ({ h, em, DATA, measured, sfx }) => {
    const { repair, reviewer } = DATA.wf;
    const period = `${DATA.window[0]} to ${DATA.window[1]}; snapshot ${DATA.snapshot}`;
    const proof = [
      ["repair-loop", "Repair", `${repair.publishFail} pushes refused for lack of workflows permission; fallback-as-issue was false, so those pushes did not reach the repository.`],
      ["reviewer", "Review", `${reviewer.skipped} of ${reviewer.ran} output-producing runs had obsolete outputs dropped because the pull request had closed. The ready_for_review trigger could leave too little time; an earlier trigger was not tested.`],
      ["handoffs", "Hand-off", `${DATA.handoffs.length} reports reached Copilot through maintainer assignment and led to ${DATA.handoffs.length} releases; this does not establish that automatic assignment would work.`],
      ["inventory", "Coverage", `${DATA.totals.defined} workflows were defined and ${DATA.totals.ran} ran. Gemini integration was dispatch-only and never ran in this window; the other engine integrations ran daily.`],
    ];
    const evidence = h("details", { class: "fi-evidence", "data-cracktro-overlap": "ignore" },
      h("summary", {}, "Show evidence · the observed gaps"),
      h("p", {}, `MEASURED · gh aw logs · ${period}. Different populations, not additive counts.`),
      proof.map(([id, label, text]) => h("p", {}, h("a", { href: `#${id}` }, `${label} evidence`), ` — ${text}`)),
      h("p", {}, "Synthesis, not a measured intervention: design the route from agent output to useful repository action. This history does not prove a particular fix."),
      h("a", { href: "https://github.github.com/gh-aw/", target: "_blank", rel: "noopener" }, "Build with GitHub Agentic Workflows")
    );
    const gap = h("div", { class: "fi-gap", "data-at": "1" },
      h("b", {}, `${reviewer.skipped} of ${reviewer.ran}`),
      h("span", {}, "review outputs dropped"),
      h("span", {}, "the PR had already closed")
    );
    const release = h("div", { class: "fi-release", "data-at": "2" },
      h("b", {}, "Design the hand-off, not just the run."),
      h("p", {}, "Who can act on this output — and when?"),
      h("small", {}, "Design takeaway · not a tested intervention")
    );
    const box = h("div", { class: "fi" },
      h("div", { class: "fi-kicker" }, "THE TAKEAWAY"),
      h("h2", {}, "A finished run is not ", em("a finished hand-off.")),
      h("div", { class: "fi-crossing" },
        h("div", { class: "fi-bank" }, h("b", {}, "Agent writes output"), h("span", {}, "Work exists inside the run")),
        gap,
        h("div", { class: "fi-bank" }, h("b", {}, "Repository can use it"), h("span", {}, "Authority · timing · ownership"))
      ),
      release
    );
    const el = h("section", { class: "slide ct g-finale", role: "group", "aria-label": "Coda: a finished run is not a finished hand-off." }, box, evidence, measured());
    let stage = 0;
    const paint = n => {
      stage = n;
      box.dataset.step = String(n);
      box.querySelectorAll("[data-at]").forEach(node => {
        const visible = Number(node.dataset.at) <= n;
        node.classList.toggle("on", visible);
        node.setAttribute("aria-hidden", String(!visible));
      });
    };
    paint(0);
    return {
      id: "finale",
      group: "finale",
      notes: `What: A conceptual crossing separates agent output from useful repository action; the dashed gap is not a time or quantity scale. Reveal the historical review failure, then the synthesis.\nWhy: ${reviewer.skipped} of ${reviewer.ran} output-producing review runs had obsolete outputs dropped after PR closure. Authority, timing and ownership connect the other observed gaps; they are not a ranked checklist of remedies.\nWhen: Close the talk with two presses. Ask who can act on the output and when. Earlier triggers, permission changes, automated assignment and scheduling were not tested fixes. MEASURED: gh aw logs, ${period}. Show evidence retains all four observations and links to their source slides.`,
      el,
      enter: dir => { evidence.open = false; paint(dir < 0 ? 2 : 0); },
      steps: () => [stage, 2],
      onNext: () => { if (stage === 2) return false; paint(stage + 1); sfx("chime"); return true; },
      onPrev: () => { if (!stage) return false; paint(stage - 1); return true; },
      still: () => paint(2),
      reading: {
        blocks: [
          { type: "text", text: `A finished run is not a finished hand-off. A conceptual crossing separates agent output from useful repository action, not a measured timeline. ${reviewer.skipped} of ${reviewer.ran} output-producing review runs had obsolete outputs dropped because their pull request had closed. Measured from gh aw logs, ${period}. Design takeaway, not a tested intervention: design the hand-off, not just the run. Ask who can act on this output, and when.` },
          { type: "text", text: proof.map(([id, label, text]) => `${label}: ${text} Evidence: #${id}.`).join(" ") },
          { type: "text", text: "GitHub Agentic Workflows documentation: https://github.github.com/gh-aw/." },
        ],
      },
    };
  },
});
