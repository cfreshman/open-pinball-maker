import {framing} from './illustration.mjs'
import {readFileSync as read,existsSync,realpathSync,statSync,lstatSync} from 'node:fs'
import {resolve,relative,isAbsolute,sep,dirname,extname} from 'node:path'
import assert from 'node:assert/strict'
import {inflateSync,crc32} from 'node:zlib'
import {sha,digest,builtStamps} from './fingerprints.mjs'
import {ideaBrief} from './ideation.mjs'
import {validateReturns,validateBuiltLower} from './return-ledger.mjs'
import {timingChart} from './timing-chart.mjs'
import {checkProvider} from './provider.mjs'
const json=b=>JSON.parse(b.toString('utf8').replace(/^\uFEFF/,''))
export const realText=s=>typeof s==='string'&&s.trim()&&!/^(n\/a|none|ok|pass|todo|yes|\.\.\.|unknown|tbd|placeholder|test)$/i.test(s.trim())
function words(o,keys){for(const k of keys.split(' '))assert(realText(o?.[k]),'Give a specific observation for '+k)}
const hash=s=>sha(JSON.stringify(s))
export function local(root,name,prefix=/^(design|rules|evidence)\//){
 assert(typeof name==='string'&&prefix.test(name)&&!name.includes('\\')&&!name.split('/').some(f=>['','.','..'].includes(f)),'Use an assignment-relative evidence path: '+name)
 const p=resolve(root,name)
 assert(existsSync(p)&&statSync(p).isFile()&&statSync(p).size,'Missing or empty '+name)
 const rel=relative(realpathSync(root),realpathSync(p))
 assert(!rel.startsWith('..'+sep)&&!isAbsolute(rel)&&rel.split(sep).join('/')===name,'No linked or out-of-project evidence')
 return p
}
export function png(bytes){
 assert(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a','Provide an actual PNG capture')
 let at=8,end=false,parts=[],w,h
 while(at+12<=bytes.length){
   const n=bytes.readUInt32BE(at),code=bytes.toString('ascii',at+4,at+8),data=bytes.subarray(at+8,at+8+n)
   assert(at+n+12<=bytes.length&&crc32(bytes.subarray(at+4,at+n+8))===bytes.readUInt32BE(at+n+8),'Invalid PNG chunk')
   if(code==='IHDR'){w=data.readUInt32BE();h=data.readUInt32BE(4)}
   if(code==='IDAT')parts.push(data)
   at+=n+12
   if(code==='IEND'){end=true;break}
 }
 assert(end&&at===bytes.length&&w>1&&h>1&&parts.length,'Incomplete PNG')
 const pixels=inflateSync(Buffer.concat(parts))
 assert(pixels.length>=h,'Incomplete pixel stream')
 return {size:[w,h],pixels:sha(pixels)}
}
export function collect(root,stage,items,spec,passed,source,buildRoot=resolve(root,'project/dist')){
 const saved={},seen=new Set()
 const put=(key,name,kind='record',prefix)=>{
   const p=local(root,name,prefix),b=read(p),ext=extname(p).toLowerCase(),d=sha(b)
   assert(!seen.has(d),'Use distinct evidence for '+key)
   assert(d!==digest(resolve(root,spec.compare)),'Use your own work, not the comparison file')
   seen.add(d)
   const result=saved[key]={name,digest:d}
   if(kind==='capture'||kind==='image'&&ext==='.png'){
     const info=png(b)
     Object.assign(result,info)
   }else if(kind==='image'){
     const s=b.toString()
     assert(ext==='.svg'&&/<svg\b/.test(s)&&/<(image|line|path|polygon|rect|circle|polyline)\b/.test(s)&&/<\/svg>/.test(s),'A diagram must be a physical SVG or PNG')
   }else if(kind==='json'){
     assert(ext==='.json','Use a JSON record for '+key)
     const value=json(b)
     assert(value&&typeof value==='object'&&Object.keys(value).length,'Empty record for '+key)
     return value
   }else{
     assert(['.json','.md','.csv','.txt'].includes(ext)&&!/<svg\b/i.test(b.toString())&&realText(b.toString()),'A written record cannot be a picture: '+key)
     if(ext==='.json')assert(Object.keys(json(b)).length,'Empty JSON data')
   }
   return result
 }
 const trace=(d,stamp,chart)=>{
   assert(d?.version===1&&d.source?.[stamp]===source[stamp],'Rerun play-trace.mjs for the current '+stamp+' source')
   assert(Array.isArray(d.credits)&&d.credits.some(g=>g.kind==='ordinary-credit'&&g.controls?.some(c=>c.action==='plunge')&&Array.isArray(g.contacts)&&Array.isArray(g.returns)&&Array.isArray(g.events)&&typeof g.complete==='boolean'),'Record ordinary real-launch credits, contacts and returns')
   assert(Array.isArray(d.sweeps)&&d.sweeps.every(s=>s.kind==='artificial reconstructed or supplied feed'),'Keep timing sweeps separate from ordinary credits')
   assert(d.method?.targets&&typeof d.method.targets==='object'&&Object.keys(d.method.targets).length,'Map the required physical target IDs using --targets')
   assert(Array.isArray(d.targetCoverage)&&d.targetCoverage.length===new Set(Object.values(d.method.targets)).size,'Report required target reachability (including unreachable)')
   assert(d.targetCoverage.every(q=>q.ordinary>0||q.observedSweep>0),'Required target not yet reached from ordinary play or its observed feed; inspect chart and rework')
   assert(read(local(root,chart),'utf8')===timingChart(d),'Use the matching generated shot timing chart')
 }
 const base={}
 for(const [k,kind] of Object.entries(spec.evidence))base[k]=put(k,items?.[k],kind)
 const pass=s=>passed.find(x=>x.stage===s)
 const record=(s,k)=>json(read(local(root,pass(s).files[k].name)))
 const list=(a,label)=>{assert(Array.isArray(a)&&a.length,label+' is empty');return a}
 const keyset=(a,label)=>{
   const ids=list(a,label).map(i=>i.id)
   assert(ids.every(k=>typeof k==='string'&&/^[a-z0-9][a-z0-9_-]*$/.test(k))&&new Set(ids).size===ids.length,'Unique IDs required for '+label)
   return ids.sort()
 }
 if(stage==='ideation'){
   const proof=json(read(resolve(root,'reviews/pre-idea.json')))
   const meta=json(read(resolve(root,'artwork.json'))),provider=checkProvider(meta)
   const d=base.idea,art=base.generation
   const {title,makerBrief}=json(read(resolve(root,'assignment.json')))
   const brief=ideaBrief(title,d,makerBrief)
   const camera=json(read(resolve(root,'assets/engineering/bases/cameras.json')))[d.template]
   assert(camera.webgl2&&saved.base.digest===camera.sha256,'Input must be the actual matching 3D player-camera render')
   assert.deepEqual(saved.base.size,[1179,2379])
   assert(proof.template===d.template&&proof.base===saved.base.digest&&proof.brief===sha(brief)&&proof.brief===saved.prompt.digest&&proof.idea===saved.idea.digest&&proof.choice===hash(meta),'Changed idea or provider. Run before-idea again')
   words(art,'model receipt inspection physicalReview generatedAt sha256 inputSha256 briefSha256')
   assert(art.provider===provider&&art.inputSha256===proof.base&&art.briefSha256===proof.brief,'Wrong generator, brief or 3D base')
   assert(Date.parse(art.generatedAt)>=Date.parse(proof.at)&&Date.parse(art.generatedAt)<=Date.now()+60000,'Check the early generation time')
   assert(art.sha256===saved.vision.digest&&saved.vision.pixels!==saved.base.pixels&&saved.vision.size[1]>saved.vision.size[0],'Distinct generated portrait required')
 }
 if(stage==='map'){
   const idea=record('ideation','idea')
   const ledger=base.routeLedger
   words(ledger.fromImage,'kept reworked physicalReason discarded densityRepair')
   assert(ledger.fromImage.imageSha256===pass('ideation').files.vision.digest,'Trace this map to the selected early visual study')
   assert(ledger.returnPlans?.proposal?.template===idea.template,'The proposal changed its lower arrangement. Reopen ideation first.')
   for(const zone of ['rear','left','center','right','lower']){
     const z=ledger.regions?.[zone]
     words(z,'reference proposal destinations branches elevations crossings captureReturn aimWindow weakness')
   }
   words(ledger,'openCenter progressDisplay sideSets ordinaryLaunch weakLaunch hardLaunch')
   validateReturns(root,ledger)
   keyset(ledger.assemblies,'planned assemblies')
   for(const a of ledger.assemblies)words(a,'role')
   const sheet=read(local(root,items.comparisonSheet),'utf8')
   assert(sheet.includes('data:image/svg+xml;base64,'+read(resolve(root,'assets/engineering/board.svg')).toString('base64')),'Build the equal-scale sheet with plan-sheet.mjs')
   for(const k of ['barePlan','alternativePlan'])assert(sheet.includes(';base64,'+read(local(root,items[k])).toString('base64')),'Wrong plan in comparison sheet: '+k)
 }
 if(stage==='whitewood'){
   const data=base.launchData
   validateBuiltLower(record('map','routeLedger').returnPlans.proposal,data.lowerField)
   assert.deepEqual(saved.playerBlockout.size,[1179,2379],'Capture the neutral board at 393 × 793 and 3×')
   assert(data.tables?.length===2&&data.tables[0].name==='Deep Space','Compare both boards')
   assert(data.neutral===saved.playerBlockout.digest&&data.launch===saved.launchPaths.digest,'Use the matching neutral capture and trajectory plot')
   assert(data.source===source.whitewood,'Rebuild the whitewood and rerun compare.mjs')
   for(const table of data.tables)for(const p of [1,.5,.3]){
     const group=list(table.trials,'launch trials').filter(t=>t.power===p)
     assert(new Set(group.map(t=>t.spring)).size>=3&&group.every(t=>t.elapsed>0&&t.track?.length>1&&t.track.every(v=>v.length===3&&v.every(Number.isFinite))),'Missing launch trajectories')
   }
   for(const k of ['left','right'])words(base.flipperTrials[k],'feed success miss window recovery')
   words(base.flipperTrials,'overUnder ordinaryPlay referenceDifference')
   trace(base.playTrace,'whitewood',items.playChart)
   assert(base.playTrace.sweeps.some(s=>s.variants?.length>=3&&s.variants.every(v=>Array.isArray(v.trials)&&v.trials.length>1)),'Capture a timing sweep with adjacent timings and perturbed feeds')
 }
 if(stage==='rules'){
   const d=base.decisionReplays
   words(d,'start')
   for(const k of ['a','b'])words(d[k],'input contact return consequence')
   assert(d.a.input!==d.b.input&&d.a.consequence!==d.b.consequence,'Compare genuinely different inputs and consequences')
   list(base.wholeGames,'ordinary credits').forEach(g=>words(g,'input observed reached missed'))
   trace(base.creditTrace,'rules',items.creditChart)
 }
 if(stage==='concept'){
   const meta=json(read(resolve(root,'artwork.json'))),provider=checkProvider(meta)
   const proof=json(read(resolve(root,'reviews/pre-art.json')))
   assert(proof.rules===pass('rules').source&&proof.blockout===pass('whitewood').files.playerBlockout.digest&&proof.choice===hash(meta)&&proof.review===pass('rules').at,'Run before-art on the current game and approved tool first')
   const art=base.artDirection
   assert.deepEqual(art.illustration,record('map','routeLedger').returnPlans.proposal.illustration,'The illustration moved off its approved center')
   words(art,'registration quietCenter circularImage labelAudit hardwareScale selectionReason revision')
   const ids=keyset(art.concepts,'full-board concepts')
   assert(ids.length>=2&&ids.includes(art.selected),'Compare multiple independent concepts and choose one')
   const receipts=new Set([record('ideation','generation').receipt]),pixels=new Set([pass('ideation').files.vision.pixels,pass('whitewood').files.playerBlockout.pixels])
   const take=(r,key,input,print=false)=>{
     words(r,'provider model receipt generatedAt output inputSha256 sha256 inspection')
     assert(r.provider===provider&&r.inputSha256===input,'Wrong provider or source image for '+key)
     assert(Number.isFinite(Date.parse(r.generatedAt))&&Date.parse(r.generatedAt)>=Date.parse(proof.at)&&Date.parse(r.generatedAt)<=Date.now()+60000,'Check generation time for '+key)
     assert(!receipts.has(r.receipt),'Reused receipt');receipts.add(r.receipt)
     const f=put(key,r.output,'capture',print?/^project\/cartridge\/assets\//:undefined)
     assert(f.digest===r.sha256&&!pixels.has(f.pixels),'Duplicate or mismatched image for '+key);pixels.add(f.pixels)
     assert(f.size[1]>f.size[0],'Use a full-board portrait image')
   }
   const brief=read(local(root,items.brief),'utf8')
   const roster=record('map','routeLedger').assemblies
   assert(saved.brief.name.match(/\.(?:md|txt)$/i),'Provide a written behavioral brief')
   for(const term of ['photorealistic','launch','return','clearance','lamp','material'])assert(brief.toLowerCase().includes(term),'Brief is missing '+term)
   for(const a of roster)assert(brief.includes(a.id),'Explain behavior and clearance for '+a.id+' in the brief')
   words(art,'briefSha256')
   assert(art.briefSha256===saved.brief.digest,'Brief has changed')
   const directions=new Set(),prompts=new Set()
   for(const c of art.concepts){
     words(c,'composition decision directionPrompt physicalReview')
     assert(c.decision===(c.id===art.selected?'select':'reject'),'Record each concept decision')
     const k=c.composition.trim().toLowerCase()
     const prompt=c.directionPrompt.toLowerCase().trim()
     assert(!prompts.has(prompt),'Describe an independent art direction');prompts.add(prompt)
     assert(!directions.has(k),'Compare different compositions');directions.add(k)
     take(c,'concept-'+c.id,proof.blockout)
   }
   const chosen=art.concepts.find(c=>c.id===art.selected)
   words(art.print,'prompt')
   assert(Date.parse(art.print.generatedAt)>=Date.parse(chosen.generatedAt),'Choose the concept before producing the print')
   take(art.print,'productionPrint',saved['concept-'+art.selected].digest,true)
   const circle=art.circle
   assert(circle&&['generated','supplied'].includes(circle.origin),'Provide a separate circle illustration')
   words(circle,'output sha256 inspection')
   const round=put('circle',circle.output,'capture',/^project\/cartridge\/assets\/art\//)
   assert(round.size[0]===round.size[1]&&round.digest===circle.sha256&&!pixels.has(round.pixels),'Use a distinct square circle file and its actual hash')
   if(circle.origin==='generated'){
     words(circle,'provider model receipt generatedAt prompt')
     assert(circle.provider===provider&&!receipts.has(circle.receipt),'Use the chosen provider and a separate generation for the circle')
     assert(circle.prompt.includes(framing),'Keep the exact circle prompt')
     assert(Date.parse(circle.generatedAt)>=Date.parse(proof.at)&&Date.parse(circle.generatedAt)<=Date.now()+60000,'Check circle generation time')
   }else words(circle,'source')
   assert(art.print.separateCenter===true,'Inspect the blank registration area and separate center layer')
   for(const k of ['noHardware','noLamps','noPerspective','noCastShadows'])assert(art.print[k]===true,'Inspect the unlit print: '+k)
   assert.deepEqual(keyset(base.inventory.assemblies,'inventory'),keyset(roster,'planned assemblies'),'Cover every planned major assembly')
   for(const a of base.inventory.assemblies){
     words(a,'silhouette materials construction mounting action clearance')
     assert(a.footprint?.length===4&&a.footprint.every(Number.isFinite)&&a.ball?.length===3&&a.ball.every(Number.isFinite)&&a.span>0&&a.height>0,'Define footprint, framing and ball marker for '+a.id)
   }
 }
 if(stage==='craft'){
   const inventory=record('concept','inventory').assemblies
   const ids=keyset(inventory,'inventory')
   const models=new Set()
   const reviews=base.assemblyReviews.assemblies
   assert.deepEqual(keyset(reviews,'assembly reviews'),ids,'Review every assembly on the inventory')
   for(const review of reviews){
     const id=review.id,spec=inventory.find(a=>a.id===id)
     words(review,'silhouette construction mounting materials clearance contact occlusion interaction composition before after objection revision retest')
     assert(review.verdict==='pass','Fix the rejected assembly '+id)
     const states={}
     for(const revision of ['before','after']){
       const prefix=id+'-'+revision
       const report=put(prefix+'-report',review[revision],'json')
       assert(report.id===id&&report.definition===hash(spec),'Wrong assembly or camera setup: '+id)
       assert.deepEqual(report.registered,ids,'Rendered IDs differ from inventory')
       assert.deepEqual(report.viewport,[393,793,3])
       for(const key of ['ball','footprint','height','span'])assert.deepEqual(report[key],spec[key],'Changed scale or fixture for '+id)
       assert(report.geometry?.triangles>0&&report.geometry.meshes>0,'Render real geometry for '+id)
       for(const dir of ['front','side','oblique'])assert(report.geometry.fit?.[dir]>0&&report.geometry.fit[dir]<=1,'Reframe clipped '+dir+' for '+id)
       if(revision==='after'){
         assert(report.source===source.craft,'Re-render the current build for '+id)
         assert(report.print===pass('concept').files.productionPrint.digest,'Print is not the selected asset for '+id)
       }
       const views={}
       for(const lighting of ['off','on']){
         for(const view of ['front','side','oblique','board-bare','board-print','player-bare','player-print']){
           const name=view+'-'+lighting,entry=report.files?.[name]
           assert(entry?.sha256&&entry?.size,'Missing '+name+' for '+id)
           const rel=dirname(review[revision]).split(sep).join('/')+'/'+name+'.png'
           const p=local(root,rel)
           const data=read(p)
           assert(sha(data)===entry.sha256,'Altered capture '+rel)
           const info=png(data)
           assert.deepEqual(info.size,entry.size)
           const [x,y,w,h]=report.crop||[]
           assert(x>=0&&y>=0&&x+w<=1179&&y+h<=2227&&w>0&&h>0,'Invalid native crop '+id)
           assert.deepEqual(info.size,view.startsWith('board')?[1179,2379]:view.startsWith('player')?[w,h]:[800,800])
           saved[prefix+'-'+name]={name:rel,digest:entry.sha256}
           views[name]=info.pixels
         }
       }
       assert(new Set(['front-on','side-on','oblique-on'].map(k=>views[k])).size===3,'Missing distinct assembly views')
       assert(views['board-bare-on']!==views['board-print-on'],'Print registration missing')
       assert(views['board-print-on']!==views['board-print-off'],'No change in scene lighting')
       states[revision]={views,source:report.source,crop:report.crop}
     }
     assert(!models.has(states.after.views['oblique-on']),'Duplicate assembly render. Inspect ID mapping.')
     models.add(states.after.views['oblique-on'])
     assert.deepEqual(states.before.crop,states.after.crop,'Keep the player camera fixed')
     assert(states.before.source!==states.after.source,'Repeat the assembly after revising it')
     for(const group of [['front','side','oblique'],['player-print','player-bare']]){
       assert(group.some(v=>['off','on'].some(a=>states.before.views[v+'-'+a]!==states.after.views[v+'-'+a])),'No visible assembly revision for '+id)
     }
   }
 }
 if(stage==='release'){
   assert.deepEqual(base.phone.size,[1179,2379])
   assert.deepEqual(base.desktop.size,[1920,1080],'Capture the desktop at 1920 x 1080')
   const receipt=base.captureReceipt
   assert(receipt?.version===1&&receipt.tool==='check-view'&&Number.isFinite(Date.parse(receipt.createdAt)),'Run check-view.mjs into a fresh evidence directory')
   assert(receipt.source===source.release,'Capture source differs; rerun check-view.mjs')
   assert.deepEqual(receipt.build,builtStamps(buildRoot),'Capture build differs; rebuild and rerun check-view.mjs')
   const expected=[];for(const fallback of [false,true])for(const reducedMotion of ['reduce','no-preference'])for(const viewport of [[393,793,3],[1366,900,1],[1920,1080,1]])expected.push({fallback,reducedMotion,viewport})
   assert.deepEqual(receipt.cases,expected,'Incomplete check-view capture cases')
   for(const key of ['phone','desktop']){
     assert(receipt.views?.[key]?.file===key+'.png'&&receipt.views[key].sha256===saved[key].digest,'Capture image differs: '+key)
     assert(items[key]===dirname(items.captureReceipt).split(sep).join('/')+'/'+key+'.png','Select the images from the matching check-view directory')
   }
   words(base.playthrough,'credit launch decision miss recovery end replay')
   words(base.checks,'touch keyboard audio pause seats rendering motion limitations')
 }
 return saved
}
