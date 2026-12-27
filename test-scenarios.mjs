import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { compareScenarios, scenariosToCsv } from './scenarios.mjs'

const input = {
  plot: 1200, deductions: 200, targetFSI: 2,
  scenarios: [
    { name: 'A', floorAreas: [650,650,500] },
    { name: 'B', floorAreas: [700,700,600] },
    { name: 'C', floorAreas: [750,750,650] }
  ]
}
test('compares proposals against the same target and retains source order', () => {
  const rows = compareScenarios(input)
  assert.deepEqual(rows.map(x => x.name), ['A','B','C'])
  assert.deepEqual(rows.map(x => x.balance), [200,0,-150])
  assert.deepEqual(rows.map(x => x.status), ['below-target','at-target','over-target'])
  assert.deepEqual(rows.map(x => x.net), [1000,1000,1000])
  assert.deepEqual(rows.map(x => x.proposedFSI), [1.8,2,2.15])
  assert.equal(rows[0].utilization, .9)
  assert.equal(rows[0].floorCount, 3)
})
test('defaults deductions to zero', () => {
  assert.equal(compareScenarios({...input, deductions: undefined})[0].net, 1200)
})
test('zero target has no utilization denominator', () => {
  const [row] = compareScenarios({...input, targetFSI:0})
  assert.equal(row.utilization, null)
  assert.equal(row.status,'over-target')
})
test('zero floor area is valid', () => {
  const [row] = compareScenarios({...input, scenarios:[{name:'Empty',floorAreas:[0]}]})
  assert.equal(row.proposed,0)
  assert.equal(row.status,'below-target')
})
test('does not mutate input', () => {
  const snapshot = structuredClone(input)
  compareScenarios(input)
  assert.deepEqual(input,snapshot)
})
test('rejects missing or empty scenarios', () => {
  for (const value of [undefined, null, [], 'A']) assert.throws(() => compareScenarios({...input, scenarios:value}))
})
test('rejects null, primitive and missing-name scenarios', () => {
  for (const value of [null, 1, {}, {name:'  ',floorAreas:[1]}])
    assert.throws(() => compareScenarios({...input, scenarios:[value]}))
})
test('rejects duplicate trimmed names', () => {
  assert.throws(() => compareScenarios({...input, scenarios:[{name:'A',floorAreas:[1]},{name:' A ',floorAreas:[2]}]}), /Duplicate/)
})
test('rejects missing, negative, non-finite and numeric-string counted areas', () => {
  for (const floorAreas of [undefined,[],[-1],[Infinity],['1'],new Array(1)])
    assert.throws(() => compareScenarios({...input, scenarios:[{name:'A',floorAreas}]}))
})
test('rejects invalid common plot or target inputs', () => {
  for (const partial of [{plot:0},{deductions:1200},{targetFSI:-1},{plot:'1200'}])
    assert.throws(() => compareScenarios({...input,...partial}))
})
test('rejects numeric overflow', () => {
  assert.throws(() => compareScenarios({...input, plot:Number.MAX_VALUE, targetFSI:2, deductions:0}), /numeric range/)
})
test('exports consistent CSV columns and escapes quotes and commas', () => {
  const csv = scenariosToCsv({...input, scenarios:[{name:'Option "A", east',floorAreas:[1000]}]})
  assert.match(csv,/^name,floorCount,net,target,proposed,proposedFSI,balance,utilization,status\r\n/)
  assert.ok(csv.includes('"Option ""A"", east",1,1000,2000,1000,1,1000,0.5,below-target'))
})
test('neutralizes spreadsheet formula-like scenario names', () => {
  for (const name of ['=1+1','+1','-1','@SUM(1)','  =1']) {
    const row = compareScenarios({...input, scenarios:[{name,floorAreas:[1]}]})[0]
    const csv = scenariosToCsv({...input, scenarios:[{name,floorAreas:[1]}]})
    assert.ok(csv.includes('"' + "'" + row.name + '"'))
  }
})
test('CSV retains blank utilization for zero target', () => {
  assert.ok(scenariosToCsv({...input,targetFSI:0}).includes(',-1800,,over-target'))
})
test('CLI exports JSON', () => {
  const proc = spawnSync(process.execPath,['cli.mjs','examples/comparison.json'],{encoding:'utf8'})
  assert.equal(proc.status,0,proc.stderr)
  assert.deepEqual(JSON.parse(proc.stdout).map(x=>x.balance),[200,0,-150])
})
test('CLI exports CSV', () => {
  const proc = spawnSync(process.execPath,['cli.mjs','examples/comparison.json','--format=csv'],{encoding:'utf8'})
  assert.equal(proc.status,0,proc.stderr)
  assert.ok(proc.stdout.includes('"Option C",3,1000,2000,2150,2.15,-150,1.075,over-target'))
})
test('CLI rejects missing file and unsupported options', () => {
  for (const args of [['missing.json'],['examples/comparison.json','--format=foo'],[]]) {
    const proc = spawnSync(process.execPath,['cli.mjs',...args],{encoding:'utf8'})
    assert.equal(proc.status,1)
    assert.equal(proc.stdout,'')
    assert.match(proc.stderr,/PlotMetric:/)
  }
})
test('CLI help works', () => {
  const proc = spawnSync(process.execPath,['cli.mjs','--help'],{encoding:'utf8'})
  assert.equal(proc.status,0)
  assert.match(proc.stdout,/Usage:/)
})
