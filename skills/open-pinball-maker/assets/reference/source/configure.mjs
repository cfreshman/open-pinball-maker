// Set the independent seats for this local build, using existing cartridges.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const seats=process.argv.slice(2)
if(!seats.length)throw Error('Pass the cartridge folder for each seat')
for(const item of seats){
  if(!/^[a-z0-9][a-z0-9_-]*$/.test(item))throw Error('Use a local folder identifier')
  const root='dist/cartridges/'+item+'/'
  const m=JSON.parse(readFileSync(root+'manifest.json','utf8'))
  if(m.api!==1||m.main!=='index.js'||createHash('sha256').update(readFileSync(root+'index.js')).digest('hex')!==m.sha256)throw Error('Invalid cartridge '+item)
}
writeFileSync('dist/lineup.json',JSON.stringify({seats})+'\n')
console.log('Configured',seats.length,'seats')

