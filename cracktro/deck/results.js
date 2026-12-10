// 31 of 85 outputs were kept; most rejections were yesterday's reports: an even block of one square per output splits by adoption status, the rejections resolve into superseded daily reports, then the kept third lights while the superseded reports stay marked
window.CracktroDeck.slide({
  id: "results",
  css: `
    .rk { position: relative; width: 1640px; height: 520px; }
    .rk-cell { position: absolute; left: 0; top: 0; width: 46px; height: 46px; border-radius: 8px; background: #6e7681; border: 3px solid transparent; transform: translate(var(--x0), var(--y)); transition: transform .9s cubic-bezier(.3,0,.2,1), background .45s, border-color .45s, opacity .45s; }
    .rk[data-step]:not([data-step="0"]) .rk-cell { transform: translate(var(--x1), var(--y)); }
    .rk-cell.st-accepted { background: #9198a1; }
    .rk-cell.st-rejected { background: #484f58 linear-gradient(135deg, transparent 43%, #e6edf3 43%, #e6edf3 57%, transparent 57%); }
    .rk-cell.st-pending { background: transparent; border: 3px dashed #9198a1; }
    .rk-cell.st-unknown { background: #484f58; }
    .rk-cell.st-unknown::after { content: "?"; position: absolute; inset: 0; display: grid; place-items: center; font: 700 25px/1 var(--sans); color: #e6edf3; }
    .rk[data-step="0"] .rk-cell { background: #6e7681; border: 3px solid transparent; }
    .rk[data-step="0"] .rk-cell::after { content: none; }
    .rk[data-step="2"] .rk-cell:not(.digest), .rk[data-step="3"] .rk-cell:not(.st-accepted):not(.digest) { opacity: .28; }
    .rk[data-step="3"] .rk-cell.digest { opacity: .55; }
    .rk[data-step="2"] .rk-cell.digest, .rk[data-step="3"] .rk-cell.digest { background: #484f58 linear-gradient(135deg, transparent 43%, var(--ac) 43%, var(--ac) 57%, transparent 57%); }
    .rk[data-step="2"] .rk-lbl.lbl-rejected b, .rk[data-step="2"] .rk-lbl.lbl-rejected span { color: var(--ac); }
    .rk[data-step="3"] .rk-cell.st-accepted { background: var(--ac); }
    .rk-lbl { position: absolute; top: 304px; transition: opacity .45s; }
    .rk-lbl b { display: block; font: 800 60px/1.35 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); font-variant-numeric: tabular-nums; color: #f0f6fc; }
    .rk-lbl span { display: block; font: 500 26px/1.2 var(--sans); color: #c9d1d9; }
    .rk[data-step="2"] .rk-lbl:not(.lbl-rejected), .rk[data-step="3"] .rk-lbl:not(.lbl-accepted):not(.lbl-rejected) { opacity: .45; }
    .rk[data-step="3"] .rk-lbl.lbl-accepted b, .rk[data-step="3"] .rk-lbl.lbl-accepted span { color: var(--ac); }
    .rk-side { position: absolute; left: 1190px; top: 10px; width: 450px; transition: opacity .45s; }
    .rk-side b { display: block; font: 800 96px/1.15 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); font-variant-numeric: tabular-nums; color: #f0f6fc; }
    .rk-side.acc b, .rk-side .acc { color: var(--ac); }
    .rk-side span { display: block; margin-top: 8px; font: 500 28px/1.3 var(--sans); color: #c9d1d9; }
    .rk-side small { display: block; margin-top: 14px; font: 500 18px/1.4 var(--mono); color: #9198a1; }
    .rk-side .rk-proof { margin-top: 14px; font: 500 21px/1.3 var(--sans); color: #c9d1d9; }
    .rk-key { display: grid; gap: 14px; margin-top: 6px; font: 500 25px/1.2 var(--sans); color: #c9d1d9; }
    .rk-key i { display: inline-block; width: 30px; height: 30px; margin-right: 14px; vertical-align: -6px; border-radius: 6px; }
    .rk-side span strong { color: #f0f6fc; }
    .rk [data-at]:not(.on), .rk [data-only]:not(.on) { opacity: 0; visibility: hidden; }
    .rk-foot { position: absolute; right: 140px; bottom: 50px; display: flex; gap: 28px; align-items: center; font: 500 21px/1.4 var(--sans); color: #c9d1d9; }
    .rk-proof { display: inline-flex; gap: 10px; align-items: center; }
    .rk-proof .cr-evb, .rk-proof .evb { position: static; flex: none; }
    .rk-ev { position: relative; }
    .rk-ev summary { cursor: pointer; color: var(--ac); }
    .rk-ev:not([open]) > :not(summary) { display: none; }
    .rk-ev[open] { position: absolute; right: 0; bottom: 0; z-index: 5; width: 1300px; max-height: 700px; overflow-y: auto; padding: 24px 32px; border: 2px solid #30363d; border-radius: 16px; background: #0d1117; box-shadow: 0 12px 40px #0006; }
    .rk-ev p { margin: 12px 0; }
    @media (prefers-reduced-motion: reduce) { .rk-cell, .rk-lbl, .rk-side { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx, fmt, mtok, pct }) => {
    const { evidence } = window.CracktroDeck;
    const A = DATA.adoption, T = DATA.totals, W = DATA.wf;
    const count = (w, s) => w.reports.filter(r => r[2] === s).length;
    const digest = count(W.sampler, "rejected") + count(W.summarizer, "rejected");
    const clusterOpen = count(W.clusters, "pending");
    const quiet = A.accepted - A.humanVerified;
    const FROM = "2026-11-24";
    const GROUPS = [
      ["accepted", A.accepted, "accepted"],
      ["rejected", A.rejected, "rejected"],
      ["pending", A.pending, "pending"],
      ["unknown", A.unknown, "status unknown"],
    ];
    if (GROUPS.reduce((a, g) => a + g[1], 0) !== A.items) throw new Error("results: adoption statuses must sum to items");
    // One even 17×5 block, filled column by column in status order; → only shifts each status group right, so no square crosses another.
    const P = 54, GAP = 64, ROWS = 5, TOP = 10;
    const cells = [], starts = [];
    let i = 0;
    GROUPS.forEach(([st, total], g) => {
      starts.push(Math.floor(i / ROWS) * P + g * GAP);
      for (let k = 0; k < total; k++, i++) {
        const cls = ["rk-cell", `st-${st}`];
        if (st === "rejected" && k < digest) cls.push("digest");
        const x0 = Math.floor(i / ROWS) * P, y = TOP + (i % ROWS) * P;
        cells.push(h("i", { class: cls.join(" "), "aria-hidden": "true", style: `--x0:${x0}px;--x1:${x0 + g * GAP}px;--y:${y}px` }));
      }
    });
    const labels = GROUPS.map(([st, total, word], g) => h("div", { class: `rk-lbl lbl-${st}`, "data-at": "1", style: `left:${starts[g]}px` }, h("b", {}, total), h("span", {}, word)));
    const superseded = evidence({
      kind: "comment",
      title: "File Summarizer: yesterday's digest closed as outdated",
      file: "Issue #1036 · [rig-summarizer] Daily file summary — 2026-12-05",
      first: 1,
      lines: ["This issue is being closed as outdated. A newer issue has been created: #1041", "", "[View newer issue](https://github.com/githubnext/rig/issues/1041)", "", "---", "", "*This action was performed automatically by the [`Daily Rig File Summarizer`](https://github.com/githubnext/rig/actions/runs/47660647412) workflow.*"],
      mark: [1],
      outcome: "Closed as not planned",
      note: "Posted when the next day's digest (#1041) opened; 26 of the 33 rejections are daily Sample Report and File Summarizer issues closed as not planned.",
      href: "https://github.com/githubnext/rig/issues/1036#issuecomment-7459031627",
    });
    superseded.setAttribute("aria-label", "Show evidence: a superseded daily report");
    const side = (at, acc, ...kids) => h("div", { class: "rk-side" + (acc ? " acc" : ""), "data-only": at }, ...kids);
    const sides = [
      side("0", false, h("b", {}, A.items), h("span", {}, "agent outputs with an adoption status"), h("small", {}, "the denominator for every count here")),
      side("1", false, h("div", { class: "rk-key" }, [["accepted", "solid"], ["rejected", "struck"], ["pending", "dashed"], ["unknown", "question mark"]].map(([st, cue]) => h("span", {}, h("i", { class: `rk-cell st-${st}`, style: "position:relative;transform:none" }), `${st} · ${cue}`)))),
      side("2", true, h("b", {}, `${digest} of ${A.rejected}`), h("span", {}, "rejections were daily reports closed as not planned, each superseded by the next day's"), h("small", {}, `Sample Report ${count(W.sampler, "rejected")} + File Summarizer ${count(W.summarizer, "rejected")}`), h("span", { class: "rk-proof" }, "A closing comment", superseded)),
      side("3", true, h("b", {}, "over 1 in 3"), h("span", {}, `outputs was kept; ${A.humanVerified} of those ${A.accepted} show a person's action`), h("small", {}, `faint accent strikes = the ${digest} superseded daily reports`)),
    ];
    const chart = h("div", { class: "rk", role: "img" }, cells, labels, sides);
    const proof = evidence({
      kind: "markdown",
      title: "Fleet refresh plan: the adoption baseline",
      file: "cracktro/refresh/aw-fleet.md",
      first: 67,
      lines: ["Baseline (snapshot 2026-12-08):", "", "| Figure | Value |", "|---|---|", "| runs / successful | 506 / 209 |", "| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |", "| outage runs (Install GitHub Copilot CLI) | 90 |", "| adoption items / accepted / human-verified / rejected / pending | 85 / 31 / 21 / 33 / 15 |", "| Task Generator tokens | 28,082,202 in 12 runs |"],
      mark: [74],
      note: "Line 74: 85 adoption items; 31 accepted, 21 of them human-verified; 33 rejected; 15 pending; the other 6 have an unknown status. gh aw logs --adoption, 2026-11-08 to 2026-12-07; adoption tracking began 11-24, so earlier outputs have no status.",
      href: "https://github.com/githubnext/rig/blob/6f33177b09f705a1a0dbe47bf098d2c4588f378d/cracktro/refresh/aw-fleet.md?plain=1#L67-L75",
    });
    proof.setAttribute("aria-label", "Show evidence: adoption baseline");
    const tg = W.tasks;
    const ev = h("details", { class: "rk-ev" },
      h("summary", {}, "Evidence & spend"),
      h("p", {}, `MEASURED · gh aw logs --adoption · ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}. Denominator: the ${A.items} outputs with an adoption status, tracked from 11-24. Daily report counts come from each report issue's adoption status.`),
      h("p", {}, `${A.accepted} accepted (${A.humanVerified} with a person's action, ${quiet} with no human signal), ${A.rejected} rejected (${digest} daily reports closed as not planned), ${A.pending} pending (${clusterOpen} open PR Clusters reports), ${A.unknown} unknown.`),
      h("p", {}, `Spend for context, not per output: ${fmt(T.runs)} runs used ${mtok(T.tokens)} tokens and ${fmt(T.minutes)} Actions minutes. Task Generator used ${pct(tg.tokens, T.tokens)} (${mtok(tg.tokens)}) for ${tg.merged} merged pull requests and ${tg.samples} samples.`)
    );
    const ARIA = [
      `Unit chart, one square per output: an even block of ${A.items} agent outputs with an adoption status, tracked from ${FROM} to ${DATA.window[1]}.`,
      `The block splits into four status groups, left to right: ${A.accepted} accepted, ${A.rejected} rejected (struck), ${A.pending} pending (dashed), ${A.unknown} unknown (question mark).`,
      `${digest} of the ${A.rejected} rejections are highlighted: daily Sample Report and File Summarizer reports closed as not planned, each superseded by the next day's report.`,
      `The fleet kept ${A.accepted} of ${A.items} tracked outputs (${pct(A.accepted, A.items)}, over 1 in 3), shown in accent; ${A.humanVerified} of them have a person's action on record. The ${digest} superseded daily reports stay faintly marked among the rejections.`,
    ];
    let step = 0;
    const paint = () => {
      chart.dataset.step = String(step);
      chart.setAttribute("aria-label", ARIA[step]);
      chart.querySelectorAll("[data-at]").forEach(x => x.classList.toggle("on", Number(x.dataset.at) <= step));
      chart.querySelectorAll("[data-only]").forEach(x => x.classList.toggle("on", x.dataset.only.split(",").includes(String(step))));
    };
    const advance = d => {
      if (step + d < 0 || step + d > 3) return false;
      step += d;
      paint();
      sfx(step === 3 ? "chime" : "tick");
      return true;
    };
    paint();
    const el = h("section", { class: "slide ct g-fleet" },
      head("Fleet results", [em(`${A.accepted} of ${A.items}`), " outputs were kept; most rejections were yesterday's reports"], `One square per agent output with an adoption status, tracked for the last 14 days of the log window: ${FROM} → ${DATA.window[1]}.`),
      chart, h("div", { class: "rk-foot" }, h("span", { class: "rk-proof" }, "Adoption baseline", proof), ev), measured("gh aw logs --adoption"));
    return {
      id: "results",
      group: "fleet",
      notes: `What: One square per agent output with an adoption status (${A.items}, tracked from November 24). → splits them by status: ${A.accepted} accepted, ${A.rejected} rejected, ${A.pending} pending, ${A.unknown} unknown. → highlights the rejections: ${digest} were daily Sample Report and File Summarizer issues closed as not planned, each superseded by the next day's report. → lights the kept outputs: ${A.humanVerified} of ${A.accepted} with a person's action on record.\nWhy: Rejections are mostly superseded digests, not rejected fixes, so the yield to watch is the kept third and who acted on it. The evidence panel adds that ${clusterOpen} of the ${A.pending} pending are open PR Clusters reports, and the spend: Task Generator used ${pct(tg.tokens, T.tokens)} of ${mtok(T.tokens)} tokens.\nWhen: Closes the fleet band after the guardrails. Measured: gh aw logs --adoption, November 8 to December 7, 2026, snapshot December 8; ${A.items} items, ${A.accepted} accepted (${A.humanVerified} human-verified, ${A.zeroTouch} zero-touch), ${A.rejected} rejected, ${A.pending} pending, ${A.unknown} unknown; ${fmt(T.runs)} runs, ${fmt(T.success)} successful, ${fmt(T.tokens)} tokens, ${fmt(T.minutes)} Actions minutes.`,
      el,
      steps: () => [step, 3],
      onNext: () => advance(1),
      onPrev: () => advance(-1),
      enter: dir => {
        ev.open = false;
        step = dir < 0 ? 3 : 0;
        paint();
      },
      still: () => {
        step = 3;
        paint();
      },
      reading: {
        blocks: [
          { type: "text", text: `Adoption tracking saw ${A.items} agent outputs between November 24 and December 7, 2026. The fleet kept ${A.accepted} (${pct(A.accepted, A.items)}); ${A.humanVerified} of them have a person's action on record. ${A.rejected} were rejected, ${digest} of them daily Sample Report and File Summarizer issues closed as not planned. ${A.pending} are pending, ${clusterOpen} of them open PR Clusters reports, and ${A.unknown} have an unknown status (gh aw logs --adoption, snapshot December 8).` },
          table("Agent outputs by adoption status (gh aw logs --adoption)", ["Status", "Outputs", "Detail"], [
            ["Accepted", A.accepted, `${A.humanVerified} with a person's action; ${quiet} with no human signal`],
            ["Rejected", A.rejected, `${digest} daily reports closed as not planned`],
            ["Pending", A.pending, `${clusterOpen} open PR Clusters reports`],
            ["Unknown", A.unknown, "no status determined"],
          ]),
          table("Tokens by workflow (gh aw logs)", ["Workflow", "Runs", "Successful", "Tokens"], Object.values(W).sort((a, b) => b.tokens - a.tokens).map(w => [w.name, w.runs, w.ok, w.tokens])),
        ],
      },
    };
  },
});
