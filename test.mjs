import assert from 'node:assert/strict'
import {compareFSI} from './fsi.mjs'
const sample = {plot:1200, deductions:200, targetFSI:2, floorAreas:[650,650,500]}
assert.deepEqual(compareFSI(sample), {net:1000,target:2000,proposed:1800,proposedFSI:1.8,balance:200})
assert.equal(compareFSI({...sample, floorAreas:[2100]}).balance,-100)
assert.equal(compareFSI({...sample, floorAreas:[2000]}).balance,0)
for (const invalid of [{deductions:1200},{plot:0},{targetFSI:-1},{floorAreas:[]},{floorAreas:[NaN]},{floorAreas:[-1]}])
  assert.throws(()=>compareFSI({...sample,...invalid}))
console.log('9 checks passed')
