// Actual API 1 lower hardware in the ordinary player camera. Only the cartridge's
// print and themed assemblies are replaced, inside this browser session.
import {fileURLToPath} from 'node:url'
import {dirname,resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {digest} from './fingerprints.mjs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
const {chromium}=createRequire(resolve('project/package.json'))(process.env.OPM_PLAYWRIGHT||'playwright')
const out=process.argv[2]?resolve(process.argv[2]):join(root,'assets/engineering/bases')
mkdirSync(out,{recursive:true})
const server=spawn(process.execPath,[join(root,'scripts/serve.mjs')],{windowsHide:true,stdio:['ignore','pipe','inherit']})
let b
try{
 const url=await Promise.race([once(server.stdout,'data').then(([b])=>b.toString().trim()),once(server,'exit').then(()=>{throw Error('Could not start the local cabinet')})])
 b=await chromium.launch({executablePath:process.env.OPM_CHROMIUM||undefined,args:['--mute-audio','--enable-unsafe-swiftshader']})
 const results={}
 for(const template of ['ordinary-only','extra-left','extra-right']){
   const p=await b.newPage({viewport:{width:393,height:793},deviceScaleFactor:3,isMobile:true,hasTouch:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const body=`import original from './index.js?reference'
import {makeLowerField,buildLowerHardware} from '../../engine/sdk.js'
export default function(){
 const c=original(),name='${template}'
 const lowerField=makeLowerField(name,name==='ordinary-only'?undefined:'upper-return')
 const table={...c.table,lowerField,shell:'#323944',hue:'#b1c2c8',alt:'#bbb8b1'}
 return {...c,title:'Pinball',table,
   paint(ctx){
     ctx.fillStyle='#56616c';ctx.fillRect(-200,-300,1450,2500)
     const x=lowerField.layout.axis,y=1133.22
     ctx.beginPath();ctx.arc(x,y,206,0,2*Math.PI);ctx.fillStyle='#394858';ctx.fill()
     ctx.lineWidth=4;ctx.strokeStyle='#dccba9';ctx.stroke()
     ctx.beginPath();ctx.arc(x,y,197,0,2*Math.PI);ctx.lineWidth=1.5;ctx.strokeStyle='#9caebd';ctx.stroke()
   },
   build(h){
     const bronze=h.metal('#9e7941',37),fiber=h.metal('#454e59',34),guide=h.metal('#becbd4',49)
     buildLowerHardware(h,lowerField,{body:fiber,cap:h.metal('#c3d4d6',43),lip:bronze,steel:guide})
     // Continue the vertical launch guide to an open end. The builder designs
     // its actual upper exit and all crossing levels after the image study.
     h.box(862.5,795,13,15,690,26,fiber)
     h.box(862.5,795,26.5,15,690,3,guide)
     h.cyl(862.5,449,14,7.5,28,guide)
     for(const x of [22,938]){
       h.box(x,533,13,14,1217,26,fiber)
       h.box(x,533,26.5,14,1217,3,guide)
     }
     for(const [x,y] of [[42,-50],[918,-50],[45,1090],[837,1090]]){
        h.cyl(x,y,2,5.5,4,guide,5.5,12);h.box(x,y,4,7,1.8,1,h.ink)
     }
   }
 }
}`
   await p.route('**/cartridges/main/index.js',r=>r.fulfill({contentType:'text/javascript',body}))
   await p.goto(url)
   await p.waitForFunction(()=>window.probe?.steel()&&document.querySelector('#cabinet')?.dataset.mode==='credit',null,{timeout:45000})
   await p.touchscreen.tap(196,366)
   await p.waitForFunction(()=>document.querySelector('#cabinet').dataset.mode==='ready')
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
   const state=await p.evaluate(()=>{
     const f=arcade.views[0].cart.table.lowerField,el=document.querySelector('#steel')
     return {template:f.layout.name,axis:f.layout.axis,pivots:f.layout.pivots,illustration:{x:f.layout.axis,y:1133.22,abovePivots:363.78},viewport:[innerWidth,innerHeight,devicePixelRatio],glass:[el.width,el.height],webgl2:probe.steel()}
   })
   assert.equal(state.template,template);assert.deepEqual(state.viewport,[393,793,3]);assert.deepEqual(state.glass,[1179,2227]);assert.deepEqual(errors,[])
   const path=join(out,template+'.png')
   await p.screenshot({path,scale:'device',type:'png'})
   results[template]={...state,sha256:digest(path)}
   console.log(template,state.pivots,state.glass)
   await p.close()
 }
 writeFileSync(join(out,'cameras.json'),JSON.stringify(results,null,2)+'\n')
}finally{await b?.close();server.kill()}
