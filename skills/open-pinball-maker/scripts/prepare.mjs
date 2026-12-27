// Prepare an independent assignment. No model call, server, deployment or game build.
import {readFileSync,realpathSync,existsSync,mkdirSync,copyFileSync,writeFileSync} from 'node:fs'
import {isAbsolute,relative,resolve,dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const kit=realpathSync(fileURLToPath(new URL('../',import.meta.url)))
const brief=process.argv[4]?readFileSync(process.argv[4],"utf8").trim():""
const title=process.argv[2]?.trim(),arg=process.argv[3]
assert(title&&arg&&process.argv.length<=5&&!/[\r\n\x00]/.test(title),'Usage: node scripts/prepare.mjs "EXACT TITLE" "FRESH DIRECTORY" [brief.txt]')
const dest=resolve(arg),base=realpathSync(dirname(dest)),rel=relative(kit,base)
assert(!existsSync(dest)&&(rel.startsWith('..')||isAbsolute(rel)),'Choose a new directory outside the kit, under an existing parent')
const template=readFileSync(resolve(kit,'references/master-prompt.md'),'utf8')
assert.equal(template.split('{{TITLE}}').length,2)
const manifest=JSON.parse(readFileSync(resolve(kit,'manifest.json'),'utf8'))
const selected=manifest.files.filter(f=>/^(assets|references|scripts)\//.test(f.path)&&!['references/master-prompt.md','scripts/prepare.mjs'].includes(f.path))
const hash=b=>createHash('sha256').update(b).digest('hex')
mkdirSync(dest)
for(const item of selected){
 const src=realpathSync(resolve(kit,item.path)),out=resolve(dest,item.path)
 for(const [top,sub] of [[kit,src],[dest,out]]){
   const p=relative(top,sub)
   assert(!isAbsolute(p)&&!p.startsWith('..'))
 }
 assert.equal(hash(readFileSync(src)),item.sha256,item.path)
 mkdirSync(dirname(out),{recursive:true})
 copyFileSync(src,out)
}
const meta=Buffer.from(JSON.stringify(brief?{title,makerBrief:brief}:{title})+'\n')
writeFileSync(resolve(dest,'assignment.json'),meta)
selected.push({path:'assignment.json',size:meta.length,sha256:hash(meta)})
const guide=brief?template.replace(/The name is your entire creative brief.*?Use the exact name/,()=>[
  'Use the name and this additional creative direction from the maker.',
  ...brief.split(/\r?\n/).map(s=>'> '+s),
  '',
  'Choose everything the maker left open. Use the exact name'
].join('\n')):template
const job=Buffer.from(guide.replace('{{TITLE}}',()=>title))
writeFileSync(resolve(dest,'PROMPT.md'),job)
selected.push({path:'PROMPT.md',size:job.length,sha256:hash(job)})
writeFileSync(resolve(dest,'manifest.json'),JSON.stringify({files:selected},null,2)+'\n')
console.log(resolve(dest,'PROMPT.md'))
console.log('Read references/self-review.md. Your first checkpoint is ideation. Read references/ideation.md.')
console.log('Artwork choice pending. Ask in chat unless already answered: Which image generation tool would you like to use for this table’s artwork?')
