import {playerReview} from './player-review.mjs'
// A local review journal. The builder judges the game. Code checks order and evidence.
import {readFileSync as read,writeFileSync as write,existsSync as exists,mkdirSync as mkdir,readdirSync as files,realpathSync,statSync,unlinkSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,resolve,relative,isAbsolute,sep} from 'node:path'
import {createHash} from 'node:crypto'
import {independent,checkReceipt} from './independent-map.mjs'
import {collect,local} from './proof.mjs'
import {checkProvider} from './provider.mjs'
import {stamps,digest} from './fingerprints.mjs'
const root=realpathSync(dirname(fileURLToPath(import.meta.url))+'/..')
import {startIdea,prepareIdea} from './ideation.mjs'
const stages={
 ideation:{
   compare:'assets/engineering/lower-fields.svg',
   evidence:{idea:'json',base:'capture',prompt:'record',vision:'capture',generation:'json'},
   prompts:{
    construction:'Which parts are manufactured, how are they mounted, and can a real ball negotiate these transitions?',
    intent:'What would the player do, and how does the machine physically answer?',
    bottom:'Which return network makes this lower arrangement appropriate?',
    potential:'What did the generated picture suggest about actual height, routes, art and working hardware?',
    doubts:'Which details look impossible or need a different position?'
   }
 },
 map:{
  compare:'assets/engineering/physical-map.png',
  evidence:{barePlan:'image',alternativePlan:'image',comparisonSheet:'image',routeLedger:'json'},
  prompts:{
   mockupCleanup:'Which generated text, fake controls, decorative marks or physically impossible shapes did you discard? Name the real purpose of any retained cue.',
   densityParity:'Where did the picture fall short of Deep Space? Show added playable decisions and real routes at equal ball scale in each affected region.',
   spatialEconomy:'Which zones are rich in interconnected opportunities? Why is the center open, and is the illustration centered above the bats and is progression legible?',
   physicalDepth:'Where do live routes branch, cross, change height, affect each other or rejoin? Compare the same zones on the reference plan.',
   bypass:'Trace soft, medium and full launches to first flipper contact. Which parts can a ball completely bypass?',
   deadSpace:'Locate the largest bare or passive region in ball diameters. What physical decision does the open space support?',
   alternatives:'Compare the competing layouts and name the concrete weakness of the rejected one.',
   returns:'Show the exact common flippers/slings, then trace each return intake from its real upstream source, level, direction and clearance to its exit for BOTH plans. Why does every additional intake exist?'
  }
 },
 whitewood:{
  compare:'assets/process/03-real-player-blockout.png',
  evidence:{playerBlockout:'capture',launchPaths:'image',launchData:'json',flipperTrials:'json',playTrace:'json',playChart:'image'},
  prompts:{
   ordinaryLaunch:'Do strong launches sail around the perimeter? Compare paths before the first bat across actual spring variations.',
   returnGame:'Trace a deliberate shot from each hand through a mechanism to its next playable return. Where do weak shots and misses go?',
   feel:'Play both machines. Compare speed, agency, anticipation and flow after a miss and at an overpass.',
   trouble:'Which required shot has the worst practical timing or visibility? Check on a display-rate input grid.',
   coverage:'Which planned regions see no play? Reconcile the observed trajectories with the approved map.'
  }
 },
 rules:{
  compare:'assets/reference/source/reference/MISSIONS.md',
  evidence:{decisionReplays:'json',wholeGames:'json',liveObjective:'capture',creditTrace:'json',creditChart:'image'},
  prompts:{
   decisions:'From one attainable situation, which two player decisions create different future opportunities?',
   repetition:'Can one safe shot, an automatic feed or a single repeated loop solve most of the game? Try it.',
   progression:'Which opportunities occur early, in sustained play and late? Which were only reached by injecting switches or feeds?',
   signals:'Show an intended shot and an adjacent miss. Which ball movements, lamps, sounds and scores tell the difference?'
  }
 },
 concept:{
  compare:'assets/process/04-art-directions.png',
  evidence:{brief:'record',artDirection:'json',inventory:'json'},
  prompts:{
    registration:'Where does the generated design deviate from the neutral camera and how did you correct it?',
    contrast:'Compare independent compositions and identify why each rejected one loses at phone size.',
    mechanism:'Which proposed forms remain buildable at full ball clearance? Which need revision?',
    print:'Inspect the unlit print in register. Is the central circle quiet, the copy sparse and all working geometry separate?'
  }
 },
 craft:{
  compare:'assets/player/greenhouse-detail.png',
  evidence:{assemblyReviews:'json'},
  prompts:{
   silhouette:'Hide the print and display. Which physical forms still express the title and affect play?',
   comparison:'Compare both real player frames at native size. Where is the build visibly weaker in composition, manufactured detail, depth or readability?',
   clearance:'Inspect every major assembly alone, mounted and in motion and a ball under, over and behind hardware. What obstructs the next shot?',
   fidelity:'Which promises of the chosen concept survived in the playable object? Show a specific repair or justify a deliberate departure.'
  }
 },
 release:{
  compare:'assets/player/desktop.png',
  evidence:{phone:'capture',desktop:'capture',captureReceipt:'json',playthrough:'json',checks:'json'},
  prompts:{
   firstCredit:'What can a fresh player understand and choose before the first drain? Play a full credit without debugging or injected state.',
   weakestMoment:'Name the point most likely to make someone stop. Compare it directly to the reference and test the competing explanation.',
   systems:'What happened during pause, cancellation, audio, replay, cabinet switching, fallback and both motion settings?',
   limitations:'Which claims remain untested on actual hardware? Separate those from observed defects.'
  }
 }
}
const blockers={
 ideation:['imaginaryHardware','noPhysicalIdea','unjustifiedLane','notA3DBase','missingGeneratedStudy','weakVisualDirection'],
 map:['unjustifiedGeneratedDetails','belowReferencePlayableDensity','ordinaryLaunchSkipsPlay','largeUnjustifiedBareZone','mostlyPassivePerimeter','cosmeticDifferencesOnly','noCredibleReturns','orphanOrDuplicatedIntake','changedLowerMechanism'],
 whitewood:['commonPlungeBypassesField','unplayableOrTrappedFeed','mandatoryShotOnlyInFixtures','mapAndBallDisagree'],
 rules:['oneRoutineSolvesGame','noMeaningfulPlayerChoice','wrongSwitchEarnsCredit','objectiveUnclear'],
 concept:['unbuildableHardware','unavailableOrUnauthorizedGenerator','sameComposition','registrationDrift','bakedHardware','busyCenter','missingModelInventory'],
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
const parityQuestion="Is this map as well designed and as dense in playable opportunities as Deep Space?"
function validate(item){
 const s=stages[item.stage]
 check(s&&order.includes(item.stage),'Unknown checkpoint')
 check(['pass','rework'].includes(item.verdict),'Choose pass or rework')
 for(const k of ['strongestObjection','comparison','action'])check(asText(item[k]),'Missing '+k)
 if(item.stage==='map'){
   check(['yes','no'].includes(item.matchesDeepSpace),'Answer yes or no to the Deep Space comparison')
   check(item.matchesDeepSpace==='yes'||item.verdict==='rework','No requires map rework')
 }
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
const fileHash=value=>sha(JSON.stringify(value))
const failedDir=path('reviews','frozen')
function freeze(item){
 const frozen={}
 const preserve=(key,name)=>{
   if(typeof name!=='string'||!name||!exists(path(name)))return
   const src=local(root,name,/^(?:design|evidence|rules|project\/cartridge)\//)
   const bytes=read(src),d=sha(bytes)
   if(!exists(failedDir))mkdir(failedDir)
   inside(failedDir,dir)
   if(!exists(resolve(failedDir,d)))write(resolve(failedDir,d),bytes,{flag:'wx'})
   frozen[key]={name,digest:d}
 }
 for(const [k,v] of Object.entries(item.evidence||{}))preserve(k,v)
 for(const [i,v] of (item.additionalFailures||[]).entries())preserve('extra'+i,v)
 check(Object.keys(frozen).length,'Attach the failure and its actual evidence')
 if(item.stage==='map')check(frozen.barePlan,'Attach the rejected plan')
 return frozen
}
function activeSource(stage,s){
 if(stage==='map'||stage==='ideation')return fileHash(json(path('assignment.json')))
 return s[stage]
}
async function main(){
 check(exists(path('assignment.json')),'Run in a prepared assignment')
 const [command='status',arg,...words]=process.argv.slice(2)
 check(['status','next','independent','submit','verify','reopen','before-idea','before-art'].includes(command),'Use status, next, independent, submit, before-idea, before-art, verify or reopen')
 if(!exists(dir))mkdir(dir)
 inside(dir)
 const reports=files(dir).filter(f=>/^\d+-[a-z]+\.json$/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b))
 const passed=[],previous={},rejected=new Set()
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
     else{
       check(item.frozen&&Object.keys(item.frozen).length,'Missing frozen evidence')
       for(const f of Object.values(item.frozen)){
         check(/^[\da-f]{64}$/.test(f.digest),'Invalid archive digest')
         const p=resolve(failedDir,f.digest)
         inside(p,dir)
         check(digest(p)===f.digest,'Frozen evidence changed')
       }
       if(item.stage==='map'){
         rejected.add(item.frozen.barePlan.digest)
         if(item.independent)checkReceipt(root,resolve(failedDir,item.frozen.barePlan.digest),dir,item.independent)
       }
     }
   }
   previous[item.stage]=item
 }
 const stage=order[passed.length],spec=stages[stage],source=stamps(path('project'))
 if(command==='reopen'){
   check(order.indexOf(arg)>=0&&order.indexOf(arg)<passed.length&&words.length,'Use reopen <earlier-stage> "reason"')
   if(exists(draft)){
     inside(draft,dir)
     const pending=json(draft)
     check(pending.stage===stage,'Stale draft from another checkpoint')
     write(resolve(dir,'superseded-'+reports.length+'.json'),JSON.stringify(pending,null,2)+'\n',{flag:'wx'})
     unlinkSync(draft)
   }
   record({stage:arg,verdict:'reopen',reason:words.join(' '),at:new Date().toISOString()})
   console.log('Reopened',arg,'and invalidated all later passes.')
   return
 }
 const buildRoot=command==='verify'&&arg?resolve(arg):path('project/dist')
 const context=[]
 for(const item of passed){
   const name=item.stage
   try{
     check(item.source===activeSource(name,source),'Reviewed source changed')
     const current=collect(root,name,item.evidence,stages[name],context,source,buildRoot)
     check(fileHash(current)===fileHash(item.files),'Evidence changed')
     if(name==='map'){
       check(item.independent?.verdict==='pass','Missing independent map pass')
       checkReceipt(root,local(root,item.evidence.barePlan),dir,item.independent)
     }
     if(name==='release'){
       const player=playerReview(root,dirname(item.evidence.captureReceipt),buildRoot)
       check(player.verdict==='pass'&&item.player?.receipt===player.receipt,'The independent player-view pass changed')
     }
     if(name==='concept')check(digest(path('reviews/pre-art.json'))===item.preflight,'Pre-art record changed')
     context.push(item)
   }catch(e){throw Error('Reopen '+name+': '+e.message)}
 }
 if(command==='before-idea'){
   check(stage==='ideation'&&exists(draft),'Run node scripts/review.mjs next at ideation. Reopen ideation to change the early study.')
   prepareIdea(root,dir,draft)
   return
 }
 if(command==='before-art'){
   check(passed.length>=4,'Missing self-review: '+stage+'. Correct the physical game before generating artwork.')
   const meta=exists(path('artwork.json'))?json(path('artwork.json')):null
   check(meta,'Ask the maker which generator to use')
   const choice=checkProvider(meta)
   const stamp={rules:passed[3].source,review:passed[3].at,choice:fileHash(meta),blockout:passed[2].files.playerBlockout.digest}
   const f=path('reviews/pre-art.json')
   if(exists(f)){
     inside(f,dir)
     const {at,...prior}=json(f)
     if(fileHash(prior)===fileHash(stamp)){
       console.log('Current pre-art receipt for',choice)
       return
     }
   }
   check(passed[3].all===source.release,'Source changed before rendering. Reopen the earliest affected checkpoint.')
   check(passed.length===4,'Reopen concept for a new provider or blockout')
   write(f,JSON.stringify({...stamp,at:new Date().toISOString()},null,2)+'\n')
   console.log('Ideation and three physical reviews recorded. Use only',choice,'within the approved scope.')
   return
 }
 if(command==='independent')check(stage==='map','Only review the current map')
 if(!stage){
   console.log('All seven self-reviews recorded. The independent map review and builder checks are recorded.')
   return
 }
 if(command==='verify')throw Error('Missing self-review: '+stage+'. Run node scripts/review.mjs next')
 if(command==='submit'||command==='independent'){
   check(exists(draft),'Run node scripts/review.mjs next first')
   inside(draft,dir)
   const item=json(draft)
   check(item.stage===stage,'Expected '+stage)
   if(stage==='map'&&item.matchesDeepSpace==='no'){
     item.verdict='rework'
     console.log('No. Redesign the map, compare it with Deep Space again, and repeat until both criteria are met.')
   }
   validate(item)
   delete item.independent;delete item.player
   if(command==='independent')check(item.verdict==='pass','Resolve your own objections before requesting another review')
   const saved={...item,source:activeSource(stage,source),all:source.release,at:new Date().toISOString()}
   delete saved.files;delete saved.frozen
   if(item.verdict==='pass'){
     if(stage!=='map'&&stage!=='ideation')check(exists(path('project/cartridge/index.ts')),'Build the playable cartridge first')
     saved.files=collect(root,stage,item.evidence,spec,passed,source,buildRoot)
     if(stage==='concept')saved.preflight=digest(path('reviews/pre-art.json'))
     if(stage==='map')check(!rejected.has(saved.files.barePlan.digest),'Revise the rejected layout before passing')
     const prev=previous[stage]
     if(prev?.verdict==='rework'){
       check(asText(item.retest),'Explain what changed and repeat the failed case')
       const old=new Set(Object.values(prev.frozen).map(x=>x.digest))
       check(Object.values(saved.files).some(q=>!old.has(q.digest)),'Rework requires changed evidence')
     }
     if(stage==='release'){
       saved.player=playerReview(root,dirname(item.evidence.captureReceipt),buildRoot)
       check(saved.player.verdict==='pass','Independent player-view rework. Reopen the affected stage, revise and recapture.')
     }
     if(stage==='map'){
       const plan=local(root,item.evidence.barePlan)
       saved.independent=command==='independent'?await independent(root,plan,dir):checkReceipt(root,plan,dir)
       check(digest(plan)===saved.files.barePlan.digest,'Plan changed during independent review')
       if(saved.independent.verdict!=='pass'){
         saved.verdict='rework'
         saved.frozen=freeze(item)
         delete saved.files
         console.log('Independent review requires a new map. Preserve this result and retest the fault.')
       }else if(command==='independent'){
         console.log('Independent pass. Review the objections before running node scripts/review.mjs submit.')
         return
       }
     }
   }else saved.frozen=freeze(item)
   record(saved);unlinkSync(draft)
   console.log(stage,saved.verdict,'· next',saved.verdict==='rework'?stage:order[passed.length+1]||'package')
   return
 }
 console.log('Next:',stage,'· compare directly with',spec.compare)
 for(const [k,v] of Object.entries(spec.prompts))console.log(k,'-',v)
 if(stage==='map')console.log(parityQuestion,'Answer yes or no in matchesDeepSpace. After your yes and within authorization, run node scripts/review.mjs independent before submit.')
 if(stage==='release')console.log('Before a release pass, run node scripts/check-player.mjs with the final evidence directory. Rework either rejection.')
 if(command==='next'){
   if(!exists(draft)){
     const blanks=keys=>Object.fromEntries(Object.keys(keys).map(k=>[k,'']))
     const form={stage,reference:spec.compare,verdict:'',strongestObjection:'',comparison:'',counterevidence:'',action:'',unresolved:[],findings:blanks(spec.prompts),blockers:Object.fromEntries(blockers[stage].map(f=>[f,null])),evidence:blanks(spec.evidence),additionalFailures:[]}
     if(stage==='map')form.matchesDeepSpace=''
     if(stage==='ideation')startIdea(root,form)
     if(previous[stage]?.verdict==='rework')form.retest=''
     write(draft,JSON.stringify(form,null,2)+'\n',{flag:'wx'})
   }
   console.log('Inspect the evidence and fill in reviews/draft.json. Use node scripts/review.mjs submit.')
 }
}
try{await main()}catch(e){console.error(e.message);process.exitCode=1}
