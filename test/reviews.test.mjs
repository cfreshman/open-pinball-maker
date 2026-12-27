// Synthetic records exercise the journal, never game quality or a real assignment.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync as read,writeFileSync as write,existsSync,cpSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
const skill=fileURLToPath(new URL('../skills/open-pinball-maker/',import.meta.url))
test('Fresh title, comparison, rework, five independent decisions and invalidation',t=>{
 const temp=mkdtempSync(join(tmpdir(),'opm-review-'))
 t.after(()=>rmSync(temp,{recursive:true,force:true}))
 const assignment=join(temp,'assignment'),at=f=>join(assignment,f)
 function call(root,cmd,args,success=true){
   const r=spawnSync(process.execPath,[join(root,'scripts',cmd+'.mjs'),...args],{cwd:root,encoding:'utf8'})
   assert.equal(r.status===0,success,r.stderr+r.stdout)
   return r.stdout+r.stderr
 }
 const yes=(...a)=>call(assignment,'review',a)
 const no=(...a)=>call(assignment,'review',a,false)
 const readDraft=()=>JSON.parse(read(at('reviews/draft.json')))
 const put=d=>write(at('reviews/draft.json'),JSON.stringify(d))
 call(skill,'prepare',['Deep Space',assignment])
 assert.equal(existsSync(at('artwork.json')),false)
 assert.match(read(at('PROMPT.md'),'utf8'),/Which image generation tool/)
 call(assignment,'workspace',[])
 assert.equal(existsSync(at('project/cartridge/index.ts')),false)
 assert.match(no('verify'),/map/)
 assert.match(no('before-art'),/map/)
 call(assignment,'image-tool',['Fixture generator'])
 assert.match(no('before-art'),/map/)
 const svg=x=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -144 960 1804"><circle cx="'+x+'" cy="125" r="25"/></svg>'
 write(at('design/a.svg'),svg(70));write(at('design/b.svg'),svg(730))
 call(assignment,'plan-sheet',['design/a.svg','design/a.svg'],false)
 call(assignment,'plan-sheet',['design/a.svg','design/b.svg'])
 assert.equal(read(at('design/comparison.svg'),'utf8').match(/<image /g).length,3)
 yes('next')
 const empty=readDraft()
 assert.equal(empty.stage,'map')
 put({...empty,stage:'craft'});assert.match(no('submit'),/Expected map/)
 put(empty);assert.match(no('submit'),/Choose pass/)
 const failed={...empty,verdict:'rework',strongestObjection:'Test failure',comparison:'Test comparison',action:'Test repair'}
 failed.evidence.barePlan='design/a.svg'
 put(failed);yes('submit')
 assert.match(no('verify'),/map/)
 let n=0
 function form(stage){
   yes('next')
   const d=readDraft()
   assert.equal(d.stage,stage)
   Object.assign(d,{verdict:'pass',strongestObjection:'Fixture objection',comparison:'Fixture comparison',counterevidence:'Fixture counterexample',action:'Fixture review action',retest:'Fixture retest'})
   for(const key in d.blockers)d.blockers[key]=false
   for(const key in d.findings)d.findings[key]='Fixture observation '+key
   for(const key in d.evidence){
     const f='evidence/'+(++n)+'-'+key+'.svg'
     write(at(f),svg(n))
     d.evidence[key]=f
   }
   return d
 }
 const d=form('map')
 d.evidence.barePlan='design/a.svg'
 put(d);assert.match(no('submit'),/Revise the rejected layout/)
 write(at('design/revised.svg'),svg(350))
 d.evidence.barePlan='design/revised.svg'
 d.blockers.ordinaryLaunchSkipsPlay=true
 put(d);assert.match(no('submit'),/ordinaryLaunchSkipsPlay/)
 d.blockers.ordinaryLaunchSkipsPlay=false
 put({...d,unresolved:['Unresolved physical fault']});assert.match(no('submit'),/blocking/)
 put({...d,evidence:{...d.evidence,barePlan:'design/absent.png'}});assert.match(no('submit'),/Missing or empty/)
 put(d);yes('submit')
 assert.match(no('before-art'),/whitewood/)
 put(form('whitewood'));yes('submit')
 assert.match(no('before-art'),/rules/)
 put(form('rules'));yes('submit')
 assert.match(yes('before-art'),/Three pre-art/)
 rmSync(at('artwork.json'))
 assert.match(no('before-art'),/Ask the maker/)
 call(assignment,'image-tool',['No generated images'])
 assert.match(no('verify'),/craft/)
 put(form('craft'));yes('submit')
 write(at('project/cartridge/index.ts'),'// test marker')
 put(form('release'));yes('submit')
 assert.match(yes('verify'),/All five/)
 write(at('project/cartridge/index.ts'),'// marker changed')
 assert.match(no('verify'),/Cartridge changed/)
 yes('reopen','release','test amendment')
 cpSync(join(skill,'assets/reference/source/cartridge'),at('project/cartridge'),{recursive:true})
 put(form('release'));yes('submit')
 assert.match(yes('verify'),/All five/)
 if(process.env.OPM_TEST_PACKAGE==='1'){
   cpSync(join(skill,'assets/reference/source/reference/MISSIONS.md'),at('rules/MISSIONS.md'))
   write(at('HANDOFF.md'),'Temporary automated test only')
   const p=spawnSync(process.env.OPM_PYTHON||'python',['scripts/package.py'],{cwd:assignment,encoding:'utf8'})
   assert.equal(p.status,0,(p.stdout+p.stderr).slice(-1300))
   assert(existsSync(at('release.zip')))
   assert(existsSync(at('release/reviews/001-map.json')))
   assert(existsSync(at('release/reviews/008-release.json')))
   assert.deepEqual(read(at('release/cartridge/index.js')),read(at('release/game/cartridges/main/index.js')))
 }
 write(at('design/revised.svg'),svg(600))
 assert.match(no('verify'),/Reopen map/)
 yes('reopen','map','test change to earlier geometry')
 assert.match(no('verify'),/map/)
 assert.match(no('before-art'),/map/)
 if(process.env.OPM_TEST_PACKAGE==='1'){
   const r=spawnSync(process.env.OPM_PYTHON||'python',['scripts/package.py','blocked'],{cwd:assignment,encoding:'utf8'})
   assert.notEqual(r.status,0);assert.match(r.stderr+r.stdout,/Missing self-review: map/)
   assert(!existsSync(at('blocked.zip')))
 }
})
