// Record only an explicit maker choice. This helper does not contact a provider.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {generator} from './provider.mjs'
const here=fileURLToPath(new URL('../assignment.json',import.meta.url))
assert(existsSync(here),'Use this command in a prepared assignment.')
const file=fileURLToPath(new URL('../artwork.json',import.meta.url))
const question='Which image generation tool would you like to use for this table’s artwork?'
const args=process.argv.slice(2)
let state=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null
if(args.length){
 if(args[0]==='--blocked'){
   state={choice:state?.choice||null,available:false,authorized:false}
 }else{
   const change=args[0]==='--change'
   if(change)args.shift()
   const choice=generator(args.shift())
   assert(args.every(x=>['--available','--authorized'].includes(x)),'Only pass the name and verified --available --authorized flags. Never include credentials.')
   assert(!state?.choice||state.choice===choice||change,'Use --change only after an explicit new choice.')
   state={choice,available:args.includes('--available'),authorized:args.includes('--authorized')}
 }
 writeFileSync(file,JSON.stringify(state,null,2)+'\n',{mode:0o600})
}
console.log(JSON.stringify(!state?.choice?{status:'awaiting-maker',question,next:'Continue physical work. Wait for an answer before generating art.'}:
 {...state,status:state.available&&state.authorized?'selected':'blocked',next:state.available&&state.authorized?'Run node scripts/review.mjs before-idea for the first visual study, or before-art for production.':'Pause art. Check tool availability and cost authorization. Ask the maker if unavailable. Never substitute.'}))
