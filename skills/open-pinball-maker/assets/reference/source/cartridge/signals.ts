// Lamp IDs and sprite extents from the Open Cadet table. Map the centers
// back through the source camera at each physical surface height. Original
// fixtures and lens materials are built by orbital-hardware.ts.
import {sourceLights} from './cadet-lamps'
import {innerRing,outerRing} from './space-missions'
import {cadetGeometry} from './layouts/cadet-functional-geometry'
export type State=(m:any,t:number)=>boolean
export type Lamp={key:string,group:number,number:number,x:number,y:number,z:number,tone:string,r:number,on:State,form:string,angle:number}
const cyan='#45d9ff',amber='#ffb12e',mint='#43ecaa',red='#ff4146',gold='#ffde77'
// Lite 2, 3 and 4 are the green, yellow and red wormhole arrows.
// The high-deck inserts share the height of the elevated surface.
const aims:Record<number,[number,number]>={
  2:[290,188],3:[763,973],4:[637,243],19:[747,618],20:[65,468],
  54:[315,787],55:[326,811],56:[334,830],110:[664,637],130:[755,595],
  300:[638,1298],301:[836,1270],302:[762,1270],303:[719,868],
  304:[744,658],305:[784,560],306:[682,372],307:[534,170],
  308:[134,116],309:[308,228],310:[179,331],311:[469,411],312:[55,441],
  313:[157,481],314:[244,757],315:[474,610],316:[85,875],
  317:[334,829],318:[157,838],319:[205,1007],320:[55,1290],
  321:[175,1288],322:[266,1300]
}
function project(px:number,py:number,height:number){
  const A=-.913545,B=.406737,F=3.791398,G=24.675402,D=-400.0007,z=height/60
  const x=(px-183)/D,y=(py-238)/D
  const wy=(y*(A*z+G)-B*z-F)/(A+B*y)
  return [480-x*(A*z-B*wy+G)*60,(wy+14)*60-66.78]
}
export function signalPlan():Lamp[]{
 const list:Lamp[]=[]
 // Heights of overlaid steel, raised deck and cabinet rails. Never
 // leave a seated lens below an opaque mesh at its mapped center.
 const seats:Record<number,number>={23:65,24:65,132:43,133:96,186:86,187:128,190:108,193:115,196:108,182:65}
 for(const [group,n,px,py,w,h] of sourceLights){
   const deck=n>=169&&n<=171||n===316
   const back=n>=185&&n<=194
   const [x,y]=project(px+Math.floor(w/2),py+Math.floor(h/2),deck?64:0)
   const sling=n===84||n===85,fuel=n>=179&&n<=184,slot=n>=8&&n<=10||n>=169&&n<=171
   const rim=outerRing.includes(n),inner=innerRing.includes(n),side=n>=101&&n<=110
   const mission=n>=300,arrow=aims[n],special=n===2||n===3||n===4
   const high=seats[n]??(back?45:deck?65:sling?46:n===77||n===198?66:n===5||n===6||n===7?37:1)
   const size=mission?12.8:rim?7.1:inner?5.4:special?15.2:side?8.3:slot?9:
        n===62?4:back?4.1:n>=67&&n<=69||n>=131&&n<=133?6.4:7.8
   const angle=arrow?Math.atan2(arrow[0]-x,y-arrow[1]):fuel?-.48:0
   const tone=n===4||n===5?red:n===3||n===7?'#ffdc31':n===2||n===6?mint:
       n>=101&&n<=103||n===319?amber:fuel||n===318||n>=70&&n<=72?mint:
       rim?cyan:inner?gold:n>=21&&n<=26||n===304?cyan:mission?amber:
       n===1||n===199||n===200?red:slot?gold:back?cyan:n%3===0?gold:cyan
   const key=inner?'chain'+n:rim?'observation'+n:mission?'aim'+n:back?'staff'+n:'lite'+n
   list.push({key,number:n,group,x,y,z:high,tone,r:size,on:(m,t)=>m.rules.lamp(m,n,t),
     form:arrow?'arrow':slot?'slot':fuel?'strip':side?'diamond':'dot',angle})
 }
 // The seven impact caps are physical bumper assemblies. Their own
 // lamps are independent of the projected playfield inserts.
 const pops=[372,380,388,396,405,413,421]
 pops.forEach((g,j)=>{
    const [x,y]=(cadetGeometry.objects as any[]).find(o=>o.group===g).p
    const high=j>=4,i=high?j-4:j
    list.push({key:'jet'+g,number:0,group:g,x,y,z:high?103:39,tone:high?cyan:gold,r:high?8:11,form:'dot',angle:0,
     on:m=>m.glow((high?'engine':'pop')+i)})
 })
 return list
}
