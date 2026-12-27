// This is a per-project record. It never runs a renderer or reads machine defaults.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('../assignment.json',import.meta.url))
assert(existsSync(here),'Use this command in a prepared assignment.')
const file=fileURLToPath(new URL('../artwork.json',import.meta.url))
const question='Which image generation tool would you like to use for this table’s artwork?'
const args=process.argv.slice(2)
const selected=existsSync(file)?JSON.parse(readFileSync(file,'utf8')).choice:null
if(args.length){
 const [choice,extra]=args[0]==='--change'?args.slice(1):args
 assert(args.length===(args[0]==='--change'?2:1)&&!extra&&choice&&choice.trim()&&!/[\r\n\x00]/.test(choice),'Pass one explicit answer as a quoted argument. Never include credentials.')
 assert(!selected||selected===choice.trim()||args[0]==='--change','An answer exists. Use --change only after the maker changes it.')
 writeFileSync(file,JSON.stringify({choice:choice.trim()},null,2)+'\n',{mode:0o600})
}
const choice=existsSync(file)?JSON.parse(readFileSync(file,'utf8')).choice:null
console.log(JSON.stringify(choice?
 {status:'selected',choice,next:'Record the answer now. Before any generation, run node scripts/review.mjs before-art and check availability and permission. Use only the explicit choice. If unavailable, stop generation and ask. Never substitute.'}:
 {status:'awaiting-maker',question,next:'Ask the maker in chat. Continue engineering without generating images.'}))

