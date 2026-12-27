const dot=(a:number,b:number,c:number,d:number)=>a*c+b*d
const cross=(a:number,b:number,c:number,d:number)=>a*d-b*c
const len=Math.hypot
export type Edge={group:number,mask:number,kind:string,e:number,s:number,threshold:number,boost:number,a?:number[],q?:number[],nx?:number,ny?:number,p?:number[],r?:number}
export type Hit={d:number,x:number,y:number,nx:number,ny:number,edge:Edge}
export function lineHit(x:number,y:number,ux:number,uy:number,max:number,e:Edge):Hit|undefined{
 const a=e.a!,b=e.q!,nx=e.nx!,ny=e.ny!,vn=dot(ux,uy,nx,ny);if(vn>=-1e-9)return
 const d=-dot(x-a[0],y-a[1],nx,ny)/vn;if(d<-.12||d>max)return
 const xx=x+d*ux,yy=y+d*uy
 const dx=b[0]-a[0],dy=b[1]-a[1],q=dot(xx-a[0],yy-a[1],dx,dy)
 if(q<0||q>dx*dx+dy*dy)return
 return {d,x:xx,y:yy,nx,ny,edge:e}
}
export function circleHit(x:number,y:number,ux:number,uy:number,max:number,e:Edge):Hit|undefined{
 const p=e.p!,r=e.r!,lx=p[0]-x,ly=p[1]-y,tca=dot(lx,ly,ux,uy);if(tca<0)return
 const ll=lx*lx+ly*ly,disc=r*r-ll+tca*tca;if(disc<0)return
 const d=tca-Math.sqrt(disc);if(ll>=r*r&&(d<0||d>max))return
 const xx=x+d*ux,yy=y+d*uy,n=len(xx-p[0],yy-p[1])||1
 return {d,x:xx,y:yy,nx:(xx-p[0])/n,ny:(yy-p[1])/n,edge:e}
}
export function inside(p:number[],poly:number[][]){
 let sign=0
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],q=cross(b[0]-a[0],b[1]-a[1],p[0]-a[0],p[1]-a[1]);if(Math.abs(q)<.04)continue
  if(sign&&sign!==Math.sign(q))return false
  sign=Math.sign(q)
 }
 return true
}
export function crossing(x:number,y:number,xx:number,yy:number,a:number[],b:number[]){
 const dx=xx-x,dy=yy-y,ux=b[0]-a[0],uy=b[1]-a[1],d=cross(dx,dy,ux,uy);if(Math.abs(d)<1e-10)return false
 const t=cross(a[0]-x,a[1]-y,ux,uy)/d,u=cross(a[0]-x,a[1]-y,dx,dy)/d
 return t>=0&&t<=1&&u>=0&&u<=1
}
