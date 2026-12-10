window.CracktroDeck.slide({
  id: "header-chain",
  css: `
    .hc { display: grid; align-content: start; gap: 20px; min-height: 0; }
    .hc-chart { width: 100%; height: auto; overflow: visible; }
    .hc-chart text { font: 500 25px var(--sans); fill: #c9d1d9; font-variant-numeric: tabular-nums; }
    .hc-chart .hc-axis { font: 500 18px var(--mono); fill: #9198a1; }
    .hc-chart .hc-count { font: 750 42px var(--display); fill: #f0f6fc; }
    .hc-chart .hc-context { fill: #484f58; }
    .hc-chart .hc-result { fill: var(--ac); }
    .hc-chart .hc-track { fill: none; stroke: #484f58; stroke-dasharray: 4 6; }
    .hc-chart .hc-merge { fill: var(--ac); }
    .hc-chart .hc-missing { fill: url(#hc-history); stroke: #c9d1d9; stroke-width: 2; }
    .hc-chart .hc-unchanged { fill: #484f58; }
    .hc-chart .hc-split-label { font: 600 21px var(--sans); fill: #e6edf3; text-anchor: middle; }
    .hc-chart .hc-call { font-size: 23px; fill: #9198a1; }
    .hc-layer { transition: opacity .4s ease; }
    .hc-layer[aria-hidden="true"] { opacity: 0; visibility: hidden; }
    .hc-caveat { min-height: 92px; border-left: 4px solid #9198a1; padding: 8px 0 8px 22px; display: grid; gap: 4px; }
    .hc-caveat strong { font: 650 29px var(--sans); color: #e6edf3; }
    .hc-caveat span { font: 400 24px var(--sans); color: #9198a1; }
    .hc-proof { position: relative; font: 500 20px var(--sans); color: #9198a1; }
    .hc-proof summary { cursor: pointer; width: fit-content; }
    .hc-proof-items { position: absolute; bottom: 36px; left: 0; z-index: 3; display: flex; gap: 20px; flex-wrap: wrap; max-width: 1500px; padding: 18px; border: 1px solid #484f58; border-radius: 12px; background: #0d1117; }
    .hc-proof-items > span { display: inline-flex; gap: 9px; align-items: center; }
    .hc-proof .cr-evb, .hc-proof .evb { position: static; flex: none; }
    .hc-slide h2 { min-height: 162px; }
    .hc-slide[data-hc-step="3"] .hc-noop-summary { opacity: 0; visibility: hidden; }
    @media (prefers-reduced-motion: reduce) { .hc-layer { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx }) => {
    const { s, evidence } = window.CracktroDeck;
    const w = DATA.wf.header;
    const sha = Object.fromEntries(w.chain.map(([pr, a, b]) => [pr, `${a} → ${b}`]));
    const proof = (label, cfg) => {
      const button = evidence(cfg);
      button.setAttribute("aria-label", `Show evidence: ${label}`);
      return h("span", {}, label, button);
    };
    const X = 270, UNIT = 100, BAR = 64;
    const row = (label, value, y, cls, result, labelNode = s("text", { x: 0, y: y + 40 }, label), countNode = s("text", { class: "hc-count", x: X + w.runs * UNIT + 32, y: y + 44 }, result)) => s("g", {},
      labelNode,
      s("rect", { class: "hc-track", x: X, y, width: w.runs * UNIT, height: BAR }),
      s("rect", { class: cls, x: X, y, width: value * UNIT, height: BAR }),
      countNode
    );
    const outcomeLabel = s("text", { x: 0, y: 160 }, "Opened PRs");
    const outcomeCount = s("text", { class: "hc-count", x: X + w.runs * UNIT + 32, y: 164 }, `${w.prs} of ${w.runs} runs`);
    const chart = s("svg", { class: "hc-chart", viewBox: "0 0 1640 360", role: "img" },
      s("defs", {}, s("pattern", { id: "hc-history", width: 10, height: 10, patternUnits: "userSpaceOnUse" },
        s("path", { d: "M-2,2 L2,-2 M0,10 L10,0 M8,12 L12,8", stroke: "#9198a1", "stroke-width": 2 })
      )),
      row("Recorded runs", w.runs, 10, "hc-context", `${w.runs} runs`),
      s("g", { class: "hc-layer", "data-beat": "1" },
        row("Opened PRs", w.prs, 120, "hc-result", "", outcomeLabel, outcomeCount),
        s("text", { class: "hc-call hc-noop-summary", x: X + w.prs * UNIT + 24, y: 160 }, `${w.noop} of ${w.runs}: no PR (noop)`)
      ),
      s("g", { class: "hc-layer", "data-beat": "3" },
        s("rect", { class: "hc-missing", x: X + w.prs * UNIT, y: 120, width: w.absent * UNIT, height: BAR }),
        s("rect", { class: "hc-unchanged", x: X + (w.prs + w.absent) * UNIT, y: 120, width: (w.noop - w.absent) * UNIT, height: BAR }),
        s("text", { class: "hc-split-label", x: X + (w.prs + w.absent / 2) * UNIT, y: 108 }, `${w.absent} of ${w.noop} noops: old SHA missing`),
        s("text", { class: "hc-split-label", x: X + (w.prs + w.absent + (w.noop - w.absent) / 2) * UNIT, y: 146 },
          s("tspan", {}, `${w.noop - w.absent} of ${w.noop}: API`),
          s("tspan", { x: X + (w.prs + w.absent + (w.noop - w.absent) / 2) * UNIT, dy: 27 }, "unchanged")
        )
      ),
      s("g", { class: "hc-layer", "data-beat": "2" },
        row("Merged PRs", w.merged, 230, "hc-merge", `${w.merged} of ${w.prs} PRs`),
        s("text", { class: "hc-call", x: X + w.merged * UNIT + 24, y: 270 }, "No proposal lost before merge")
      ),
      s("line", { x1: X, y1: 316, x2: X + w.runs * UNIT, y2: 316, stroke: "#484f58" }),
      Array.from({ length: w.runs + 1 }, (_, i) => s("text", { class: "hc-axis", x: X + i * UNIT, y: 345, "text-anchor": "middle" }, String(i))),
      s("text", { class: "hc-axis", x: X + w.runs * UNIT + 32, y: 345 }, "count · same zero baseline")
    );
    const caveat = h("div", { class: "hc-caveat hc-layer", "data-beat": "3" },
      h("strong", {}, `${w.absent} of ${w.noop} noops reported the old SHA missing from the clone.`),
      h("span", {}, "A missing-history workaround is not proof that the change gate worked.")
    );
    const proofs = h("details", { class: "hc-proof" },
      h("summary", {}, "Show evidence · workflow rules, run ledger and SHA chain"),
      h("div", { class: "hc-proof-items" },
      proof("Daily + open-PR gate", { kind: "yaml", title: "Header updater: schedule and open-PR gate", file: ".github/workflows/daily-rig-header.md", first: 10, lines: ["on:", "  schedule: daily", "  workflow_dispatch:", "  skip-if-match: 'is:pr is:open in:title \"[rig-header]\"'"], mark: [11, 13], note: "Daily, skipped while a header PR is open; nine recorded runs do not mean thirty daily attempts.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L10-L13" }),
      proof("Already current?", { kind: "markdown", title: "Header updater: compare the last-analyzed SHA", file: ".github/workflows/daily-rig-header.md", first: 76, lines: ["Compare the extracted `@last-analyzed` short SHA against the current short SHA:", "", "- If they match → the header is already up to date. Emit `noop` and stop.", "- If they differ (or the header is absent) → proceed to Step 3."], mark: [78, 79], note: "A current header is another noop route, before rewriting or computing a change ratio.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L76-L79" }),
      proof("10% or new API", { kind: "markdown", title: "Header updater: the change gate", file: ".github/workflows/daily-rig-header.md", first: 171, lines: ["Decision rules:", "- If `has_new_api` is true → **always** proceed to Step 6 (create PR regardless of ratio).", "- If `change_ratio >= 0.10` → proceed to Step 6.", "- If `change_ratio < 0.10` AND `has_new_api` is false → emit `noop` and stop."], mark: [172, 173, 174], note: "Ratio = changed header lines / max(old header lines, new header lines). New exports bypass the ratio threshold.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L171-L174" }),
      proof("Draft PR scope", { kind: "yaml", title: "Header updater: the bounded proposal", file: ".github/workflows/daily-rig-header.md", first: 35, lines: ["safe-outputs:", "  create-pull-request:", "    title-prefix: \"[rig-header] \"", "    labels: [automation, ai-agent]", "    draft: true", "    reviewers: [copilot]", "    max-patch-size: 4096", "    allowed-files:", "      - \"skills/rig/rig.ts\""], mark: [39, 41, 43], note: "Only rig.ts may change, in a draft PR no larger than 4096 bytes.", href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-header.md?plain=1#L35-L43" }),
      h("a", { href: "https://github.com/githubnext/rig/blob/598d51a20e0df7d60d307f7832573f95878bc2b2/cracktro/deck.js?plain=1#L149", target: "_blank", rel: "noopener noreferrer" }, "Run ledger + SHA chain"),
      ...w.chain.map(([pr, , , , why]) => h("a", { href: `https://github.com/githubnext/rig/pull/${pr.slice(1)}`, target: "_blank", rel: "noopener noreferrer" }, `${pr}: ${why}`))
      )
    );
    const body = h("div", { class: "hc" }, chart, caveat, proofs);
    const title = h("span");
    const el = h("section", { class: "slide ct g-improve hc-slide" },
      head("Daily Rig Header Updater", title, "Daily API-summary maintenance for rig.ts · proposals aren't the only result to inspect."),
      body,
      measured("gh aw logs + PR snapshot")
    );
    const descriptions = [
      `Horizontal funnel, shared count axis from zero to ${w.runs}. ${w.runs} recorded header-updater runs in the measured window. Proposal and merge outcomes are not yet revealed.`,
      `${w.prs} of ${w.runs} runs opened draft PRs; ${w.noop} of ${w.runs} ended in noop. The proposal bar is one third the length of the recorded-runs bar.`,
      `All ${w.merged} of ${w.prs} header PRs merged by the snapshot. The proposal and merge bars have equal lengths. No proposal was lost before merge; this is not a measure of zero-touch review.`,
      `The second row is relabelled run outcome and partitions all ${w.runs} runs: ${w.prs} PRs, ${w.absent} hatched noops reporting the previous SHA missing, and ${w.noop - w.absent} solid-grey noops reporting API unchanged. All ${w.merged} of ${w.prs} PRs merged, but ${w.absent} of ${w.noop} noops still need an audit. The proposal rate does not establish that the 10% gate caused every noop.`
    ];
    const titles = [
      "Nine header runs, not nine patches.",
      "Three of nine runs proposed a patch.",
      "All three proposed patches merged.",
      "All three patches merged. Four noops need an audit."
    ];
    let step = 0;
    const paint = () => {
      el.dataset.hcStep = String(step);
      title.textContent = titles[step];
      outcomeLabel.textContent = step === 3 ? "Run outcome" : "Opened PRs";
      outcomeCount.textContent = step === 3 ? `${w.prs} PRs · ${w.noop} noops` : `${w.prs} of ${w.runs} runs`;
      body.querySelectorAll("[data-beat]").forEach(node => {
        node.setAttribute("aria-hidden", String(Number(node.dataset.beat) > step));
      });
      chart.setAttribute("aria-label", descriptions[step]);
    };
    paint();
    return {
      id: "header-chain",
      group: "improve",
      notes: `What: Nine recorded runs become three draft PRs, and all three merge. The aligned bars preserve that denominator shift.\nWhy: Proposal restraint is not automatically gate success: four of six noops reported missing history and compared exports instead. Two said API unchanged. PR reasons: two new exports, ratio 0.53, ratio 0.66. The last PR stayed open ${Math.round(w.openHours)} hours; merged does not imply zero-touch or fast review.\nWhen: Audit noop reasons as well as merged output before expanding a maintenance loop. Measured: ${w.runs} runs in ${DATA.window.join(" to ")}, snapshot ${DATA.snapshot}; run entries November 22–30, 2026. All SHA transitions remain in the reading table and linked ledger.`,
      el,
      enter: dir => { proofs.open = false; step = dir < 0 ? 3 : 0; paint(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; paint(); sfx("tick"); return true; },
      onPrev() { if (step === 0) return false; step--; paint(); return true; },
      still: paint,
      reading: {
        blocks: [
          { type: "text", text: `Measured ${DATA.window.join(" to ")}, snapshot ${DATA.snapshot}: ${w.runs} recorded header-updater runs, ${w.noop} noops, ${w.prs} draft PRs and ${w.merged} merged PRs. Four of six noops reported missing history, not a measured rejection by the change gate. The three proposals cited two new exports, 53% header change and 66% header change. The last PR stayed open ${Math.round(w.openHours)} hours. Merged does not establish zero-touch review.` },
          table("All recorded header runs (gh aw logs; dates in 2026)", ["Day", "Output", "Agent's stated reason", "SHA transition"], w.log.map(([d, o, why]) => [d, o, why, sha[o] || ""])),
          table("Merged header PRs (historical snapshot)", ["PR", "Previous SHA", "New SHA", "Merged", "Stated reason"], w.chain),
        ],
      },
    };
  },
});
