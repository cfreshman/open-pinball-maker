// Regenerate the three lower playfields from the bundled numeric reference.
// Use only the model data supplied with this kit. Distances are in board units.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const base=resolve(process.argv[2]||'assets/reference/source')
const {objects}=JSON.parse(readFileSync(resolve(base,'reference/cadet-functional-geometry.json')))
const obj=id=>{const x=objects.find(o=>o.group===id);if(!x)throw Error('Missing '+id);return x}
const get=ids=>ids.map(obj)
const left={hardware:get([285,289,290,317,318,319,320,329,501,505,523,524,525]),kickX:60,extra:true}
const right={hardware:get([291,292,315,316,330,502,507,526,527]),kickX:832,extra:false}
const keep=get([288,301,469,470,500])
const posts=[[234,1203],[235,1331],[306,1381]],cap=[[223,1200],[235,1191],[245,1198],[317,1377],[309,1390],[298,1389],[221,1337]]
const fixed={ballRadius:18,pivots:[[330.6711,1497],[629.3289,1497]],arm:111.86,heel:18.66,tip:11.598,rest:124.96,stroke:55.33,extendMs:40,retractMs:80,
 slingCollision:keep.slice(0,4),postCenters:[posts,posts.map(([x,y])=>[960-x,y])],caps:[cap,cap.map(([x,y])=>[960-x,y])],
 slingResponse:{threshold:.6,boost:10.8,elasticity:.6,smoothness:.95},rubberBoundaryResponse:{elasticity:.5,smoothness:.8}}
const round=x=>Math.round(x*1e6)/1e6
// Reflection reverses polygon winding and one-way edge normals. Reverse the point
// order too, including the one-sided ball guides and outlane gates.
function move(o,dx,flip=false){
 const xy=([x,y])=>[round((flip?960-x:x)+dx),y]
 const n={...o}
 if(o.pts){n.pts=o.pts.map(xy);if(flip)n.pts.reverse()}
 if(o.p)n.p=xy(o.p)
 if(o.exit)n.exit=xy(o.exit)
 return n
}
const min=(g,k)=>Math.min(...g.pts.map(p=>p[k])),max=(g,k)=>Math.max(...g.pts.map(p=>p[k]))
const channels={523:['left','outlane'],524:['left','extra-feed'],525:['left','inlane'],526:['right','inlane'],527:['right','outlane']}
const sw={523:527,524:524,525:526,526:525,527:523,501:502,502:501,505:507,507:505,329:330,330:329,285:291,291:285}
function design(name,shift,reflected){
 const fixtures=keep.map(o=>move(o,shift))
 const all=[...fixtures]
 const seats=[]
 for(const s of [0,1]){
   const leftHand=s===0
   // The ordinary pair each use the original single-return cross-section.
   const set=name==='ordinary-only'?right:(leftHand!==reflected?left:right)
   const flip=leftHand?!set.extra:set.extra
   const transform=x=>round((flip?960-x:x)+shift)
   const kickX=transform(set.kickX)
   for(const raw of set.hardware){
     const o=move(raw,shift,flip)
     if(flip)o.group=sw[raw.group]??(raw.group+10000)
     if(channels[raw.group]){
       const id=o.group,kind=channels[raw.group][1],key=(leftHand?'left':'right')
       const edges=kind==='extra-feed'?[105,151.5]:kind==='outlane'?(set.extra?[29.4,90]:[808.535,855]):(set.extra?[166.5,220.831]:[739.169,793.465])
       const faces=edges.map(transform).sort((a,b)=>a-b)
       const x=round((min(o,0)+max(o,0))/2)
       seats.push({id:key+'-'+kind,side:key,kind,switchId:id,x,faces,width:round(faces[1]-faces[0]),centerRange:[round(faces[0]+18),round(faces[1]-18)],kickX:kind==='outlane'?kickX:null,bat:kind==='outlane'?null:s})
     }
     all.push(o)
   }
 }
 // The plunger, outer cabinet walls and loss threshold stay at their original coordinates.
 all.push(...get([286,287,293,473,499]))
 if(name==='ordinary-only'){
   // Taper the unused shoulder outside each outlane into a solid apron. No phantom
   // extra switch, dead channel, oversized loss lane or intrusion into the shooter.
   const infill={group:1601,type:1000,name:'apron shoulder',layers:[],material:95,kicker:0,shape:'poly',
     pts:[[817.2,1200.378],[817.2,1544.22],[855,1544.22],[855,1064.22]]}
   all.push(infill,{...move(infill,shift*2,true),group:1602})
 }
 let outlet=null
 if(name!=='ordinary-only'){
   const hole=move(obj(104),shift,reflected)
   const rail=obj(103)
   const pts=rail.pts.slice(rail.pts.findIndex(p=>p[1]===1080.843),rail.pts.findIndex(p=>p[1]===1079.236)+1)
   const edge=move({...rail,pts},shift,reflected)
   // Short raised liners constrain the ball *before* it falls through 104.
   // The existing hole radius exceeds the usable center range at ground level.
   for(const [id,lip] of [[1613,[[163.532,1140.319],[150.5,1172.468],[150.5,1228]]],
                           [1614,[[106,1228],[106,1172.303],[90.863,1138.861]]]]){
     all.push(move({group:id,type:1000,material:97,kicker:0,shape:'open-chain',layers:[2],pts:lip},shift,reflected))
   }
   // Keep a free deck ball out of the elevated-only port. Clearance is physical,
   // not a conditional test of the scoring switch.
   all.push(move({group:1615,type:1000,material:95,kicker:0,shape:'poly',layers:[],
     pts:[[96.984,1201.75],[105,1190],[151.5,1190],[159,1201.372],[159,1190],[120,1179],[96.984,1190]]},shift,reflected))
   const x=hole.p[0],side=reflected?'right':'left'
   outlet={side,layer:2,width:36,port:[x,1100,65],hole,edge:{...edge,shape:'open-chain',layers:[2]},exit:[x,hole.p[1],0],switchId:524}
 }
 return {name,shift,axis:round(480+shift),pivots:fixed.pivots.map(([x,y])=>[round(x+shift),y]),
   postCenters:fixed.postCenters.map(ps=>ps.map(([x,y])=>[round(x+shift),y])),caps:fixed.caps.map(ps=>ps.map(([x,y])=>[round(x+shift),y])),
   objects:all,lanes:seats.sort((a,b)=>a.x-b.x),outlet,shooter:901.256,drainY:1639.455}
}
const variants=[design('extra-left',0,false),design('ordinary-only',-37.8,false),design('extra-right',-75.6,true)]
for(const v of variants){
 const ids=v.objects.map(o=>o.group)
 if(new Set(ids).size!==ids.length)throw Error('Duplicate group '+v.name)
}
const header='// Generated from the CC0 functional geometry and Deep Space calibration.\n// Regenerate with scripts/build-lower.mjs. Never hand-edit a single vertex.\n'
const data=Object.fromEntries(variants.map(t=>[t.name,t]))
writeFileSync(resolve(base,'engine/lower-data.mjs'),header+'export const fixedLower='+JSON.stringify(fixed)+'\nexport const layouts='+JSON.stringify(data)+'\n')
