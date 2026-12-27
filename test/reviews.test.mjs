import {framing} from '../skills/open-pinball-maker/scripts/illustration.mjs'
import {playerQuestion,spec as playerSpec} from '../skills/open-pinball-maker/scripts/player-review.mjs'
// Disposable control fixtures only. No generator, external receipt or game-quality verdict.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync as read,writeFileSync as write,existsSync,cpSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {question,spec} from '../skills/open-pinball-maker/scripts/independent-map.mjs'
import {ideaBrief} from '../skills/open-pinball-maker/scripts/ideation.mjs'
import {referenceLower,makePlan} from '../skills/open-pinball-maker/scripts/return-ledger.mjs'
import {timingChart} from '../skills/open-pinball-maker/scripts/timing-chart.mjs'
import {stamps,digest,sha} from '../skills/open-pinball-maker/scripts/fingerprints.mjs'
const skill=fileURLToPath(new URL('../skills/open-pinball-maker/',import.meta.url))
const full=process.env.OPM_TEST_PACKAGE==='1'
const fields=(keys,what='Test-only observation')=>Object.fromEntries(keys.split(' ').map(k=>[k,what+' '+k]))
test('A new assignment rejects missing, stale, duplicate and incomplete reviews',t=>{
 const temp=mkdtempSync(join(tmpdir(),'opm-stage-'))
 t.after(()=>rmSync(temp,{recursive:true,force:true}))
 const root=join(temp,'assignment'),p=f=>join(root,f)
 const run=(cmd,args,cwd=root,ok=true)=>{
   const r=spawnSync(cmd,args,{cwd,encoding:'utf8'})
   assert.equal(r.status===0,ok,(r.error||'')+' '+(r.stderr+r.stdout).slice(-950))
   return r.stdout+r.stderr
 }
 const script=(cmd,...a)=>run(process.execPath,['scripts/'+cmd+'.mjs',...a])
 const yes=(...a)=>script('review',...a)
 const no=(...a)=>run(process.execPath,['scripts/review.mjs',...a],root,false)
 const readj=f=>JSON.parse(read(p(f)))
 const put=(f,obj)=>{write(p(f),JSON.stringify(obj));return f}
 const submit=d=>{put('reviews/draft.json',d);return yes('submit')}
 const reject=d=>{put('reviews/draft.json',d);return no('submit')}
 const cp=(source,dest)=>{cpSync(p(source),p(dest),{recursive:true});return dest}
 const prepare=stage=>{
   yes('next')
   const d=readj('reviews/draft.json')
   assert.equal(d.stage,stage)
   Object.assign(d,{verdict:'pass',strongestObjection:'Test fixture objection',comparison:'Test reference comparison',counterevidence:'Test contrary observation',action:'Test corrective action',retest:'Test repeated inspection'})
   for(const k in d.blockers)d.blockers[k]=false
   for(const k in d.findings)d.findings[k]='Test finding '+k
   return d
 }
 const guide=join(temp,'direction.txt')
 write(guide,'A guided example with a moonlit sky.')
 run(process.execPath,['scripts/prepare.mjs','Deep Space',root,...(full?[guide]:[])],skill)
 assert(!existsSync(p('artwork.json')))
 script('workspace')
 assert.match(no('verify'),/ideation/)
 assert.match(no('before-art'),/ideation/)
 const study=prepare('ideation')
 const plan={...fields('premise playerAction mechanism consequence choice bottomReason visualDirection'),template:'extra-left',returnSource:'Test raised platform'}
 put('design/idea.json',plan)
 assert.match(no('before-idea'),/Ask the maker/)
 const provider='Protocol fixture'
 run(process.execPath,['scripts/image-tool.mjs','No generated images'],root,false)
 put('artwork.json',{choice:'No generated images',available:true,authorized:true})
 assert.match(no('before-idea'),/maker-selected/)
 script('image-tool','--change',provider)
 assert.match(no('before-idea'),/availability/)
 script('image-tool',provider,'--available','--authorized')
 yes('before-idea')
 const form=readj("reviews/draft.json"), paths=form.evidence
 const prompt=read(p(paths.prompt),'utf8')
 const maker="A cartoon, on land. Keep it bright."
 assert.equal(ideaBrief('Deep Space',plan,full?read(guide,'utf8'):''),prompt)
 assert.equal(ideaBrief('Deep Space',plan,maker),ideaBrief('Deep Space',plan)+'Creative direction supplied by the maker\n'+maker+'\n')
 const note=join(temp,'maker.txt'),guided=join(temp,'guided')
 write(note,maker)
 run(process.execPath,['scripts/prepare.mjs','Another name',guided,note],skill)
 assert.equal(JSON.parse(read(join(guided,'assignment.json'))).makerBrief,maker)
 assert(read(join(guided,'PROMPT.md'),'utf8').includes(maker))
 assert.match(prompt,/photorealistic/)
 assert.match(prompt,/pinball machine named "Deep Space"/)
 for(const value of Object.values(plan))assert(!prompt.includes(value),'Early prompt leaked the builder’s design assumptions')
 assert.equal(digest(p(paths.base)),digest(p('assets/engineering/bases/extra-left.png')))
 assert.match(reject({...study,evidence:paths}),/Missing or empty/)
 cp('assets/player/mission-selection.png',paths.vision)
 const receipt={...readj(paths.generation),model:'Fixture model',receipt:'synthetic-only-early',generatedAt:new Date().toISOString(),sha256:digest(p(paths.vision)),inspection:'File handling test only',physicalReview:'Fixture-only physical review'}
 put(paths.generation,{...receipt,inputSha256:'wrong-camera'})
 assert.match(reject({...study,evidence:paths}),/Wrong generator/)
 put(paths.generation,receipt)
 submit({...study,evidence:paths})
 assert.match(no('verify'),/map/)
 assert.match(no('before-art'),/map/)
 const img=(n)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -144 960 1804"><circle cx="'+n+'" cy="125" r="25"/></svg>'
 write(p('design/a.svg'),img(70));write(p('design/b.svg'),img(730))
 run(process.execPath,['scripts/plan-sheet.mjs','design/a.svg','design/a.svg'],root,false)
 const map=prepare('map')
 assert.match(reject(map),/Answer yes or no/)
 map.matchesDeepSpace='yes'
 assert.match(reject({...map,stage:'craft'}),/Expected map/)
 assert.match(reject({...map,blockers:{}}),/unexamined/)
 map.evidence={barePlan:'design/a.svg',alternativePlan:'design/b.svg',comparisonSheet:'design/comparison.svg',routeLedger:'design/ledger.json'}
 submit({...map,verdict:'pass',matchesDeepSpace:'no'})
 assert.equal(readj('reviews/002-map.json').verdict,'rework')
 assert.equal(readj('reviews/002-map.json').matchesDeepSpace,'no')
 assert.match(yes('status'),/Next: map/)
 assert.equal(read(p('reviews/frozen/'+sha(img(70))),'utf8'),img(70))
 const inventory=readj('assets/reference/assembly-examples.json')
 const regions=Object.fromEntries(['rear','left','center','right','lower'].map(r=>[r,fields('reference proposal destinations branches elevations crossings captureReturn aimWindow weakness',r)]))
 const proposal=makePlan('extra-left'), alternative=makePlan('ordinary-only')
 const extra=proposal.lanes.find(l=>l.kind==='extra-feed')
 Object.assign(extra,{source:{id:'deck101',kind:'raised-deck',description:'Reference ramp via layer two'},upstream:[[222,701,65],[125,1070,65],extra.mouth],reason:'Dedicated ramp exit',outcome:'Deliver to left flipper'})
 const lower={fixedLower:referenceLower(root),returnPlans:{proposal,alternative}}
 put('design/ledger.json',{...lower,fromImage:{...fields('kept reworked physicalReason discarded densityRepair'),imageSha256:receipt.sha256},regions,assemblies:inventory.assemblies.map(a=>({id:a.id,role:'Test role '+a.id})),...fields('openCenter progressDisplay sideSets ordinaryLaunch weakLaunch hardLaunch')})
 script('plan-sheet','design/a.svg','design/b.svg')
 assert.match(reject(map),/rejected layout/)
 write(p('design/a.svg'),img(420))
 assert.match(reject(map),/Wrong plan/)
 map.evidence.comparisonSheet='design/fixed.svg'
 script('plan-sheet','design/a.svg','design/b.svg',map.evidence.comparisonSheet)
 assert.match(reject({...map,evidence:{...map.evidence,routeLedger:'design/comparison.svg'}}),/JSON record/)
 assert.match(reject({...map,blockers:{...map.blockers,ordinaryLaunchSkipsPlay:true}}),/ordinaryLaunchSkipsPlay/)
 for(const k of ['unjustifiedGeneratedDetails','belowReferencePlayableDensity']){
   assert.match(reject({...map,blockers:{...map.blockers,[k]:true}}),new RegExp(k))
 }
 const validLedger=readj('design/ledger.json')
 const invalidLower=(fn,expected)=>{const copy=structuredClone(validLedger);fn(copy);put('design/ledger.json',copy);assert.match(reject(map),expected);put('design/ledger.json',validLedger)}
 invalidLower(d=>delete d.fromImage.discarded,/discarded/)
 invalidLower(d=>delete d.fromImage.densityRepair,/densityRepair/)
 invalidLower(d=>d.fromImage.imageSha256="other",/Trace this map/)
 invalidLower(d=>d.returnPlans.proposal.illustration.x++,/Center the illustration/)
 invalidLower(d=>d.fixedLower.arm++,/exact Deep Space lower/)
 invalidLower(d=>{const l=d.returnPlans.alternative.lanes.find(x=>x.kind==='inlane');d.returnPlans.alternative.lanes.push({...l,id:'extra',kind:'extra-feed',mouth:[128,1240,0],upstream:[[128,1000,0],[128,1240,0]],exit:[154,1450,0]})},/Orphan extra intake/)
 invalidLower(d=>d.returnPlans.proposal.lanes[0].upstream[1]=[999,1240,0],/Connect actual upstream/)
 invalidLower(d=>d.returnPlans.proposal.lanes[0].clearWidth=30,/36-unit ball/)
 invalidLower(d=>d.returnPlans.alternative.lanes.pop(),/conventional right outlane/)
 invalidLower(d=>d.returnPlans.alternative.pivots[0][0]+=1,/same translated assembly/)
 invalidLower(d=>d.returnPlans.proposal.lanes.find(x=>x.kind==='extra-feed').source.kind='open-deck',/Orphan extra intake/)

 // Disposable receipt fixtures only. No model call and no real quality verdict.
 assert.match(reject({...map,independent:{verdict:'pass'}}),/Missing independent/)
 assert.match(question,/Deep Space has exactly two flippers/)
 const receiptFor=(design,density)=>{
   const inputs=[digest(p('assets/engineering/board.svg')),digest(p('design/a.svg'))]
   const key=sha(JSON.stringify([spec,...inputs]))
   const base='reviews/independent/'+key+'/'
   mkdirSync(p(base),{recursive:true})
   const images=[cp('assets/engineering/bases/ordinary-only.png',base+'deep-space.png'),cp('assets/engineering/bases/extra-left.png',base+'proposal.png')].map(f=>digest(p(f)))
   write(p(base+'question.txt'),question)
   return put(base+'result.json',{key,spec,inputs,images,reviewer:'synthetic fixture',answer:{design,density,...fields('comparison counterexample uncertainty')}})
 }
 for(const [design,density,x] of [['yes','no',460],['no','yes',504]]){
   receiptFor(design,density)
   assert.match(submit(map),/map rework/)
   assert.match(yes('status'),/Next: map/)
   assert.match(reject(map),/rejected layout/)
   write(p('design/a.svg'),img(x))
   map.evidence.comparisonSheet='design/fixed'+x+'.svg'
   script('plan-sheet','design/a.svg','design/b.svg',map.evidence.comparisonSheet)
   assert.match(reject(map),/Missing independent/)
 }
 const accepted=receiptFor('yes','yes')
 const raw=read(p(accepted))
 write(p(accepted),JSON.stringify({...readj(accepted),answer:{design:'yes'}}))
 assert.match(reject(map),/Invalid independent/)
 write(p(accepted),raw)
 assert.match(yes('independent'),/Independent pass/)
 submit(map)
 write(p(accepted),Buffer.concat([raw,Buffer.from(' ')]))
 assert.match(no('status'),/Independent review changed/)
 write(p(accepted),raw)
 assert.equal(read(p('reviews/frozen/'+sha(img(70))),'utf8'),img(70))
 assert.match(no('before-art'),/whitewood/)
 cp('assets/reference/source/cartridge','project/cartridge')
 const tableFile=p('project/cartridge/table.ts')
 write(tableFile,read(tableFile,'utf8')+"\nimport {makeLowerField} from '@kit'\nexport const lowerField=makeLowerField('extra-left','deck101')\n")
 const model='project/cartridge/assemblies/orbital-hardware.ts'
 mkdirSync(p('project/cartridge/assemblies'));mkdirSync(p('project/cartridge/rules'))
 const original=read(p('project/cartridge/orbital-hardware.ts'),'utf8').replaceAll("from './","from '../").replaceAll("from '../engine/","from '../../engine/")
 write(p(model),original)
 write(p('project/cartridge/orbital-hardware.ts'),"export {observatory} from './assemblies/orbital-hardware'")
 write(p('project/cartridge/rules/check.ts'),'// rule marker')
 const white=prepare('whitewood'), e=white.evidence
 e.flipperTrials=put('evidence/flips.json',{left:fields('feed success miss window recovery','Left'),right:fields('feed success miss window recovery','Right'),...fields('ordinaryPlay overUnder referenceDifference')})
 if(full){
   const npm=process.platform==='win32'?['cmd.exe',['/d','/c','npm','ci','--no-audit','--no-fund']]:['npm',['ci','--no-audit','--no-fund']]
   run(...npm,p('project'))
   run(process.execPath,['build.mjs'],p('project'))
   script('compare','project/dist','evidence/map')
   Object.assign(e,{playerBlockout:'evidence/map/blockout.png',launchPaths:'evidence/map/launch-100.svg',launchData:'evidence/map/trials.json'})
 }else{
   e.playerBlockout=cp('assets/player/phone-3x.png','evidence/neutral.png')
   e.launchPaths=cp('design/fixed.svg','evidence/curves.svg')
   const trials=[1,.5,.3].flatMap(power=>[.001,.5,.999].map(spring=>({power,spring,elapsed:16,track:[[0,1,2],[3,4,5]]})))
   e.launchData=put('evidence/trials.json',{lowerField:{template:'extra-left',pivots:proposal.pivots,supplier:'deck101'},neutral:digest(p(e.playerBlockout)),launch:digest(p(e.launchPaths)),source:stamps(p('project')).whitewood,tables:[{name:'Deep Space',trials},{name:'Fixture',trials}]})
 }
 assert.match(reject({...white,evidence:{...e,playerBlockout:'design/a.svg'}}),/actual PNG/)
 if(full){
   put('design/targets.json',{'rule:pop':'Pop bank'})
   script('play-trace','--targets','design/targets.json','--out','evidence/trace.json','--seeds','44423','--credit-ms','60000','--feeds-per-side','1','--step-ms','20')
   e.playTrace='evidence/trace.json';e.playChart='evidence/trace-timing.svg'
   const builtTrace=readj(e.playTrace)
   assert.deepEqual(builtTrace.method.pivots.map(x=>+x.toFixed(4)),proposal.pivots.map(p=>p[0]))
   assert.equal(builtTrace.method.axis,proposal.axis)
   const trace=readj(e.playTrace)
   assert(trace.credits.some(g=>g.controls.some(c=>c.action==='plunge')))
   assert(trace.credits.some(g=>g.contacts.some(c=>c.powered)))
   assert(trace.sweeps.some(s=>s.variants.some(v=>v.trials.some(t=>t.contact))))
 }else{
   e.playTrace=put('evidence/trace.json',{version:1,source:stamps(p('project')),credits:[{kind:'ordinary-credit',controls:[{action:'plunge'}],contacts:[],returns:[],events:[],complete:false}],method:{targets:{'rule:pop':'Pop bank'},step:2},targetCoverage:[{target:'Pop bank',ordinary:1,ordinaryAfterContact:1,observedSweep:0,fixtureSweep:0}],sweeps:[{kind:'artificial reconstructed or supplied feed',feed:{side:0,vx:0,vy:8,origin:'artificial fixture'},start:0,end:20,variants:[{delta:0,trials:[{pressAt:0,pressPosition:1},{pressAt:2,pressPosition:2}]},{delta:-3,trials:[{},{}]},{delta:3,trials:[{},{}]}]}]})
   e.playChart='evidence/trace-timing.svg';write(p(e.playChart),timingChart(readj(e.playTrace)))
 }
 assert.match(reject({...white,evidence:{...e,playTrace:put('evidence/stale-trace.json',{version:1,source:{whitewood:'wrong'}})}}),/Rerun play-trace/)
 write(p('evidence/bogus-chart.svg'),img(930));assert.match(reject({...white,evidence:{...e,playChart:'evidence/bogus-chart.svg'}}),/matching generated shot timing chart/)
 submit(white)
 const rules=prepare('rules')
 rules.evidence={decisionReplays:put('rules/paired.json',{start:'Test paired feed',a:fields('input contact return consequence','A'),b:fields('input contact return consequence','B')}),wholeGames:put('evidence/plays.json',[fields('input observed reached missed')]),liveObjective:cp('assets/player/green-objective.png','evidence/observed.png'),creditTrace:e.playTrace,creditChart:e.playChart}
 assert.match(no('before-art'),/rules/)
 submit(rules)
 assert.match(no('before-idea'),/Reopen ideation/)
 const mutate=(file,expect,cmd='before-art')=>{
   const data=read(p(file));write(p(file),Buffer.concat([data,Buffer.from('\n')]))
   assert.match(no(cmd),expect);write(p(file),data)
 }
 mutate('project/cartridge/index.ts',/Reopen whitewood/)
 mutate('project/cartridge/rules/check.ts',/Reopen rules/)
 mutate('design/a.svg',/Reopen map/)
 yes('before-art')
 const concept=prepare('concept')
 assert.match(reject({...concept,stage:'craft'}),/Expected concept/)
 const brief='Photorealistic test greenhouse launch clearance. Test receiver return, lamp and material notes for protocol fixture only.'
 write(p('design/brief.md'),brief)
 const stamp=readj('reviews/pre-art.json')
 const event=(output,receipt,inputSha256)=>({output,provider,model:'Test only',receipt:'synthetic-'+receipt,generatedAt:new Date().toISOString(),inputSha256,sha256:digest(p(output)),inspection:'Synthetic protocol test, no image generation.',physicalReview:'Protocol fixture'})
 const a=cp('assets/process/05-selected-direction.png','design/first.png')
 const b=cp('assets/process/01-structure.png','design/other.png')
 mkdirSync(p('project/cartridge/assets/art'),{recursive:true})
 const image=cp('assets/reference/play/apple-touch-icon.png','project/cartridge/assets/art/fixture.png')
 const art={circle:{origin:'supplied',source:'Separate disposable image',output:image,sha256:digest(p(image)),inspection:'Test protocol only'},illustration:structuredClone(proposal.illustration),...fields('registration quietCenter circularImage labelAudit hardwareScale selectionReason revision'),briefSha256:sha(brief),selected:'first',
   concepts:[{...event(a,'a',stamp.blockout),id:'first',directionPrompt:'Test composition one',composition:'Fixture A',decision:'select'},{...event(b,'b',stamp.blockout),id:'second',directionPrompt:'Test composition two',composition:'Fixture B',decision:'reject'}],
   print:{...event('project/cartridge/assets/print.png','print',digest(p(a))),prompt:'Fixture extraction',separateCenter:true,noLamps:true,noHardware:true,noPerspective:true,noCastShadows:true}}
 concept.evidence={artDirection:put('design/generation.json',art),inventory:put('design/assemblies.json',inventory),brief:'design/brief.md'}
 const badArt=(change,expected)=>{
   const copy=structuredClone(art);change(copy);put('design/generation.json',copy)
   assert.match(reject(concept),expected);put('design/generation.json',art)
 }
 badArt(q=>q.illustration.y+=15,/moved off/)
 badArt(q=>q.concepts[0].physicalReview='',/physicalReview/)
 badArt(q=>q.concepts.pop(),/multiple independent/)
 badArt(q=>q.concepts[0].inputSha256='wrong',/Wrong provider or source/)
 badArt(q=>q.concepts[1].receipt=q.concepts[0].receipt,/Reused receipt/)
 badArt(q=>delete q.circle,/separate circle/)
 badArt(q=>q.print.separateCenter=false,/blank registration/)
 badArt(q=>q.circle.sha256='wrong',/distinct square/)
 badArt(q=>q.circle={origin:'generated',...event(image,'print','n/a'),prompt:framing},/separate generation/)
 badArt(q=>q.circle={origin:'generated',...event(image,'independent','n/a'),prompt:'Wrong'},/exact circle/)
 badArt(q=>q.print.noHardware=false,/noHardware/)
 badArt(q=>q.print.sha256='wrong',/mismatched image/)
 put('design/assemblies.json',{assemblies:inventory.assemblies.slice(0,1)})
 assert.match(reject(concept),/every planned/)
 put('design/assemblies.json',inventory)
 submit(concept)
 mutate('design/generation.json',/Reopen concept/,'verify')
 mutate('project/cartridge/assets/print.png',/Reopen concept/,'verify')
 const craft=prepare('craft')
 craft.evidence.assemblyReviews=put('evidence/parts.json',{assemblies:[{id:'receiver'}]})
 assert.match(reject(craft),/every assembly/)
 if(full){
   // Apply two fixture-only geometry changes, render both, restore and re-render.
   const study=original.replace('for(let i=1;i<15;i++){','for(let i=1;i<15;i+=2){').replace('for(let j=0;j<16;j++){\n       const a=j*tau/16','for(let j=0;j<16;j+=2){\n       const a=j*tau/16')
   assert.notEqual(study,original)
   write(p(model),study)
   script('studio','--reference','evidence/before')
   write(p(model),original)
   script('studio','--reference','evidence/after')
   const assemblySet=inventory.assemblies.map(({id})=>({id,...fields('silhouette construction mounting materials clearance contact occlusion interaction composition objection revision retest',id),verdict:'pass',before:'evidence/before/'+id+'/render.json',after:'evidence/after/'+id+'/render.json'}))
   const set=assemblies=>put('evidence/parts.json',{assemblies})
   set(assemblySet.map(a=>({...a,verdict:'rework'})))
   assert.match(reject(craft),/rejected assembly/)
   set(assemblySet.map(a=>({...a,before:a.after})))
   assert.match(reject(craft),/distinct evidence/)
   set(assemblySet)
   submit(craft)
   mutate('evidence/after/greenhouse/front-on.png',/Reopen craft/,'verify')
   mutate(model,/Reopen craft/,'verify')
   const obsolete=p('project/dist/cartridges/main/assets/obsolete.png')
   write(obsolete,'test fixture')
   assert.match(run(process.execPath,['scripts/check-view.mjs','project/dist','evidence/not-ready'],root,false),/Stale built asset/)
   rmSync(obsolete)
   script('check-view','project/dist','evidence/final')
   const release=prepare('release')
   release.evidence={
     phone:'evidence/final/phone.png',
     desktop:'evidence/final/desktop.png',
     captureReceipt:'evidence/final/capture.json',
     playthrough:put('evidence/playthrough.json',fields('credit launch decision miss recovery end replay')),
     checks:put('evidence/checks.json',fields('touch keyboard audio pause seats rendering motion limitations'))
   }
   assert.match(reject({...release,evidence:{...release.evidence,phone:cp('assets/player/phone-3x.png','evidence/stale-phone.png'),desktop:cp('assets/process/04-art-directions.png','evidence/bogus-desktop.png')}}),/Capture the desktop|Capture image differs/)
   const good=read(p(release.evidence.captureReceipt)),receipt=JSON.parse(good)
   for(const [field,expected] of [['source',/Capture source differs/],['build',/Capture build differs/]]){
     put(release.evidence.captureReceipt,{...receipt,[field]:'wrong'});assert.match(reject(release),expected)
   }
   write(p(release.evidence.captureReceipt),good)
   assert.match(reject(release),/Missing independent player-view/)
   const ref='assets/player/ready-3x.png',view=release.evidence.phone
   const identity={spec:playerSpec,source:receipt.source,build:receipt.build,images:[digest(p(ref)),digest(p(view))],receipt:digest(p(release.evidence.captureReceipt))}
   const key=sha(JSON.stringify(identity)),dir='reviews/player/'+key+'/'
   mkdirSync(p(dir),{recursive:true})
   cp(ref,dir+'deep-space.png');cp(view,dir+'candidate.png')
   write(p(dir+'question.txt'),playerQuestion)
   const fixture=parity=>put(dir+'result.json',{key,identity,answer:{parity,...fields('comparison counterexample shortfalls')}})
   fixture('no')
   assert.match(reject(release),/Independent player-view rework/)
   fixture('yes')
   submit(release)
   const acceptedView=read(p(dir+'result.json'))
   fixture('no')
   assert.match(no('verify'),/Reopen release/)
   write(p(dir+'result.json'),acceptedView)
   mutate(dir+'candidate.png',/Reopen release/,'verify')
   mutate(release.evidence.phone,/Reopen release/,'verify')
   assert.match(yes('verify'),/All seven/)
   mutate('project/cartridge/credits.html',/Reopen release/,'verify')
   write(p('HANDOFF.md'),'Disposable integration fixture. Not a design review.')
   const originalTitle=read(p('project/title.json'))
   put('project/title.json',{title:'Changed'})
   assert.match(run(process.env.OPM_PYTHON||'python',['scripts/package.py'],root,false),/assigned title changed/)
   write(p('project/title.json'),originalTitle)
   run(process.env.OPM_PYTHON||'python',['scripts/package.py'])
   assert.deepEqual(readj('release/source/title.json'),{title:'Deep Space'})
   assert(existsSync(p('release/reviews/frozen/'+sha(img(70)))))
   assert(existsSync(p('release/reviews/010-release.json')))
   assert.deepEqual(read(p('release/cartridge/index.js')),read(p('release/game/cartridges/main/index.js')))
 }
 yes('reopen','map','test early change')
 assert.match(no('verify'),/map/)
 assert.match(no('before-art'),/map/)
 if(full){
   assert.match(run(process.env.OPM_PYTHON||'python',['scripts/package.py','blocked'],root,false),/Missing self-review: map/)
   assert(!existsSync(p('blocked.zip')))
 }
})
