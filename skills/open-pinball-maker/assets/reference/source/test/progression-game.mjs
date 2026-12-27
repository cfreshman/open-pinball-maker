import {Machine,board,pivot,arm,batY,rest,R,aux} from './agency-model.mjs'
import {writeFileSync} from 'node:fs'
const version=process.cwd().includes('/v1-')?'v1':'v2', count=+(process.argv[3]||16), tag=process.argv[4]||'agency'
const range=[0,1,2], inc=(o,k)=>o[k]=(o[k]||0)+1, q=(v,n=1)=>+v.toFixed(n)
function run(seed,tier){
 const rng=(s)=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/2**32)
 const player=rng(seed^0x789b2), phys=rng(seed^0x9e3779b9), launch=rng(seed^0x2222), m=new Machine();m.random=phys
 const controls=[], events=[], shots=[], opportunities=[], drains=[], last=new Map(), meaningful=[], intervals=[], counts={}, pending=[null,null], due=[0,0], cooldown=[0,0]
 const horizon=130000, pressLead=[45,28,15][tier], motorLatency=[30,16,7][tier], jitter=[29,16,7][tier], hold=[75,85,95][tier]
 let release=0,power=0,manual=0,award=0,lastMeaning=0,lastBall=0, lastShot=-10000, lastDecision=-10000, stages=0,lastStage
 function record(type,key,b){events.push({t:m.time,type,key,round:m.round,b:b&&[q(b.p.x),q(b.p.y),q(b.v.x),q(b.v.y),b.mode]})}
 function mark(type,key){meaningful.push([m.time,type,key]);if(lastMeaning)intervals.push(m.time-lastMeaning);lastMeaning=m.time}
 if(m.rules){const old=m.rules.event.bind(m.rules);m.rules.event=(mm,k)=>{old(mm,k);if(k!=='pop'){record('switch',k);mark('switch',k)}}}
 else {const route=m.route.bind(m);m.route=(k)=>{route(k);record('switch',k);mark('switch',k)}}
 m.effect=(k,n)=>{
  inc(counts,k)
  if(k==='rubber'){lastShot=m.time;const b=m.balls.filter(b=>b.mode==='deck').sort((a,b)=>Math.abs(a.p.y-batY)-Math.abs(b.p.y-batY))[0];shots.push({t:m.time,b:b&&[q(b.p.x),q(b.p.y),q(b.v.x),q(b.v.y)]});record('contact',k,b);mark('contact',k)}
  if(k==='award'){award++;record('award',m.call);mark('award',m.call)}
  if(k==='drain'){record('drain',k);drains.push({t:m.time,round:m.round,afterContact:m.time-lastShot,afterOpportunity:m.time-lastDecision,near:lastBall,previous:events.filter(e=>e.type==='switch').at(-1)})}
 }
 for(let t=0;t<horizon&&!m.gameOver;t++){
   if(m.ready){if(!release){power=.49+launch()*.51;release=t+650}
     if(t===release){m.drag(power);m.launch();manual++;controls.push([t,'launch',q(power,3)]);release=0}}
   for(const i of [0,1]){
      if(m.bats[i].on&&t>=due[i]){m.setButton(i,false);controls.push([t,'up',i]);cooldown[i]=t+65}
      if(pending[i]!==null&&t>=pending[i]&&!m.ready&&!m.bats[i].on){m.setButton(i,true);controls.push([t,'down',i]);due[i]=t+hold;pending[i]=null}
   }
   if(t%16===0&&!m.ready){
    for(const b of m.balls){
      if(b.mode!=='deck'||!b.inPlay||b.lift>R||b.v.y<.5)continue
      const f=b.p.x<480?0:1,x=f?960-b.p.x:b.p.x
      const projected=x+(f?-b.v.x:b.v.x)*.1*15, reach=(projected>=pivot-35&&projected<=480+12)
      const targetY=batY+Math.max(0,x-pivot)*Math.tan((rest-90)*Math.PI/180)-R-15
      const remaining=(targetY-b.p.y)/Math.max(.1,b.v.y*.1)
      if(reach&&b.p.y>batY-250&&b.p.y<batY+60&&remaining>=-30){
        const state=last.get(b.id)||{}
        if(!state.op||t-state.op>320){state.op=t;last.set(b.id,state);lastDecision=t;opportunities.push({t,side:f,x:q(b.p.x),y:q(b.p.y),vx:q(b.v.x),vy:q(b.v.y),remaining:q(remaining)});mark('opportunity','flipper')}
        if(!m.bats[f].on&&pending[f]===null&&t>=cooldown[f]&&remaining<=pressLead+motorLatency&&remaining>=-24){
           const delay=Math.max(0,motorLatency+(player()-.5)*2*jitter)
           if(player()<([.16,.05,0][tier]))cooldown[f]=t+150
           else pending[f]=t+Math.round(delay)
        }
      }
      if(aux&&aux.length&&Math.abs(b.p.x-aux.x)<aux.length+15&&Math.abs(b.p.y-aux.y)<75){
        const i=board.aux?.side??0
        if(!m.bats[i].on&&pending[i]===null&&t>=cooldown[i])pending[i]=t+motorLatency
      }
    }
   }
   const oldBalls=m.balls.map(b=>[b.id,b.p.x,b.p.y,b.v.x,b.v.y,b.mode])
   m.step()
   for(const b of m.balls){if(b.mode==='deck'&&b.inPlay&&b.p.y>batY-100)lastBall=[q(b.p.x),q(b.p.y),q(b.v.x),q(b.v.y)]}
   const p=m.rules?JSON.stringify([m.rules.state,m.rules.stageName,m.rules.course.completed,m.rules.course.rank,m.rules.course.remaining]):JSON.stringify([m.mission,m.missionsDone,m.passes,m.tide?.voyage?.level])
   if(p!==lastStage){stages++;lastStage=p;record('progress',p)}
 }
 let confirmed=opportunities.filter(o=>shots.some(s=>s.t>=o.t&&s.t-o.t<300)).length, switchAfter=shots.filter((s,i)=>events.some(e=>e.type==='switch'&&e.t>s.t&&e.t<(shots[i+1]?.t??s.t+10000))).length
 const flow=[]
 const ss=events.filter(e=>e.type==='switch')
 for(let i=1;i<ss.length;i++){let a=ss[i-1],b=ss[i];if(a.key!==b.key&&a.round===b.round&&shots.some(s=>s.t>a.t&&s.t<b.t))flow.push([a.key,b.key,b.t-a.t])}
 return {seed,tier,time:m.time,gameOver:m.gameOver,manual,award,counts,stages,shots:shots.length,opportunities:opportunities.length,confirmed,switchAfter,flow,intervals,drains,controls,events,opportunityTrace:opportunities,contactTrace:shots}
}
const games=[]
for(let i=0;i<count;i++)for(let tier=0;tier<3;tier++){let g=run(44423+8191*i,tier);games.push(g);console.log(board.slug,version,i,tier,g.time,g.opportunities,g.shots,g.switchAfter,g.award,g.flow.length)}
writeFileSync(tag+'-'+board.slug+'.json',JSON.stringify({version,board:board.slug,params:{count,horizon:120000},games}))
