// Check the module that the browser actually imports. Run only on trusted local source.
import {readFileSync,realpathSync,statSync} from 'node:fs'
import {join,resolve,relative,isAbsolute} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir=realpathSync('dist/cartridges/main')
const file=f=>readFileSync(join(dir,f))
const manifest=JSON.parse(file('manifest.json'))
assert.equal(manifest.api,1);assert.equal(manifest.main,'index.js')
assert.equal(manifest.sha256,createHash('sha256').update(file('index.js')).digest('hex'))
const create=(await import(pathToFileURL(join(dir,'index.js')).href)).default
const a=create(),b=create()
assert.notEqual(a,b,'Return a fresh cartridge object per seat')
assert.equal(a.api,1)
assert.match(a.id,/^[a-z0-9][a-z0-9_-]*$/)
assert.equal(a.title,JSON.parse(readFileSync('title.json')).title,'Use the exact requested title')
assert.equal(a.table.name,a.title);assert.equal(a.table.slug,a.id)
for(const k of ['launchY','pullTravel','trim','coat'])assert(Number.isFinite(a[k]),'Missing '+k)
assert(a.pullTravel>0)
for(const k of ['createRules','advanceBall','build','paint','paintFallback','marquee'])assert.equal(typeof a[k],'function',k)
for(const k of ['arm','heel','tip','pivot','stroke','rest'])assert(Number.isFinite(a.table[k]),'Missing table.'+k)
for(const k of ['board','aux','tracks','posts','banks','segments','routes','rollovers','feeds','rubbers','bumpers'])assert(a.table[k]!=null,'Missing table.'+k)
const first=a.createRules(),second=b.createRules()
assert.notEqual(first,second)
assert.notEqual(first,a.createRules())
for(const k of ['tick','deploy','endBall','hint','description'])assert.equal(typeof first[k],'function','rules.'+k)
for(const key of ['art','credits']){
 const path=realpathSync(fileURLToPath(a[key]))
 const rel=relative(dir,path)
 assert(!isAbsolute(rel)&&!rel.startsWith('..')&&statSync(path).size>0,key)
}
assert.equal(fileURLToPath(a.credits),resolve(dir,'credits.html'))
assert(a.creditLine?.trim(),'Provide a brief credit line')
console.log('API 1 passed:',a.id,a.title)

