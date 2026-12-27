import {readFileSync,realpathSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,relative,isAbsolute} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)))
const list=JSON.parse(readFileSync(resolve(root,'manifest.json'),'utf8'))
let bytes=0
for(const item of list.files){
 const path=realpathSync(resolve(root,item.path)),rel=relative(root,path)
 assert(!rel.startsWith('..')&&!isAbsolute(rel))
 assert.equal(statSync(path).size,item.size,item.path)
 assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),item.sha256,item.path)
 bytes+=item.size
}
console.log('OK',list.files.length,'files',bytes,'bytes')

