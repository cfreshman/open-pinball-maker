// First lane reached by real powered flipper shots. The initial state is
// an inlane feed. From there the only interventions are press and release.
import {Machine,Ball} from './agency-model.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const trials=[]
const sample=b=>[b.p.x,b.p.y,b.v.x,b.v.y,Math.hypot(b.v.x,b.v.y)].map(x=>+x.toFixed(4))
function fire(side,speed,press){
  const m=new Machine(),b=new Ball(side?765:195,1253.22,0,speed)
  b.inPlay=m.started=true;m.balls=[b];m.random=()=>.5
  const row={side,speed,press,contact:0,entry:0,deck:0,lane:0,exit:0,trace:[]}
  const impact=m.cadetImpact.bind(m),flash=m.flash.bind(m)
  m.cadetImpact=(f,o,gain)=>{
    if(o===b&&f.index===side&&gain>0&&f.on&&!row.contact)row.contact=m.time
    impact(f,o,gain)
  }
  m.flash=(key,ms)=>{
    flash(key,ms)
    if(!row.contact)return
    if(key==='rampEnter101'&&!row.entry){
      row.entry=m.time;row.vector=sample(b)
    }
    if(row.deck&&!row.lane&&/^roll(528|529|530)$/.test(key))row.lane=Number(key.slice(4))
  }
  for(let t=0;t<60000;t++){
    if(t===press)m.setButton(side,true)
    if(t===press+100)m.setButton(side,false)
    m.step()
    if(!row.contact&&t>press+100)break
    if(!row.entry&&t>press+1400)break
    if(row.entry){
      if(!row.deck&&b.nativeLayer===2)row.deck=m.time
      if(!row.lane&&(m.time-row.entry)%10===0)row.trace.push([m.time,...sample(b)])
      if(!b.nativeLayer){row.exit=m.time;break}
    }
    if(b.mode==='gone'||!m.balls.includes(b))break
  }
  return row
}
for(const side of [0,1])for(const speed of [4.8,6,7.2,8.4,9.6,10.8]){
  for(let frame=92;frame<160;frame++)trials.push(fire(side,speed,Math.round(frame*1000/120)))
}
const reached=trials.filter(t=>t.deck)
assert(reached.every(t=>t.contact>t.press&&t.entry>t.contact&&t.deck>t.entry))
const summarize=rows=>[528,529,530,0].map(k=>rows.filter(t=>t.lane===k).length)
console.log({attempts:trials.length,powered:trials.filter(t=>t.contact).length,deck:reached.length,lanesLMRnone:summarize(reached),returns:reached.filter(t=>t.exit).length})
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(reached))
assert(reached.some(t=>t.side===0&&t.lane&&t.exit))
assert(reached.some(t=>t.side===1&&t.lane&&t.exit))
assert(reached.every(t=>t.exit>t.deck))
// Independent fine-timing examples with the same unaltered left feed.
for(const [press,lane] of [[1066,528],[1080,530],[1090,529]]){
  const shot=fire(0,4.8,press)
  assert(shot.contact>press&&shot.entry>shot.contact&&shot.deck>shot.entry)
  assert.equal(shot.lane,lane)
  assert(shot.exit>shot.deck)
}

