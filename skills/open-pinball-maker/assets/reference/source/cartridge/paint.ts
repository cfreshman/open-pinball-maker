import {print} from './flight-print'
import {W,H,X,R,rear,side,batY,pivot,arm,tip,heel,aux,board,slug,hue,alt,shell,deep,trim,tracks,bumpers,banks,routes,posts,shooter} from './table'
import {line,polygon,grit,tau} from '@kit'
import type {Machine} from '../engine/machine'
type C=CanvasRenderingContext2D
export const accent=[hue,alt]
export function disc(c:C,x:number,y:number,r:number,color:any){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
export function ring(c:C,x:number,y:number,r:number,col:string,width=2,a=0,b=tau){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
export function felt(c:C,art:HTMLImageElement,physical=true){return print(c,art)}
export function painter(canvas:HTMLCanvasElement,art:HTMLImageElement){
 const c=canvas.getContext('2d')!,bed=document.createElement('canvas');bed.width=W;bed.height=H+rear
 // Match the depth order of the solid decks in the canvas fallback too.
 const channels:{z:number,p:number[][]}[]=[]
 for(const r of routes)if(r.style!=='loop'&&r.key!=='swirl'){
   for(let i=1;i<r.nodes.length;i++){
      const a=r.nodes[i-1],b=r.nodes[i]
      channels.push({z:(a[2]+b[2])/2,p:[a,b]})
   }
 }
 channels.sort((a,b)=>a.z-b.z)
 const rebuild=()=>{const g=bed.getContext('2d')!;g.save();g.translate(0,rear);felt(g,art,false);g.restore()}
 rebuild();art.addEventListener('load',rebuild)
 return (m:Machine)=>{
   c.drawImage(bed,0,0);c.save();c.translate(0,rear)
   for(const t of tracks)line(c,t.pts,t.r*2,'#b2bcc6')
   for(const p of posts){disc(c,p.x,p.y,p.r+2,'#bfa476');disc(c,p.x,p.y,p.r-2,p.kind==='pop'?hue:shell)}

   for(const d of banks)if(!(m.rules.flags[d.i]&1<<d.j))line(c,[d.a,d.b],15,hue)
   for(const {p:[x,y]} of board.cup){disc(c,x,y,36,'#000411');ring(c,x,y,36,alt,5)}
   for(const b of m.bats){
     const i=b.index,x=i===2?aux.x:side(pivot,i),y=i===2?aux.y:batY,l=i===2?aux.length:arm
     const a=b.state.angle
     const pts=[[x,y],[x+Math.sin(a)*l,y-Math.cos(a)*l]]
     c.lineCap='round';line(c,pts,28,shell);line(c,pts,17,'#fcdfad')
   }
   const balls=m.balls.filter(b=>b.mode!=='cup').sort((a,b)=>a.p.z-b.p.z)
   let i=0,covered=false
   const layer=(height:number)=>{
     while(i<channels.length&&channels[i].z<=height){
       const {p}=channels[i++]
       line(c,p,54,'#997875');line(c,p,46,shell)
     }
   }
   for(const b of balls){
      const {x,y,z}=b.p;layer(z);disc(c,x,y,R,'#a5b0c4');disc(c,x-6,y-7,7,'#fff')
   }
   layer(Infinity)
   const top=board.style==='cadet-survey'?1378.311+62*m.power+R:1330+143*m.power+R
   for(let k=0;k<=10;k++){
      const y=top+(1550-top)*k/11
      line(c,[[shooter-15,y],[shooter+15,y+(1550-top)/15]],4,'#b7c5ce')
   }
   line(c,[[shooter-21,top+5],[shooter+21,top+5]],12,trim)
   c.restore()
 }
}
