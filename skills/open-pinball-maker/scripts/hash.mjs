import {digest} from './fingerprints.mjs'
if(!process.argv[2])throw Error('Provide one or more file paths')
for(const p of process.argv.slice(2))console.log(digest(p),p)
