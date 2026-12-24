# 585 - Weather Addon Link Gate

```rig
import { agent, p, s, type AgentAddon } from "rig";

const stations = [
  { id: "WX-101", name: "Harbor Point", region: "coast" },
  { id: "WX-102", name: "Ridge Top", region: "alpine" },
  { id: "WX-204", name: "Valley Floor", region: "inland" },
];
const readings = [
  { stationId: "WX-101", reading: 14 },
  { stationId: "WX-204", reading: 9 },
  { stationId: "WX-310", reading: 12 },
  { stationId: "WX-999", reading: 7 },
];
const table = JSON.stringify(stations);
const readingsJson = JSON.stringify(readings);
const knownIds = new Set(stations.map((station) => station.id));

// Addon: gate each turn on dangling station links; re-check only those IDs until resolved or the budget is spent.
const linkGate = (): AgentAddon => async (ctx, next) => {
  await next();
  if (ctx.response === undefined) return;
  let parsed: { readings: { stationId: string }[] };
  try {
    parsed = JSON.parse(ctx.response);
  } catch { return; } // unparseable responses fall through to the harness schema check
  const dangling = [...new Set(parsed.readings.map((row) => row.stationId).filter((id) => !knownIds.has(id)))];
  if (dangling.length > 0 && ctx.turn < ctx.maxTurns) {
    ctx.nextPrompt = `Station table: ${table}\nReadings: ${readingsJson}\nRe-check only these unresolved station IDs: ${JSON.stringify(dangling)}. Return the full readings array.`;
    return;
  }
  ctx.completed = true;
  ctx.output = { readings: parsed.readings, unresolved: dangling, checkedTurns: ctx.turn };
};

// Agent role: audit weather readings whose station IDs must resolve against the station table.
const weatherAddonLinkGate = agent({
  name: "weatherAddonLinkGate",
  model: "small",
  maxTurns: 3,
  instructions: p`Resolve each reading's stationId against the station table; fill stationName and region (null when unknown).

Station table: ${table}

Readings: ${readingsJson}`,
  output: s.object({
    readings: s.array(s.object({
      stationId: s.string,
      reading: s.int,
      stationName: s.nullable(s.string),
      region: s.nullable(s.string),
    })),
    unresolved: s.array(s.string),
    checkedTurns: s.int,
  }),
});
weatherAddonLinkGate.use(linkGate());

export default weatherAddonLinkGate;
```
