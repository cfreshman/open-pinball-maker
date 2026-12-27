// Deep Space lower mechanism. All geometry is measured in deck units.
// Open Cadet CC0 geometry. Collision response adapted from SpaceCadetPinball
// (MIT, see vendor/SPACECADET-MIT-LICENSE). Shared swept bats remain untouched.
import * as T from 'three'
import {H} from './geometry'
import {layouts,fixedLower} from './lower-data.mjs'
import {R,DT,batY,drainY} from './geometry'
import {lineHit,circleHit,inside,Edge,Hit} from './contacts'
import {cadetRay,cadetCollide,RayHit} from './cadet-flipper'

export type LowerChoice='ordinary-only'|'extra-left'|'extra-right'
const len=Math.hypot
const dot=(a:number,b:number,c:number,d:number)=>a*c+b*d
const cross=(a:number,b:number,c:number,d:number)=>a*d-b*c
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mask=(o:any)=>o.layers.length?o.layers.reduce((a:number,b:number)=>a|1<<b,0):1
function edgesOf(objects:any[]){
 const out:Edge[]=[]
 const circle=(p:number[],r:number,s:any)=>out.push({...s,p,r})
 function line(a:number[],b:number[],s:any){
   const dx=b[0]-a[0],dy=b[1]-a[1],d=len(dx,dy)
   if(d<.0001)return
   const nx=-dy/d,ny=dx/d
   out.push({...s,a:[a[0]+nx*R,a[1]+ny*R],q:[b[0]+nx*R,b[1]+ny*R],nx,ny})
 }
 for(const o of objects){
   if(o.type===1015||o.type===1007)continue
   const g=o.group
   const sling=g===469||g===470
   const [e,s]=o.material===95?[.5,.8]:o.material===96?[.6,.6]:o.material===97?[.5,.9]:o.material===98?[.8,.9]:[.6,.95]
   const kind=sling?'sling':o.type===1014?'kick':o.type===1013?'gate':'wall'
   const mat={group:g,mask:mask(o),kind,e,s,threshold:sling?.6:Infinity,boost:sling?10.8:0}
   if(o.shape==='circle'){circle(o.p,o.r+R,mat);continue}
   if(o.shape==='line'){line(o.pts[0],o.pts[1],mat);continue}
   const points=o.pts,n=points.length,loop=o.shape!=='open-chain'
   for(let i=0;i<n-(loop?0:1);i++){
     const a=points[i],b=points[(i+1)%n],p=points[(i+n-1)%n]
     if((loop||i>0)&&cross(a[0]-p[0],a[1]-p[1],b[0]-a[0],b[1]-a[1])<0)circle(a,R*1.001,mat)
     line(a,b,mat)
   }
 }
 return out
}
function bounce(m:any,b:any,h:Hit){
 const {edge:e,nx,ny}=h
 b.p.x=h.x+nx*.03;b.p.y=h.y+ny*.03
 const speed=len(b.v.x,b.v.y)
 let dx=speed?b.v.x/speed:0,dy=speed?b.v.y/speed:0,q=-dot(nx,ny,dx,dy)
 if(q<0)q=-q
 else{dx=(dx+q*nx)*e.s+q*nx*e.e;dy=(dy+q*ny)*e.s+q*ny*e.e;const n=len(dx,dy)||1;dx/=n;dy/=n}
 const rebound=q*speed,after=speed-(1-e.e)*rebound
 const canKick=!m.tilted&&rebound>=e.threshold&&!m.glow('native'+e.group),boost=canKick?e.boost:0
 b.v.x=after*dx+boost*nx;b.v.y=after*dy+boost*ny
 if(canKick){
   m.flash('native'+e.group,105);m.add(500);m.flash('sling'+e.group%2,120)
   m.emit('sling');m.rules.contact?.(m,e.group)
 }else if(rebound>3&&!m.glow('knock')){m.flash('knock',36);m.emit('hit',.45)}
}
function seat(m:any,b:any,side:number){
 m.rescue[side]=false
 const roll=clamp(Math.round((1440-b.p.y)*16/Math.max(1,b.v.y)),45,275)
 b.kicker={side,since:m.time,x:b.p.x,y:b.p.y,roll}
 b.v.set(0,0,0);b.mode='trap';m.emit('lock',.7);m.notify(side?'RIGHT KICKBACK':'LEFT KICKBACK','',720)
}
function kick(m:any,b:any,spec:any){
 const k=b.kicker,age=m.time-k.since,u=Math.min(1,age/k.roll),s=k.side
 const x=spec.lanes.find((l:any)=>l.kind==='outlane'&&l.side===(s?'right':'left')).kickX
 b.p.x=k.x+(x-k.x)*u*u*(3-2*u);b.p.y=k.y+(1440-k.y)*u*(2-u)
 if(age<700)return
 b.kicker=undefined;b.mode='deck'
 if(m.tilted){b.v.set(0,-13,0);return}
 b.returning=true
 // Preserve the original kick impulse in the guide's local frame.
 const wide=spec.outlet?.side===(s?'right':'left')
 b.v.set((s?1:-1)*(wide?.5:.25),-33,0)
 m.flash('kick'+s,400);m.emit('kickback');m.notify('KICKBACK','',620)
}
function step(m:any,b:any,edges:Edge[]){
 let remain=DT
 const excluded=new Set<Edge>()
 for(let n=0;n<10&&remain>1e-7;n++){
   const speed=len(b.v.x,b.v.y);if(speed<1e-9)return
   const x=b.p.x,y=b.p.y,ux=b.v.x/speed,uy=b.v.y/speed,max=speed*remain
   let best:Hit|undefined
   for(const e of edges){
     if(excluded.has(e)||!(e.mask&1<<(b.nativeLayer||0)))continue
     if(e.group===500&&(!(m.rules.postUntil>m.time)||m.tilted))continue
     if(e.kind==='kick'&&(!m.rescue[e.group===505?0:1]||m.tilted))continue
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
   if(bhit&&(!best||bhit.d<best.d)){
     const t=Math.max(0,bhit.d/speed);if(t)b.move.updateDisplacements(t)
     cadetCollide(bat,b,bhit,gain=>m.cadetImpact(bat,b,gain));remain-=Math.max(t,.0001)
   }else if(best){
     const e=best.edge,t=Math.max(0,best.d/speed);if(t)b.move.updateDisplacements(t)
     if(e.group===501||e.group===502||e.kind==='kick'){
       const side=e.group===501||e.group===505?0:1
       if(m.rescue[side]&&!m.tilted&&b.v.y>0&&b.inPlay&&!m.balls.some((o:any)=>o.kicker?.side===side)){
         seat(m,b,side);return
       }
     }
     bounce(m,b,best);excluded.add(e);remain-=Math.max(t,.0001)
     if(best.d<0)return
   }else{b.move.updateDisplacements(remain);return}
 }
}

// The cabinet owns incoming deck motion below the seam. Upper route logic must
// actually drive the ball into the port on layer 2. No placement or snap-to-lane.
export function makeLowerField(name:LowerChoice,supplier?:string){
 const layout=layouts[name] as any
 if(!layout||typeof layout.axis!=='number')throw Error('Unknown lower template')
 const port=layout.outlet
 if(port?!supplier?.trim():supplier!==undefined)throw Error('Supply a route ID only for a dedicated upper return')
 const edges=edgesOf(port?[...layout.objects,port.edge]:layout.objects)
 const sensors=layout.objects.filter((o:any)=>o.type===1015)
 function advance(m:any,b:any){
   if(b.kicker){kick(m,b,layout);return true}
   if(b.mode!=='deck'||!b.inPlay||b.nativeHold)return false
   const high=b.nativeLayer===2
   if(high){
     if(!port||b.p.y<1100||Math.abs(b.p.x-port.port[0])>98||b.returnRoute!==supplier)return false
   }else if(b.nativeLayer||b.p.y<1160)return false
   const noise=((Math.imul(b.age+17,1597334677)>>>0)/4294967296-.5)
   const drag=Math.exp(-.2/1000)
   b.v.y+=.0719138*DT;b.v.x=(b.v.x+.0002*noise*len(b.v.x,b.v.y))*drag;b.v.y*=drag
   const speed=len(b.v.x,b.v.y);if(speed>36){b.v.x*=36/speed;b.v.y*=36/speed}
   b.age++;step(m,b,edges)
   if(b.mode!=='deck')return true
   if(b.returning&&!b.nativeLayer&&b.v.y>0&&b.p.y>=1230&&b.p.y<=1497&&Math.abs(b.p.x-layout.axis)<(b.p.y<1360?300:186))b.returning=false
   if(high){
     const {p,r}=port.hole
     if(len(b.p.x-p[0],b.p.y-p[1])<r){
       b.nativeLayer=0;b.nativeRamp=0;b.returnRoute=undefined
       b.lift=Math.max(0,b.nativeHeight||65);b.fall=0
       m.flash('return'+(port.side==='left'?0:1),850);m.emit('wire')
       m.rules.lowerExit?.(m,supplier)
     }else b.p.z=R+(b.nativeHeight||65)
   }
   if(!m.tilted){
     const now=new Set<number>()
     if(!b.nativeLayer)for(const o of sensors){
       if(!inside([b.p.x,b.p.y],o.pts))continue
       now.add(o.group);if(b.nativeInside.has(o.group))continue
       m.flash('roll'+o.group,420);m.emit('roll',.75);m.flash('return'+(b.p.x>layout.axis?1:0),440)
       m.rules.contact?.(m,o.group)
     }
     b.nativeInside=now
   }
   if(b.lift>0&&!b.nativeLayer){b.fall+=1.81751*DT;b.lift=Math.max(0,b.lift-b.fall*DT);b.p.z=R+b.lift}
   else if(!b.nativeLayer)b.p.z=R
   b.v.z=0
   if(b.p.y>drainY||b.p.x<-25||b.p.x>985)b.mode='gone'
   return true
 }
 // The ordinary deck does not keep the optional 524 switch or an unused hole.
 return {layout,supplier,advance}
}
export {fixedLower}

// Optional stock mesh assembly. The motorized bats are mounted by the host.
// A cartridge may supply materials and build additional themed caps or inserts.
export function buildLowerHardware(h:any,lowerField:any,finish:any={}){
 const f=lowerField.layout
 const {cyl,box,hoop,combine,tube}=h
 const steel=finish.steel??h.silver,lip=finish.lip??h.gold,body=finish.body??h.ink
 const rubber=finish.rubber??h.metal('#b73824',30),cap=finish.cap??h.solid[0],accent=finish.accent??h.white
 function plate(points:number[][],z:number,height:number,mat:any){
    const shape=new T.Shape()
    points.forEach(([x,y],i)=>{if(i===0)shape.moveTo(x,H-y);else shape.lineTo(x,H-y)})
    shape.closePath()
    const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false})
    combine(mat,g,new T.Vector3(0,0,z))
 }
 function bar(a:number[],b:number[],z:number,w:number,depth:number,mat:any){
   const dx=b[0]-a[0],dy=b[1]-a[1]
   box((a[0]+b[0])/2,(a[1]+b[1])/2,z,len(dx,dy),w,depth,mat,Math.atan2(dy,dx))
 }
 for(const o of f.objects){
   if(o.layers.length)continue
   const n=o.group
   if(o.type===1000&&![288,301,469,470].includes(n)){
     const back=[285,291,1601,1602].includes(n)
     const p=o.pts.map(([x,y]:number[])=>[x,Math.max(1140,y)])
     plate(p,0,back?26:25,body)
     if(!back&&n!==1615)plate(p,25,2,steel)
     if(n===329||n===330){
       const mid=(i:number)=>[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2]
       bar(mid(0),mid(2),29,5,3,accent)
     }
   }
   if(o.type===1010){
     const [x,y]=o.p
     cyl(x,y,14,o.r,28,steel);cyl(x,y,29,o.r*.72,3,body);cyl(x,y,31,o.r*.45,2,lip)
   }
   if(o.type===1013){
     const [a,b]=o.pts
     const gate=h.mesh(new T.BoxGeometry(len(a[0]-b[0],a[1]-b[1]),5,9),steel,(a[0]+b[0])/2,(a[1]+b[1])/2,11)
     gate.rotation.z=-Math.atan2(b[1]-a[1],b[0]-a[0])
     const s=n===501?0:1
     h.liveLamps.push((m:any)=>{
       const down=m.tilted||!(m.rescue[s]||m.balls.some((b:any)=>b.kicker?.side===s))
       if(down!==gate.visible){gate.visible=down;h.dirty(0,.67,1,.21)}
     })
   }
 }
 for(const [i,posts] of f.postCenters.entries()){
   const capPts=f.caps[i]
   plate(f.objects.find((o:any)=>o.group===(i?301:288)).pts,0,31,body)
   for(let j=0;j<3;j++){
     const a=posts[j],b=posts[(j+1)%3]
     bar(a,b,16,22,17,rubber);bar(a,b,25,21,5,accent)
     cyl(...a,18,11,36,steel);cyl(...a,42,6,4,lip)
   }
   plate(capPts,33,8,cap)
   const X=(x:number)=>(i?960-x:x)+f.shift
   bar([X(237),1200],[X(311),1377],42,8,3,lip)
 }
 for(const lane of f.lanes){
   if(lane.kind==='outlane'){
     box(lane.kickX,1459,6,31,10,12,steel)
     box(lane.kickX,1466,6,29,4,13,lip)
   }
   h.light(lane.x,1253.22,3,6,lane.kind==='outlane'?'#ed7658':'#65efe3',(m:any)=>!!m.glow('roll'+lane.switchId),true)
 }
 if(f.outlet){
   const route=f.outlet
   // The open-chain guide continues into the cartridge's real return above Y=1100.
   const [x,y]=route.hole.p
   for(const o of [route.edge,...f.objects.filter((o:any)=>o.layers.includes(2))]){
     for(let j=1;j<o.pts.length;j++)bar(o.pts[j-1],o.pts[j],77,3,24,steel)
   }
   for(const d of [-1,1])tube([[x+d*13,1100,62],[x+d*13,1165,62],[x+d*13,1212,62]],2.6,steel)
   hoop(x,y,65,route.hole.r+2,1.7,lip)
 }
}
