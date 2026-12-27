// Run in the assignment root for an existing game with its earlier journal.
import {independent} from './independent-map.mjs'
import {local} from './proof.mjs'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.cwd()
assert(existsSync(resolve(root,'assignment.json'))&&process.argv.length===3,'Use node scripts/check-map.mjs design/proposal.svg from an assignment')
const result=await independent(root,local(root,process.argv[2]),resolve(root,'reviews'))
console.log('Independent map decision:',result.verdict,'· reviews/independent/'+result.key+'/result.json')
if(result.verdict!=='pass')process.exitCode=2
