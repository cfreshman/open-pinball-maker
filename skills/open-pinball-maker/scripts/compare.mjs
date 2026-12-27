// Offline tool for trusted API 1 builds. Read both real cartridge factories in Chromium.
// Each neutral view is a second render of the same game with only the print suppressed.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {stamps,digest} from './fingerprints.mjs'
import {resolve,join} from 'node:path'
import {existsSync,mkdirSync,writeFileSync as save} from 'node:fs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('..',import.meta.url)), out=resolve(process.argv[3]||'evidence/comparison')
const paths=[join(root,'assets/reference/play'),resolve(process.argv[2]||'project/dist')]
for(const d of paths)assert(existsSync(join(d,'cartridges/main/index.js')),'Missing built cartridge in '+d)
assert(!existsSync(out),'Choose a fresh evidence directory')
const require=createRequire(resolve('project/package.json'))
const {chromium}=require(process.env.OPM_PLAYWRIGHT||'playwright')
const browser=await chromium.launch({headless:true,executablePath:process.env.OPM_CHROMIUM||undefined,args:['--mute-audio','--enable-unsafe-swiftshader']})
const rows=[]
const source=stamps(resolve(paths[1],'..')).whitewood
let blockout,lowerField
async function inspect(d){
 const server=spawn(process.execPath,[join(root,'scripts/serve.mjs'),d],{windowsHide:true,stdio:['ignore','pipe','inherit']})
 try{
   const url=await Promise.race([once(server.stdout,'data').then(([b])=>b.toString().trim()),once(server,'exit').then(()=>{throw Error('Cannot serve '+d)})])
   const result={}
   for(const bare of [true,false]){
     const page=await browser.newPage({viewport:{width:393,height:793},deviceScaleFactor:3,isMobile:true,hasTouch:true})
     const errors=[]
     page.on('pageerror',e=>errors.push(e.message))
     try{
       await page.route('**/*',async route=>{
         const u=new URL(route.request().url())
         if(u.origin!==new URL(url).origin)return route.abort()
         if(u.pathname==='/lineup.json')return route.fulfill({json:{seats:['main']}})
         if(bare&&u.pathname==='/cartridges/main/index.js'&&!u.search){
           return route.fulfill({contentType:'text/javascript',body:`import create from './index.js?original';export default function(){const c=create();return {...c,paint(ctx){ctx.fillStyle='#293543';ctx.fillRect(-200,-300,1450,2500)}}}`})
         }
         return route.continue()
       })
       page.setDefaultTimeout(60000)
       await page.goto(url)
       await page.waitForFunction(()=>window.arcade&&window.probe?.steel()&&document.querySelector('#cabinet')?.dataset.mode==='credit')
       await page.evaluate(async()=>{const art=new Image();art.src=arcade.views[0].cart.art;await art.decode()})
       await page.touchscreen.tap(196,360)
       await page.waitForFunction(()=>document.querySelector('#cabinet').dataset.mode==='ready')
       await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
       const captured=await page.evaluate(()=>{
         const c=document.querySelector('#steel'),d=c.getBoundingClientRect()
         if(c.hidden||d.top<0||d.bottom>innerHeight+1)throw Error('Clipped or missing render')
         return {name:arcade.views[0].cart.title,uri:c.toDataURL('image/webp',.90)}
       })
       if(bare&&d===paths[1])lowerField=await page.evaluate(()=>{
         const f=arcade.views[0].cart.table.lowerField
         if(!f)return null
         return {template:f.layout.name,supplier:f.supplier??null,pivots:probe.game.bats.slice(0,2).map(b=>[+b.x.toFixed(4),b.y])}
       })
       result.name=captured.name
       if(bare&&d===paths[1])blockout=await page.screenshot({type:'png',scale:'device'})
       result[bare?'bare':'printed']=captured.uri
       if(bare)result.trials=await page.evaluate(async()=>{
         const {device,factory}=arcade.views[0],renderer=device.renderer
         const {THREE:T,H}=await import('/engine/sdk.js')
         const real=renderer.render
         let camera
         renderer.render=function(s,c,...args){
           if(c.isPerspectiveCamera&&c.position.z>1000)camera=c.clone()
           return real.call(this,s,c,...args)
         }
         try{
           for(let i=0;!camera&&i<10;i++){probe.draw();await new Promise(ok=>requestAnimationFrame(ok))}
         }finally{renderer.render=real}
         if(!camera)throw Error('Could not observe the real play camera')
         camera.updateMatrixWorld(true)
         const pos=new T.Vector3()
         const sample=b=>{
           pos.set(b.p.x,H-b.p.y,b.p.z+1).project(camera)
           return [Math.round((1+pos.x)*540),Math.round((1-pos.y)*1020),Math.round(b.p.z)]
         }
         const cases=[]
         for(const power of [1,.5,.3])for(const spring of [.001,.5,.999]){
           const m=new factory.Machine(),b=m.balls[0],track=[],events=[]
           const record={power,spring,track,events,stop:'15 second observation limit'}
           m.random=()=>spring
           m.effect=cue=>{if(!['hit','rubber','launch'].includes(cue))events.push([m.time,cue,...sample(b)])}
           m.drag(power);m.launch()
           for(let t=0;t<15000;t++){
             if(t%16===0)track.push(sample(b))
             m.step()
             if(!m.balls.includes(b)||b.mode==='gone'){record.stop='drain';break}
             if(b.mode==='lane'){record.stop='shooter return';break}
             if(b.inPlay&&b.mode==='deck'&&b.v.y>0&&b.p.y>=1380){record.stop=b.p.x<(m.bats[0].x+m.bats[1].x)/2?'left approach':'right approach';break}
           }
           record.elapsed=m.time;record.lastX=Math.round(b.p.x);cases.push(record)
         }
         return cases
       })
       assert.deepEqual(errors,[])
     }finally{await page.close()}
   }
   return result
 }finally{server.kill()}
}
try{
 for(const d of paths){rows.push(await inspect(d));console.log('Captured',rows.at(-1).name)}
}finally{await browser.close()}
mkdirSync(out,{recursive:true})
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const powers=[1,.5,.3]
function svg(mode,power){
 const pathOf=track=>{
   let prev=null
   return track.map(([x,y])=>{
     const cmd=!prev||Math.hypot(prev[0]-x,prev[1]-y)>140?'M':'L'
     prev=[x,y];return cmd+x+' '+y
   }).join(' ')
 }
 const colors=['#6df2ff','#ffe065','#ff898d']
 const cards=rows.map((r,i)=>{
   const samples=power?r.trials.filter(t=>t.power===power):[]
   const lines=samples.map((t,j)=>{
     const color=colors[j],d=pathOf(t.track)
     return '<path d="'+d+'" fill="none" stroke="#0b1017" stroke-width="11" opacity=".6"/><path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="5"/>'+
     t.events.map(([,k,x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="9" stroke="#09131d" stroke-width="3" fill="'+color+'"><title>'+escape(k)+'</title></circle>').join('')+
     '<text x="0" y="'+(2210+49*j)+'" font-size="37" fill="'+color+'">'+t.spring+'   /   '+(t.elapsed/1000).toFixed(2)+' s   /   '+escape(t.stop)+'</text>'
   }).join('')
   return '<g transform="translate('+(64+1120*i)+' 0)"><text y="75" fill="white" font-size="48" font-weight="bold">'+escape(r.name)+'</text><image y="109" width="1080" height="2040" href="'+r[mode]+'"/><g transform="translate(0 109)">'+lines.replace(/<text x="0" y="(\d+)"/g,(_,y)=>'<text x="0" y="'+(Number(y)-109)+'"')+'</g></g>'
 }).join('')
 const h=power?2460:2220
 const note=power?'Pull '+Math.round(100*power)+'%   /   lines show sampled paths, dots show effect cues   /   no flipper input, coincident lines overlap':'Same cabinet camera   /   '+(mode==='bare'?'flat print suppressed':'full player view after credit')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1132" height="'+(h/2)+'" viewBox="0 0 2264 '+h+'" style="font-family:Arial,sans-serif"><rect width="100%" height="100%" fill="#09131d"/>'+cards+'<text x="64" y="'+(h-23)+'" fill="#b6c9df" font-size="34">'+note+'</text></svg>'
}
for(const mode of ['bare','printed'])save(join(out,mode+'.svg'),svg(mode))
for(const p of powers)save(join(out,'launch-'+Math.round(p*100)+'.svg'),svg('bare',p))
assert.equal(stamps(resolve(paths[1],'..')).whitewood,source,'Changed source during comparison')
save(join(out,'blockout.png'),blockout)
save(join(out,'trials.json'),JSON.stringify({source,lowerField,neutral:digest(join(out,'blockout.png')),launch:digest(join(out,'launch-100.svg')),method:'First ball only, physical launch, no flipper input. Hold the random draw constant per trial. Sample every 16 ms until a downward crossing of Y 1380, loss, return or 15 s. Projection uses 1080 x 2040 glass coordinates. Effect cues are not a complete switch log. Overlaid paths can coincide.',tables:rows.map(({name,trials})=>({name,trials}))},null,1))
console.log('Open both boards in',out,'. Inspect all five SVGs. These files have no automatic quality verdict.')
