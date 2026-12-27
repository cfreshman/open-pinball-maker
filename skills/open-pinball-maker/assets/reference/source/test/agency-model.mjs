import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import * as kit from '../dist/engine/sdk.js'
import create from '../dist/cartridges/main/index.js'
vm.runInThisContext(readFileSync('vendor/physics.js','utf8'))
const cart=create()
const app=(await build({entryPoints:['engine/machine.ts'],bundle:true,format:'cjs',external:['@kit'],write:false,target:'safari16'})).outputFiles[0].text
const box={exports:{}}
vm.compileFunction(app,['module','exports','require','CARTRIDGE'])(box,box.exports,name=>{
 if(name==='@kit')return kit
 throw Error('Unknown import '+name)
},cart)
export const {Ball,Machine}=box.exports
export const {board,tracks,posts,banks,routes,segments,feeds,pivot,arm,batY,rest,R,aux}=cart.table
