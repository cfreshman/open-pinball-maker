// Run inside a prepared assignment. The original kit is read-only.
import './verify.mjs'
import {existsSync,readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
const {title}=JSON.parse(readFileSync(join(root,'assignment.json')))
const dest=join(root,'project'), src=join(root,'assets/reference/source')
assert(!existsSync(dest),'The project already exists. Resume your work there.')
mkdirSync(dest)
for(const f of ['engine','vendor','assets','index.html','table.css','LICENSE','build.mjs','serve.mjs','configure.mjs','package-lock.json','test/agency-model.mjs']){
 const target=join(dest,f)
 cpSync(join(src,f),target,{recursive:true})
}
const pkg=JSON.parse(readFileSync(join(src,'package.json')))
pkg.scripts.test='node build.mjs && node test/contract.mjs && node --test'
writeFileSync(join(dest,'package.json'),JSON.stringify(pkg,null,2)+'\n')
mkdirSync(join(dest,'cartridge/assets'),{recursive:true})
mkdirSync(join(dest,'cartridge/art'),{recursive:true})
cpSync(join(root,'scripts/illustration.mjs'),join(dest,'cartridge/art/registration.mjs'))
cpSync(join(root,'scripts/contract.mjs'),join(dest,'test/contract.mjs'))
writeFileSync(join(dest,'title.json'),JSON.stringify({title})+'\n')
writeFileSync(join(dest,'README.md'),'# '+title+'\n\nUse Node 24. Run `npm ci`, `npm test`, then `npm run serve`. For a local build only, run `npm run build`.\n\nThe program uses the Open Pinball Maker API 1 cabinet. See LICENSE and vendor/ for code licenses, and cartridge/credits.html for content and acknowledgments.\n')
writeFileSync(join(dest,'test/launch.test.mjs'),`import test from 'node:test'
import assert from 'node:assert/strict'
import {Machine} from './agency-model.mjs'
test('full plunge moves the served ball and leaves the other instance at rest',()=>{
 const m=new Machine(), idle=new Machine()
 m.random=()=>.5
 const y=m.balls[0].p.y
 assert(m.ready)
 m.drag(1);m.launch()
 for(let i=0;i<32;i++)m.step()
 assert(m.started)
 assert(m.balls[0].p.y<y)
 assert.equal(idle.time,0)
 assert.equal(idle.score,0)
 assert.equal(idle.balls[0].p.y,y)
 assert.notEqual(idle.rules,m.rules)
})
`)
for(const name of ['design','rules','evidence'])mkdirSync(join(root,name),{recursive:true})
console.log('Use separate rules/, art/ and assemblies/ modules under cartridge/. Read references/production.md before implementing the entry point.')
console.log('First checkpoint: run node scripts/review.mjs next and write design/idea.json before drawing a physical map.')
console.log('Ready:',dest,'\nAuthor cartridge/index.ts, cartridge/credits.html, art in cartridge/assets/ and tests in test/*.test.mjs.')
