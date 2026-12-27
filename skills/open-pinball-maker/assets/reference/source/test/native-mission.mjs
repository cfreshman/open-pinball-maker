import {Machine,Ball} from './agency-model.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Objective-level audit. The lists below are independent of the table
// definitions under test. Only the separate feed cases simulate a shot.
const cases=[
 [2,[...Array(8).fill(372)]],[3,[101,101,101]],[4,[520,521,522]],
 [5,[432,433,434,435,436,437,438,439,440]],
 [6,[460,462,464,512]],[7,[528,529,530,514]],[8,[454,456,458,338]],
 [9,Array(15).fill(448)],[10,[520,521,522,...Array(8).fill(396)]],
 [11,[432,433,434,512]],[12,[396,396,396]],[13,Array(15).fill(525)],
 [14,[523,527,523]],[15,[...Array(75).fill(489),537]],
 [16,[342,338,340]],[17,[...Array(25).fill(469),101]],
 [18,[432,433,434,442,444,446,520,521,522,523,524,536,101,481,342,512]]
]
const rows=[[3,4,2,5],[9,11,10,16],[9,11,10,16],[6,8,7,15],[6,8,7,15],[12,13,14,17],[12,13,14,17],[15,16,17,18],[15,16,17,18]]
function machine(rank){
 const m=new Machine();m.started=true;m.random=()=>.5
 const p=m.rules.course;p.rank=rank;m.rules.deploy(m)
 return [m,p]
}
const launch=new Machine()
launch.drag(1);launch.launch()
assert.equal(launch.rules.hint(launch),'HIT MISSION TARGETS')
assert.equal(launch.rules.course.reserve,11)
const states=new Set()
for(let rank=0;rank<rows.length;rank++){
 for(let slot=0;slot<4;slot++){
   const [m,p]=machine(rank),id=rows[rank][slot]
   for(const g of (slot===3?[448,452,450]:[448+slot*2]))m.rules.contact(m,g)
   assert.equal(p.selected.id,id);assert(!p.active)
   m.rules.contact(m,101);assert.equal(p.active.id,id);assert.equal(p.completed,0)
   const seq=cases.find(([n])=>n===id)[1]
   for(const g of seq){
     assert.equal(p.completed,0);states.add(p.state)
     assert(p.objective.lamps.length>0)
     m.rules.contact(m,g)
   }
   assert.equal(p.completed,1);assert.equal(p.lastCompleted,id);assert.equal(p.state,1)
   assert(!p.active&&!p.selected)
 }
}
// No auto-repeat after completion. The source selector stays deterministic.
const [ranked,course]=machine(0)
for(let j=0;j<3;j++){
  ranked.rules.contact(ranked,[448,450,452][j])
  ranked.rules.contact(ranked,101)
  for(const g of cases.find(([id])=>id===[3,4,2][j])[1])ranked.rules.contact(ranked,g)
}
assert.equal(course.rank,1);assert.equal(course.progress,0)
assert.deepEqual(Array.from(states).sort((a,b)=>a-b),[...Array.from({length:17},(_,i)=>2+i),...Array.from({length:12},(_,i)=>20+i)])
const [repeat,p1]=machine(0)
repeat.rules.contact(repeat,448);repeat.rules.contact(repeat,101)
for(let i=0;i<3;i++)repeat.rules.contact(repeat,101)
assert.equal(p1.completed,1);assert.equal(p1.lastCompleted,3)
repeat.rules.contact(repeat,448)
assert(!p1.selected&&!p1.active)
repeat.rules.contact(repeat,450);assert.equal(p1.selected.id,4)
const [dry,p0]=machine(0)
dry.rules.contact(dry,448);dry.rules.contact(dry,101)
for(let n=0;n<12;n++){dry.time=p0.nextTick;p0.tick(dry.time)}
assert(!p0.active&&!p0.fuel)
dry.rules.contact(dry,448);dry.rules.contact(dry,101);assert(!p0.active)
dry.rules.contact(dry,536);dry.rules.contact(dry,101);assert.equal(p0.active.id,3)
// Successive, controlled inlane starts on a single persistent machine.
// From setup to each switch only a 100 ms player press moves the bat.
const [m,p]=machine(1),shots=[]
function feed(side,speed,press,sensor,expected){
 const b=new Ball(side?765:195,1253.22,0,speed)
 b.inPlay=true;m.balls=[b]
 const start=m.time;let flip=0,hit=0
 const contact=m.rules.contact.bind(m.rules),impact=m.cadetImpact.bind(m)
 m.rules.contact=(o,g)=>{if(g===sensor)hit=o.time;contact(o,g)}
 m.cadetImpact=(f,v,g)=>{if(f.on&&g>0&&!flip)flip=m.time;impact(f,v,g)}
 for(let i=0;i<6500&&!hit;i++){
   if(i===press)m.setButton(side,true)
   if(i===press+100)m.setButton(side,false)
   m.step()
 }
 m.setButton(side,false);m.rules.contact=contact;m.cadetImpact=impact
 assert(flip>start+press&&hit>flip,'switch '+sensor+' missed, '+m.rules.lastSwitch)
 shots.push({side,speed,press,at:hit-start,flip:flip-start,sensor,objective:p.state,hint:p.description})
 assert.equal(p.state,expected)
}
feed(0,4.8,1070,448,1);assert.equal(p.selected.id,9)
feed(0,4.8,1092,450,1);assert.equal(p.selected.id,11)
feed(0,4.8,1242,452,1);assert.equal(p.selected.id,16)
feed(0,7.2,916,101,16)
feed(0,4.8,1056,342,22)
feed(0,4.8,1150,512,22);assert.equal(m.rules.hyperspace,1)
feed(1,7.2,900,338,23)
feed(1,4.8,1206,340,1)
assert.equal(p.completed,1);assert.equal(p.progress,10)
const result={selections:rows.length*4,missions:cases.length,states:states.size,shots,completed:p.completed}
writeFileSync('native-mission.json',JSON.stringify(result,null,2))
console.log('36 rank choices • 17 missions • 29 stages • fuel, promotion and all three wormholes',shots.map(r=>[r.sensor,r.objective]))

