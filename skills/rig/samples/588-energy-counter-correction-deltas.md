# 588 - Energy Counter Correction Deltas

```rig
import { agent, p, s, workflow } from "rig";

// Agent role: extract timestamped cumulative meter readings without calculating consumption.
const extractor = agent({
  model: "small",
  input: s.object({ task: s.string }),
  instructions: p`Extract every row exactly as recorded, preserving timestamps and cumulative kWh: ${p.bash("printf '%s\\n' 'timestamp,cumulative_kwh' '2026-01-01T00:00:00Z,100' '2026-01-01T01:00:00Z,110' '2026-01-01T02:00:00Z,120' '2026-01-01T03:00:00Z,5'")}`,
  output: s.object({ readings: s.array(s.object({ timestamp: s.string, kwh: s.number })) }),
});

// Workflow role: apply a historical correction and recalculate both neighboring intervals.
const correctionWorkflow = workflow({
  meta: { name: "energy-counter-correction-deltas", description: "Recompute adjacent energy intervals while preserving reset uncertainty", phases: ["Extract", "Correct"] },
  body: async ({ call, phase }) => {
    phase("Extract");
    const extracted = await call(extractor, { task: "Extract the cumulative readings." }, { label: "extract-readings" });
    if (extracted === null) return { status: "extraction-failed", baselineIntervals: [], correctedIntervals: [] };
    const readings = extracted.readings.slice().sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
    const valid = readings.length >= 3 && readings.every((r, i) =>
      Number.isFinite(Date.parse(r.timestamp)) && Number.isFinite(r.kwh) && r.kwh >= 0 &&
      (i === 0 || Date.parse(readings[i - 1].timestamp) < Date.parse(r.timestamp)));
    if (!valid) return { status: "invalid-extraction", baselineIntervals: [], correctedIntervals: [] };
    phase("Correct");
    const correction = { id: "correction-1", timestamp: "2026-01-01T01:00:00Z", expectedKwh: 110, correctedKwh: 115 };
    const index = readings.findIndex((r) => r.timestamp === correction.timestamp);
    if (index <= 0 || index >= readings.length - 1 || readings[index].kwh !== correction.expectedKwh)
      return { status: "correction-not-applicable", correction, baselineIntervals: [], correctedIntervals: [] };
    const baseline = readings.map((r) => ({ ...r, source: "extracted" }));
    const corrected = baseline.map((r, i) => i === index ? { ...r, kwh: correction.correctedKwh, source: correction.id } : r);
    const intervals = (rows: typeof baseline) => rows.slice(1).map((end, i) => {
      const start = rows[i];
      const decrease = end.kwh < start.kwh;
      return {
        start, end,
        consumptionKwh: decrease ? null : end.kwh - start.kwh,
        status: decrease ? "unresolved-reset" : "computed",
        affectedByCorrection: i === index - 1 || i === index,
        provenance: decrease ? "counter decreased; reset or rollover not established" : "difference of endpoint cumulative readings",
      };
    });
    return { status: "ok", correction, baselineIntervals: intervals(baseline), correctedIntervals: intervals(corrected) };
  },
});

export default correctionWorkflow;
```
