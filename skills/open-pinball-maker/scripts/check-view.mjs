// Run against the standalone game with Playwright + Chromium available.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const require=createRequire(resolve('package.json'))
const {chromium}=require(process.env.OPM_PLAYWRIGHT||'playwright')
const script=fileURLToPath(new URL('./serve.mjs',import.meta.url))
const server=spawn(process.execPath,[script,...process.argv.slice(2,3)],{windowsHide:true,stdio:['ignore','pipe','inherit']})
let browser
try{
 const url=await Promise.race([once(server.stdout,'data').then(([b])=>b.toString().trim()),once(server,'exit').then(()=>{throw Error('Cannot serve directory')})])
 browser=await chromium.launch({headless:true,executablePath:process.env.OPM_CHROMIUM||undefined,args:['--mute-audio','--enable-unsafe-swiftshader']})
 for(const reducedMotion of ['reduce','no-preference'])for(const [width,height,scale] of [[393,793,3],[1366,900,1],[1920,1080,1]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale,isMobile:scale===3,hasTouch:scale===3,reducedMotion})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   try{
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
     assert(t[1],'3D failed to initialize')
     if(scale===3)await page.touchscreen.tap(196,418)
     else await page.mouse.click(width/2,height/2)
     await page.waitForFunction(()=>document.querySelector('#cabinet').dataset.mode==='ready')
     await locate()
     assert.deepEqual(errors,[])
     console.log('OK',width,height,scale,reducedMotion)
   }finally{await page.close()}
 }
}finally{server.kill();await browser?.close()}

