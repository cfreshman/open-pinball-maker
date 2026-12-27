// Build an inspection-only copy in memory. The project and shared host stay byte-identical.
import {readFileSync,writeFileSync as save,mkdirSync,existsSync,realpathSync} from 'node:fs'
import {resolve,dirname,relative,isAbsolute,join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {stamps,sha,digest} from './fingerprints.mjs'
const here=dirname(fileURLToPath(import.meta.url)),args=process.argv.slice(2)
const option=(name,def)=>{const i=args.indexOf(name);if(i<0)return def;assert(args[i+1]);return args.splice(i,2)[1]}
const sample=args.includes('--reference')
if(sample)args.splice(args.indexOf('--reference'),1)
const project=realpathSync(option('--project','project'))
const manifest=realpathSync(option('--manifest',sample?join(here,'../assets/reference/assembly-examples.json'):'design/assemblies.json'))
assert(args.length,'Pass an output directory followed by optional assembly IDs')
const out=resolve(args.shift())
assert(!existsSync(out),'Choose an unused output directory for this iteration')
const read=p=>readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const {assemblies}=JSON.parse(read(manifest))
const names=assemblies.map(r=>r.id)
assert(names.length&&new Set(names).size===names.length&&names.every(f=>/^[a-z0-9][a-z0-9_-]*$/.test(f)),'Give each assembly a unique lowercase ID')
assert(args.every(n=>names.includes(n)),'Unknown selection. Available: '+names.join(', '))
const selected=assemblies.filter(r=>!args.length||args.includes(r.id))
const require=createRequire(join(project,'package.json'))
const {build}=require('esbuild')
const {chromium}=require(process.env.OPM_PLAYWRIGHT||'playwright')
const p=name=>join(project,name)
const ref=join(here,'../assets/reference/source')
for(const f of ['engine/scene.ts','engine/machine.ts','engine/factory.ts','engine/sdk.ts'])assert.equal(digest(p(f)),digest(join(ref,f)),'Restore the unmodified host '+f)
assert(existsSync(p('dist/engine/sdk.js')),'Run npm ci and npm run engine inside the project first')
const source=stamps(project)
const format={bundle:true,write:false,format:'esm',target:'safari16',platform:'browser'}
const icons=Object.fromEntries(['arrow-fat-left','arrow-fat-right','arrow-fat-down','speaker-high','speaker-slash','pause','play'].map(name=>[name,[...read(p('node_modules/@phosphor-icons/core/assets/fill/'+name+'-fill.svg')).matchAll(/<path d="([^"]+)"/g)].map(m=>m[1])]))
const js=(file,contents)=>({contents,loader:'ts',resolveDir:dirname(file)})
const scene=read(p('engine/scene.ts'))
 .replace('cart.build({','cart.build({inspect:(id:string,fn:Function)=>globalThis.__opmStudio.group(id,fn,{batches,scene,fixed,bulbs}),')
 .replace('cart.paint(board,art,true);',"if(globalThis.__opmStudio.printed)cart.paint(board,art,true);else{board.fillStyle='#334152';board.fillRect(-200,-300,1500,2500)};")
 .replace('const on=m.gameOver','const on=globalThis.__opmStudio.lit ?? (m.gameOver')
 .replace(':condition(m,t)',':condition(m,t))')
 .replace('return (m:Machine,state:Panel,t:number)=>{','globalThis.__opmStudio.parts={camera,scene,fixed,renderer,balls,reprint,bulbs,haloes};return (m:Machine,state:Panel,t:number)=>{')
 .replace('Math.min(devicePixelRatio,scale)','3')
assert(scene.includes('__opmStudio.parts')&&scene.includes('__opmStudio.group'))
const adapter={name:'studio',setup(b){
 b.onResolve({filter:/^@kit$/},()=>({path:'/engine/sdk.js',external:true}))
 b.onLoad({filter:/[\\/]engine[\\/]scene\.ts$/},a=>js(a.path,scene))
 if(sample)b.onLoad({filter:/[\\/]orbital-hardware\.ts$/},a=>js(a.path,read(a.path)
    .replace('// A recessed circular reservoir','} function reservoir(){ // A recessed circular reservoir')
    .replace(/\n conservatory\(\)/,"\n h.inspect('greenhouse',()=>conservatory()); reservoir()")
    .replace(/\n receiver\(790,64\)/,"\n h.inspect('receiver',()=>receiver(790,64))")))
}}
const shared=await build({...format,stdin:{resolveDir:project,contents:"export {setup} from './engine/scene'; export {Machine} from './engine/machine'"},plugins:[adapter],define:{QA:'true',ICONS:JSON.stringify(icons)},format:'cjs',external:['@kit']})
const cart=await build({...format,entryPoints:[p('cartridge/index.ts')],plugins:[adapter]})
const host=`import * as kit from '/engine/sdk.js';import create from '/cartridges/main/index.js';import {startStudio} from '/inspect.js';
const CARTRIDGE=create(),module={exports:{}},exports=module.exports,require=n=>kit;
`+shared.outputFiles[0].text+`
const art=new Image();art.src=CARTRIDGE.art;window.__print=art.src;await art.decode()
window.studio=startStudio(kit.THREE,kit,CARTRIDGE,module.exports.setup,module.exports.Machine,art,document.querySelector('canvas'))`
const html='<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0}canvas{display:block;width:393px;height:742.328125px}</style><canvas></canvas><script src="/physics.js"></script><script type="module" src="/main.js"></script>'
const resources=new Map([['/main.js',host],['/inspect.js',read(join(here,'studio-browser.mjs'))],['/engine/sdk.js',read(p('dist/engine/sdk.js'))],['/physics.js',read(p('vendor/physics.js'))],['/cartridges/main/index.js',cart.outputFiles[0].text]])
const browser=await chromium.launch({headless:true,executablePath:process.env.OPM_CHROMIUM||undefined,args:['--mute-audio','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:393,height:793},deviceScaleFactor:3,isMobile:true,hasTouch:true})
 const errors=[];let printHash
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,720))})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 await page.route('**/*',r=>{
   const url=new URL(r.request().url()),k=decodeURIComponent(url.pathname)
   if(url.origin!=='http://127.0.0.1:41000')return r.abort()
   if(k==='/')return r.fulfill({contentType:'text/html',body:html})
   if(resources.has(k))return r.fulfill({contentType:'text/javascript',body:resources.get(k)})
   const prefix='/cartridges/main/assets/'
   if(k.startsWith(prefix)){
     const root=p('cartridge/assets'),f=resolve(root,k.slice(prefix.length))
     if(existsSync(f)){
       const rel=relative(realpathSync(root),realpathSync(f))
       if(!isAbsolute(rel)&&!rel.startsWith('..')){return r.fulfill({path:f})}
     }
   }
   return r.fulfill({status:404,body:'Not found'})
 })
 await page.goto('http://127.0.0.1:41000/')
 if(errors.length)throw Error(errors.join(', '))
 await page.waitForFunction(()=>!!window.studio,null,{timeout:25000})
 const printURL=await page.evaluate(()=>window.__print)
 const pn=decodeURIComponent(new URL(printURL).pathname)
 assert(pn.startsWith('/cartridges/main/assets/'),'Use local cartridge print assets')
 printHash=digest(p('cartridge/'+pn.slice('/cartridges/main/'.length)))
 const registered=await page.evaluate(()=>studio.ids)
 assert.deepEqual(registered.sort(),[...names].sort(),'The declared and constructed assembly IDs must match')
 mkdirSync(out,{recursive:true})
 for(const spec of selected){
   const {id,ball,span,height,footprint}=spec
   assert(Array.isArray(footprint)&&footprint.length===4&&footprint.every(Number.isFinite)&&footprint[2]>0&&footprint[3]>0)
   assert(Number.isFinite(height)&&height>0&&Number.isFinite(span)&&span>0)
   assert(Array.isArray(ball)&&ball.length===3&&ball.every(Number.isFinite))
   const folder=join(out,id);mkdirSync(folder)
   const meta={version:1,print:printHash,id,definition:sha(JSON.stringify(spec)),source:source.craft,registered,viewport:[393,793,3],ball,span,footprint,height,files:{}}
   function capture(k,s){
     const bytes=Buffer.from(s,'base64')
     save(join(folder,k+'.png'),bytes)
     meta.files[k]={sha256:sha(bytes),size:[bytes.readUInt32BE(16),bytes.readUInt32BE(20)]}
   }
   for(const printed of [false,true])for(const lit of [false,true]){
     const key=(printed?'print':'bare')+'-'+(lit?'on':'off')
     const r=await page.evaluate(([spec,lit,printed])=>studio.take(spec,lit,printed,!printed),[spec,lit,printed])
     assert.deepEqual(r.size,[1179,2227],'Wrong playfield resolution')
     capture('board-'+key,r.full);capture('player-'+key,r.detail.data)
     meta.crop=r.detail.rect
     if(!printed){
       meta.geometry=r.geometry
       for(const [view,data] of Object.entries(r.outputViews))capture(view+'-'+(lit?'on':'off'),data)
     }
   }
   if(Object.values(meta.geometry.fit).some(x=>x>1))console.warn(id,'Bounds extend outside the isolated view. Check span and center.')
   save(join(folder,'render.json'),JSON.stringify(meta,null,2)+'\n')
   console.log(id,meta.geometry.meshes,'meshes',meta.geometry.triangles,'triangles',meta.crop)
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(source,stamps(project),'Source changed while rendering. Repeat with a new iteration folder.')
}finally{await browser.close()}
