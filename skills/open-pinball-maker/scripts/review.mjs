// A local review journal. The builder judges the game. Code checks order and evidence.
import {readFileSync as read,writeFileSync as write,existsSync as exists,mkdirSync as mkdir,readdirSync as files,realpathSync,statSync,unlinkSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,resolve,relative,isAbsolute,sep} from 'node:path'
import {createHash} from 'node:crypto'
const root=realpathSync(dirname(fileURLToPath(import.meta.url))+'/..')
const stages={
 map:{
  compare:'assets/engineering/physical-map.png',
  evidence:{barePlan:'image',alternativePlan:'image',comparisonSheet:'image',routeLedger:'record'},
  prompts:{
   physicalDepth:'Where do live routes branch, cross, change height, affect each other or rejoin? Compare the same zones on the reference plan.',
   bypass:'Trace soft, medium and full launches to first flipper contact. Which parts can a ball completely bypass?',
   deadSpace:'Locate the largest bare or passive region in ball diameters. What physical decision does the open space support?',
   alternatives:'Compare the competing layouts and name the concrete weakness of the rejected one.'
  }
 },
 whitewood:{
  compare:'assets/process/03-real-player-blockout.png',
  evidence:{playerBlockout:'image',launchPaths:'image',launchData:'record',flipperTrials:'record'},
  prompts:{
   ordinaryLaunch:'Do strong launches sail around the perimeter? Compare paths before the first bat across actual spring variations.',
   returnGame:'Trace a deliberate shot from each hand through a mechanism to its next playable return. Where do weak shots and misses go?',
   trouble:'Which required shot has the worst practical timing or visibility? Check on a display-rate input grid.',
   coverage:'Which planned regions see no play? Reconcile the observed trajectories with the approved map.'
  }
 },
 rules:{
  compare:'assets/reference/source/reference/MISSIONS.md',
  evidence:{decisionReplays:'record',wholeGames:'record',liveObjective:'image'},
  prompts:{
   decisions:'From one attainable situation, which two player decisions create different future opportunities?',
   repetition:'Can one safe shot, an automatic feed or a single repeated loop solve most of the game? Try it.',
   progression:'Which opportunities occur early, in sustained play and late? Which were only reached by injecting switches or feeds?',
   signals:'Show an intended shot and an adjacent miss. Which ball movements, lamps, sounds and scores tell the difference?'
  }
 },
 craft:{
  compare:'assets/player/phone-css.png',
  evidence:{unprinted:'image',finished:'image',detail:'image'},
  prompts:{
   silhouette:'Hide the print and display. Which physical forms still express the title and affect play?',
   comparison:'Compare both real player frames at native size. Where is the build visibly weaker in composition, manufactured detail, depth or readability?',
   clearance:'Inspect the hero mechanism in motion and a ball under, over and behind hardware. What obstructs the next shot?',
   fidelity:'Which promises of the chosen concept survived in the playable object? Show a specific repair or justify a deliberate departure.'
  }
 },
 release:{
  compare:'assets/player/desktop.png',
  evidence:{phone:'image',desktop:'image',playthrough:'record',checks:'record'},
  prompts:{
   firstCredit:'What can a fresh player understand and choose before the first drain? Play a full credit without debugging or injected state.',
   weakestMoment:'Name the point most likely to make someone stop. Compare it directly to the reference and test the competing explanation.',
   systems:'What happened during pause, cancellation, audio, replay, cabinet switching, fallback and both motion settings?',
   limitations:'Which claims remain untested on actual hardware? Separate those from observed defects.'
  }
 }
}
const blockers={
 map:['ordinaryLaunchSkipsPlay','largeUnjustifiedBareZone','mostlyPassivePerimeter','cosmeticDifferencesOnly','noCredibleReturns'],
 whitewood:['commonPlungeBypassesField','unplayableOrTrappedFeed','mandatoryShotOnlyInFixtures','mapAndBallDisagree'],
 rules:['oneRoutineSolvesGame','noMeaningfulPlayerChoice','wrongSwitchEarnsCredit','objectiveUnclear'],
 craft:['printCarriesTheDesign','ballOrDestinationHidden','hardwareHasNoFunction','materialGapAtPlayerSize'],
 release:['unresolvedEarlierObjection','unplayableCreditOrReplay','criticalInputOrStateFailure','materialQualityGap']
}
const order=Object.keys(stages)
const path=(...a)=>resolve(root,...a)
const sha=b=>createHash('sha256').update(b).digest('hex')
const json=f=>JSON.parse(read(f,'utf8').replace(/^\uFEFF/,''))
function check(ok,msg){if(!ok)throw Error(msg)}
function inside(f,base=root){
 const r=relative(realpathSync(base),realpathSync(f))
 check(r&&!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep),'Use files inside the assignment')
}
const dir=path('reviews'), draft=path('reviews','draft.json')
const asText=x=>typeof x==='string'&&!!x.trim()&&!/^(todo|tbd|n\/a|\.\.\.|pass|yes|none|unknown|ok)$/i.test(x.trim())
function snapshot(){
 const base=path('project','cartridge')
 const entries=[]
 function scan(d){
   for(const f of files(d,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
     const p=resolve(d,f.name)
     check(!f.isSymbolicLink(),'Remove links in cartridge')
     if(f.isDirectory())scan(p)
     else if(f.isFile())entries.push([relative(base,p).split(sep).join('/'),sha(read(p))])
   }
 }
 if(exists(base)){inside(base);scan(base)}
 return sha(JSON.stringify(entries))
}
function evidence(stage,items){
 const out={}
 for(const [k,kind] of Object.entries(stages[stage].evidence)){
   const name=items?.[k]
   check(typeof name==='string'&&/^(design|rules|evidence)\//.test(name)&&!name.includes('..')&&!name.includes('\\'),'Supply '+k+' under design/, rules/ or evidence/')
   const target=path(name)
   check(exists(target)&&statSync(target).isFile()&&statSync(target).size,'Missing or empty '+name)
   inside(target)
   if(kind==='image')check(/\.(png|jpg|jpeg|webp|svg|avif|pdf)$/i.test(name),'Supply an inspectable image for '+k)
   const digest=sha(read(target))
   check(!Object.values(out).some(i=>i.digest===digest),'Use distinct evidence for '+k)
   check(digest!==sha(read(path(stages[stage].compare))),'Supply your own evidence, not the comparison file')
   out[k]={name,digest}
 }
 return out
}
function validate(item){
 const s=stages[item.stage]
 check(s&&order.includes(item.stage),'Unknown checkpoint')
 check(['pass','rework'].includes(item.verdict),'Choose pass or rework')
 for(const k of ['strongestObjection','comparison','action'])check(asText(item[k]),'Missing '+k)
 if(item.verdict==='rework')return
 check(item.reference===s.compare,'Use the specified Deep Space reference')
 check(asText(item.counterevidence),'Give contrary evidence or choose rework')
 check(Array.isArray(item.unresolved)&&item.unresolved.length===0,'Resolve the blocking findings or choose rework')
 for(const flag of blockers[item.stage])check(item.blockers?.[flag]===false,'Unresolved or unexamined: '+flag+'. Use rework or investigate.')
 const answers=[]
 for(const [key,q] of Object.entries(s.prompts)){
   const a=item.findings?.[key]
   check(asText(a)&&a.trim()!==q,'Missing observation for '+key)
   answers.push(a.trim().toLowerCase())
 }
 check(new Set(answers).size===answers.length,'Address each objection independently')
 check(new Set([item.counterevidence,item.strongestObjection,item.action,item.comparison].map(x=>x.trim().toLowerCase())).size===4,'Give distinct findings')
}
function main(){
 check(exists(path('assignment.json')),'Run in a prepared assignment')
 const [command='status',arg,...words]=process.argv.slice(2)
 check(['status','next','submit','verify','reopen','before-art'].includes(command),'Use status, next, submit, before-art, verify or reopen')
 if(!exists(dir))mkdir(dir)
 inside(dir)
 const reports=files(dir).filter(f=>/^\d+-(map|whitewood|rules|craft|release)\.json$/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b))
 let passed=[],previous={}
 const record=item=>write(resolve(dir,String(reports.length+1).padStart(3,'0')+'-'+item.stage+'.json'),JSON.stringify(item,null,2)+'\n',{flag:'wx'})
 for(const [i,name] of reports.entries()){
   inside(resolve(dir,name),dir)
   const item=json(resolve(dir,name))
   check(parseInt(name)===i+1&&name.endsWith('-'+item.stage+'.json'),'Review sequence is incomplete')
   if(item.verdict==='reopen'){
     check(order.indexOf(item.stage)>=0&&order.indexOf(item.stage)<passed.length,'Invalid reopen')
     passed.length=order.indexOf(item.stage)
   }else{
     check(item.stage===order[passed.length],'Skipped checkpoint')
     validate(item)
     if(item.verdict==='pass')passed.push(item)
   }
   previous[item.stage]=item
 }
 const stage=order[passed.length], spec=stages[stage]
 if(command==='reopen'){
   check(order.indexOf(arg)>=0&&order.indexOf(arg)<passed.length&&words.length,'Use reopen <earlier-stage> "reason"')
   check(!exists(draft),'Set aside the unfinished reviews/draft.json first')
   record({stage:arg,verdict:'reopen',reason:words.join(' ')})
   console.log('Reopened',arg,'and invalidated all later passes.')
   return
 }
 for(const item of passed){
   const now=evidence(item.stage,item.evidence)
   for(const [k,proof] of Object.entries(now))check(item.files?.[k]?.digest===proof.digest,'Changed '+proof.name+'. Reopen '+item.stage)
 }
 if(command==='before-art'){
   check(passed.length>=3,'Missing self-review: '+stage+'. Correct the physical game before generating artwork.')
   check(exists(path('artwork.json'))&&String(json(path('artwork.json')).choice||'').trim(),'Ask the maker which tool to use and record the answer before generating art.')
   console.log('Three pre-art reviews recorded. Respect the saved choice and scope. This check grants no permission or spending authority.')
   return
 }
 if(!stage){
   check(passed.at(-1).cartridge===snapshot(),'Cartridge changed. Reopen the earliest affected checkpoint, at least release.')
   console.log('All five self-reviews recorded. The builder owns the quality judgment.')
   return
 }
 if(command==='verify')throw Error('Missing self-review: '+stage+'. Run node scripts/review.mjs next')
 if(command==='submit'){
   check(exists(draft),'Run node scripts/review.mjs next first')
   inside(draft,dir)
   const item=json(draft)
   check(item.stage===stage,'Expected '+stage)
   validate(item)
   const saved={...item,cartridge:snapshot(),at:new Date().toISOString()}
   delete saved.failedEvidence;delete saved.rejectedPlan;delete saved.files
   if(item.verdict==='pass'){
     saved.files=evidence(stage,item.evidence)
     const prev=previous[stage]
     if(prev?.verdict==='rework'){
       check(asText(item.retest),'Explain what changed and repeat the failed case')
       check(!prev.failedEvidence||Object.values(saved.files).some(q=>!prev.failedEvidence.includes(q.digest)),'Rework requires changed evidence')
       if(stage==='map'&&prev.rejectedPlan)check(prev.rejectedPlan!==saved.files.barePlan.digest,'Revise the rejected layout before passing')
     }
     if(stage==='release')check(exists(path('project/cartridge/index.ts')),'Build the cartridge first')
   }else{
     if(stage==='map'){
       const name=item.evidence?.barePlan
       check(typeof name==='string'&&/^(design|evidence)\//.test(name),'Attach the rejected physical plan')
       const p=path(name);inside(p)
       check(statSync(p).isFile()&&statSync(p).size>0,'Save the rejected physical plan')
       saved.rejectedPlan=sha(read(p))
     }
     try{saved.failedEvidence=Object.values(evidence(stage,item.evidence)).map(e=>e.digest)}catch{}
   }
   record(saved);unlinkSync(draft)
   console.log(stage,item.verdict,'· next',item.verdict==='rework'?stage:order[passed.length+1]||'package')
   return
 }
 console.log('Next:',stage,'· compare directly with',spec.compare)
 for(const [k,v] of Object.entries(spec.prompts))console.log(k,'-',v)
 if(command==='next'){
   if(!exists(draft)){
     const blanks=keys=>Object.fromEntries(Object.keys(keys).map(k=>[k,'']))
     const form={stage,reference:spec.compare,verdict:'',strongestObjection:'',comparison:'',counterevidence:'',action:'',unresolved:[],blockers:Object.fromEntries(blockers[stage].map(f=>[f,null])),findings:blanks(spec.prompts),evidence:blanks(spec.evidence)}
     if(previous[stage]?.verdict==='rework')form.retest=''
     write(draft,JSON.stringify(form,null,2)+'\n',{flag:'wx'})
   }
   console.log('Complete reviews/draft.json after inspecting the actual evidence. Run node scripts/review.mjs submit.')
 }
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
