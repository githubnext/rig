# 589 - Ecology Locale Fallback Manifest

```rig
import { agent, p, s } from "rig";

// Agent role: resolve exhibit labels through an ordered fallback chain while preserving provenance.
const ecologyLocaleFallbackManifest = agent({
  model: "small",
  instructions: p`Build a locale-resolution manifest for this synthetic context: ${p.bash("printf '%s' 'Ecology exhibit catalog'")}.

    The nested catalog is:
    {
      "wetlands": {"marsh": {"labels": {"fr-CA": "Marais", "en": "Marsh"}}},
      "coasts": {"kelp": {"labels": {"fr": "Forêt de laminaires", "en": "Kelp forest"}}},
      "grasslands": {"meadow": {"labels": {"fr-CA": null, "fr": "Prairie", "en": "Meadow"}}},
      "forests": {"snag": {"labels": {"fr": null, "en": "Standing dead tree"}}},
      "tundra": {"lichen": {"labels": {}}}
    }

    Resolve each exhibit for requested locale fr-CA using exactly this ordered
    chain: fr-CA, fr, en. A missing key permits trying the next locale; an
    explicit null means withheld and stops resolution immediately, even when a
    later label exists. A string resolves at that locale. Never invent labels.

    Return one entry per exhibit in resolutions, keyed first by its slash-delimited
    catalog path (for example wetlands/marsh), then by requested locale fr-CA.
    Set status to direct for a hit at fr-CA, fallback for a later hit, or
    unresolved otherwise. Record each examined locale in order in attemptedLocales.
    For resolved entries, set label and sourceLocale to the exact supplied values
    and set unresolvedReason and blockedAtLocale to null. For unresolved entries,
    set label and sourceLocale to null. Use unresolvedReason withheld and the
    blocking locale for an explicit null; use absent and null blockedAtLocale
    only when the entire chain is missing. Include all five paths.`,
  output: s.object({
    resolutions: s.record(s.record(s.object({
      status: s.enum("direct", "fallback", "unresolved"),
      label: s.nullable(s.string),
      sourceLocale: s.nullable(s.string),
      unresolvedReason: s.nullable(s.enum("withheld", "absent")),
      blockedAtLocale: s.nullable(s.string),
      attemptedLocales: s.array(s.string),
    }))),
  }),
});

export default ecologyLocaleFallbackManifest;
```
