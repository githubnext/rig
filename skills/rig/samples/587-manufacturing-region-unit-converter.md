# 587 - Manufacturing Region Unit Converter

```rig
import { agent, p, s } from "rig";

// Agent role: convert an inch-based bill of materials to millimetres, grouped by assembly.
const bomMetricNormalizer = agent({
  model: "small",
  maxTurns: 3,
  instructions: p`Normalize a synthetic manufacturing bill of materials. The fenced csv block lists columns assembly,partNumber,length_in,width_in,height_in; dimensions are inches and an empty height cell means no height was recorded.

${p.region("csv", `assembly,partNumber,length_in,width_in,height_in
ASM-GRIP,GR-100,2.5,1.0,
ASM-GRIP,GR-101,4.0,0.5,0.75
ASM-BASE,BS-200,10.0,6.0,1.25
ASM-BASE,BS-201,3.5,2.0,`)}

Convert every dimension with 1 in = 25.4 mm, rounding to 2 decimals. Set heightMm to null when the height cell is empty. For each component, write a conversionNote that quotes the source inches, such as "2.5 in x 1.0 in x blank". Group components under their assembly name and set totalComponentCount to the number of components across all assemblies.`,
  output: s.object({
    assemblies: s.array(s.object({
      assembly: s.nonEmptyString,
      components: s.array(s.object({
        partNumber: s.nonEmptyString,
        lengthMm: s.number,
        widthMm: s.number,
        heightMm: s.nullable(s.number),
        conversionNote: s.string,
      })),
    })),
    totalComponentCount: s.int,
  }),
});

export default bomMetricNormalizer;
```
