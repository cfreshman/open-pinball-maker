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
export function ideaBrief(title,d){
 for(const k of keys)assert(typeof d[k]==='string'&&d[k].trim()&&!/^(none|n\/a|todo|unknown)$/i.test(d[k].trim()),'Describe '+k+' in design/idea.json')
 const layout=layouts[d.template]
 assert(layout?.pivots,'Use ordinary-only, extra-left or extra-right')
 if(layout.outlet)assert(d.returnSource?.trim()&&!/^(none|n\/a|todo|open-deck)$/i.test(d.returnSource),'A raised return needs a real planned supplier')
 else assert(!d.returnSource?.trim(),'Ordinary-only has no dedicated elevated return')
 const exit=layout.outlet?'Show a believable descent from '+d.returnSource+' into the actual raised '+layout.outlet.side+' port.':'Both sides have one ordinary return. Keep that arrangement.'
 return [
   'Imagine a fully built original three-dimensional physical pinball machine called '+JSON.stringify(title)+'. Use the supplied WebGL player-camera image as the actual cabinet. Produce one uninterrupted portrait of the same machine from the same seat. Work over the blank area. Keep the surrounding case, screen, plunger, flippers, slings, drain, lane separators and their real positions fixed. Preserve the original framing and ball diameter. '+exit,
   "Create a photorealistic view of a real, physically buildable commercial pinball machine under glass. The imagined world lives in flat printed ink, translucent inserts, molded miniatures, physical mechanisms and controlled light. Every object occupies space. Bolt heavy parts to bases. Support raised decks, hinge moving doors and mount shafts and pivots. Show rails with real entries and exits, traversable slopes, room under each crossing and full ball clearance at every throat. Respect gravity, the depth under the glass, the ball diameter and sight lines. No free-floating objects, levitating features, smoke, open flames or scenery growing out of the game. Depict those effects only as ink, shaped plastic or practical illumination. Preserve the marked flush circular illustration centered directly above the gap between the bats. Its contents belong to this title. Design the lamps for this game.",
   d.premise,d.playerAction,d.mechanism,d.consequence,d.choice,d.visualDirection,
   'Invent the rest of the playfield as a purposeful miniature world. Pick specific working parts, paths, heights, ramps, targets, side sets, lamps, captures, moving toys, supports and layered scenic assemblies. Give the plunge meaningful contacts and give each flipper clear shots and deliberate returns. Preserve an open aiming fan and a quiet central circular illustration with a readable game-specific light scheme. Make an image of playable hardware, with real material contrast, cast shadows and manufactured detail. Keep lettering sparse. No annotations or diagram labels.',
   'This is a preliminary layout study of a real mechanical object. Its upper geometry is a suggestion for the subsequent engineering pass.'
 ].join('\n\n')+'\n'
}
export function prepareIdea(root,dir,draft){
 const f=p=>resolve(root,p),form=data(draft)
 assert(form.stage==='ideation','Begin with node scripts/review.mjs next')
 const d=data(f('design/idea.json')),title=data(f('assignment.json')).title
 const brief=ideaBrief(title,d)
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
