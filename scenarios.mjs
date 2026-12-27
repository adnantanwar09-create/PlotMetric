import { compareFSI } from './fsi.mjs'

/**
 * Compare alternative proposals using a common plot and counted-area basis.
 * Input area units are preserved. No jurisdiction-specific rules are inferred.
 */
export function compareScenarios(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new TypeError('Provide an object containing plot, targetFSI and scenarios')
  const { plot, deductions = 0, targetFSI, scenarios } = input
  if (!Array.isArray(scenarios) || !scenarios.length)
    throw new TypeError('Provide at least one scenario')
  const names = new Set()
  const results = Array.from(scenarios, (scenario, index) => {
    if (!scenario || typeof scenario !== 'object' || Array.isArray(scenario))
      throw new TypeError(`Scenario ${index + 1} must be an object`)
    if (typeof scenario.name !== 'string' || !scenario.name.trim())
      throw new TypeError(`Scenario ${index + 1} needs a name`)
    const name = scenario.name.trim()
    if (names.has(name)) throw new RangeError(`Duplicate scenario name: ${name}`)
    names.add(name)
    const result = compareFSI({ plot, deductions, targetFSI, floorAreas: scenario.floorAreas })
    const utilization = result.target === 0 ? null : result.proposed / result.target
    if (utilization !== null && !Number.isFinite(utilization))
      throw new RangeError(`Scenario ${index + 1} utilization exceeds numeric range`)
    return {
      name,
      floorCount: scenario.floorAreas.length,
      ...result,
      utilization,
      status: result.balance < 0 ? 'over-target' : result.balance > 0 ? 'below-target' : 'at-target'
    }
  })
  return results
}

// Prefix possible spreadsheet formulas in scenario names with an apostrophe.
function csvName(name) {
  const safe = /^[\s\u0000-\u001f]*[=+\-@]|^[\t\r\n]/u.test(name) ? "'" + name : name
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function scenariosToCsv(input) {
  const results = compareScenarios(input)
  const columns = ['name','floorCount','net','target','proposed','proposedFSI','balance','utilization','status']
  return [columns.join(','), ...results.map(result =>
    columns.map(column => column === 'name' ? csvName(result.name) : result[column] ?? '').join(',')
  )].join('\r\n') + '\r\n'
}
