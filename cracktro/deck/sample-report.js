// Daily Rig Sample Report as a filing-order unit strip: the close-older chain draws an arc into each report it closed, two gaps in the chain are the reports a maintainer completed first, then the units sort into exact, labelled outcome groups
window.CracktroDeck.slide({
  id: "sample-report",
  css: `
    .sr { min-height: 0; display: grid; gap: 18px; }
    .sr .fm-svg { width: 100%; height: auto; overflow: visible; }
    .sr-cap { font: 600 18px var(--mono); fill: #9198a1; letter-spacing: .08em; }
    .sr-u { transition: transform .7s cubic-bezier(.3,.9,.3,1); transition-delay: calc(var(--i) * 28ms); }
    .sr[data-step="4"] .sr-u { transform: translateX(calc(var(--dx) * 1px)); }
    .sr-box { fill: #ffffff10; stroke: #484f58; stroke-width: 1.5; transition: fill .4s, stroke .4s, opacity .4s; }
    .sr-n { font: 600 22px var(--mono); fill: #e6edf3; font-variant-numeric: tabular-nums; transition: fill .4s; }
    .sr-d { font: 500 16px var(--mono); fill: #9198a1; font-variant-numeric: tabular-nums; transition: fill .4s; }
    .sr-x { fill: none; stroke: #8b949e; stroke-width: 2.5; stroke-linecap: round; opacity: 0; transition: opacity .4s; }
    .sr-st { font: 600 17px var(--mono); fill: #c9d1d9; text-anchor: middle; opacity: 0; visibility: hidden; transition: opacity .4s, visibility .4s; }
    .sr-pre .sr-box { fill: none; stroke-dasharray: 6 5; }
    .sr:not([data-step="0"]) .sr-pre .sr-box { stroke: #6e7681; }
    .sr:not([data-step="0"]) .sr-pre .sr-n, .sr:not([data-step="0"]) .sr-pre .sr-d { fill: #6e7681; }
    .sr[data-step="2"] .sr-bot .sr-box, .sr[data-step="3"] .sr-bot .sr-box, .sr[data-step="4"] .sr-bot .sr-box { fill: #6e768126; stroke: #6e7681; }
    .sr[data-step="2"] .sr-bot .sr-n, .sr[data-step="3"] .sr-bot .sr-n, .sr[data-step="4"] .sr-bot .sr-n { fill: #8b949e; }
    .sr[data-step="2"] .sr-bot .sr-x, .sr[data-step="3"] .sr-bot .sr-x, .sr[data-step="4"] .sr-bot .sr-x { opacity: 1; }
    .sr[data-step="2"] .sr-open .sr-box, .sr[data-step="3"] .sr-open .sr-box, .sr[data-step="4"] .sr-open .sr-box { fill: none; stroke: #e6edf3; stroke-width: 2.5; stroke-dasharray: 8 5; }
    .sr[data-step="2"] .sr-open .sr-st, .sr[data-step="3"] .sr-open .sr-st { opacity: 1; visibility: visible; }
    .sr[data-step="3"] .sr-human .sr-box, .sr[data-step="4"] .sr-human .sr-box { fill: var(--ac); stroke: var(--ac); }
    .sr[data-step="3"] .sr-human .sr-n, .sr[data-step="4"] .sr-human .sr-n { fill: #0d1117; }
    .sr[data-step="3"] .sr-human .sr-d, .sr[data-step="4"] .sr-human .sr-d { fill: #0d1117c0; }
    .sr[data-step="3"] .sr-human .sr-st { opacity: 1; visibility: visible; fill: var(--ac); }
    .sr-arc { fill: none; stroke: #8b949e; stroke-width: 2; }
    .sr-gap { fill: none; stroke: var(--ac); stroke-width: 2; stroke-dasharray: 4 6; }
    .sr-brk { fill: none; stroke: #8b949e; stroke-width: 2; }
    .sr-brk.k { stroke: var(--ac); }
    .sr-lbl { font: 600 22px var(--mono); fill: #c9d1d9; }
    .sr-lbl.k { fill: var(--ac); }
    .sr-note { font: 500 18px var(--mono); fill: #9198a1; }
    .sr-note.k { fill: var(--ac); }
    .sr [data-at], .sr [data-to] { transition: opacity .45s ease, visibility .45s; }
    .sr [data-at]:not(.on), .sr [data-to].off { opacity: 0; visibility: hidden; }
    .sr-ev { display: flex; gap: 22px; align-items: center; font: 500 18px var(--mono); color: #9198a1; }
    .sr.sr-rm .sr-u, .sr.sr-rm .sr-box, .sr.sr-rm .sr-n, .sr.sr-rm .sr-d, .sr.sr-rm .sr-x, .sr.sr-rm .sr-st, .sr.sr-rm [data-at], .sr.sr-rm [data-to] { transition: none; }
    @media (prefers-reduced-motion: reduce) { .sr-u, .sr-box, .sr-n, .sr-d, .sr-x, .sr-st, .sr [data-at], .sr [data-to] { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, sfx }) => {
    const { s } = window.CracktroDeck;
    const w = DATA.wf.sampler;
    const tracked = w.reports.length, pre = w.issues - tracked;
    const kindOf = status => (status === "accepted" ? "human" : status === "pending" ? "open" : "bot");
    // The untracked reports' days are the sampler's successful days before tracking (one report per successful run).
    const preDays = DATA.daily.map(([day]) => day).filter((day, k) => w.days[k] === "+" && day < w.reports[0][1]);
    const units = [
      ...Array.from({ length: pre }, (_, k) => ({ n: null, d: preDays[k] ?? "earlier", k: "pre" })),
      ...w.reports.map(([n, d, status]) => ({ n, d, k: kindOf(status) })),
    ];
    const count = k => units.filter(u => u.k === k).length;
    const bot = count("bot"), open = count("open"), human = count("human");
    const humans = units.filter(u => u.k === "human");
    const follow = DATA.handoffs.filter(([issue, key]) => key === "sampler" && humans.some(u => u.n === issue));

    const SZ = 86, P = 100, X0 = 30, SPLIT = 34, UY = 120;
    const slotX = k => X0 + k * P + (k >= pre ? SPLIT : 0);
    const order = ["pre", "human", "bot", "open"];
    const sorted = units.map((u, k) => ({ u, k })).sort((a, b) => order.indexOf(a.u.k) - order.indexOf(b.u.k) || a.k - b.k);
    sorted.forEach(({ u }, j) => { u.dx = slotX(j) - slotX(units.indexOf(u)); });
    const cx = k => slotX(k) + SZ / 2;
    const BY = UY + SZ;

    const cells = units.map((u, k) => {
      const X = slotX(k);
      return s("g", { class: `sr-u sr-${u.k}`, style: `--dx:${u.dx};--i:${k}` },
        s("rect", { class: "sr-box", x: X, y: UY, width: SZ, height: SZ, rx: 12 }),
        s("path", { class: "sr-x", d: `M${X + SZ - 20} ${UY + 60}l10 10m0-10-10 10` }),
        s("text", { class: "sr-n", x: X + 12, y: UY + 34 }, u.n ? `#${u.n}` : "—"),
        s("text", { class: "sr-d", x: X + 12, y: UY + 70 }, u.d),
        u.k === "open" ? s("text", { class: "sr-st", x: X + SZ / 2, y: BY + 30 }, "open") : null,
        u.k === "human" ? s("text", { class: "sr-st", x: X + SZ / 2, y: BY + 30 }, "✓ done") : null);
    });

    const arcs = [];
    const gaps = [];
    units.forEach((u, k) => {
      if (u.k === "pre" || k + 1 >= units.length) return;
      const a = cx(k + 1) - 8, b = cx(k) + 8;
      if (u.k === "bot") arcs.push(s("path", { class: "sr-arc", d: `M${a} ${UY - 6} C${a} ${UY - 58}, ${b} ${UY - 58}, ${b} ${UY - 12}`, "marker-end": "url(#srHead)" }));
      if (u.k === "human") gaps.push(s("path", { class: "sr-gap", d: `M${a} ${UY - 6} C${a} ${UY - 58}, ${b} ${UY - 58}, ${b} ${UY - 12}` }));
    });

    const span = (a, b) => [slotX(a), slotX(b) + SZ];
    const [p0, p1] = span(0, pre - 1), [t0, t1] = span(pre, units.length - 1);
    const top = (x0, x1, y, cls = "") => s("path", { class: `sr-brk ${cls}`, d: `M${x0} ${y + 10} V${y} H${x1} V${y + 10}` });
    const under = (x0, x1, y, cls = "") => s("path", { class: `sr-brk ${cls}`, d: `M${x0} ${y - 10} V${y} H${x1} V${y - 10}` });

    const filed = s("g", { "data-to": "0" }, s("text", { class: "sr-cap", x: X0, y: 36 }, `${w.issues} REPORTS FILED · ONE SQUARE EACH · FILING ORDER`));
    const denom = s("g", { "data-at": "1" },
      top(p0, p1, 44), s("text", { class: "sr-lbl", x: (p0 + p1) / 2, y: 30, "text-anchor": "middle" }, `${pre} untracked`),
      top(t0, t1, 44), s("text", { class: "sr-lbl", x: (t0 + t1) / 2, y: 30, "text-anchor": "middle" }, `${tracked} tracked · gh aw logs adoption · Nov 24 – Dec 7`));
    const chain = s("g", { "data-at": "2", "data-to": "3" }, arcs);
    const chainNote = s("g", { "data-at": "2", "data-to": "2" },
      s("text", { class: "sr-note", x: t0, y: BY + 72 }, `close-older-issues: each new report closed the one before as not planned · ${bot} of ${tracked} tracked`));
    const peak = s("g", { "data-at": "3", "data-to": "3" }, gaps,
      s("text", { class: "sr-note k", x: t0, y: BY + 72 }, `no arc: a maintainer closed ${humans.map(u => `#${u.n}`).join(" and ")} as completed before the next report did`));

    const grp = kind => {
      const idx = sorted.map(({ u }, j) => (u.k === kind ? j : -1)).filter(j => j >= 0);
      return span(idx[0], idx[idx.length - 1]);
    };
    const [b0, b1] = grp("bot"), [o0, o1] = grp("open"), [h0, h1] = grp("human");
    const UY2 = BY + 26;
    const tally = s("g", { "data-at": "4" },
      under(p0, p1, UY2), s("text", { class: "sr-lbl", x: p0, y: UY2 + 32 }, `${pre} not tracked`),
      s("text", { class: "sr-note", x: p0, y: UY2 + 58 }, "outcome unknown"),
      under(b0, b1, UY2), s("text", { class: "sr-lbl", x: (b0 + b1) / 2, y: UY2 + 32, "text-anchor": "middle" }, `${bot} of ${tracked} closed as not planned by the next report`),
      under(o0, o1, UY2), s("text", { class: "sr-lbl", x: o1, y: UY2 + 32, "text-anchor": "end" }, `${open} open`),
      s("text", { class: "sr-note", x: o1, y: UY2 + 58, "text-anchor": "end" }, "at snapshot"),
      under(h0, h1, UY2, "k"), s("text", { class: "sr-lbl k", x: h0, y: UY2 + 32 }, `${human} of ${tracked} completed`),
      follow.map(([issue, , , pr, , , rel], j) =>
        s("text", { class: "sr-note k", x: h0, y: UY2 + 62 + j * 28 }, `#${issue} → PR #${pr} merged → ${rel}`)));

    const defs = s("defs", {}, s("marker", { id: "srHead", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, s("path", { d: "M0 0 L10 5 L0 10 z", fill: "#8b949e" })));
    const W = slotX(units.length - 1) + SZ + X0;
    const describe = i => [
      `Unit strip, one square per Daily Rig Sample Report issue, in filing order: ${w.issues} reports, one per successful run, filed between ${DATA.window[0]} and ${DATA.window[1]}; the first ${w.outage} days of the window were lost to the CLI install outage.`,
      ` Adoption tracking (gh aw logs) covers ${tracked} of them, from November 24 to December 7; the first ${pre} (${preDays.join(" and ")}) are untracked and their outcome is unknown.`,
      ` Arcs show the close-older-issues chain: each new report closed the one before it as not planned, ${bot} of ${tracked} tracked reports. The newest, #${units[units.length - 1].n}, was still open at the snapshot.`,
      ` The chain has two gaps: a maintainer closed #${humans.map(u => u.n).join(" and #")} as completed before the next report could, ${human} of ${tracked} tracked reports.`,
      ` Sorted by outcome: ${pre} untracked, ${human} completed, ${bot} closed as not planned, ${open} open. ${follow.map(([issue, , , pr, , , rel]) => `#${issue} was followed by Copilot coding agent PR #${pr}, merged and released in ${rel}`).join("; ")}.`,
    ].slice(0, i + 1).join("");
    const fsvg = s("svg", { class: "fm-svg", viewBox: `0 0 ${W} 380`, role: "img", "aria-label": describe(0) }, defs, filed, denom, chain, chainNote, peak, cells, tally);

    const yaml = window.CracktroDeck.evidence({
      kind: "yaml", title: "Daily Rig Sample Report: its one safe output", file: ".github/workflows/daily-rig-sampler.md", first: 36,
      lines: ["safe-outputs:", "  create-issue:", "    title-prefix: \"[rig-sampler] \"", "    labels: [automation, ai-agent]", "    close-older-issues: true", "    expires: 7d"], mark: [37, 38, 40],
      note: "One issue per run with this prefix. close-older-issues means each new report closes the previous one as not planned.",
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-sampler.md?plain=1#L36-L41",
    });
    const adoption = window.CracktroDeck.evidence({
      kind: "run", title: "Sample reports: historical adoption tracking", file: "cracktro/deck.js DATA.wf.sampler.reports", first: 1,
      lines: ["Issue | Day (2026) | Adoption status", ...w.reports.map(([issue, day, status]) => `#${issue} | ${day} | ${status}`)],
      href: "https://github.com/githubnext/rig/issues/930",
      note: `Source: gh aw logs adoption; snapshot ${DATA.snapshot}. Tracking covers November 24 to December 7, 2026 UTC: ${tracked} of the ${w.issues} reports filed in ${DATA.window.join(" to ")}. Accepted means closed as completed by a maintainer (${human}); rejected means closed as not planned by the next report (${bot}); pending means still open (${open}). The ${pre} earlier reports are outside this denominator.`,
    });
    const handoff = window.CracktroDeck.evidence({
      kind: "run", title: "Completed sample reports: what followed", file: "cracktro/deck.js DATA.handoffs", first: 1,
      lines: ["Report | Filed (UTC) | Copilot coding agent PR | Merged | Release", ...follow.map(([issue, , filedAt, pr, , merged, rel]) => `#${issue} | ${filedAt} | #${pr} | ${merged} | ${rel}`)],
      href: "https://github.com/githubnext/rig/issues/975",
      note: "From gh issue view, gh pr view and gh release list. Each completed report was followed by a Copilot coding agent pull request that merged and shipped in the next release. A follow-up shows action, not that every line was read.",
    });
    [[yaml, "close-older-issues configuration"], [adoption, `${tracked} tracked outcomes`], [handoff, "what followed the completed reports"]].forEach(([b, label]) => {
      b.setAttribute("aria-label", `Show evidence: ${label}`);
      b.title = `Show evidence: ${label}`;
    });
    const ev = h("div", { class: "sr-ev" }, h("span", {}, "Sources"), yaml, adoption, handoff);
    const body = h("div", { class: "sr" }, fsvg, ev);

    const header = head("Daily Rig Sample Report", "", "Each new report auto-closes the one before, so a person has until the next report to act.");
    const h2 = header.querySelector("h2");
    const TITLES = [
      [`The sampler filed ${w.issues} reports, one per successful run`],
      [`Adoption tracking covers ${tracked} of the ${w.issues}`],
      [`The next report closed ${bot} of ${tracked} as not planned`],
      ["A person got to ", em(`${human} of ${tracked} tracked reports`), " first"],
      ["A person got to ", em(`${human} of ${tracked} tracked reports`), " first"],
    ];
    const el = h("section", { class: "slide ct g-selftest" }, header, body, measured());

    const N = TITLES.length - 1;
    let i = 0;
    const paint = () => {
      body.dataset.step = String(i);
      body.querySelectorAll("[data-at]").forEach(n => n.classList.toggle("on", Number(n.getAttribute("data-at")) <= i));
      body.querySelectorAll("[data-to]").forEach(n => n.classList.toggle("off", Number(n.getAttribute("data-to")) < i));
      fsvg.setAttribute("aria-label", describe(i));
      if (h2) h2.replaceChildren(...TITLES[i].map(n => (typeof n === "string" ? n : n.cloneNode(true))));
    };
    const go = d => {
      const j = i + d;
      if (j < 0 || j > N) return false;
      i = j;
      paint();
      if (d > 0) sfx(i === 3 ? "chime" : "tick");
      return true;
    };
    paint();

    return {
      id: "sample-report",
      group: "selftest",
      notes: `What: One square per sample report issue, in filing order. → brackets the denominator: ${tracked} tracked by gh aw logs adoption from November 24, ${pre} filed earlier and untracked. → arcs show close-older-issues: each new report closed the one before as not planned (${bot} of ${tracked}); the newest is still open (${open}). → the two gaps in the chain are the reports a maintainer closed as completed first (${human} of ${tracked}). → the squares sort into those groups, and the two completed reports show their follow-up: a merged Copilot coding agent PR and a release each.\nWhy: "Rejected" in the adoption data is mostly the workflow tidying up after itself. The human signal is the two completions, and both led to shipped fixes. A completion is action, not proof that every report was read.\nWhen: Measured, gh aw logs adoption, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}: ${w.issues} issues from ${w.runs} runs (${w.outage} lost to the CLI install outage); tracked ${tracked}: ${bot} not planned, ${human} completed, ${open} open. Follow-ups from gh issue view, gh pr view and gh release list.`,
      el,
      steps: () => [i, N],
      onNext: () => go(1),
      onPrev: () => go(-1),
      enter(dir) {
        body.classList.toggle("sr-rm", window.CracktroDeck.reducedMotion());
        i = dir < 0 ? N : 0;
        paint();
      },
      still: () => ((i = N), paint()),
      reading: {
        blocks: [
          { type: "text", text: `${describe(N)} Source: gh aw logs adoption and Actions, ${DATA.window[0]} to ${DATA.window[1]}, snapshot ${DATA.snapshot}; follow-ups from gh issue view, gh pr view and gh release list.` },
          table("Sample report issues (gh aw logs adoption)", ["Issue", "Day", "Outcome"], units.map(u => [u.n ? `#${u.n}` : "untracked", u.d, { pre: "not tracked", bot: "closed as not planned by the next report", human: "closed as completed by a maintainer", open: "open at snapshot" }[u.k]])),
        ],
      },
    };
  },
});
