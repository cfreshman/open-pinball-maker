import {readFileSync as read,writeFileSync as write,existsSync as exists,mkdirSync,copyFileSync,realpathSync} from 'node:fs'
import {resolve,relative,isAbsolute,dirname} from 'node:path'
import {sha,digest} from './fingerprints.mjs'
import {checkProvider} from './provider.mjs'
import {layouts} from '../assets/reference/source/engine/lower-data.mjs'
import assert from 'node:assert/strict'
const data=p=>JSON.parse(read(p,'utf8').replace(/^\uFEFF/,''))
const save=(p,o)=>write(p,JSON.stringify(o,null,2)+'\n')
const keys=['premise','playerAction','mechanism','consequence','choice','template','bottomReason','visualDirection']
export function startIdea(root,form){
 const config='design/idea.json',f=resolve(root,config)
 if(!exists(f))save(f,{...Object.fromEntries(keys.map(k=>[k,''])),returnSource:''})
 form.evidence.idea=config
}
export function ideaBrief(title,d,makerBrief=''){
 for(const k of keys)assert(typeof d[k]==='string'&&d[k].trim()&&!/^(none|n\/a|todo|unknown)$/i.test(d[k].trim()),'Describe '+k+' in design/idea.json')
 const layout=layouts[d.template]
 assert(layout?.pivots,'Use ordinary-only, extra-left or extra-right')
 if(layout.outlet)assert(d.returnSource?.trim()&&!/^(none|n\/a|todo|open-deck)$/i.test(d.returnSource),'A raised return needs a real planned supplier')
 else assert(!d.returnSource?.trim(),'Ordinary-only has no dedicated elevated return')
 // The builder's assignment notes guide the choice of base. They are not image instructions.
 return "Show a photorealistic view of a real, physically buildable commercial pinball machine named TITLE. Use the attached 3D cabinet and keep its framing, flippers, slings, launcher and returns in place. Fill the open playfield with an original design inspired by the title. Keep the circular illustration flush in its marked position. Invent the mechanisms, routes, artwork and lights yourself. Everything must fit and work under glass at the scale of the steel ball.".replace('TITLE',()=>JSON.stringify(title))+'\n'+(makerBrief?'Creative direction supplied by the maker\n'+makerBrief+'\n':'')
}
export function prepareIdea(root,dir,draft){
 const f=p=>resolve(root,p),form=data(draft)
 assert(form.stage==='ideation','Begin with node scripts/review.mjs next')
 const d=data(f('design/idea.json')),{title,makerBrief}=data(f('assignment.json'))
 const brief=ideaBrief(title,d,makerBrief)
 const input=f('assets/engineering/bases/'+d.template+'.png')
 const camera=data(f('assets/engineering/bases/cameras.json'))[d.template]
 assert(camera.webgl2&&camera.sha256===digest(input),'Use a verified 3D player-camera render')
 const stamp={idea:digest(f('design/idea.json')),template:d.template,base:digest(input),brief:sha(brief)}
 const folder='design/study-'+stamp.idea.slice(0,10)
 mkdirSync(f(folder),{recursive:true})
 const rel=relative(realpathSync(f('design')),realpathSync(f(folder)))
 assert(!isAbsolute(rel)&&!rel.startsWith('..'))
 const p=key=>folder+'/'+key
 copyFileSync(input,f(p('base.png')));write(f(p('prompt.md')),brief)
 form.evidence={idea:'design/idea.json',base:p('base.png'),prompt:p('prompt.md'),vision:p('vision.png'),generation:p('generation.json')}
 save(draft,form)
 console.log('Use this exact 3D input and brief:',p('base.png'),p('prompt.md'))
 assert(exists(f('artwork.json')),'Ask the maker which image tool to use')
 const meta=data(f('artwork.json')),provider=checkProvider(meta)
 const receipt=resolve(dir,'pre-idea.json')
 const previous=exists(receipt)?data(receipt):null
 const choice=sha(JSON.stringify(meta))
 if(!previous||previous.idea!==stamp.idea||previous.choice!==choice||previous.brief!==stamp.brief||previous.base!==stamp.base)save(receipt,{...stamp,choice,at:new Date().toISOString()})
 const record={provider,model:'',receipt:'',generatedAt:'',inputSha256:stamp.base,briefSha256:stamp.brief,sha256:'',inspection:'',physicalReview:''}
 if(!exists(f(p('generation.json'))))save(f(p('generation.json')),record)
 console.log('Approved provider:',provider,'· save its image to',p('vision.png'),'and complete',p('generation.json'))
}
