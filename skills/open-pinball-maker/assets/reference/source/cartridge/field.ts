import {lineHit,circleHit,inside,crossing} from '@kit'
// Functional Open Cadet CC0 geometry and MIT SpaceCadetPinball collision,
// adapted to Deep Space's 60-unit/world and 1ms fixed-step units.
// Native art, branding, audio and game narratives are not included.
import {cadetGeometry} from './layouts/cadet-functional-geometry'
import {cadetRay,cadetCollide,RayHit} from '@kit'
import {R,DT,drainY,shooter,batY} from '@kit'
const source=cadetGeometry.objects as any[]
const dot=(x:number,y:number,u:number,v:number)=>x*u+y*v
const cross=(x:number,y:number,u:number,v:number)=>x*v-y*u
const len=(x:number,y:number)=>Math.hypot(x,y)
const SCALE=60,OY=66.78
const mask=(o:any)=>o.layers.length?o.layers.reduce((a:number,b:number)=>a|1<<b,0):1
const sourceGroup=(g:number)=>source.find(o=>o.group===g)
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x))
const world=(x:number,y:number)=>[8-x/60,(y+OY)/60-14]
const P=(x:number,y:number):[number,number]=>[(8-x)*SCALE,(y+14)*SCALE-OY]
type Edge={group:number,mask:number,kind:string,e:number,s:number,threshold:number,boost:number,a?:number[],q?:number[],nx?:number,ny?:number,p?:number[],r?:number}
type Hit={d:number,x:number,y:number,nx:number,ny:number,edge:Edge}
function spec(o:any){
 const g=o.group,k=o.type===1005?'pop':o.type===1006?'drop':o.type===1019?'stand':o.type===1017?'sink':[469,470,471,472].includes(g)?'sling':o.type===1014?'kick':o.type===1013||o.type===1016?'gate':o.type===1001?'plunger':'wall'
 const material=o.material===95?[.5,.8]:o.material===96?[.6,.6]:o.material===97?[.5,.9]:o.material===98?[.8,.9]:[.6,.95]
 return {group:g,mask:mask(o),kind:k,e:material[0],s:material[1],threshold:k==='pop'?1.5:k==='sling'?.6:k==='drop'||k==='stand'?1.8:Infinity,boost:k==='pop'?(o.layers.includes(2)?7.2:10.2):k==='sling'?10.8:k==='drop'||k==='stand'?3:0}
}
export const nativeEdges:Edge[]=[]
function addLine(a:number[],b:number[],s:any,offset=R){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=len(dx,dy);if(l<.0001)return
 // Native outward perpendicular reverses under the screen's x reflection.
 const nx=-dy/l,ny=dx/l
 nativeEdges.push({...s,a:[a[0]+nx*offset,a[1]+ny*offset],q:[b[0]+nx*offset,b[1]+ny*offset],nx,ny})
}
function addCircle(p:number[],r:number,s:any){nativeEdges.push({...s,p:[...p],r})}
const wallTypes=new Set([1000,1010,1005,1006,1019,1016,1013,1017,1014,1001])
for(const o of source){
 if(o.group!==500&&!wallTypes.has(o.type))continue
 const s=spec(o)
 if(o.shape==='circle'){addCircle(o.p,o.r+R,s);continue}
 if(o.shape==='line'){addLine(o.pts[0],o.pts[1],s,R);continue}
 const pts=o.pts
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length],p=pts[(i+pts.length-1)%pts.length]
  // As in TEdgeSegment::install_wall, only convex corners are rounded.
  if(cross(a[0]-p[0],a[1]-p[1],b[0]-a[0],b[1]-a[1])<0)addCircle(a,R*1.001,s)
  addLine(a,b,s,o.group===106&&i===2?R-3:R)
 }
}
const ramps=(cadetGeometry.ramps as any[]).map(r=>{
 const edge=(record:number[])=>record[0]===1303?[P(record[3],record[4]),P(record[5],record[6])]:[P(record[4],record[5]),P(record[6],record[7])]
 const all=new Map<string,{a:number[],b:number[],center:number[],count:number}>()
 for(const t of r.triangles){
   const cc=[t.pts.reduce((a:number,p:number[])=>a+p[0],0)/3,t.pts.reduce((a:number,p:number[])=>a+p[1],0)/3]
   for(let j=0;j<3;j++){const a=t.pts[j],b=t.pts[(j+1)%3],k=[a.join(','),b.join(',')].sort().join('|'),old=all.get(k);if(old)old.count++;else all.set(k,{a,b,center:cc,count:1})}
 }
 const bounds=[...all.values()].filter(e=>e.count===1)
 const nearest=(raw:number[][])=>bounds.slice().sort((a,b)=>{
  const dst=(e:any)=>Math.min(len(e.a[0]-raw[0][0],e.a[1]-raw[0][1])+len(e.b[0]-raw[1][0],e.b[1]-raw[1][1]),len(e.b[0]-raw[0][0],e.b[1]-raw[0][1])+len(e.a[0]-raw[1][0],e.a[1]-raw[1][1]))
  return dst(a)-dst(b)
 })[0]
 const e1=r.records.find((v:number[])=>v[0]===1301),e2=r.records.find((v:number[])=>v[0]===1302)
 const l=nearest(r.group===101?edge(e1):edge(e2)),h=nearest(r.group===101?edge(e2):edge(e1))
 // Reference TRamp plane edges do not reflect. Physical walls already
 // exist in the authored collision groups 103/106 (and other layer walls).
 // Adding radius-inflated copies of plane edges would narrow the real chute
 // twice and stop the ball. Only authored walls are physical.
 return {...r,low:[l.a,l.b],high:[h.a,h.b]}
})
function planeAt(r:any,x:number,y:number){return r.triangles.find((p:any)=>inside([x,y],p.pts))}
function portalHit(b:any,x:number,y:number,ux:number,uy:number,max:number){
 const layer=b.nativeLayer||0
 let best:any
 for(const r of ramps){
  if(layer===1&&r.group!==b.nativeRamp)continue
  for(const end of ['low','high'] as const){
    // Data record 1301 has its entry flag off for the hidden return.
   // Egress into the back lane is one way. The exposed spinner path is
   // a separate physical route at deck level.
   if(layer===0&&r.group===105&&end==='high')continue
   const other=end==='low'?0:r.group===101?2:0
    if(layer!==1&&layer!==other)continue
    const [a,c]=r[end],dx=c[0]-a[0],dy=c[1]-a[1],den=cross(ux,uy,dx,dy)
    if(Math.abs(den)<1e-9)continue
    const d=cross(a[0]-x,a[1]-y,dx,dy)/den,u=cross(a[0]-x,a[1]-y,ux,uy)/den
    if(d<-.001||d>max||u<0||u>1)continue
    const xx=x+d*ux,yy=y+d*uy
    const after=planeAt(r,xx+ux*.5,yy+uy*.5)
    if(layer===1?!!after:!after)continue
    if(layer===0&&r.group===105&&end==='low'&&(u<.24||u>.76))continue
    if(!best||d<best.d)best={d:Math.max(0,d),x:xx,y:yy,r,end,after,other}
  }
 }
 return best
}
function crossPortal(m:any,b:any,p:any,ux:number,uy:number){
 b.p.x=p.x+ux*.04;b.p.y=p.y+uy*.04
 if((b.nativeLayer||0)===1){
   b.nativeLayer=p.other;b.nativeRamp=0;b.nativePlane=undefined
   if(p.end==='high'){
     if(p.r.group===101){b.nativeHeight=Math.max(40,b.p.z-R);m.rules.contact(m,101);m.rules.deckVisits++;m.flash('rampDeck',950)}
     else{b.p.z=R;m.rules.event(m,'relay');m.flash('relay',900)}
   }else b.p.z=R
 }else{
   b.nativeLayer=1;b.nativeRamp=p.r.group;b.nativePlane=p.after;b.p.z=R+(p.r.group===105?planeZ(p.after,b.p.x,b.p.y):Math.max(0,planeZ(p.after,b.p.x,b.p.y)))
   m.flash('rampEnter'+p.r.group,1000);m.emit('ramp')
 }
}
function planeZ(p:any,x:number,y:number){
 const [wx,wy]=world(x,y),[a,c,z]=p.native
 return (wx*a+wy*c+z)*60
}
const rollover=source.filter(o=>[1015,1020].includes(o.type))
const flags=source.filter(o=>o.type===1018||o.type===1024)
const popIds=[372,380,388,396],engines=[405,413,421]
const kicks=[sourceGroup(512),sourceGroup(514),sourceGroup(510)]
function scoreStationary(m:any,g:number){
 if(m.glow('target'+g)||m.tilted)return
 m.flash('target'+g,480);m.rules.spot(m,g)
}
function bounce(m:any,b:any,h:Hit){
 const e=h.edge,nx=h.nx,ny=h.ny
 b.p.x=h.x+nx*.03;b.p.y=h.y+ny*.03
 const speed=len(b.v.x,b.v.y)
 let dx=speed?b.v.x/speed:0,dy=speed?b.v.y/speed:0,q=-dot(nx,ny,dx,dy)
 if(q<0)q=-q
 else{dx=(dx+q*nx)*e.s+q*nx*e.e;dy=(dy+q*ny)*e.s+q*ny*e.e;const n=len(dx,dy)||1;dx/=n;dy/=n}
 const rebound=q*speed,after=speed-(1-e.e)*rebound
 const canKick=!m.tilted&&rebound>=e.threshold&&!m.glow('native'+e.group),boost=canKick?e.boost:0
 b.v.x=after*dx+boost*nx;b.v.y=after*dy+boost*ny
 if(canKick){
  m.flash('native'+e.group,105)
  if(e.kind==='pop'){
    const i=popIds.indexOf(e.group)
    if(i>=0){m.flash('pop'+i,230);m.rules.jet(m,i)}
    else{
     const j=engines.indexOf(e.group);m.rules.samples|=1<<j;if(m.rules.samples===7){m.rules.samples=0;m.rules.complete(m,"ENGINE SCAN","engine")}m.flash('engine'+j,250)
     m.add([1500,2500,3500,4500][m.rules.engine])
     m.rules.contact(m,e.group)
    }
    m.emit('pop')
  }else if(e.kind==='sling'){m.add(500);m.flash('sling'+(e.group%2),120);m.emit('sling');m.rules.contact(m,e.group)}
  else if(e.kind==='drop'){
    const n=e.group-432;m.rules.drop(m,Math.floor(n/3),n%3)
  }else if(e.kind==='stand')scoreStationary(m,e.group)
 }else if(rebound>3&&!m.glow('knock')){m.flash('knock',36);m.emit('hit',.45)}
}
function capture(m:any,b:any,g:number,kind:'sink'|'kicker',p:number[]){
 if(b.nativeHold)return
 const o=sourceGroup(g)
 const dest=kind==='sink'?m.rules.wormholeExit(g):g
 const exit=kind==='sink'?sourceGroup(dest).exit:p
 const v=dest===338||dest===342?[-14.85,14.85]:dest===340?[-14.85,-14.85]:g===344?[0,-21]:g===510?[0,-27]:g===512?[14.85,14.85]:[14.85,-14.85]
 b.nativeHold={until:m.time+(kind==='sink'?800:1100),p:exit,v,g}
 b.mode='cup';b.p.set(p[0],p[1],R);b.v.set(0,0,0);b.nativeLayer=0;b.nativeRamp=0
 m.emit('lock');m.flash('sink'+g,950)
 m.rules.contact(m,g)
}
function eligible(m:any,b:any,e:Edge){
 if(!(e.mask&(1<<(b.nativeLayer||0))))return false
 if(e.group===500)return m.rules.postUntil>m.time&&!m.tilted
 if(e.kind==='drop'){const n=e.group-432;if(m.rules.flags[Math.floor(n/3)]&1<<(n%3))return false}
 // The gate edge is also the entry switch when the kicker is lit.
 if(e.kind==='kick')return !!m.rescue[e.group===505?0:1]&&!m.tilted
 if(e.kind==='sink'&&(b.nativeCooldown||0)>m.time)return false
 return true
}
// Reserve the earned kick for this ball. Roll along the short cradle
// beneath the open gate, hold briefly, then release along the lane axis.
// From the moment the coil fires the ordinary solver owns the ball.
function seatKicker(m:any,b:any,side:number){
 m.rescue[side]=false
 const roll=clamp(Math.round((1440-b.p.y)*16/Math.max(1,b.v.y)),45,275)
 b.kicker={side,since:m.time,x:b.p.x,y:b.p.y,roll}
 b.v.set(0,0,0);b.mode='trap'
 m.emit('lock',.7);m.notify(side?'RIGHT KICKBACK':'LEFT KICKBACK','',720)
}
function runKicker(m:any,b:any){
 const k=b.kicker,age=m.time-k.since,u=Math.min(1,age/k.roll),s=k.side
 const x=s?832:60
 b.p.x=k.x+(x-k.x)*u*u*(3-2*u)
 b.p.y=k.y+(1440-k.y)*u*(2-u)
 if(age<700)return
 b.kicker=undefined;b.mode='deck'
 if(m.tilted){b.v.set(0,-13,0);return}
 b.returning=true
 b.v.set(s?.25:-.5,-33,0)
 m.flash('kick'+s,400);m.emit('kickback');m.notify('KICKBACK','',620)
}
function nativeMove(m:any,b:any){
 let remain=DT
 const excluded=new Set<Edge>()
 for(let n=0;n<10&&remain>1e-7;n++){
  const speed=len(b.v.x,b.v.y);if(speed<1e-9)return
  const x=b.p.x,y=b.p.y,ux=b.v.x/speed,uy=b.v.y/speed,max=speed*remain
  let best:Hit|undefined
  for(const e of nativeEdges){
   if(excluded.has(e)||!eligible(m,b,e))continue
   if(e.a){const a=e.a,q=e.q!;if(x+max<Math.min(a[0],q[0])-.2||x-max>Math.max(a[0],q[0])+.2||y+max<Math.min(a[1],q[1])-.2||y-max>Math.max(a[1],q[1])+.2)continue}
   else if(e.p&&(Math.abs(x-e.p[0])>max+e.r!||Math.abs(y-e.p[1])>max+e.r!))continue
   const h=e.a?lineHit(x,y,ux,uy,max,e):circleHit(x,y,ux,uy,max,e)
   if(h&&(!best||h.d<best.d))best=h
  }
  let bat:any,bhit:RayHit|undefined
  if(!b.nativeLayer&&b.p.y>batY-180&&b.p.y<batY+140)for(const f of m.bats){
    if(Math.abs(x-f.x)>180)continue
    const h=cadetRay(f,x,y,ux,uy,max);if(h&&(!bhit||h.d<bhit.d)){bat=f;bhit=h}
  }
  const portal=portalHit(b,x,y,ux,uy,max)
  if(portal&&(!best||portal.d<best.d)&&(!bhit||portal.d<bhit.d)){
    const t=portal.d/speed;if(t)b.move.updateDisplacements(t);crossPortal(m,b,portal,ux,uy);remain-=Math.max(t,.0001)
  }else if(bhit&&(!best||bhit.d<best.d)){
   const t=Math.max(0,bhit.d/speed);if(t)b.move.updateDisplacements(t)
   cadetCollide(bat,b,bhit,gain=>m.cadetImpact(bat,b,gain));remain-=Math.max(t,.0001)
  }else if(best){
   const e=best.edge,t=Math.max(0,best.d/speed);if(t)b.move.updateDisplacements(t)
   if(e.kind==='sink'){capture(m,b,e.group,'sink',[best.x,best.y]);return}
   if(e.group===501||e.group===502||e.kind==='kick'){
     const side=e.group===501||e.group===505?0:1
     if(m.rescue[side]&&!m.tilted&&b.v.y>0&&b.inPlay&&!m.balls.some((o:any)=>o.kicker?.side===side)){
       seatKicker(m,b,side);return
     }
   }
   if(e.kind==='plunger'&&!b.inPlay){b.mode='lane';b.v.set(0,0,0);b.p.set(shooter,1378.311,R);return}
   bounce(m,b,best);excluded.add(e);remain-=Math.max(t,.0001)
   if(best.d<0)return
  }else{b.move.updateDisplacements(remain);return}
 }
}
function transitions(m:any,b:any,oldX:number,oldY:number){
 const x=b.p.x,y=b.p.y,layer=b.nativeLayer||0
 if(layer===1){
  const r=ramps.find(q=>q.group===b.nativeRamp),p=r&&planeAt(r,x,y)
  if(p)b.nativePlane=p
  if(r&&b.nativePlane)b.p.z=R+(r.group===105?planeZ(b.nativePlane,x,y):Math.max(0,planeZ(b.nativePlane,x,y)))
 }else if(layer===2){
  const hole=sourceGroup(104)
  if(len(x-hole.p[0],y-hole.p[1])<hole.r){
    b.nativeLayer=0;b.nativeRamp=0;b.lift=Math.max(0,b.nativeHeight||40);b.fall=0;m.rules.deckExits++;m.flash('return0',850);m.emit('wire')
  }else b.p.z=R+(b.nativeHeight||65)
 }
}
function triggers(m:any,b:any,x0:number,y0:number){
 if(m.tilted)return
 const x=b.p.x,y=b.p.y,layer=b.nativeLayer||0
 const old:Set<number>=b.nativeInside||(b.nativeInside=new Set()),now=new Set<number>()
 for(const o of rollover){
  if(!(mask(o)&1<<layer)||!inside([x,y],o.pts))continue
  now.add(o.group);if(old.has(o.group))continue
  m.flash('roll'+o.group,420);if(o.group>522)m.emit('roll',.75)
  if(o.group>=520&&o.group<=522){m.topLane(o.group-520,b);m.rules.event(m,'lane')}
  else if(o.group>=528&&o.group<=530)m.rules.launchLane(m,o.group-528)
  else{
    if(o.group>=523&&o.group<=527)m.flash('return'+(x>480?1:0),440)
    else m.add(500)
    m.rules.contact(m,o.group)
  }
 }
 b.nativeInside=now
 for(const o of flags){
  if(o.type===1024&&b.inPlay)continue
  if(!crossing(x0,y0,x,y,o.pts[0],o.pts[1])||m.glow('flag'+o.group))continue
  m.flash('flag'+o.group,350);m.emit('wire')
  if(o.type===1018)m.rules.startSpin(m,o.group,len(b.v.x,b.v.y))
  else if(!b.inPlay){m.flash('skill'+(o.group-515),1500);m.add(350)}
 }
}
export function nativeAdvance(m:any,b:any){
 if(b.mode==='lane'){b.p.y=1378.311+m.power*62;return}
 if(b.kicker){runKicker(m,b);return}
 if(b.nativeHold){
  const h=b.nativeHold;if(m.time>=h.until){
    if(m.balls.some((o:any)=>o!==b&&o.mode==='deck'&&len(o.p.x-h.p[0],o.p.y-h.p[1])<2*R)){h.until=m.time+200;return}
    b.nativeHold=undefined;b.mode='deck';b.p.set(h.p[0],h.p[1],R);b.v.set(...h.v,0);b.nativeLayer=0;b.nativeCooldown=m.time+450;m.emit('serve')
  }return
 }
 if(b.mode!=='deck')return
 const oldX=b.p.x,oldY=b.p.y
 const layer=b.nativeLayer||0
 const noise=((Math.imul(b.age+17,1597334677)>>>0)/4294967296-.5)
 if(layer===1&&b.nativeRamp===101&&b.nativePlane){
  // The table field is active for every mask. The native edge manager
  // adds the launch-ramp field in columns 5..7, rows 7..8 only (the
  // 10 x 15 spatial grid, in the source's reflected X coordinates).
  const col=Math.floor((960-oldX)/96),row=Math.floor((oldY+OY)/116)
  const pitched=col>=5&&col<=7&&row>=7&&row<=8
  const g=b.nativePlane.native,strength=pitched?Math.sin(g[3])*.15:0
  const drag=pitched?.0004:.0002,speed=len(b.v.x,b.v.y)
  b.v.x+=-.1*Math.cos(g[4])*strength+.0002*noise*speed-drag*b.v.x
  b.v.y+=.1*(.0719138+Math.sin(g[4])*strength)-drag*b.v.y
 }else{
  if(layer===1&&b.nativePlane){
   const g=b.nativePlane.native,ax=-Math.cos(g[4])*Math.sin(g[3])*.15,ay=Math.sin(g[4])*Math.sin(g[3])*.15
   b.v.x+=ax*DT;b.v.y+=ay*DT
  }else b.v.y+=.0719138*DT
  const drag=Math.exp(-.2/1000)
  b.v.x=(b.v.x+.0002*noise*len(b.v.x,b.v.y))*drag;b.v.y*=drag
 }
 if(layer===0&&(b.nativeCooldown||0)<=m.time&&!m.tilted)for(const o of kicks){
  if(o.group===510&&!m.rules.wellLit)continue
  if(m.balls.some((x:any)=>x.nativeHold?.g===o.group))continue
  const dx=o.p[0]-b.p.x,dy=o.p[1]-b.p.y,dd=len(dx,dy)
  if(dd<o.r){
   const catchR=o.r*(o.group===512?.9:o.group===510?.05:.2)
   if(dd<catchR){capture(m,b,o.group,'kicker',o.p);return}
   if(dd>0){const force=o.group===510?.018:.0192;b.v.x+=dx/dd*force-b.v.x*.001;b.v.y+=dy/dd*force-b.v.y*.001}
  }
 }
 const speed=len(b.v.x,b.v.y);if(speed>36){b.v.x*=36/speed;b.v.y*=36/speed}
 b.age++
 nativeMove(m,b)
 if(b.mode!=='deck')return
 // Never spend an earned recovery on a straight trip back down an
 // outlane. End protection when the player has a real flipper feed.
 if(b.returning&&!b.nativeLayer&&b.v.y>0&&b.p.y>=1230&&b.p.y<=1497&&
    Math.abs(b.p.x-480)<(b.p.y<1360?300:186))b.returning=false
 transitions(m,b,oldX,oldY)
 triggers(m,b,oldX,oldY)
 if(!b.inPlay&&b.p.x<850&&b.p.y<650)m.enter(b)
 if(b.lift>0&&!(b.nativeLayer||0)){b.fall+=1.81751*DT;b.lift=Math.max(0,b.lift-b.fall*DT);b.p.z=R+b.lift}
 else if(!(b.nativeLayer||0))b.p.z=R
 b.v.z=0
 if(b.p.y>drainY||b.p.x<-25||b.p.x>985||b.p.y<-110){b.mode='gone';return}
}
