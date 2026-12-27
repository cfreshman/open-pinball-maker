import {playerReview} from './player-review.mjs'
import {resolve} from 'node:path'
const dir=process.argv[2]
if(!dir)throw Error('Supply the directory from check-view, e.g. node scripts/check-player.mjs evidence/final')
const r=playerReview(process.cwd(),dir,resolve('project/dist'),true)
console.log('Independent player view',r.verdict,'· reviews/player/'+r.key+'/result.json')
if(r.verdict==='rework')process.exitCode=2
