import * as T from 'three'
import {H} from './geometry'
type N=[number,number,number]
const whitewood=false
type C=CanvasRenderingContext2D
export const tau=2*Math.PI
export const pos=(x:number,y:number,z:number)=>new T.Vector3(x,H-y,z)
export function enamel(w:number,h:number,paint:(c:C)=>void,light=0x151111){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')!
 paint(c)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshPhongMaterial({map:whitewood?null:map,color:whitewood?0xe5dac1:0xffffff,emissive:light,specular:0x524752,shininess:32,side:T.DoubleSide})
}
export function seam(c:C,x:number,y:number,w:number,h:number){
 c.strokeStyle='#181323ab';c.lineWidth=3;c.strokeRect(x,y,w,h)
 c.strokeStyle='#fff4c852';c.lineWidth=1;c.strokeRect(x+2,y+2,w-4,h-4)
}
export function grit(c:C,seed:number,n=7000){
 const next=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<n;i++){
   c.fillStyle=next()<.5?'#fff7e529':'#08051828'
   c.fillRect(c.canvas.width*next(),c.canvas.height*next(),1+next()*1.5,1+(i%80?2:14)*next())
 }
}
// UV parametric panels with independent section normals.
export function skin(h:any,mat:T.Material,nu:number,nv:number,point:(u:number,v:number)=>N){
 const p:number[]=[],uv:number[]=[],inds:number[]=[]
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const u=i/nu,v=j/nv,[x,y,z]=point(u,v)
   p.push(x,H-y,z);uv.push(u,1-v)
   if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;inds.push(a,b,a+1,b,b+1,a+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(inds);g.computeVertexNormals()
 h.combine(mat,g,new T.Vector3())
}
export type Section=[number,number,number,number,number]
export function loft(h:any,mat:T.Material,sections:Section[],size=32){
 const curve=new T.CatmullRomCurve3(sections.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.36)
 const profile=new T.CatmullRomCurve3(sections.map(([,,,width,height],i)=>new T.Vector3(width,height,i*12)),false,'catmullrom',.31)
 const point=(u:number,v:number):N=>{
   const a=(u-.5)*tau,o=curve.getPoint(v),r=profile.getPoint(v)
   return [o.x+Math.sin(a)*r.x,o.y,o.z+Math.cos(a)*r.y]
 }
 skin(h,mat,size,sections.length*4,point)
 return point
}
export function edge(h:any,fn:(u:number,v:number)=>N,u:number,a:number,b:number,width:number,mat:T.Material){
 h.tube(Array.from({length:20},(_,i)=>fn(u,a+(b-a)*i/19)),width,mat)
}
export function stud(h:any,x:number,y:number,z:number,r=4){
 h.cyl(x,y,z,r,4,h.silver,r,6);h.box(x,y,z+2.1,r*1.3,1.3,1,h.ink,.42)
}
export function line(c:C,p:number[][],w:number,col:string){
 c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
export function polygon(c:C,p:number[][],col:string|CanvasGradient){
 c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 c.fillStyle=col;c.fill()
}
