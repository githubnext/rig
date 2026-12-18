/* Stage labels and reading tables from the same metrics. See data-stories.md. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CracktroMeasurements = api;
})(globalThis, function (root) {
  "use strict";

  const fail = message => { throw new TypeError(`CracktroMeasurements: ${message}`); };
  function text(value, name) {
    if (typeof value !== "string" || !value.trim()) fail(`${name} must be non-empty text`);
    return value.trim();
  }

  function format({ value, unit, digits }) {
    if (!Number.isFinite(value)) fail("value must be a finite number");
    if (digits !== undefined && (!Number.isInteger(digits) || digits < 0 || digits > 20))
      fail("digits must be an integer from 0 to 20");
    const number = value.toLocaleString("en-US", digits === undefined
      ? { maximumSignificantDigits: 17 }
      : { minimumFractionDigits: digits, maximumFractionDigits: digits });
    if (unit === undefined) return number;
    const suffix = text(unit, "unit");
    return number + (suffix === "%" ? "" : " ") + suffix;
  }

  function create({ kind, snapshot, window, metrics, evidence }) {
    if (kind !== "measured" && kind !== "illustrative") fail("choose measured or illustrative");
    const parts = [kind === "measured" ? "Measured" : "Illustrative"];
    if (snapshot !== undefined) parts.push(`Snapshot: ${text(snapshot, "snapshot")}`);
    if (window !== undefined) parts.push(`Window: ${text(window, "window")}`);
    if (!Array.isArray(metrics) || !metrics.length) fail("metrics must be a non-empty array");
    const label = parts.join(" · ");
    const rows = metrics.map(metric => [text(metric.label, "metric label"), format(metric)]);
    return {
      label, rows,
      reading: { blocks: [{ type: "table", caption: label, columns: ["Metric", "Value"], rows }] },
      evidenceButton: () => evidence === undefined ? null : root.CracktroDeck.evidence(evidence),
    };
  }

  return { create, format };
});
