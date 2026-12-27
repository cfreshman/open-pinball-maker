// Deterministic play diagnostics using the existing cartridge and Machine, not an alternate physics engine.
import assert from 'node:assert/strict'
import {resolve,join,dirname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {timingChart} from './timing-chart.mjs'
import {stamps,builtStamps} from './fingerprints.mjs'
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(k);if(i<0)return d;assert(args[i+1],'Missing '+k);return args.splice(i,2)[1]}
const project=resolve(opt('--project','project')),out=resolve(opt('--out','evidence/play-trace.json'))
const seeds=opt('--seeds','44423,52614').split(',').map(Number),horizon=+opt('--credit-ms','180000'),step=+opt('--step-ms','2'),maxFeeds=+opt('--feeds-per-side','3')
const targetsFile=opt('--targets',''),fixturesFile=opt('--fixtures','')
const fixturePath=fixturesFile?resolve(fixturesFile):null
assert(!args.length&&seeds.length&&seeds.every(Number.isSafeInteger)&&horizon>=1000&&Number.isInteger(horizon)&&step>=1&&Number.isInteger(step)&&maxFeeds>=0&&Number.isInteger(maxFeeds),'Use --project, --out, --seeds, --credit-ms, --step-ms, --feeds-per-side, --targets or --fixtures')
assert(out.endsWith('.json')&&!existsSync(out)&&!existsSync(out.replace(/\.json$/,'-timing.svg')),'Choose a new .json trace filename')
const source=stamps(project),build=builtStamps(join(project,'dist'))
const targets=targetsFile?JSON.parse(readFileSync(targetsFile,'utf8')):null
process.chdir(project)
const {Machine,Ball,board,arm,batY,rest,R}=await import(pathToFileURL(join(project,'test/agency-model.mjs')))
const round=(n)=>Math.round(n*100)/100
const point=b=>b?{x:round(b.p.x),y:round(b.p.y),z:round(b.p.z),vx:round(b.v.x),vy:round(b.v.y),mode:b.mode,layer:b.nativeLayer}:null
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
const pivots=new Machine().bats.slice(0,2).map(f=>f.x)
const axis=(pivots[0]+pivots[1])/2
const sideFor=b=>b.p.x<axis?0:1
const along=(b,s)=>s?pivots[1]-b.p.x:b.p.x-pivots[0]
const cue=b=>b.mode==='deck'&&b.inPlay&&b.nativeLayer===0&&b.lift<R&&b.v.y>.5&&b.p.y>batY-220&&b.p.y<batY-30&&Math.abs(along(b,sideFor(b)))<arm+R*2
const body=(m,b)=>({t:m.time,round:m.round,ball:point(b),score:m.score})
const nearest=m=>m.balls.filter(b=>b.mode!=='gone').sort((a,b)=>Math.abs(a.p.y-batY)-Math.abs(b.p.y-batY))[0]
function observe(m){
 const events=[],contacts=[],controls=[],returns=[],track=[],recent=new Map(),lastContact=new Map(),returned=new Set()
 const add=(type,key,b)=>{const id=type+':'+key;if(m.time-(recent.get(id)??-1000)<70)return;recent.set(id,m.time);events.push({...body(m,b),type,key})}
 const impact=m.cadetImpact.bind(m)
 m.cadetImpact=(f,b,gain)=>{impact(f,b,gain);const contact={...body(m,b),side:f.index,gain:round(gain),powered:gain>4};contacts.push(contact);if(contact.powered){lastContact.set(b.id,contact);returned.delete(b.id)}}
 const flash=m.flash.bind(m);m.flash=(key,n)=>{flash(key,n);if(!['rubber','knock','launch','nudge'].includes(key))add('flash',key,nearest(m))}
 if(typeof m.rules.event==='function'){const event=m.rules.event.bind(m.rules);m.rules.event=(mm,key,...rest)=>{const result=event(mm,key,...rest);add('rule',key,nearest(m));return result}}
 m.effect=(key)=>add('effect',key,nearest(m))
 const press=(i,on)=>{controls.push({t:m.time,action:on?'down':'up',side:i});m.setButton(i,on)}
 const launch=power=>{controls.push({t:m.time,action:'plunge',power});m.drag(power);m.launch()}
 const sample=()=>{if(m.time%32===0)track.push({t:m.time,balls:m.balls.map(point)})
   for(const b of m.balls){const previous=lastContact.get(b.id);if(previous&&m.time-previous.t>120&&!returned.has(b.id)&&cue(b)){returned.add(b.id);returns.push({...body(m,b),shotAt:previous.t,side:sideFor(b)})}}
 }
 return {events,contacts,controls,returns,track,press,launch,sample}
}
const summary=o=>({events:o.events,contacts:o.contacts,controls:o.controls,returns:o.returns,track:o.track})
function credit(seed,power){
 const m=new Machine(),o=observe(m),pseudorandom=rng(seed^0x3d1b),feeds=[],lastCue=new Map(),pending=[null,null],up=[0,0],had=[false,false],decisions=[]
 m.random=rng(seed);let launchAt=null
 for(let t=0;t<horizon&&!m.gameOver;t++){
   if(m.ready){launchAt??=t+650;if(t>=launchAt){o.launch(power);launchAt=null}}else launchAt=null
   for(const i of [0,1]){
     if(had[i]&&m.time>=up[i]){o.press(i,false);had[i]=false}
     if(pending[i]!==null&&m.time>=pending[i]&&!m.ready&&!had[i]){o.press(i,true);had[i]=true;up[i]=m.time+95;pending[i]=null}
   }
   // Observe at 60-ish display cadence, not every physics tick; no nudges or injected state.
   if(t%16===0)for(const b of m.balls){
     if(!cue(b))continue
     const side=sideFor(b),x=along(b,side)
     const targetY=batY+Math.max(0,x)*Math.tan((rest-90)*Math.PI/180)-R-15
     const approach=(targetY-b.p.y)/Math.max(.1,b.v.y*.1)
     if(m.time-(lastCue.get(b.id)??-1000)>300){lastCue.set(b.id,m.time);feeds.push({seed,power,t:m.time,round:m.round,side,...point(b),origin:'observed ordinary credit (state reconstructed only for timing sweep)'})}
     if(!m.ready&&!had[side]&&pending[side]===null&&approach<=45&&approach>=-30){
       const delay=Math.round(15+pseudorandom()*14);pending[side]=t+delay
       decisions.push({t,side,delay,estimateMs:round(approach),ball:point(b)})
     }
   }
   m.step();o.sample()
 }
 return {kind:'ordinary-credit',seed,power,complete:m.gameOver,stop:m.gameOver?'game over':'observation limit (not a complete credit)',elapsed:m.time,round:m.round,score:m.score,decisions,feeds,...summary(o)}
}
function targetOf(e){const k=e.type+':'+e.key;return targets?targets[k]??null:e.type==='rule'||e.type==='flash'&&!/^(?:return|lane|skill|sling|pop|engine|target|native)\d*$/.test(e.key)?k:null}
function trial(feed,pressAt,delta=0){
 const m=new Machine(),o=observe(m),b=new Ball(feed.x+delta,feed.y,feed.vx,feed.vy)
 m.balls=[b];b.inPlay=true;m.started=true;m.random=rng(feed.seed??42);if(typeof m.rules.deploy==='function')m.rules.deploy(m)
 let stop='observation limit',pressPosition=null
 for(let t=0;t<6500;t++){
   if(t===pressAt){pressPosition=round(along(b,feed.side)/(2*R));o.press(feed.side,true)}
   if(t===pressAt+95)o.press(feed.side,false)
   m.step();o.sample()
   if(!m.balls.includes(b)||b.mode==='gone'){stop='drain';break}
   if(o.returns.length){stop='lower return / next decision';break}
   if(b.mode==='lane'){stop='shooter return';break}
 }
 const first=o.contacts.find(c=>c.powered)
 const hits=first?o.events.filter(e=>e.t>=first.t).map(e=>({t:e.t,target:targetOf(e),key:e.key,type:e.type})).filter(e=>e.target):[]
 let destination=hits[0]?.target??null
 return {pressAt,pressPosition,delta,contact:first??null,destination,hits,stop,elapsed:m.time,return:o.returns[0]??null,final:point(b),events:o.events,controls:o.controls,track:o.track}
}
function windows(rows){
 const groups=[]
 for(const r of rows){if(!r.contact||!r.destination)continue;const old=groups.at(-1)
   if(old?.target===r.destination&&r.pressAt===old.end+step){old.end=r.pressAt;old.samples++;old.returned+=Number(!!r.return)}
   else groups.push({target:r.destination,start:r.pressAt,end:r.pressAt,samples:1,returned:Number(!!r.return)})
 }
 return groups.map(g=>({...g,sampledWidthMs:g.end-g.start,stepMs:step}))
}
const credits=[]
for(const seed of seeds)for(const power of [.3,.5,1]){const c=credit(seed,power);credits.push(c);console.log('credit',seed,power,c.stop,c.elapsed,'contacts',c.contacts.length,'returns',c.returns.length)}
const all=credits.flatMap(c=>c.feeds),selected=[]
for(const side of [0,1]){
 const ordered=all.filter(f=>f.side===side).sort((a,b)=>Math.hypot(a.vx,a.vy)-Math.hypot(b.vx,b.vy)),unique=[]
 for(const f of ordered)if(!unique.some(g=>Math.hypot(g.x-f.x,g.y-f.y)<R&&Math.abs(g.vy-f.vy)<2))unique.push(f)
 for(let i=0;i<Math.min(maxFeeds,unique.length);i++)selected.push(unique[Math.round(i*(unique.length-1)/Math.max(1,Math.min(maxFeeds,unique.length)-1))])
}
if(fixturesFile)for(const f of JSON.parse(readFileSync(fixturePath,'utf8'))){assert([0,1].includes(f.side)&&['x','y','vx','vy'].every(k=>Number.isFinite(f[k])),'Invalid fixture');selected.push({...f,origin:'artificial designer fixture, not an observed feed'})}
const sweeps=[]
for(const feed of selected){
 const approx=Math.max(0,(batY-feed.y)/Math.max(.15,feed.vy*.1)),start=Math.max(0,Math.floor((approx-260)/step)*step),end=Math.ceil((approx+180)/step)*step
 const variants=[]
 for(const delta of [0,-R*.2,R*.2]){
   const rows=[];for(let at=start;at<=end;at+=step)rows.push(trial(feed,at,delta))
   variants.push({delta,windows:windows(rows),trials:rows})
 }
 const common=variants[0].trials.filter((r,i)=>r.destination&&r.contact&&variants.every(v=>v.trials[i].destination===r.destination&&v.trials[i].contact))
 sweeps.push({kind:'artificial reconstructed or supplied feed',feed,start,end,step,variants,commonWindows:windows(common)})
 console.log('sweep',feed.side,feed.origin,variants[0].windows.length,'nominal intervals')
}
assert.deepEqual(stamps(project),source,'Source changed during trace')
assert.deepEqual(builtStamps(join(project,'dist')),build,'Build changed during trace')
mkdirSync(dirname(out),{recursive:true})
const targetCoverage=targets?[...new Set(Object.values(targets))].map(target=>{
 const ordinary=credits.flatMap(g=>g.events.filter(e=>targetOf(e)===target));
 const ordinaryAfterContact=credits.reduce((n,g)=>n+g.events.filter(e=>targetOf(e)===target&&g.contacts.some(c=>c.powered&&c.round===e.round&&c.t<=e.t&&e.t-c.t<=6500)).length,0)
 const count=fixture=>sweeps.filter(s=>s.feed.origin.startsWith('artificial')===fixture).flatMap(s=>s.variants.flatMap(v=>v.trials)).filter(t=>t.destination===target).length
 return {target,ordinary:ordinary.length,ordinaryAfterContact,observedSweep:count(false),fixtureSweep:count(true)}
}):[]
const report={version:1,source,build,board:board.slug,method:{ordinary:'real Machine serve, drag/launch, 16ms observation, reproducible delayed buttons, no injected balls or nudges',sweep:'artificial fresh Machine and Ball reconstructed from ordinary approach or explicit fixture; no claim of live progression; ±0.2 ball-radius x perturbation, 95ms hold, sampled intervals not continuous proof',targets:targets??'raw rule/selected flash cues, not a verified destination taxonomy; supply --targets to name actual physical choices',horizon,step,seeds,pivots,axis,ballDiameter:2*R},credits,sweeps,targetCoverage}
writeFileSync(out,JSON.stringify(report)+'\n',{flag:'wx'})
writeFileSync(out.replace(/\.json$/,'-timing.svg'),timingChart(report),{flag:'wx'})
console.log('Saved',out,'; inspect events, paths and failed/competing timing bands; no automatic quality verdict.')
