import {Ball,Machine} from './agency-model.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data=JSON.parse(readFileSync('reference/cadet-functional-geometry.json','utf8'))
const o=g=>data.objects.find(d=>d.group===g)
const center=g=>o(g).p||[0,1].map(k=>o(g).pts.reduce((a,p)=>a+p[k],0)/o(g).pts.length)
const fixture=()=>{
 const m=new Machine(),sounds=[]
 m.random=()=>.5;m.started=true;m.effect=k=>sounds.push(k)
 return {m,sounds}
}
function feed(m,x,y,vx,vy,layer=0,n=1){
 const b=new Ball(x,y,vx,vy)
 m.balls=[b];b.inPlay=true;b.nativeLayer=layer
 if(layer===2)b.p.z=82
 for(let i=0;i<n;i++)m.step()
 return b
}
function enter(m,g){
 const [x,y]=center(g)
 if(o(g).type===1015)return feed(m,x,y,0,2,o(g).layers.includes(2)?2:0)
 const angle=({442:0,444:1.57,446:2.45,448:0,450:0,452:0,454:0,456:0,458:0,460:2.7,462:2.83,464:3.14,466:2.2})[g]??(g<435?Math.PI:g<438?1.91:1.03)
 const dx=Math.cos(angle),dy=Math.sin(angle)
 return feed(m,x+dx*27,y+dy*27,-12*dx,-12*dy,0,10)
}
for(const ids of [[432,433,434],[435,436,437],[438,439,440],[442,444,446],[448,450,452],[454,456,458],[460,462,464],[520,521,522],[528,529,530],[531,532,533,534,535,536]]){
 const {m,sounds}=fixture()
 for(const [i,g] of ids.entries()){
    enter(m,g)
    if(ids[0]<500)assert(m.glow('native'+g),'no hit '+g)
    if(i+1<ids.length)assert(!sounds.includes('complete'))
 }
 assert.equal(sounds.filter(k=>k==='complete').length,1,ids+' '+sounds)
 assert(!sounds.includes('award'),ids+' double cue')
 if(ids[0]===520){assert.equal(m.rules.weapons,1);assert.equal(m.laneMask,0);assert.equal(sounds.filter(k=>k==='roll').length,3)}
 if(ids[0]===528){assert.equal(m.rules.nativeEngineRoll,0);assert.equal(m.rules.engine,1)}
 if(ids[0]===531)assert.equal(m.rules.fuel,0)
 if(ids[0]===432)assert.equal(m.rules.boosters,1)
 if(ids[0]===435)assert.equal(m.rules.medals,1)
 if(ids[0]===438)assert.equal(m.multiplier,2)
 if(ids[0]===442)assert.equal(m.rules.course.reserve,11)
 if(ids[0]===448)assert.equal(m.rules.course.selected.id,5)
 if(ids[0]===460)assert(m.rescue[1])
 if(ids[0]===454)assert(m.rescue[0])
 if(ids[0]<441){
   const i=(ids[0]-432)/3
   assert.equal(m.rules.flags[i],7)
   m.rules.drop(m,i,2)
   assert.equal(sounds.filter(k=>k==='complete').length,1)
   const [x,y]=center(ids[1]);m.time=m.rules.reset[i]
   m.balls[0].p.set(x,y,18);m.rules.tick(m)
   assert.equal(m.rules.flags[i],7,'no reset under ball')
   m.balls[0].p.set(480,991,18);m.rules.tick(m)
   assert.equal(m.rules.flags[i],0)
   for(const g of ids)enter(m,g)
   assert.equal(sounds.filter(k=>k==='complete').length,2)
 }
 console.log(ids.join('/'),m.call)
}
for(const ids of [[372,380,388,396],[405,413,421]]){
 const {m,sounds}=fixture()
 for(const g of ids){
    const [x,y]=o(g).p,a=({405:Math.PI,413:0,421:-1.57})[g]??0
    feed(m,x+(o(g).r+22)*Math.cos(a),y+(o(g).r+22)*Math.sin(a),-12*Math.cos(a),-12*Math.sin(a),g>=405?2:0,8)
    assert(m.glow('native'+g),'bumper '+g)
 }
 assert.equal(sounds.filter(k=>k==='complete').length,1)
 assert.equal(sounds.filter(k=>k==='pop').length,ids.length)
 assert(!sounds.includes('award'))
 console.log(ids.join('/'),m.call)
}
const {m,sounds}=fixture()
m.tilted=true
for(const g of [432,433,434,520,521,522,528,529,530])enter(m,g)
assert(!sounds.includes('complete')&&!m.score&&!m.rules.lightMask&&!m.laneMask&&!m.rescue.some(Boolean))
console.log('12 sets, repeat awards, safety reset, tilt OK')

