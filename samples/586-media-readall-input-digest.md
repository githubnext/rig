# 586 - Media Readall Input Digest

```rig
import { agent, p, s, workflow } from "rig";

// Agent role: digest a runtime list of nested shot-catalog files into one incremental-update entry per path.
const catalogDigester = agent({
  name: "catalogDigester",
  model: "large",
  input: s.object({ catalogPaths: s.array(s.path) }),
  instructions: p`Digest the nested shot catalogs supplied by the caller in one read:
${p.readAllInput("catalogPaths")}
Each file is JSON shaped as scenes[].shots[] with shotId, revision, and previousRevision.
Return exactly one entry per element of input.catalogPaths, in the same order, copying each path exactly.
- "parsed": valid JSON of that shape. changedShots lists shotIds whose revision is greater than previousRevision; parseError is null.
- "unparseable": the file was read but is not valid JSON or lacks scenes[].shots[]. changedShots is []; parseError gives a short reason.
- "missing": the file could not be read or does not exist. changedShots is []; parseError gives a short reason.
Never invent shot IDs or revisions.`,
  output: s.object({
    entries: s.array(s.object({
      path: s.path,
      status: s.enum("parsed", "unparseable", "missing"),
      changedShots: s.array(s.string),
      parseError: s.nullable(s.string),
    })),
  }),
});

// Workflow role: run one batched catalog digest over caller paths covering the unparseable and missing outcomes.
const catalogDigest = workflow({
  meta: { name: "media-readall-input-digest", description: "Digest nested shot catalogs from a runtime path list", phases: ["Digest"] },
  body: async ({ call, phase }) => {
    phase("Digest");
    return call(catalogDigester, {
      catalogPaths: ["package.json", "tsconfig.json", "missing-reel.json"],
    }, { label: "digest" });
  },
});

export default catalogDigest;
```
