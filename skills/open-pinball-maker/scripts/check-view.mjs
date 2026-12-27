// Run against the standalone game with Playwright + Chromium available.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {resolve,join} from 'node:path'
import {mkdirSync,existsSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {stamps,builtStamps,digest} from './fingerprints.mjs'
const output=process.argv[3],project=resolve('project'),game=resolve(process.argv[2]||'assets/reference/play')
let source,build;const cases=[]
if(output){
 assert.equal(game,join(project,'dist'),'Capture release evidence from project/dist')
 assert(!existsSync(output),'Choose a fresh evidence directory')
 const assets=join(game,'cartridges/main/assets')
 if(existsSync(assets))for(const f of readdirSync(assets,{recursive:true})){
   if(statSync(join(assets,f)).isFile())assert(existsSync(join(project,'cartridge/assets',f)),'Stale built asset '+f+'. Archive project/dist outside the project, then rerun check-view on a clean build.')
 }
 source=stamps(project).release
 for(const args of [['build.mjs'],['configure.mjs','main']]){
   const r=spawnSync(process.execPath,args,{cwd:project,stdio:'inherit',windowsHide:true});assert.equal(r.status,0,'Build the reviewed project first')
 }
 assert.equal(stamps(project).release,source,'Source changed during build')
 build=builtStamps(game);mkdirSync(output,{recursive:true})
}
const require=createRequire(resolve('project/package.json'))
const {chromium}=require(process.env.OPM_PLAYWRIGHT||'playwright')
const script=fileURLToPath(new URL('./serve.mjs',import.meta.url))
const server=spawn(process.execPath,[script,...process.argv.slice(2,3)],{windowsHide:true,stdio:['ignore','pipe','inherit']})
let browser
try{
 const url=await Promise.race([once(server.stdout,'data').then(([b])=>b.toString().trim()),once(server,'exit').then(()=>{throw Error('Cannot serve directory')})])
 browser=await chromium.launch({headless:true,executablePath:process.env.OPM_CHROMIUM||undefined,args:['--mute-audio','--enable-unsafe-swiftshader']})
 for(const fallback of [false,true])for(const reducedMotion of ['reduce','no-preference'])for(const [width,height,scale] of [[393,793,3],[1366,900,1],[1920,1080,1]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale,isMobile:scale===3,hasTouch:scale===3,reducedMotion})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   try{
     if(fallback)await page.addInitScript(()=>{
       const original=HTMLCanvasElement.prototype.getContext
       HTMLCanvasElement.prototype.getContext=function(type,...args){
         return type.startsWith('webgl')?null:original.call(this,type,...args)
       }
     })
     await page.goto(url)
     await page.waitForFunction(()=>document.querySelector('#cabinet')?.dataset.mode==='credit',null,{timeout:45000})
     const locate=async()=>{
       const {x,y,width:w,height:h}=await page.locator('#cabinet').boundingBox()
       assert(x>=-1 && y>=-1 && x+w<=width+1 && y+h<=height+1,'Cabinet clipped at '+width+'x'+height)
       assert(Math.abs(x+w/2-width/2)<1 && Math.abs(y+h/2-height/2)<1,'Cabinet off center')
       assert(h>height*.85,'Cabinet too small')
     }
     await locate()
     const t=await page.evaluate(()=>[devicePixelRatio,!!window.probe?.steel()])
     assert.equal(t[0],scale)
     assert.equal(t[1],!fallback,'Unexpected display mode')
     const surface=page.locator(fallback?'#flat':'#steel')
     assert(await surface.isVisible(),'Playfield is hidden')
     if(fallback)assert(await surface.evaluate(c=>{
       const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data
       for(let i=3;i<p.length;i+=4000)if(p[i])return true
       return false
     }),'Empty fallback canvas')
     if(scale===3)await page.touchscreen.tap(196,418)
     else await page.mouse.click(width/2,height/2)
     await page.waitForFunction(()=>document.querySelector('#cabinet').dataset.mode==='ready')
     await locate()
     if(output&&!fallback&&reducedMotion==='no-preference'&&width!==1366){
       await page.evaluate(async()=>{const art=new Image();art.src=arcade.views[0].cart.art;await art.decode();await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))})
       await page.screenshot({path:join(output,scale===3?'phone.png':'desktop.png'),scale:'device'})
     }
     assert.deepEqual(errors,[])
     cases.push({fallback,reducedMotion,viewport:[width,height,scale]})
     console.log('OK',fallback?'2D':'3D',width,height,scale,reducedMotion)
   }finally{await page.close()}
 }
 if(output){
   assert.equal(stamps(project).release,source,'Source changed during capture')
   assert.deepEqual(builtStamps(game),build,'Build changed during capture')
   const views=Object.fromEntries(['phone','desktop'].map(name=>[name,{file:name+'.png',sha256:digest(join(output,name+'.png'))}]))
   writeFileSync(join(output,'capture.json'),JSON.stringify({version:1,tool:'check-view',createdAt:new Date().toISOString(),source,build,cases,views},null,2)+'\n',{flag:'wx'})
 }
}finally{server.kill();await browser?.close()}
