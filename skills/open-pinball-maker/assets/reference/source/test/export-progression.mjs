import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const data=(await build({stdin:{contents:"export * from './signals';export * from './space-missions'",resolveDir:process.cwd()+'/cartridge'},alias:{'@kit':process.cwd()+'/engine/sdk.ts'},bundle:true,format:'esm',write:false})).outputFiles[0]
const {signalPlan,spaceProgram,innerRing,outerRing}=await import('data:text/javascript;base64,'+Buffer.from(data.contents).toString('base64'))
const lamps=signalPlan().filter(l=>l.number).map(({number,group,x,y,z,tone,r,form,angle})=>({number,group,x:+x.toFixed(3),y:+y.toFixed(3),z,tone,r,form,angle:+angle.toFixed(4)}))
const physical=JSON.parse(readFileSync('reference/cadet-functional-geometry.json'))
const report={table:'Deep Space',units:'X right, Y down, Z above playfield. One ball diameter is 36 units.',physical,lamps,progression:spaceProgram,innerRing,outerRing}
writeFileSync('reference/deep-space.json',JSON.stringify(report,null,2))
const lines=[
'# Deep Space · Mission guide',
'',
'The three orange targets beside the raised deck choose the next mission. The last one struck selects a task. Light all three before accepting to select the fourth option in your rank. Shoot the curved orange ramp to accept. The accepting shot does not count toward the first task.',
'',
'Follow the flashing lamps and the short instruction in the score panel. Each completed mission fills part of the outer ring. Fill its 18 lights to advance one rank on the inner ring. The game keeps running after promotion. The last completed mission cannot be selected again until you complete a different one.',
'',
'The fuel lights dim as the ball stays in play. Run up the left fuel lane or finish its target bank to restore fuel. Emptying the gauge ends a live mission. A normal drain clears that ball’s task, while an automatic save preserves it. Pause to see rank, progress, mission count and the current task.',
'',
'## Mission selection',
'',
'| Rank | Top | Middle | Bottom | All three |',
'| --- | --- | --- | --- | --- |',
...spaceProgram.ranks.map((r,i)=>'| '+r+' | '+spaceProgram.ladder[i].map(n=>spaceProgram.missions.find(m=>m.id===n).name).join(' | ')+' |'),
'',
'## Tasks and awards',
'',
'| Mission | Order of play | Start | Finish | Rank lights |',
'| --- | --- | ---: | ---: | ---: |',
...spaceProgram.missions.map(m=>'| '+m.name+' | '+m.tasks.map(q=>q.prompt.replace(' • # LEFT',' × '+q.count)).join(' → ')+' | '+m.start.toLocaleString('en-US')+' | '+m.award.toLocaleString('en-US')+' | '+m.progress+' |'),
'',
'The yellow wormhole sits on the right below the spinner. The red wormhole is the small opening near the upper right. The green wormhole is at the upper left. The larger opening behind red is Hyperspace, reached through the right spinner lane. During Secret Mission it gives its own award and leaves red active.',
'',
'The right drop bank upgrades spinners. The middle bank earns medals. The upper bank raises the multiplier. Complete the top rollovers to upgrade the four main bumpers, or the three raised rollovers to upgrade the deck bumpers. Both sets of lane lights rotate with the flippers.',
'',
'In Time Warp the ramp advances rank and grants progress. Hyperspace goes back one rank without granting progress. The right and left hazard sets arm the corresponding outlane kickbacks. Hyperspace can light a timed center post, an extra ball and the gravity well in sequence.',
'',
'## Implementation and checks',
'',
'The TypeScript runner in engine/progression.ts accepts a table definition. Deep Space uses cartridge/space-missions.ts and cartridge/flight-rules.ts. Inputs come from real table switches in cartridge/field.ts. Other boards can supply independent switch maps, objectives, awards, lamp groups and timing.',
'',
'The reference/deep-space.json export includes the physical map, switch IDs, lamp locations and task sequences. The source of the measured layout is [Open Cadet](https://github.com/andrewnakas/open-cadet). Mission behavior was checked against the [MIT controller](https://github.com/k4zmu2a/SpaceCadetPinball/blob/cb9b7b886244a27773f66b0b19fdc2998392565e/SpaceCadetPinball/control.cpp). All gameplay runs in our TypeScript engine. This is a progression port. Scoring outside missions, timing, presentation, launch saves, kickback behavior and the no-repeat rule retain cabinet-specific decisions.',
'',
'The 36 rank choices and 29 stages are checked with switch events in test/native-mission.mjs. An additional regression uses eight independently seeded inlane feeds on the same machine. It selects and accepts Secret Mission, verifies that an intervening Hyperspace hit does not substitute for red, and finishes on green. The shot times in these tests are relative to a specific test feed. They are not universal timing cues for players.',
'',
'The 139 light records in cartridge/cadet-lamps.ts are numerical sprite bounds. cartridge/signals.ts reverse-projects their centers onto the table and seats them on the physical hardware. The 3D materials, lens shapes, colors and attract sequence belong to Deep Space. Seven physical bumper cap lamps are additional to the switch-controlled inserts.'
]
writeFileSync('reference/MISSIONS.md',lines.join('\n')+'\n')
