import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,copyFileSync as cp,cpSync,existsSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {createHash} from 'node:crypto'
const mode=process.argv[2]||'all'
const out='dist', E=out+'/engine'
const conf={bundle:true,platform:'browser',target:'safari16',legalComments:'inline',minify:true}
const icons=Object.fromEntries(['arrow-fat-left','arrow-fat-right','arrow-fat-down','speaker-high','speaker-slash','pause','play'].map(name=>[name,[...read('node_modules/@phosphor-icons/core/assets/fill/'+name+'-fill.svg','utf8').matchAll(/<path d="([^"]+)"/g)].map(m=>m[1])]))
const route=path=>({name:'shared-engine',setup(b){
 b.onResolve({filter:/^@kit$/},()=>({path,external:true}))
}})
mkdir(E,{recursive:true})
if(mode==='engine'||mode==='all'){
 await build({...conf,entryPoints:['engine/sdk.ts'],format:'esm',outfile:E+'/sdk.js'})
 const generated=await build({...conf,entryPoints:['engine/factory.ts'],format:'cjs',write:false,external:['@kit'],define:{QA:'true',ICONS:JSON.stringify(icons)}})
 // This factory creates private bindings for every mounted cabinet.
 // The engine code is downloaded once. It never imports an individual board.
 const seat="import * as kit from './sdk.js';\nexport function bindSeat(CARTRIDGE){\nconst require=n=>{if(n==='@kit')return kit;throw Error('Unsupported module: '+n)},module={exports:{}},exports=module.exports;\n"+generated.outputFiles[0].text+"\nreturn module.exports\n}\n"
 write(E+'/seat.js',seat)
 await build({...conf,entryPoints:['engine/room.ts'],format:'esm',external:['./seat.js'],plugins:[route('./sdk.js')],define:{QA:'true'},outfile:E+'/room.js'})
 cp('vendor/physics.js',E+'/physics.js')
 for(const [a,b] of [['index.html','index.html'],['table.css','cabinet.css'],['LICENSE','license.txt'],['assets/carpet.jpg','carpet.jpg'],['assets/pinball-64.png','pinball-64.png'],['assets/pinball-180.png','apple-touch-icon.png'],['assets/pinball-32.png','favicon.png'],['vendor/SPACECADET-MIT-LICENSE','SPACECADET-MIT-LICENSE.txt'],['vendor/THREE-LICENSE','three-license.txt'],['vendor/PHOSPHOR-LICENSE','phosphor-license.txt']])cp(a,out+'/'+b)
 if(!existsSync(out+'/lineup.json'))write(out+'/lineup.json',JSON.stringify({seats:['main']})+'\n')
}
if(mode==='cartridge'||mode==='all'){
 const root=resolve(process.argv[3]||'cartridge')
 const folder=process.argv[4]||'main'
 if(!/^[a-z0-9][a-z0-9_-]*$/.test(folder))throw Error('Use a safe slot folder name')
 const dir=join(out,'cartridges',folder)
 mkdir(dir,{recursive:true})
 const result=await build({...conf,write:false,entryPoints:[join(root,'index.ts')],format:'esm',plugins:[route('../../engine/sdk.js')],outfile:join(dir,'index.js'),metafile:true})
 for(const f of Object.keys(result.metafile.inputs)){
    if(!resolve(f).startsWith(root+sep))throw Error('Cartridge imported a file outside its folder: '+f)
 }
 write(join(dir,'index.js'),result.outputFiles[0].contents)
 cpSync(join(root,'assets'),join(dir,'assets'),{recursive:true})
 cp(join(root,'credits.html'),join(dir,'credits.html'))
 write(join(dir,'manifest.json'),JSON.stringify({api:1,main:'index.js',sha256:createHash('sha256').update(read(join(dir,'index.js'))).digest('hex')},null,2))
}
if(!['engine','cartridge','all'].includes(mode))throw Error('Choose engine, cartridge or all')
console.log('Built',mode,'in',out)

