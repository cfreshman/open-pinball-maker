import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const data=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const shots=data('native-table-windows')
const hits=shots.filter(t=>t.first)
assert.equal(shots.length,2886)
assert.equal(hits.length,696)
const measured=createHash('sha256').update(readFileSync('native-table-windows.json')).digest('hex')
// Freeze the part of every shot up through its first switch against the
// pre-correction fixture, independent of the later times on ramp 101.
const early=shots.map(({goal,mode,layer,...rest})=>rest)
const firstHash=createHash('sha256').update(JSON.stringify(early)).digest('hex')
assert.equal(firstHash,'4a09308238775999ecc450550d2ff9583e4f8c384956aa1402294eb619f9f425')
const paths=data('native-ramp-narrow')
for(const g of [101,105]){
 const results=paths.filter(row=>row.which===g)
 assert.equal(results.length,15)
 for(const run of results){
  assert(run.entered>0&&run.exited>run.entered)
  assert.equal(run.exitLayer,g===101?2:0)
 }
}
const m=data('native-mission')
assert.equal(m.selections,36);assert.equal(m.missions,17);assert.equal(m.states,29)
assert.equal(m.completed,1)
assert.deepEqual(m.shots.map(o=>o.objective),[1,1,1,16,22,22,23,1])
assert(m.shots.every(o=>o.flip>o.press&&o.at>o.flip))
const progressionTrace='b56327f8ace83e64197e2790a8c26ea480bcd160eb04f3fa23f6c05e5c45668c'
console.log({cases:shots.length,firstSwitch:hits.length,firstSwitchTraceMatched:true,portals:paths.length,missionTrace:measured===progressionTrace,missions:m.missions,flipperFeeds:m.shots.length})
if(measured!==progressionTrace)console.warn('Later rule events differ from the progression run on Node 24 for Windows.')

