import {createHash} from 'node:crypto'
import {resolve,relative,sep,join} from 'node:path'
import {readFileSync as read,existsSync as exists,readdirSync as files,lstatSync} from 'node:fs'
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const digest=p=>sha(read(p))
function tree(root){
 const entries=[]
 function walk(d){
   if(lstatSync(d).isSymbolicLink())throw Error('No linked directories: '+d)
   for(const f of files(d,{withFileTypes:true})){
     const p=resolve(d,f.name)
     if(f.isSymbolicLink())throw Error('No linked inputs: '+p)
     if(f.isDirectory())walk(p)
     else if(f.isFile())entries.push([relative(root,p).split(sep).join('/'),digest(p)])
   }
 }
 if(exists(root))walk(root)
 return entries.sort(([a],[b])=>a<b?-1:a>b?1:0)
}
export const inventory=project=>tree(join(project,'cartridge'))
export function builtStamps(root){
 const manifest=JSON.parse(read(join(root,'cartridges/main/manifest.json')))
 const main=digest(join(root,'cartridges/main/index.js'))
 if(manifest.api!==1||manifest.main!=='index.js'||manifest.sha256!==main)throw Error('Invalid built cartridge')
 const entries=tree(root).filter(([f])=>f!=='source.zip')
 return {cartridge:sha(JSON.stringify(entries.filter(([f])=>f.startsWith('cartridges/main/')))),runtime:sha(JSON.stringify(entries)),main}
}
export const stamps=project=>{
 const entries=inventory(project)
 const hash=filter=>sha(JSON.stringify(entries.filter(([f])=>filter(f))))
 // Unknown files and the entry point are always treated as gameplay.
 const late=f=>/^(?:art\/|assemblies\/|assets\/|credits\.html$)/.test(f)
 return {
  whitewood:hash(f=>!late(f)&&!f.startsWith('rules/')),
  rules:hash(f=>!late(f)),
  concept:hash(f=>/^(?:art\/|assets\/(?:print|art)\/)/.test(f)||/^assets\/print\./.test(f)),
  craft:hash(f=>f!=='credits.html'),
  release:hash(()=>true)
 }
}
