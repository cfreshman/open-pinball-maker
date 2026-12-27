// Disposable entries exercise the actual Open Pinball Maker simulation.
// All reported inlane feeds are controlled tests, not a claim about full credits.
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import * as kit from '../dist/engine/sdk.js'
import create from '../dist/cartridges/main/index.js'
vm.runInThisContext(readFileSync('vendor/physics.js','utf8'))
const app=(await build({entryPoints:['engine/machine.ts'],bundle:true,format:'cjs',external:['@kit'],write:false,target:'safari16'})).outputFiles[0].text
const clean=create()
function model(name){
 const box={exports:{}}
 const lower=name?kit.makeLowerField(name,name==='ordinary-only'?undefined:'deck101'):null
 const cart=name?{...clean,table:{...clean.table,lowerField:lower}}:clean
 vm.compileFunction(app,['module','exports','require','CARTRIDGE'])(box,box.exports,n=>{assert.equal(n,'@kit');return kit},cart)
 return {...box.exports,lower}
}
const original=model(null),names=['extra-left','ordinary-only','extra-right'],models=names.map(model)
const q=x=>+x.toFixed(3)
function bench({Machine,Ball,lower},lane,{off=0,speed=7.2,sideSpeed=0,arm=false,press=-1,hold=false,trace=false,age=0}={}){
 const spec=lower?.layout,high=lane.kind==='extra-feed',out=lane.kind==='outlane',s=+(lane.side==='right')
 const x=(high?(spec?.outlet.port[0]??127.79):lane.x)+off
 const m=new Machine(),b=new Ball(x,high?1100:1165,sideSpeed,speed)
 m.balls=[b];m.random=()=>.5;m.started=b.inPlay=true;m.rescue[s]=arm;b.age=age
 if(high){b.nativeLayer=2;b.nativeHeight=65;b.p.z=83;b.returnRoute='deck101'}
 const events=[],path=[]
 let hit=0,fired=0,impact=null,release=0,handoff=0,prev=-1,stroke=0,max=0
 m.effect=k=>{if(k==='kickback')fired=m.time}
 const impactFn=m.cadetImpact.bind(m)
 m.cadetImpact=(f,b,g)=>{
   if(!hit){hit=m.time;impact=[f.index,q(b.p.x),q(b.p.y),q(g)]}
   if(g>4&&press>=0&&m.time>=press)stroke=m.time
   impactFn(f,b,g)
 }
 const flash=m.flash.bind(m)
 m.flash=(key,ms)=>{if(/^roll52[3-7]$|^native46[9]$|^native470$/.test(key))events.push([m.time,key]);flash(key,ms)}
 let outcome='timeout'
 for(let t=0;t<4400;t++){
   if(t===press||hold&&!t)m.setButton(s,true)
   if(t===press+95&&press>=0&&!hold)m.setButton(s,false)
   if(trace&&t%6===0)path.push([q(b.p.x),q(b.p.y),q(b.p.z)])
   if(prev===2&&!b.nativeLayer)handoff=t
   prev=b.nativeLayer
   m.step()
   if(!Number.isFinite(b.p.x+b.p.y+b.p.z))throw Error('Non-finite position')
   if(b.mode==='gone'||!m.balls.includes(b)){outcome='drain';break}
   if(b.p.y<1160&&b.nativeLayer===0){outcome='upfield';break}
   if(hold&&hit&&t>hit+2500&&Math.hypot(b.v.x,b.v.y)<.35){outcome='caught';break}
   if(!out&&press<0&&!hold&&hit&&t>=hit+75){outcome='bat';break}
 }
 return {lane:lane.id,off,speed,sideSpeed,outcome,arm,press,events,hit,impact,fired,stroke,handoff,t:m.time,end:[q(b.p.x),q(b.p.y),q(b.v.x),q(b.v.y)],...(trace?{path}:{})}
}
// This reference-only test adapter reflects the known upper path, without moving the ball
// across the board or cloning a table. A single ball and clock run from bat to catch.
function connect(model,flip,{side=0,speed=4.8,press=1040}={},full=false){
 const {Machine,Ball,lower}=model
 const m=new Machine(),x0=side?765:195
 const b=full?m.balls[0]:new Ball(flip?884.4-x0:x0,1253.22,0,speed)
 m.random=()=>.5
 if(full){m.drag(1);m.launch()}else{b.inPlay=m.started=true;m.balls=[b]}
 const events=[],path=[]
 const data={flip,full,side,speed,press,events,path}
 const velocity=(p)=>[q(p.x),q(p.y),q(p.z)]
 const log=(what)=>{const p=velocity(b.p),v=velocity(b.v);if(flip&&['rampEnter101','rampDeck','native421','native405','native413'].includes(what)){p[0]=q(884.4-p[0]);v[0]*=-1}events.push({t:m.time,what,p,v,layer:b.nativeLayer})}
 const flash=m.flash.bind(m)
 m.flash=(k,ms)=>{if(['rampEnter101','rampDeck','roll524','native421','native405','native413'].includes(k))log(k);flash(k,ms)}
 const impact=m.cadetImpact.bind(m)
 let soon=0
 m.cadetImpact=(bat,ball,gain)=>{if(!data.strike&&gain>4){data.strike=m.time;log('strike')}
   if(data.landed&&!data.catch){data.catch=m.time;data.hand=bat.index;log('bat')}
   impact(bat,ball,gain)}
 const reflect=()=>{b.p.x=884.4-b.p.x;b.v.x=-b.v.x}
 m.advance=(ball)=>{
   if(ball!==b)throw Error('Unexpected second ball in test')
   if(lower?.advance(m,ball))return
   if(flip)reflect()
   try{clean.advanceBall(m,ball)}finally{if(flip)reflect()}
 }
 for(let t=0;t<(full?27000:17500);t++){
    if(t===press)m.setButton(flip?1-side:side,true)
    if(t===press+100)m.setButton(flip?1-side:side,false)
    if(t%9===0)path.push([q(b.p.x),q(b.p.y),q(b.p.z),b.nativeLayer])
    const last=b.nativeLayer
    m.step()
    if(last!==2&&b.nativeLayer===2){b.returnRoute='deck101';data.deck=m.time;log('deck')}
    if(b.nativeLayer===2&&b.p.y>=1100&&!data.port){data.port=m.time;log('port')}
    if(last===2&&!b.nativeLayer){data.landed=m.time;log('drop')}
    if(data.catch||b.mode==='gone'||!m.balls.includes(b))break
    if(t>press+2700&&!data.deck)break
 }
 return data
}
const data={variants:[],scope:'Controlled inputs in the cabinet physics. No player difficulty estimate.'}
for(const [index,model] of models.entries()){
 const {lower,Machine,Ball}=model,v=lower.layout
 const machine=new Machine()
 const result={name:v.name,axis:v.axis,lanes:[],tests:[],total:{bat:0,saved:0,lost:0,miss:0,raised:0,playable:0}}
 assert.equal(machine.bats.length,2)
 for(const [i,b] of machine.bats.entries()){
   assert(Math.abs(b.x-v.pivots[i][0])<1e-6&&b.y===1497)
   assert.equal(b.length,111.86);assert.equal(b.heel,18.66);assert.equal(b.tip,11.598)
   assert(Math.abs(b.start/kit.DEG-124.96)<1e-6&&Math.abs(b.end/kit.DEG-55.33)<1e-6)
 }
 const moving=new original.Machine()
 for(let t=0;t<121;t++){
   for(const m of [machine,moving]){
     if(t===0||t===40)for(const s of [0,1])m.setButton(s,!t)
     m.step()
   }
   for(const s of [0,1])assert.equal(machine.bats[s].state.angle,moving.bats[s].state.angle)
 }
 const kick=(test,s)=>{
   const {Machine,Ball,lower}=test, m=new Machine(),dx=lower?.layout.shift||0
   const b=new Ball((s?603:357)+dx,1290,s?9:-9,0)
   m.started=b.inPlay=true;m.balls=[b];let fired=false
   m.effect=k=>{if(k==='sling')fired=true}
   for(let j=0;j<180&&!fired;j++)m.step()
   assert(fired,'Missing powered sling '+s)
   return [m.time,b.p.x-dx,b.p.y,b.v.x,b.v.y]
 }
 for(const s of [0,1]){
    const actual=kick(model,s),ref=kick(original,s)
    assert(actual.every((a,i)=>Math.abs(a-ref[i])<.002),'Sling response drifted '+JSON.stringify([actual,ref]))
    result.tests.push({sling:s,impact:actual})
 }
 for(const lane of v.lanes){
   const out=lane.kind==='outlane',extra=lane.kind==='extra-feed'
   const series=[],g=lane.switchId
   for(const speed of [3,4.8,7.2,9.6,12,16])for(const off of [-3,0,3])for(const sideSpeed of [-.22,0,.22]){
     for(const arm of out?[false,true]:[false]){
       const o=bench(model,lane,{speed,off,sideSpeed,arm})
       assert(o.events[0]?.[1]==='roll'+g,'Wrong first switch '+JSON.stringify(o))
       if(out){
         if(arm){assert(o.fired&&o.outcome==='upfield');result.total.saved++}
         else{assert(!o.fired&&o.outcome==='drain');result.total.lost++}
       }else{
         if(o.impact?.[0]===lane.bat){
           result.total.bat++
           if(extra){assert(o.handoff&&o.handoff<o.events[0][0]);result.total.raised++}
         }else{
           assert(!extra,'Failed elevated return')
           result.total.miss++
           for(let press=380;press<o.t;press+=10){
             const tryFlip=bench(model,lane,{speed,off,sideSpeed,press})
             if(tryFlip.stroke&&tryFlip.outcome==='upfield'){o.playableAt=press;result.total.playable++;break}
           }
         }
       }
       series.push(o)
     }
   }
   const example=bench(model,lane,{trace:true})
   const row={id:lane.id,example,cases:series.length,success:series.filter(o=>o.impact?.[0]===lane.bat).length,misses:series.filter(o=>!out&&!o.impact)}
   if(out)row.kickback=bench(model,lane,{trace:true,arm:true})
   else{
     // Find a successful real bat command close to the passive approach.
     const bands=[]
     for(let press=example.hit-48;press<example.hit+165;press+=8){
       const a=bench(model,lane,{press})
       if(a.stroke&&a.outcome==='upfield')bands.push(press)
     }
     assert(bands.length,'No flipper control '+v.name+' '+lane.id)
     row.times=bands
     row.played=bench(model,lane,{press:bands[Math.floor(bands.length/2)],trace:true})
   }
   result.lanes.push(row)
 }
 if(v.outlet){
   const route=connect(model,index===2)
   assert(route.deck&&route.port>route.deck&&route.landed>route.port&&route.catch>route.landed&&route.hand===(index===2?1:0))
   const lane=v.lanes.find(l=>l.kind==='extra-feed')
   assert(route.events.some(e=>e.what==='roll524'))
   const drop=route.events.find(e=>e.what==='drop').p[0]
   assert(drop>=lane.centerRange[0]&&drop<=lane.centerRange[1])
   result.route=route
   const owner=new Machine(),wrong=new Ball(v.outlet.port[0],1110,0,8)
   wrong.nativeLayer=2;wrong.inPlay=true;wrong.returnRoute='another route'
   assert.equal(lower.advance(owner,wrong),false)
   // A free ground ball must not use the elevated-only slot.
   const direct=bench(model,{...lane,kind:'inlane',x:v.outlet.port[0]},{speed:6})
   assert(!direct.events.some(e=>e[1]==='roll524'),'Ground ball used upper entrance')
   assert.equal(result.total.raised,54)
 }else{
   assert(!v.objects.some(o=>o.group===524||o.group===104||o.group===103))
 }
 console.log(v.name,JSON.stringify(result.total))
 data.variants.push(result)
}
assert.throws(()=>kit.makeLowerField('extra-right'))
assert.throws(()=>kit.makeLowerField('extra-left',''))
assert.throws(()=>kit.makeLowerField('ordinary-only','ghost'))
assert.throws(()=>kit.makeLowerField('other'))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(data)+'\n')
