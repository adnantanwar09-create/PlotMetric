# PlotMetric

A small, dependency-free architectural feasibility tool for comparing counted floor areas against a user-supplied floor space index (FSI, also called FAR) target. It is useful for early option studies, before detailed statutory assessment.

## Run locally

Requires Node.js 22 or later. No package installation is needed.

```sh
npm test
node cli.mjs examples/comparison.json
node cli.mjs examples/comparison.json --format=csv > comparison.csv
```

Open the CSV in a spreadsheet, or use the JSON output in a custom workflow. The included example is hypothetical.

## Compare options

Enter one common plot area, deduction and target FSI, and a counted area for each floor of each design option:

```json
{
  "plot": 1200,
  "deductions": 200,
  "targetFSI": 2,
  "scenarios": [
    { "name": "Option A", "floorAreas": [650, 650, 500] },
    { "name": "Option B", "floorAreas": [700, 700, 600] },
    { "name": "Option C", "floorAreas": [750, 750, 650] }
  ]
}
```

| Option | Net plot (m²) | Target area (m²) | Proposed area (m²) | Proposed FSI | Balance (m²) |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 1,000 | 2,000 | 1,800 | 1.80 | +200 |
| B | 1,000 | 2,000 | 2,000 | 2.00 | 0 |
| C | 1,000 | 2,000 | 2,150 | 2.15 | -150 |

A negative balance indicates that the entered counted area exceeds the entered target. Utilization is proposed area divided by target area, expressed as a decimal (e.g. 0.9 means 90%); it is null/blank if target area is zero. The original single-option API remains compatible:

```js
import { compareFSI } from './fsi.mjs'
console.log(compareFSI({
  plot: 1200,
  deductions: 200,
  targetFSI: 2,
  floorAreas: [650, 650, 500]
}))
```

## Calculation basis

- Net plot = input plot area − input deductions.
- Target counted area = net plot × target FSI.
- Proposed counted area = sum of input floor areas.
- Proposed FSI = proposed counted area ÷ net plot.
- Balance = target counted area − proposed counted area.

Use one consistent area unit and the same FSI counting basis across options. The calculator uses JavaScript floating-point arithmetic, so allow for normal rounding when interpreting results; it deliberately does not round inputs or outputs.

**Scope:** The tool performs arithmetic only. It does not determine legal entitlements, exemptions, local development-control rules, sanctioned areas or physical feasibility. An architect must establish the appropriate plot basis, FSI target and counted areas before using it. Keep project-specific and client-confidential inputs local.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for reporting calculation bugs and suggesting improvements. Please include a small synthetic example and identify the intended counting basis.

## License

[MIT](LICENSE). This license applies to the standalone code and documentation in this repository only.
