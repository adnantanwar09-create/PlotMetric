# PlotMetric

Compare a floor-by-floor architectural proposal with a user-supplied floor space index (FSI) target. The calculation runs locally with no dependencies.

Save this example as example.mjs alongside fsi.mjs and run `node example.mjs`.

```js
import {compareFSI} from './fsi.mjs'
console.log(compareFSI({
  plot: 1200, deductions: 200, targetFSI: 2,
  floorAreas: [650, 650, 500]
}))
```

With areas in m², the net plot is 1,000 m² and the target is 2,000 m². The three floors use 1,800 m², giving a proposed FSI of 1.8 and a balance of 200 m². A negative balance indicates how far the proposal exceeds the target.

Use the same units throughout. Enter only deductions applicable to your chosen plot basis and only the counted area on each floor. The module assumes FSI applies to the net plot. It does not establish legal entitlements, exemptions, local regulations or physical feasibility.

Run `node test.mjs` to check the examples and input validation.
