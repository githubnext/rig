// Evidence staircase: one length-encoded bar per rung (filed, tracked, completed, used); the tracked bar collapses to zero on the completion rung
window.CracktroDeck.slide({
  id: "summaries",
  css: `
    .su-slide { gap: 22px; }
    .su-slide h2 { font-size: 72px; }
    .su { display: grid; grid-template-columns: 290px 960px 1fr; gap: 22px 34px; align-items: center; min-height: 0; }
    .su-axis { grid-column: 1 / 3; padding-left: 324px; display: flex; justify-content: space-between; font: 500 20px/1 var(--mono); color: #9198a1; }
    .su-axis a { color: var(--ac); }
    .su-name { grid-column: 1; font: 600 27px/1.2 var(--display); color: #e6edf3; transition: color .3s; }
    .su-name small { display: block; margin-top: 4px; font: 500 17px/1.3 var(--mono); color: #9198a1; }
    .su-track { grid-column: 2; position: relative; display: flex; gap: 3px; height: 64px; border-radius: 8px; background: #ffffff08; }
    .su-seg { all: unset; box-sizing: border-box; flex: 1; background: #6e7681; }
    .su-seg:first-child { border-radius: 8px 0 0 8px; }
    .su-seg:last-child { border-radius: 0 8px 8px 0; }
    button.su-seg { cursor: pointer; }
    button.su-seg:hover { background: #8b949e; }
    button.su-seg:focus-visible { outline: 4px solid var(--ac); outline-offset: 2px; }
    .su-gap { flex: 0 0 calc((100% - 45px) / 16); display: grid; place-items: center; margin-left: auto; border: 2px dashed #9198a1; border-radius: 8px; font: 600 24px var(--mono); color: #c9d1d9; background: transparent; }
    .su-ghost { position: absolute; left: 0; top: 0; bottom: 0; width: calc(15 / 16 * 100% - 3px); display: flex; align-items: center; padding-left: 18px; box-sizing: border-box; border: 2px solid #6e7681; border-radius: 8px; background: linear-gradient(transparent calc(50% - 1.5px), #8b949e calc(50% - 1.5px) calc(50% + 1.5px), transparent calc(50% + 1.5px)); font: 500 19px var(--mono); color: #c9d1d9; }
    .su-ghost span { padding: 2px 10px; border-radius: 5px; background: #0d1117; }
    .su-fall { position: absolute; left: 0; top: 0; bottom: 0; width: calc(15 / 16 * 100% - 3px); border-radius: 8px; background: #6e7681; transition: width 1.1s cubic-bezier(.6, 0, .3, 1) .35s; }
    .su-slide[data-step="2"] .su-fall, .su-slide[data-step="3"] .su-fall { width: 0; }
    .su-unknown { flex: 1; display: flex; align-items: center; padding-left: 18px; border: 2px dashed #9198a1; border-radius: 8px; background: repeating-linear-gradient(135deg, #6e768150 0 7px, transparent 7px 16px); font: 500 19px var(--mono); color: #e6edf3; }
    .su-unknown span { padding: 2px 10px; border-radius: 5px; background: #0d1117; }
    .su-value { grid-column: 3; font: 700 46px/1 var(--display); color: #e6edf3; font-variant-numeric: tabular-nums; }
    .su-value small { display: block; margin-top: 4px; white-space: nowrap; font: 500 18px/1.3 var(--mono); color: #9198a1; }
    .su-peak .su-value { font-size: 84px; color: var(--ac); }
    .su-peak .su-name { color: var(--ac); }
    .su-row { display: contents; }
    .su-row[aria-hidden="true"] .su-value, .su-row[aria-hidden="true"] .su-name small, .su-row[aria-hidden="true"] .su-track { opacity: 0; visibility: hidden; }
    .su-row[aria-hidden="true"] .su-name { color: #6e7681; }
    .su-foot { grid-column: 2 / -1; margin-top: -6px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 26px; min-height: 44px; font-size: 22px; color: #c9d1d9; }
    .su-foot a { color: var(--ac); }
    .su-foot a[hidden] { display: none; }
    .su-release { grid-column: 1 / -1; margin: 0; padding-top: 14px; border-top: 1px solid #6e7681; font-size: 31px; color: #c9d1d9; }
    .su-release b { color: #f0f6fc; font-weight: 600; }
    .su-stage { transition: opacity .3s; }
    .su-stage[aria-hidden="true"] { opacity: 0; visibility: hidden; pointer-events: none; }
    @media (prefers-reduced-motion: reduce) { .su-fall, .su-stage, .su-name { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, fmt }) => {
    const w = DATA.wf.summarizer;
    const tracked = w.reports.length;
    const completed = w.reports.filter(([, , status]) => status === "accepted").length;
    const notPlanned = w.reports.filter(([, , status]) => status === "rejected").length;
    const unlisted = w.issues - tracked;
    const label = status => status === "rejected" ? "not planned" : status === "accepted" ? "completed" : status;
    const evidence = window.CracktroDeck.evidence({
      kind: "yaml",
      title: "Closing older digests is configured, not a read receipt",
      file: ".github/workflows/daily-rig-file-summarizer.md",
      first: 37,
      lines: ["safe-outputs:", "  create-issue:", '    title-prefix: "[rig-summarizer] "', "    labels: [automation, ai-agent]", "    close-older-issues: true", "    expires: 7d"],
      mark: [41, 42],
      note: `The workflow closes older issues and sets a seven-day expiry. The historical adoption list records ${notPlanned} not-planned closures and ${completed} completed closures. It does not record readership or establish every closure's cause.`,
      href: "https://github.com/githubnext/rig/blob/564f52a1111710fa71a2976d47cbeb16abbd38dd/.github/workflows/daily-rig-file-summarizer.md?plain=1#L37-L42",
    });
    const detail = h("span", {}, "Workflow config: auto-close older issues + 7-day expiry");
    const issueLink = h("a", { hidden: true, target: "_blank", rel: "noopener noreferrer" }, "Open issue");
    const foot = h("div", { class: "su-foot su-stage", "data-from": 2, "aria-live": "polite" }, detail, evidence, issueLink);
    const inspect = ([number, day, status]) => event => {
      event.stopPropagation();
      detail.textContent = `${day} / issue #${number} / recorded ${label(status)}`;
      issueLink.href = `https://github.com/githubnext/rig/issues/${number}`;
      issueLink.hidden = false;
    };
    const filed = Array.from({ length: w.issues }, (_, i) => {
      const r = w.reports[i];
      return r
        ? h("button", { type: "button", class: "su-seg", title: `${r[1]} #${r[0]}`, "aria-label": `Inspect summary issue ${r[0]}, ${r[1]}, recorded ${label(r[2])}`, onclick: inspect(r) })
        : h("span", { class: "su-seg", "aria-label": "Filed output without an issue identity in the adoption list" });
    });
    const rows = [
      { from: 0, name: "Filed", note: "issues created", value: String(w.issues), sub: "summaries", track: filed },
      { from: 1, name: "Tracked", note: "adoption list", value: `${tracked}/${w.issues}`, sub: `${unlisted} unlisted · cause unknown`,
        track: [...Array.from({ length: tracked }, () => h("span", { class: "su-seg" })), h("span", { class: "su-gap" }, "?")] },
      { from: 2, name: "Closed as completed", note: "recorded closure", value: String(completed), sub: `of ${tracked} tracked`, cls: "su-peak",
        track: [h("div", { class: "su-ghost" }, h("span", {}, `${notPlanned} closed as not planned`)), h("div", { class: "su-fall" })] },
      { from: 3, name: "Read or used", note: "the band's question", value: "?", sub: "not measured",
        track: [h("div", { class: "su-unknown" }, h("span", {}, "no data: reading and use were not recorded"))] },
    ].map(r => h("div", { class: `su-row ${r.cls || ""}`, "data-from": r.from },
      h("div", { class: "su-name" }, r.name, h("small", {}, r.note)),
      h("div", { class: "su-track", role: "img", "aria-label": `${r.name}: ${r.value}, ${r.sub}` }, r.track),
      h("div", { class: "su-value" }, r.value, h("small", {}, r.sub))));
    const release = h("p", { class: "su-release su-stage", "data-from": 3 },
      h("b", {}, "A filed report passes one test. "), "Closure is not a read receipt, and no record is not proof nobody read it.");
    const title = head("Daily Rig File Summarizer / four rungs of evidence",
      ["The digest filed ", em(`${w.issues} summaries`), "."],
      "Bar length counts digests with a record; hatching marks a rung with no data.");
    const el = h("section", { class: "slide ct g-selftest su-slide" }, title,
      h("div", { class: "su" },
        h("div", { class: "su-axis" }, h("span", {}, `scale 0 → ${w.issues} digests`),
          h("a", { href: "https://github.com/githubnext/rig/blob/6f33177b09f705a1a0dbe47bf098d2c4588f378d/cracktro/deck.js?plain=1#L92", target: "_blank", rel: "noopener noreferrer" }, "Snapshot data")),
        rows, foot, release),
      measured("gh aw logs + adoption"));
    let step = 0;
    const paint = () => {
      el.dataset.step = String(step);
      el.querySelectorAll("[data-from]").forEach(node => node.setAttribute("aria-hidden", String(step < Number(node.dataset.from))));
      title.querySelector("h2").replaceChildren(...(step >= 3
        ? ["Filing is proven. ", em("Reading is unknown.")]
        : step === 2
          ? [`${w.issues} summaries filed. `, em("No recorded completion.")]
          : ["The digest filed ", em(`${w.issues} summaries`), "."]));
    };
    paint();
    return {
      id: "summaries",
      group: "selftest",
      el,
      enter(dir) { step = dir < 0 ? 3 : 0; paint(); },
      steps: () => [step, 3],
      onNext() { if (step === 3) return false; step++; paint(); return true; },
      onPrev() { if (!step) return false; step--; paint(); return true; },
      still() { step = 3; paint(); },
      notes: `What: one Rig subagent per file, one digest per output. An evidence staircase, one length-encoded bar per rung on a 0 to ${w.issues} scale. Filed (${w.issues}), tracked in the adoption list (${tracked}/${w.issues}), closed as completed (${completed}: the tracked bar collapses to zero, leaving a struck ghost of the ${notPlanned} not-planned closures), read or used (not measured).\nWhy: Auto-close and expiry are configured, so the not-planned closures are not evidence that a report was unread. The historical evidence does not explain why ${unlisted} filed output is absent from the adoption list.\nWhen: Close the self-test band by separating report creation from recorded closure and use, answering the band header's question. Measured: ${w.runs} runs, ${w.issues} issues, ${fmt(w.tokens)} tokens; November 8 to December 7, 2026, snapshot December 8 (gh aw logs + adoption). Readership was not measured.`,
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig File Summarizer ran ${w.runs} times and filed ${w.issues} summary issues using ${fmt(w.tokens)} tokens, November 8 to December 7, 2026; snapshot December 8. The adoption list contains ${tracked} issue records, all closed as not planned, none as completed. Tracking is documented as starting November 24, but the historical evidence does not establish why ${unlisted} filed output is absent from that list. Do not assign the missing output a date, issue identity or closure status.` },
          { type: "text", text: "The workflow configures close-older-issues and seven-day expiry. Those settings explain why a closed report need not signal human use, but do not prove the cause of every closure. Readership was not measured; no recorded completion does not mean nobody read or used a report." },
          table("Evidence staircase", ["Rung", "Recorded"], [["Filed", String(w.issues)], ["Tracked in adoption list", `${tracked} of ${w.issues}`], ["Closed as completed", `${completed} of ${tracked} (${notPlanned} not planned)`], ["Read or used", "not measured"]]),
          table("Historical adoption records (gh aw logs adoption)", ["Issue", "Day", "Recorded closure"], w.reports.map(([n, d, status]) => [`#${n}`, d, label(status)])),
          table("Run context (gh aw logs)", ["Measure", "Value"], [["Runs", String(w.runs)], ["Successful runs", String(w.ok)], ["CLI-install outage runs", String(w.outage)], ["Filed issues", String(w.issues)], ["Tokens", fmt(w.tokens)], ["Tokens per successful run (rounded)", fmt(Math.round(w.tokens / w.ok / 100) * 100)]]),
        ],
      },
    };
  },
});
