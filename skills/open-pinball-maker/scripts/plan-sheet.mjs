// Put the competing layouts beside the measured Deep Space board in the same units.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {dirname,resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const [chosen,other,out='design/comparison.svg']=process.argv.slice(2)
assert(chosen&&other,'Usage: node scripts/plan-sheet.mjs selected.svg alternative.svg [design/comparison.svg]')
const ref=fileURLToPath(new URL('../assets/engineering/board.svg',import.meta.url))
const parts=[ref,resolve(chosen),resolve(other)].map(f=>{
 const data=readFileSync(f)
 let type
 if(extname(f).toLowerCase()==='.svg'){
   type='svg+xml'
   assert(/viewBox\s*=\s*["']\s*0[ ,]+-144[ ,]+960[ ,]+1804\s*["']/i.test(data.toString()),'Use SVG viewBox="0 -144 960 1804" with the full table and no labels outside it')
 }else{
   type='png'
   assert(data.toString('ascii',1,4)==='PNG'&&data.readUInt32BE(16)*1804===data.readUInt32BE(20)*960,'Use a full 960 by 1804 PNG or a same-ratio multiple')
 }
 return 'data:image/'+type+';base64,'+data.toString('base64')
})
assert(new Set(parts).size===3,'Two separate layouts and the reference are required')
const headings=['Deep Space','Proposed layout','Alternative layout']
const boards=parts.map((uri,i)=>'<g transform="translate('+(40+i*1010)+' 0)"><text x="0" y="84" font-size="52" fill="white">'+headings[i]+'</text><image href="'+uri+'" width="960" height="1804" y="135" x="0"/></g>').join('')
assert(!existsSync(out),'Choose a new filename to preserve earlier evidence')
mkdirSync(dirname(resolve(out)),{recursive:true})
writeFileSync(out,'<svg xmlns="http://www.w3.org/2000/svg" width="1530" height="1040" viewBox="0 0 3060 2080" style="font-family:Arial,sans-serif"><rect width="3060" height="2080" fill="#08121d"/>'+boards+'<circle cx="59" cy="2011" r="18" fill="white"/><text x="110" y="2025" font-size="38" fill="#c6deea">36 units per ball  /  960 × 1804 including the rear extension  /  compare physical paths, not printed art</text></svg>\n',{flag:'wx'})
console.log('Inspect',out,'at full size before writing the map verdict.')
