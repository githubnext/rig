window.CracktroDeck.slide({
  id: "summaries",
  css: `
    .su-slide { gap: 30px; }
    .su-slide h2 { font-size: 72px; }
    .su { display: grid; grid-template-columns: 920px 1fr; gap: 24px 70px; align-content: start; min-height: 0; }
    .su-label { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 18px; font: 500 23px/1.3 var(--mono); color: #c9d1d9; }
    .su-label a { font-size: 20px; color: var(--ac); }
    .su-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .su-unit { display: grid; align-content: center; gap: 6px; min-height: 83px; padding: 12px 18px; border: 2px solid var(--ac); border-radius: 9px; background: #79c0ff18; color: #e6edf3; text-align: left; font: 600 25px/1.1 var(--mono); transition: border-color .3s, background .3s; }
    button.su-unit { cursor: pointer; }
    .su-unit small { font: 500 15px/1.2 var(--mono); letter-spacing: .03em; color: #c9d1d9; }
    .su-slide:not([data-step="0"]) .su-unit { border-color: #6e7681; background: #161b22; }
    .su-slide:not([data-step="0"]) .su-unit.su-unknown { border-style: dashed; background: transparent; }
    .su-unit:focus-visible { outline: 4px solid var(--ac); outline-offset: 3px; }
    .su-inspect { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 18px; min-height: 62px; margin-top: 18px; font-size: 22px; color: #c9d1d9; }
    .su-inspect a { color: var(--ac); }
    .su-inspect a[hidden] { display: none; }
    .su-aside { position: relative; min-height: 375px; }
    .su-question { margin: 0 0 22px; max-width: 580px; font: 600 37px/1.25 var(--display); color: #c9d1d9; }
    .su-policy { position: absolute; bottom: 0; display: flex; align-items: center; gap: 18px; font-size: 23px; color: #c9d1d9; }
    .su-peak { position: absolute; inset: 0; }
    .su-zero { margin: 0; font: 800 174px/1.25 var(--display); color: var(--ac); font-variant-numeric: tabular-nums; }
    .su-result { margin: 14px 0 20px; font: 600 34px/1.2 var(--display); color: #f0f6fc; }
    .su-limit { margin: 0; font-size: 24px; line-height: 1.4; color: #c9d1d9; }
    .su-release { grid-column: 1 / -1; margin: 4px 0 0; padding-top: 20px; border-top: 1px solid #6e7681; font-size: 31px; color: #c9d1d9; }
    .su-release b { color: var(--ac); font-weight: 600; }
    .su-stage { transition: opacity .3s; }
    .su-stage[aria-hidden="true"] { opacity: 0; visibility: hidden; pointer-events: none; }
    @media (prefers-reduced-motion: reduce) { .su-unit, .su-stage { transition: none; } }
  `,
  build: ({ h, head, em, DATA, measured, table, fmt }) => {
    const w = DATA.wf.summarizer;
    const tracked = w.reports.length;
    const completed = w.reports.filter(([, , status]) => status === "accepted").length;
    const notPlanned = w.reports.filter(([, , status]) => status === "rejected").length;
    const unlisted = w.issues - tracked;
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
    const detail = h("span", {}, "Select a dated tile to inspect its recorded status.");
    const issueLink = h("a", { hidden: true, target: "_blank", rel: "noopener noreferrer" }, "Open source issue");
    const inspect = h("div", { class: "su-inspect", "aria-live": "polite" }, detail, issueLink);
    const units = w.reports.map(([number, day, status]) => {
      const state = status === "rejected" ? "not planned" : status === "accepted" ? "completed" : status;
      return h("button", {
        type: "button", class: "su-unit",
        "aria-label": `Inspect summary issue ${number}, ${day}, recorded ${state}`,
        onclick: event => {
          event.stopPropagation();
          detail.textContent = `${day} / issue #${number} / recorded ${state}`;
          issueLink.href = `https://github.com/githubnext/rig/issues/${number}`;
          issueLink.hidden = false;
        },
      }, day, h("small", { "data-closure": state.toUpperCase() }, "FILED"));
    });
    for (let i = 0; i < unlisted; i++) {
      units.push(h("div", { class: "su-unit su-unknown", "aria-label": "Filed output without an issue identity in the historical adoption list" },
        "?", h("small", { "data-closure": "NOT IN LIST" }, "FILED")));
    }
    const grid = h("div", { class: "su-grid", role: "group" }, units);
    const policy = h("div", { class: "su-policy" }, h("span", {}, "Auto-close older issues + 7-day expiry"), evidence);
    const question = h("div", {}, h("p", { class: "su-question" }, "The report exists. What records its use?"));
    const peak = h("div", { class: "su-peak su-stage", "data-from": 2 },
      h("p", { class: "su-zero" }, String(completed)),
      h("p", { class: "su-result" }, `closed as completed`, h("br"), `in ${tracked} tracked summaries`),
      h("p", { class: "su-limit" }, `${notPlanned} closed as not planned.`, h("br"), "Closure is not a read receipt."));
    const release = h("p", { class: "su-release su-stage", "data-from": 3 },
      h("b", {}, "Creation is measured. Reading is not. "), "A clean run is only the first test.");
    const limit = h("p", { class: "su-limit su-stage", "data-from": 1 },
      `${tracked}/${w.issues} outputs tracked. The historical evidence does not explain the missing output.`);
    const title = head("Daily Rig File Summarizer / recorded outcomes",
      ["The digest filed ", em(`${w.issues} summaries`), "."],
      "One Rig subagent per file; one project digest per output.");
    const el = h("section", { class: "slide ct g-selftest su-slide" }, title,
      h("div", { class: "su" },
        h("div", {}, h("p", { class: "su-label" }, `${w.issues} filed outputs / one tile per summary`,
          h("a", { href: "https://github.com/githubnext/rig/blob/6f33177b09f705a1a0dbe47bf098d2c4588f378d/cracktro/deck.js?plain=1#L92", target: "_blank", rel: "noopener noreferrer" }, "Snapshot data")),
        grid, inspect, limit),
        h("div", { class: "su-aside" }, question, peak, policy),
        release),
      measured("gh aw logs + adoption"));
    let step = 0;
    const paint = () => {
      el.dataset.step = String(step);
      el.querySelectorAll("[data-from]").forEach(node => node.setAttribute("aria-hidden", String(step < Number(node.dataset.from))));
      el.querySelectorAll("[data-closure]").forEach(node => { node.textContent = step ? node.dataset.closure : "FILED"; });
      question.hidden = step >= 2;
      title.querySelector("h2").replaceChildren(...(step >= 2
        ? [`${w.issues} summaries filed. `, em("No recorded completion.")]
        : ["The digest filed ", em(`${w.issues} summaries`), "."]));
      grid.setAttribute("aria-label", step
        ? `Unit chart of ${w.issues} filed summaries: ${notPlanned} recorded not planned, ${completed} completed in ${tracked} tracked issues, ${unlisted} output absent from the adoption list. Readership was not measured.`
        : `Unit chart: ${w.issues} identical tiles represent ${w.issues} filed summaries. Each dated tile opens a recorded issue; the question-mark tile has no mapped issue identity.`);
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
      notes: `What: ${w.issues} tiles are filed digest outputs. Reveal ${notPlanned} not-planned closures, then ${completed} completed closures in ${tracked} tracked issues.\nWhy: Auto-close and expiry are configured; closure is not evidence that a report was unread. The historical evidence does not explain the ${unlisted} output absent from the adoption list or every closure's cause.\nWhen: Close the self-test band by separating successful execution, report creation and demonstrated use. Measured: ${w.runs} runs, ${w.issues} issues, ${fmt(w.tokens)} tokens; November 8 to December 7, 2026, snapshot December 8 (gh aw logs + adoption). Readership was not measured.`,
      reading: {
        blocks: [
          { type: "text", text: `Daily Rig File Summarizer ran ${w.runs} times and filed ${w.issues} summary issues using ${fmt(w.tokens)} tokens, November 8 to December 7, 2026; snapshot December 8. The adoption list contains ${tracked} issue records, all closed as not planned, none as completed. Tracking is documented as starting November 24, but the historical evidence does not establish why ${unlisted} filed output is absent from that list. Do not assign the missing output a date, issue identity or closure status.` },
          { type: "text", text: "The workflow configures close-older-issues and seven-day expiry. Those settings explain why a closed report need not signal human use, but do not prove the cause of every closure. Readership was not measured; no recorded completion does not mean nobody read or used a report." },
          table("Historical adoption records (gh aw logs adoption)", ["Issue", "Day", "Recorded closure"], w.reports.map(([n, d, status]) => [`#${n}`, d, status === "rejected" ? "not planned" : status === "accepted" ? "completed" : status])),
          table("Run context (gh aw logs)", ["Measure", "Value"], [["Runs", String(w.runs)], ["Successful runs", String(w.ok)], ["CLI-install outage runs", String(w.outage)], ["Filed issues", String(w.issues)], ["Tokens", fmt(w.tokens)], ["Tokens per successful run (rounded)", fmt(Math.round(w.tokens / w.ok / 100) * 100)]]),
        ],
      },
    };
  },
});
