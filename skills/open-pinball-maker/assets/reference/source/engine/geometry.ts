export type Pt=[number,number]
export type Node=[number,number,number]
export const X=480,W=960,H=1660,rear=144,lower=106,drainY=1639.455,shooter=901.256
export const R=18,DT=.1,DEG=Math.PI/180,batY=1497
export const side=(x:number,s:number)=>s?X*2-x:x
export const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const smooth=(x:number)=>x*x*(3-2*x)
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function curve(p:Pt[],n=20):Pt[]{
 return Array.from({length:n+1},(_,i)=>{
   const u=i/n,v=1-u
   return [0,1].map(a=>p[0][a]*v**3+3*p[1][a]*u*v*v+3*p[2][a]*v*u*u+p[3][a]*u**3) as Pt
 })
}
export function arc(x:number,y:number,r:number,a:number,b:number,n=22):Pt[]{
 return Array.from({length:n+1},(_,i)=>{const w=mix(a,b,i/n)*DEG;return [x+r*Math.cos(w),y+r*Math.sin(w)]})
}
export const join=(...segments:Pt[][]):Pt[]=>segments.flatMap((p,i)=>i?p.slice(1):p)
export class Route{
 d=[0];nodes:Node[]=[];len=0
 constructor(public pts:Pt[],z:(s:number,len:number)=>number,public width=0,public key='',public style=''){
   for(let k=1;k<pts.length;k++)this.d.push(this.len+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]))
   this.nodes=pts.map(([x,y],i)=>[x,y,z(this.d[i],this.len)])
 }
 at(d:number):Node{
    let a=0,b=this.nodes.length-1
    while(a+1<b){const k=a+b>>1;if(d>this.d[k])a=k;else b=k}
    const p=this.nodes[a],q=this.nodes[b],t=clamp((d-this.d[a])/(this.d[b]-this.d[a]||1))
    return [mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]
 }
 offset(d:number,k:number,lift=0):Node{
    const p=this.at(d),a=this.at(d-2),b=this.at(d+2),n=Math.hypot(b[0]-a[0],b[1]-a[1])||1
    return [p[0]+k*(a[1]-b[1])/n,p[1]+k*(b[0]-a[0])/n,p[2]+lift]
 }
}
export const zero=()=>0
export const rise=(height:number,incline:number,exit:number,descent:number)=>
 (d:number,l:number)=>smooth(clamp(d/incline))*(exit+(height-exit)*smooth(clamp((l-d)/descent)))
type Bank={a:Pt,b:Pt,colors?:string,hold?:number}
type Cup={p:Pt,fire:Pt,kind:string,delay?:number,angle?:number}
type Wheel={p:Pt,span:number,kind?:string}
export type Design={
 slug:string,name:string,index:number,hue:string,alt:string,shell:string,deep:string,trim:string,art:string,style:string,
 pivot?:number,arm?:number,rest?:number,aux?:{x:number,y:number,length:number,side:number},
 bank:Bank[],cup:Cup[],pop:Pt[],rotor:Wheel[],routes:Route[],feed:number[],gates?:number[],
 walls:Pt[][],pins?:Pt[],indicators:[number,number,number,string][],
 result?:number[],layout?:number
}
export const route=(key:string,style:string,w:number,pts:Pt[],z:(s:number,l:number)=>number)=>new Route(pts,z,w,key,style)
export const loop=(pts:Pt[],width=42)=>[new Route(pts,zero,width,'orbitL','loop'),new Route([...pts].reverse(),zero,width,'orbitR','loop')]
export function arch(left:Pt,right:Pt,rightGuide?:Pt):Route[]{
 const p=[...curve([left,[59,left[1]-158],[61,304],[61,155]]),...arc(284,155,223,180,270,27).slice(1),[587,-68] as Pt,
 ...arc(587,147,215,270,360,29).slice(1),...curve([[802,147],[802,334],rightGuide??[801,right[1]-144],right]).slice(1)]
 return loop(p)
}
export const centerReturn=(x:number,y:number):Pt[]=>[[x,y],[x+8,y+40],[x+22,y+82],[x+16,y+130]]


// A loop can descend to the front and turn uphill again in plan. Grade it
// in actual elevation, accounting for the cabinet pitch. There must be
// exactly one summit: weak shots reverse, strong ones keep descending.
export function singleCrest(path:Route,marks:Pt[]){
 const slope=.0719138/1.115
 const [start]=marks[0],entry=path.at(start),exit=path.at(path.len)
 const profile:Pt[]=[[start,entry[2]-slope*entry[1]],...marks.slice(1),[path.len,exit[2]-slope*exit[1]]]
 for(let i=1;i<path.d.length;i++){
    const s=path.d[i];if(s<start)continue
    let k=1;while(k<profile.length-1&&profile[k][0]<s)k++
    const [a,y]=profile[k-1],[b,z]=profile[k]
    path.nodes[i][2]=mix(y,z,(s-a)/(b-a))+slope*path.nodes[i][1]
 }
}
