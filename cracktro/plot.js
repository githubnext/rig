// Numeric chart geometry for CSS and SVG. See data-stories.md.
(() => {
  "use strict";

  function pair(values, name) {
    if (!Array.isArray(values) || values.length !== 2 || !Number.isFinite(values[0]) ||
        !Number.isFinite(values[1]) || !Number.isFinite(values[1] - values[0])) {
      throw new RangeError(`CracktroPlot: expected two finite ${name} endpoints with a finite span`);
    }
    return values;
  }

  function linear(domain, range = [0, 1]) {
    const [start, end] = pair(domain, "domain");
    const [from, to] = pair(range, "range");
    if (start === end) throw new RangeError("CracktroPlot: domain endpoints must differ");

    function position(value) {
      if (!Number.isFinite(value)) throw new TypeError("CracktroPlot: expected a finite value");
      if (value === end) return to;
      const result = from + ((value - start) / (end - start)) * (to - from);
      if (!Number.isFinite(result)) throw new RangeError("CracktroPlot: position overflow");
      return result;
    }
    const reference = value => ({ value, position: position(value) });
    function ticks(intervals) {
      if (!Number.isInteger(intervals) || intervals < 1 || intervals > 1000) {
        throw new RangeError("CracktroPlot: expected 1-1000 tick intervals");
      }
      return Array.from({ length: intervals + 1 }, (_, i) =>
        reference(i === intervals ? end : start + (end - start) * (i / intervals)));
    }
    return { position, reference, ticks };
  }

  if (typeof module === "object" && module.exports) module.exports = { linear };
  else globalThis.CracktroPlot = { linear };
})();
