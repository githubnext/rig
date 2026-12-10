// Sixteen daily sample reports as squares; three questions recolour them: how many were filed, who closed them, and which ones a person acted on
window.CracktroDeck.slide({
  id: "sample-report",
  css: `
    .sr { display: grid; grid-template-columns: 1fr 560px; gap: 60px; min-height: 0; align-items: start; }
    .sr .fm-svg { width: 100%; height: auto; overflow: visible; }
    .sr-u { display: grid; grid-template-columns: repeat(8, 1fr); gap: 16px; margin-top: 12px; }
    .sr-u i { display: grid; place-items: end start; height: 128px; padding: 12px 14px; border-radius: 14px; background: #ffffff10; border: 2px solid transparent; font: 600 21px var(--mono); font-style: normal; color: #9198a1; transition: background .4s, border-color .4s, color .4s, opacity .4s; }
    .sr-u i b { display: block; font: 500 16px var(--mono); color: #b1bac4; }
    .sr[data-q="1"] .sr-u i { background: #79c0ff30; color: #e6edf3; }
    .sr[data-q="2"] .sr-u i.bot { background: #6e768155; color: #c9d1d9; }
    .sr[data-q="2"] .sr-u i.human { background: var(--ac); color: #0d1117; }
    .sr[data-q="2"] .sr-u i.human b { color: #0d1117b0; }
    .sr[data-q="2"] .sr-u i.open { border-color: var(--ac); color: #e6edf3; }
    .sr[data-q="2"] .sr-u i.pre { opacity: .75; }
    .sr[data-q="3"] .sr-u i { opacity: .2; }
    .sr[data-q="3"] .sr-u i.human { opacity: 1; background: var(--ac); color: #0d1117; }
    .sr[data-q="3"] .sr-u i.human b { color: #0d1117b0; }
    .sr-qs { display: grid; gap: 14px; }
    .sr-qs button { all: unset; cursor: pointer; display: grid; gap: 6px; padding: 18px 24px; border-radius: 14px; background: #151b23c0; border-left: 4px solid #30363d; transition: border-color .3s, background .3s; }
    .sr-qs button:focus-visible { outline: 3px solid var(--ac); outline-offset: 3px; }
    .sr-qs button span { font: 600 26px/1.2 var(--sans); color: #e6edf3; }
    .sr-qs button em { font: 500 20px/1.3 var(--mono); font-style: normal; color: #9198a1; }
    .sr-qs button.on { border-left-color: var(--ac); background: #1c2633; }
    .sr-qs button.on em { color: var(--ac); }
    @media (prefers-reduced-motion: reduce) { .sr-u i, .sr-qs button { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, steps, sfx }) => {
    const { aw, s } = window.CracktroDeck;
    const w = DATA.wf.sampler;
    const pre = w.issues - w.reports.length;
    const units = [...Array.from({ length: pre }, () => ({ n: null, d: "before 11-24", k: "pre" })), ...w.reports.map(([n, d, s]) => ({ n, d, k: s === "accepted" ? "human" : s === "pending" ? "open" : "bot" }))];
    const count = k => units.filter(u => u.k === k).length;
    const qs = [
      ["How many reports?", `${w.issues} issues filed, one per working day`],
      ["Who closed them?", `${count("bot")} by the next report · ${count("human")} by a maintainer · ${count("open")} open`],
      ["Which did a person act on?", `${count("human")} closed as completed: #${units.filter(u => u.k === "human").map(u => u.n).join(", #")}`],
    ];
    const nodes = aw.svg(
      { cls: "fm-svg", viewBox: "0 0 1100 120", label: "Daily Rig Sample Report: a Copilot agent runs five Rig samples through subagents and files one issue." },
      s("defs", {}, aw.arrows("srA")),
        aw.edges([["sr-e", "M 360 60 L 690 60", "p", "create-issue", 525, 38]], { prefix: "srA" }),
        aw.agent({ id: "sr-agent", x: 60, y: 60, w: 260, label: "5 samples", engine: "copilot", tooltip: { title: "Five samples a day", text: "The agent picks five Rig samples at random, delegates each to a Rig subagent and collects the results and runtime logs." } }),
        aw.box({ id: "sr-issue", x: 740, y: 60, icon: "issue", evidence: { kind: "yaml", title: "Daily Rig Sample Report: its one safe output", file: ".github/workflows/daily-rig-sampler.md", first: 36, lines: ["safe-outputs:","  create-issue:","    title-prefix: \"[rig-sampler] \"","    labels: [automation, ai-agent]","    close-older-issues: true","    expires: 7d"], mark: [37,38,40], note: "One issue per run with this prefix. close-older-issues means each new report closes the previous one as not planned.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-sampler.md?plain=1#L36-L41" } }),
        s("text", { x: "800", y: "66", style: "font:500 20px var(--mono);fill:#9198a1" }, "close-older-issues: true")
    );
    const grid = h("div", { class: "sr-u", role: "img", "aria-label": `${w.issues} sample reports: ${count("bot")} closed by the next day's report, ${count("human")} closed as completed by a maintainer, ${count("open")} open and ${pre} filed before adoption tracking began.` }, units.map(u => h("i", { class: u.k, "aria-hidden": "true" }, u.n ? `#${u.n}` : "—", h("b", {}, u.d))));
    const btns = qs.map(([q, a], i) => h("button", { type: "button", "aria-pressed": "false", onclick: () => go(i + 1) }, h("span", {}, q), h("em", {}, a)));
    const body = h("div", { class: "sr" }, h("div", {}, nodes, grid), h("div", { class: "sr-qs" }, btns));
    const st = steps(body, 3, i => {
      body.dataset.q = String(i);
      btns.forEach((b, k) => {
        b.classList.toggle("on", k + 1 === i);
        b.setAttribute("aria-pressed", String(k + 1 === i));
      });
      if (i) sfx("tick");
    });
    const go = q => {
      while (st.i < q) st.onNext();
      while (st.i > q) st.onPrev();
    };
    const el = h(
      "section",
      { class: "slide ct g-selftest" },
      head("Daily Rig Sample Report", ["Sixteen reports; ", em("a person closed two"), ", the next report closed the rest"], "Each day an agent runs five Rig samples and files what it saw. Each new issue closes the one before it, so a maintainer had one day to act on each report."),
      body,
      measured()
    );
    return {
      id: "sample-report",
      group: "selftest",
      notes: `What: Each square is one sample report issue. Three questions recolour them: how many were filed, who closed them, and which ones a person acted on.\nWhy: "Rejected" in the adoption data is mostly the workflow tidying up after itself: close-older-issues closes yesterday's report. The signal is the two a maintainer closed as completed.\nWhen: Ask the three questions in order, with → or by clicking. Measured: ${w.issues} issues from ${w.runs} runs; from November 24, ${count("bot")} were closed as not planned by the next report, ${count("human")} closed as completed and ${count("open")} open (gh aw logs adoption, November 8 to December 7, 2026).`,
      el,
      ...st,
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig Sample Report filed ${w.issues} issues between November 8 and December 7, 2026. Adoption tracking from November 24 covers ${w.reports.length}: ${count("bot")} closed as not planned when the next report arrived (close-older-issues), ${count("human")} closed as completed by a maintainer and ${count("open")} still open (gh aw logs).` },
          table("Sample report issues (gh aw logs adoption)", ["Issue", "Day", "Outcome"], units.map(u => [u.n ? `#${u.n}` : "untracked", u.d, { pre: "before tracking", bot: "closed by next report", human: "closed as completed", open: "open" }[u.k]])),
        ],
      },
    };
  },
});
