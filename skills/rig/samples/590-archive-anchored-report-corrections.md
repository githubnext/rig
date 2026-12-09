# 590 - Archive Anchored Report Corrections

```rig
import { agent, defineTool, p, s } from "rig";

const report = "Access: pending. Access: pending.\nShelf 7 holds 20 maps.\nBoxes: 3.\nVisitors: 12.";
const notes = "Correct boxes to 4 and visitors to 15. Review pending access and conflicting shelf-count corrections; the control proposals deliberately test those anchors and a missing quote.";
const edit = s.object({ id: s.string, anchor: s.string, replacement: s.string });
const proposals = s.object({ edits: s.array(edit) });
type Edit = { id: string; anchor: string; replacement: string };
type Row = Edit & { offset: number | null; reason: "candidate" | "empty" | "missing" | "ambiguous" };
const controls: Edit[] = [
  { id: "control-ambiguous", anchor: "pending", replacement: "verified" },
  { id: "control-overlap-a", anchor: "Shelf 7 holds 20 maps", replacement: "Shelf 7 holds 21 maps" },
  { id: "control-overlap-b", anchor: "20 maps", replacement: "22 maps" },
  { id: "control-missing", anchor: "Shelf 9", replacement: "Shelf 10" },
];

const applyCorrections = defineTool("apply_corrections", {
  description: "Validate proposals and fixed control cases against the original archive report, then apply only nonoverlapping unique anchors.",
  parameters: proposals,
  handler: async ({ edits }) => {
    const rows: Row[] = [...edits, ...controls].map((e: Edit): Row => {
      if (!e.anchor) return { ...e, offset: null, reason: "empty" };
      const first = report.indexOf(e.anchor);
      if (first < 0) return { ...e, offset: null, reason: "missing" };
      if (report.indexOf(e.anchor, first + 1) >= 0) return { ...e, offset: null, reason: "ambiguous" };
      return { ...e, offset: first, reason: "candidate" };
    });
    const conflicts = new Set<number>();
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i], b = rows[j];
      if (a.offset !== null && b.offset !== null && a.offset < b.offset + b.anchor.length && b.offset < a.offset + a.anchor.length) {
        conflicts.add(i); conflicts.add(j);
      }
    }
    const audit = rows.map((r: Row, i: number) => ({ ...r, reason: r.reason === "candidate" ? (conflicts.has(i) ? "overlap" : "applied") : r.reason }));
    let resulting = report;
    const accepted = audit.filter((r) => r.reason === "applied").sort((a, b) => b.offset! - a.offset!);
    for (const r of accepted) resulting = resulting.slice(0, r.offset!) + r.replacement + resulting.slice(r.offset! + r.anchor.length);
    return { original: report, resulting, edits: audit };
  },
});

// Agent role: propose a quote-anchored correction to the archive box count.
const boxSpecialist = agent({
  name: "boxSpecialist", model: "small", input: s.object({ report: s.string, notes: s.string }), output: proposals,
  instructions: p`From the supplied report and notes, propose exactly the box-count correction. Quote the exact original span as anchor; never rewrite the report.`,
});
// Agent role: propose a quote-anchored correction to the visitor count.
const visitorSpecialist = agent({
  name: "visitorSpecialist", model: "small", input: s.object({ report: s.string, notes: s.string }), output: proposals,
  instructions: p`From the supplied report and notes, propose exactly the visitor-count correction. Quote the exact original span as anchor; never rewrite the report.`,
});
// Agent role: delegate corrections and return the deterministic validation audit unchanged.
const coordinator = agent({
  name: "archiveCorrections", model: "large", maxTurns: 10, agents: { boxSpecialist, visitorSpecialist }, tools: [applyCorrections],
  instructions: p`${p.bash("printf 'Synthetic archive correction exercise'")}\nReport: ${report}\nNotes: ${notes}\nCall both specialists with the exact report and notes. Combine their edits unchanged and call apply_corrections once. The tool also adds labeled control proposals to exercise missing, ambiguous, and overlapping anchors. Its policy rejects every uniquely anchored proposal that overlaps any other uniquely anchored proposal, without ordering preference. Return the complete tool result unchanged.`,
  output: s.object({ original: s.string, resulting: s.string, edits: s.array(s.object({ id: s.string, anchor: s.string, replacement: s.string, offset: s.nullable(s.int), reason: s.enum("empty", "missing", "ambiguous", "overlap", "applied") })) }),
});
export default coordinator;
```
