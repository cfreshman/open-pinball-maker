// Shared reference lower mechanism, and plan-specific return connectivity checks.
import {illustrationFor} from './illustration.mjs'
import {layouts} from '../assets/reference/source/engine/lower-data.mjs'
import {readFileSync as read} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
export function referenceLower(root){
 const {physical}=JSON.parse(read(resolve(root,'assets/reference/source/reference/deep-space.json'),'utf8'))
 const ids=[288,301,469,470]
 const slingCollision=ids.map(id=>physical.objects.find(o=>o.group===id))
 assert(slingCollision.every(o=>o?.shape==='poly'))
 const leftPosts=[[234,1203],[235,1331],[306,1381]],leftCap=[[223,1200],[235,1191],[245,1198],[317,1377],[309,1390],[298,1389],[221,1337]]
 const mirror=ps=>ps.map(([x,y])=>[960-x,y])
 return {ballRadius:18,pivots:[[330.6711,1497],[629.3289,1497]],arm:111.86,heel:18.66,tip:11.598,rest:124.96,stroke:55.33,extendMs:40,retractMs:80,
  slingCollision,postCenters:[leftPosts,mirror(leftPosts)],caps:[leftCap,mirror(leftCap)],slingResponse:{threshold:.6,boost:10.8,elasticity:.6,smoothness:.95},rubberBoundaryResponse:{elasticity:.5,smoothness:.8}}
}
const text=v=>typeof v==='string'&&v.trim()&&!/^(none|unknown|n\/a|todo|test|placeholder)$/i.test(v.trim())
const xyz=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)
const key=p=>JSON.stringify(p)
export function makePlan(template='ordinary-only'){
 const v=layouts[template]
 assert(v?.lanes,'Choose ordinary-only, extra-left or extra-right')
 return {template,illustration:illustrationFor(v),axis:v.axis,pivots:v.pivots,lanes:v.lanes.map(l=>{
   const extra=l.kind==='extra-feed',lost=l.kind==='outlane'
   const mouth=extra?v.outlet.port:[l.x,1201,0]
   const exit=lost?[v.axis,1639.455,0]:[v.pivots[l.bat][0],1497,0]
   return {id:l.id,side:l.side,kind:l.kind,switchId:l.switchId,mouth,exit,
      source:extra?{id:'',kind:'raised-deck',description:''}:{id:l.id+'-approach',kind:'open-deck',description:'Open playfield above the '+l.side+' '+l.kind},
      upstream:extra?[mouth]:[[l.x,1160,0],mouth],direction:'toward the apron',
      destination:lost?'drain':l.side+'-flipper',clearWidth:l.width,
      boundaries:l.faces.map((x,i)=>({id:'x'+x,role:(i?'right':'left')+' throat face'})),
      reason:extra?'':lost?'Penalty path outside the return guide':'Open rolling approach to the bat',
      outcome:extra?'':lost?'Drain unless recovery was earned':'Feed the '+l.side+' flipper'}
 }) }
}
export function validateBuiltLower(plan,observed){
 const v=layouts[plan.template]
 assert(observed&&observed.template===plan.template,'The built lower field must use the approved template')
 assert.deepEqual(observed.pivots,v.pivots,'Bat centers disagree with the approved lower field')
 const feed=plan.lanes.find(l=>l.kind==='extra-feed')
 assert.equal(observed.supplier??null,feed?.source.id??null,'The built feed must use its declared source')
}
export function validateReturns(root,ledger){
 assert.deepEqual(ledger.fixedLower,referenceLower(root),'Use exact Deep Space lower flipper/slingshot geometry, not an approximate triangle or copied return rails. Run node scripts/return-ledger.mjs')
 for(const name of ['proposal','alternative']){
   const plan=ledger.returnPlans?.[name],lanes=plan?.lanes
   assert(Array.isArray(lanes)&&lanes.length,'Trace actual returns for '+name)
   const ids=new Set(),mouths=new Set()
   for(const l of lanes){
     const label=name+' / '+l.id
     assert(text(l.id)&&!ids.has(l.id),'Unique lane ID: '+label);ids.add(l.id)
     assert(['left','right'].includes(l.side)&&['inlane','outlane','extra-feed'].includes(l.kind),'Name side and kind (inlane, outlane, extra-feed): '+label)
     assert(xyz(l.mouth)&&xyz(l.exit)&&key(l.mouth)!==key(l.exit)&&!mouths.has(key(l.mouth)),'Distinct entry and exit coordinates: '+label);mouths.add(key(l.mouth))
     assert(l.upstream?.length>=2&&l.upstream.every(xyz)&&key(l.upstream.at(-1))===key(l.mouth)&&key(l.upstream[0])!==key(l.mouth),'Connect actual upstream XYZ path to lane mouth: '+label)
     assert(text(l.source?.id)&&text(l.source.description)&&['open-deck','ramp','raised-deck','wireform','mechanism','kickout'].includes(l.source.kind),'Identify actual originating route or mechanism: '+label)
     assert(text(l.direction)&&text(l.reason)&&text(l.outcome),'Explain entry direction, lane purpose and expected outcome: '+label)
     assert(Number.isFinite(l.clearWidth)&&l.clearWidth>=36,'A 36-unit ball must physically clear the narrowest usable mouth: '+label)
     assert(Array.isArray(l.boundaries)&&l.boundaries.length>=2&&l.boundaries.every(b=>text(b.id)&&text(b.role)),'Identify real boundary rails/walls and what each contains: '+label)
     if(l.kind==='inlane')assert(l.destination===l.side+'-flipper','An ordinary inlane must feed its flipper: '+label)
     if(l.kind==='outlane')assert(['drain','recovery'].includes(l.destination),'An outlane must have a real loss or recovery outcome: '+label)
     if(l.kind==='extra-feed'){
       assert(['left-flipper','right-flipper'].includes(l.destination),'An extra feed must deliver a playable flipper return: '+label)
       assert(l.source.kind!=='open-deck','Orphan extra intake: show the actual distinct upstream ramp/deck/mechanism: '+label)
       assert(!lanes.some(o=>o!==l&&(o.source?.id===l.source.id||key(o.upstream)===key(l.upstream))),'Duplicated extra intake: use a distinct physical source or merge into the ordinary inlane: '+label)
     }
   }
   for(const side of ['left','right'])for(const kind of ['inlane','outlane'])assert(lanes.filter(l=>l.side===side&&l.kind===kind).length===1,'Identify one conventional '+side+' '+kind+'; any additional return is an extra-feed: '+name)

   const expected=makePlan(plan.template)
   assert(plan.template&&plan.axis===expected.axis,'Use the template centerline for '+name)
   assert.deepEqual(plan.illustration,expected.illustration,'Center the illustration above the actual flipper midpoint')
   assert.deepEqual(plan.pivots,expected.pivots,'Keep both pivots on the same translated assembly')
   assert.equal(lanes.length,expected.lanes.length,'No orphan intakes or missing return lanes')
   for(const a of expected.lanes){
     const l=lanes.find(o=>o.id===a.id)
     assert(l&&a.kind===l.kind&&a.side===l.side&&a.switchId===l.switchId,'Use the exact template lane and switch IDs')
     assert.deepEqual(l.mouth,a.mouth,'Align each lane with its actual inlet')
     assert.deepEqual(l.exit,a.exit,'Do not move one bat separately')
     assert.equal(l.clearWidth,a.clearWidth,'Use the actual mouth width')
     if(a.kind==='extra-feed'){
       assert(l.destination===a.destination,'Extra route must feed its own flipper')
       assert(l.upstream.some(([x,y,z])=>y<l.mouth[1]&&z>=36),'The extra return must arrive above the deck')
       assert(l.upstream.every(([x,y,z])=>x>=0&&x<=960&&y>=-144&&y<=1660&&z>=0),'Return path outside the board')
     }
   }
 }
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=fileURLToPath(new URL('../',import.meta.url))
 console.log(JSON.stringify({fixedLower:referenceLower(root),returnPlans:{proposal:makePlan(process.argv[2]),alternative:makePlan(process.argv[3])}},null,2))
}
