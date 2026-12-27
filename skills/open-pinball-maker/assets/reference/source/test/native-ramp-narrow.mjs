import {Machine,Ball,board} from './agency-model.mjs'
import {writeFileSync} from 'node:fs'
const data=[]
for(const [which,x,y,ux,uy] of [[101,336.5,830.7,-.36,-.933],[105,833,711.2,-.28,-.96]])for(const speed of [12,18,24,30,36])for(const lateral of which===105?[-6,0,6]:[-18,0,18]){
 const m=new Machine(),b=new Ball(x-ux*40-uy*lateral,y-uy*40+ux*lateral,ux*speed,uy*speed);b.inPlay=m.started=true;m.balls=[b];m.random=()=>.5
 let entered=0,exited=0,exitLayer,trace=[],stages=[]
 for(let t=0;t<12000;t++){
  const a=b.nativeLayer;m.step()
  if(b.nativeLayer!==a){stages.push([t,b.nativeLayer,b.nativeRamp,+b.p.x.toFixed(1),+b.p.y.toFixed(1)]);if(b.nativeLayer===1)entered=t;else if(entered&&!exited){exited=t;exitLayer=b.nativeLayer}}
  if(t%25===0)trace.push([t,Math.round(b.p.x),Math.round(b.p.y),Math.round(b.p.z),+b.v.x.toFixed(1),+b.v.y.toFixed(1),b.nativeLayer,b.mode])
  if(b.mode==='gone'||!m.balls.includes(b)||b.nativeLayer===0&&exitLayer===2&&t-exited>50||t>entered+8000&&entered)break
 }
 data.push({which,speed,lateral,entered,exited,exitLayer,stages,hits:m.rules.hits,trace})
 console.log(which,speed,lateral,entered,exited,exitLayer,m.rules.hits)
}
writeFileSync('native-ramp-narrow.json',JSON.stringify(data))
