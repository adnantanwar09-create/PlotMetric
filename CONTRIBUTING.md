# Contributing to PlotMetric

PlotMetric is intended to help architects and others compare early design options using an explicitly supplied FSI target and a consistent area basis.

## Report an issue
Include:
- A small synthetic input (no client names, addresses or confidential drawings).
- Expected output and actual output.
- Node.js version and the command used.
- Calculation basis and units.

For a feature request, describe the architecture workflow it would improve. Avoid assuming the calculator knows any city's rules.

## Propose a change
1. Preserve compatibility with the single-option API unless a breaking change is explicitly proposed.
2. Add a small reproducible test for each calculation change.
3. Run `npm test`.
4. Describe the reason for the change and any limitations.

Do not submit proprietary datasets, third-party code without permission, or project/client information.
