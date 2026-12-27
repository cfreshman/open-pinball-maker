import {Ball,Machine} from './agency-model.mjs'
import assert from 'node:assert/strict'
function run(s,x,vx,vy,armed,age,tilted=false){
 const m=new Machine(),b=new Ball(x,1210,vx,vy)
 m.started=b.inPlay=true;m.rescue[s]=armed;m.balls=[b];m.random=()=>.5;b.age=age
 let fired=0,seat=0,field=0,backInLane=0,flipper=0,tilt=0,again=0
 m.effect=k=>{if(k==='kickback'){assert.equal(fired,0);fired=m.time}}
 for(let i=0;i<14000;i++){
   m.step()
   if(b.kicker&&!seat){seat=m.time;if(tilted){m.tilted=true;tilt=m.time}}
   if(b.mode==='gone')break
   const {x,y}=b.p
   if(!fired||b.mode!=='deck')continue
   if(!(b.nativeLayer||0)&&((x>190&&x<734&&y<1140)||(x>110&&x<730&&y<360))&&!field)field=m.time
   if(y>1230&&b.v.y>0&&(x<85||x>810&&x<856)&&!field)backInLane++
   if(!b.returning) {flipper=m.time;break}
 }
 return {s,x,vx,vy,armed,age,tilt,fired,seat,field,flipper,backInLane,drain:b.mode==='gone',saved:!!m.pending,round:m.round}
}
for(const [s,xs] of [[0,[50,55,60,65,70]],[1,[828,830,832,834,836]]]){
 const trials=[]
 for(const x of xs)for(const vx of [-2,-1,0,1,2])for(const vy of [4,8,14,20])trials.push(run(s,x,vx,vy,true,0))
 const bad=trials.filter(t=>!t.field||!t.fired||t.backInLane||t.drain&&!t.saved)
 console.log(s?'Right':'Left',{total:trials.length,field:trials.filter(t=>t.field).length,playable:trials.filter(t=>t.flipper).length,saved:trials.filter(t=>t.saved).length,back:trials.filter(t=>t.backInLane).length,ms:Math.max(...trials.map(t=>t.field-t.fired))},bad[0]||'')
 assert.equal(bad.length,0)
 assert(trials.every(t=>t.fired-t.seat===700))
 for(let i=0;i<20;i++){
   const a=run(s,xs[i%5],i%5-2,4+i,true,7319*i)
   assert(a.fired&&a.field&&!a.backInLane,JSON.stringify(a))
 }
 for(const v of [5,11,17]){
   const inactive=run(s,xs[2],0,v,false,30)
   assert(inactive.drain&&!inactive.saved&&!inactive.fired)
   const disabled=run(s,xs[2],0,v,true,13,true)
   assert(disabled.tilt&&!disabled.fired&&!disabled.saved)
 }
}
const m=new Machine(),b=new Ball(480,1639,0,12)
m.started=b.inPlay=b.returning=true;m.balls=[b];m.random=()=>.5;m.step()
assert(m.pending&&m.saved&&m.round===1)
for(let i=0;i<2500;i++)m.step()
assert(m.balls[0]?.inPlay&&!m.ready&&m.round===1)
console.log('Assisted drain is re-served once, same round')
