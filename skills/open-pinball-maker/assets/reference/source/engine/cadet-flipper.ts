// Space Cadet-compatible flipper collision and constant-speed drive.
// Adapted from MIT-licensed SpaceCadetPinball (k4zmu2a and contributors),
// TFlipperEdge.cpp, TFlipper.cpp and maths.cpp, commit cb9b7b886244a27773f66b0b19fdc2998392565e.
// The accompanying MIT notice is retained. Coordinates and timing are adapted
// to the 1 ms engine.
import {R,DT} from './geometry'
const dot=(x:number,y:number,u:number,v:number)=>x*u+y*v
const cross=(x:number,y:number,u:number,v:number)=>x*v-y*u
const norm=(x:number,y:number):[number,number]=>{const d=Math.hypot(x,y)||1;return [x/d,y/d]}
const scale=.6 // 60 cabinet units per reference world unit; velocity per 10ms
export type RayHit={d:number,x:number,y:number,nx:number,ny:number}
type F={length:number,heel:number,tip:number,index:number,x:number,y:number,sign:number,start:number,end:number,on:boolean,until:number,state:{angle:number},cadet?:{delta:number,omega:number,active:boolean}}
type B={p:any,v:any,mode:string,inPlay:boolean,lift:number,move:any,shotAt:number,bat:number}
const sizes=(f:F)=>[f.length,f.heel+R,f.tip+R] as const
function shape(f:F){
 const a=f.state.angle,ux=Math.sin(a),uy=-Math.cos(a),px=-uy,py=ux
 const [length,base,tpr]=sizes(f),tx=f.x+length*ux,ty=f.y+length*uy
 // These endpoints are the reference's expanded taper, not an arbitrary capsule.
 const plus:[number,number,number,number]=[tx+px*tpr,ty+py*tpr,f.x+px*base,f.y+py*base]
 const minus:[number,number,number,number]=[f.x-px*base,f.y-py*base,tx-px*tpr,ty-py*tpr]
 return {ux,uy,px,py,tx,ty,base,tpr,length,plus,minus}
}
function lineNormal(l:[number,number,number,number]){const [u,v]=norm(l[2]-l[0],l[3]-l[1]);return [v,-u] as const}
function circleRay(x:number,y:number,dx:number,dy:number,max:number,cx:number,cy:number,r:number):RayHit|undefined{
 const lx=cx-x,ly=cy-y,tca=dot(lx,ly,dx,dy);if(tca<0)return
 const q=lx*lx+ly*ly,disc=r*r-q+tca*tca;if(disc<0)return
 const d=tca-Math.sqrt(disc);if(q>=r*r&&(d<0||d>max))return
 const xx=x+d*dx,yy=y+d*dy,[nx,ny]=norm(xx-cx,yy-cy);return {d,x:xx,y:yy,nx,ny}
}
function lineRay(x:number,y:number,dx:number,dy:number,max:number,l:[number,number,number,number]):RayHit|undefined{
 const [x0,y0,x1,y1]=l,[u,v]=norm(x1-x0,y1-y0),projection=dot(u,v,-dy,dx)
 if(projection>=-1e-10)return
 const d=cross(u,v,x-x0,y-y0)/projection;if(d<-.12||d>max)return
 const xx=x+d*dx,yy=y+d*dy,s=dot(xx-x0,yy-y0,u,v)
 if(s<0||s>Math.hypot(x1-x0,y1-y0))return
 return {d,x:xx,y:yy,nx:v,ny:-u}
}
export function cadetRay(f:F,x:number,y:number,dx:number,dy:number,max:number):RayHit|undefined{
 const s=shape(f),hits=[lineRay(x,y,dx,dy,max,s.plus),circleRay(x,y,dx,dy,max,f.x,f.y,s.base),circleRay(x,y,dx,dy,max,s.tx,s.ty,s.tpr),lineRay(x,y,dx,dy,max,s.minus)]
 let h:RayHit|undefined;for(const a of hits)if(a&&(!h||a.d<h.d))h=a;return h
}
export function cadetCollide(f:F,b:B,h:RayHit,callback:(gain:number)=>void){
 const s=shape(f),nx=h.nx,ny=h.ny,m=f.cadet,before=Math.hypot(b.v.x,b.v.y)
 const qx=h.x-f.x,qy=h.y-f.y,radial=Math.hypot(qx,qy),denom=s.length+s.tpr
 let elasticity=.75,boost=0
 if(m&&m.active){
  const dir=Math.sign(m.omega),front=dot(qx,qy,s.px*dir,s.py*dir)>0
  if(radial*radial>s.base*s.base*1.01){
   if(front){
    const face=dir>0?s.plus:s.minus,[fx,fy]=lineNormal(face)
    boost=.9*Math.max(0,dot(fx,fy,nx,ny))*Math.abs(m.omega)*scale*radial/denom
   }else elasticity=Math.max(0,(1-radial/denom)*elasticity)
  }
 }
 b.p.x=h.x+nx*.03;b.p.y=h.y+ny*.03
 let dx=before?b.v.x/before:0,dy=before?b.v.y/before:0,q=-dot(nx,ny,dx,dy)
 if(q<0)q=-q
 else [dx,dy]=norm((dx+q*nx)*.5+q*nx*elasticity,(dy+q*ny)*.5+q*ny*elasticity)
 const speed=before-(1-elasticity)*q*before
 b.v.x=speed*dx+boost*nx;b.v.y=speed*dy+boost*ny
 callback(Math.hypot(b.v.x,b.v.y)-before)
}
export function cadetPlan(f:F,up:boolean){
 const a=f.state.angle,to=(up?f.end:f.start)*f.sign,remain=to-a
 // Reference drive is constant angular speed, immediately reversed on input.
 const omega=Math.sign(remain)*Math.abs(f.end-f.start)/(up?.04:.08)
 f.cadet={active:Math.abs(remain)>1e-8,omega,delta:Math.sign(remain)*Math.min(Math.abs(remain),Math.abs(omega)*.001)}
}
export function cadetBall(f:F,b:B,impact:(gain:number)=>void){
 const speed=Math.hypot(b.v.x,b.v.y);if(speed<=.000001){b.move.updateDisplacements(DT);return}
 const dx=b.v.x/speed,dy=b.v.y/speed,h=cadetRay(f,b.p.x,b.p.y,dx,dy,speed*DT)
 if(!h){b.move.updateDisplacements(DT);return}
 const time=Math.max(0,h.d/speed);if(time)b.move.updateDisplacements(time)
 cadetCollide(f,b,h,impact)
 // Retain the untouched 1 ms physical time accounting. The original
 // collision's contact separation is .0005 in reference world units.
 if(h.d>=0&&DT>time)b.move.updateDisplacements(DT-time)
}
export function cadetSweep(f:F,balls:B[],impact:(b:B,gain:number)=>void){
 const m=f.cadet;if(!m?.active)return
 const d=m.delta,co=Math.cos(-d),si=Math.sin(-d),[length]=sizes(f)
 let contact=false
 for(const b of balls){
  if(b.mode!=='deck'||(b as any).nativeLayer||!b.inPlay||b.lift>36||Math.abs(b.p.x-f.x)>length+f.heel+2*R||Math.abs(b.p.y-f.y)>length+f.heel+2*R)continue
  // Sweep the moving bat by inverse-rotating the ball, exactly as the
  // reference's FlipperCollision. A colliding bat yields slightly.
  const x=b.p.x-f.x,y=b.p.y-f.y,dx=co*x-si*y-x,dy=si*x+co*y-y,dist=Math.hypot(dx,dy)
  if(dist<1e-8)continue
  const h=cadetRay(f,b.p.x,b.p.y,dx/dist,dy/dist,dist)
  if(!h)continue
  h.x=b.p.x;h.y=b.p.y
  cadetCollide(f,b,h,gain=>impact(b,gain));contact=true
 }
 f.state.angle+=contact?-d/(Math.abs(m.omega)*5):d
}
export function cadetSettle(f:F,ms:number){
 f.on=false;f.until=0
 for(let i=0;i<ms;i++){cadetPlan(f,false);f.state.angle+=f.cadet!.delta}
}
