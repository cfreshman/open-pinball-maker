import {Design,Pt,Node,R,Route,H,W,X,DEG,side,arc,clamp,smooth,curve,batY,shooter,zero} from '@kit'
import {design} from './layouts/space'
import {cadetGeometry} from './layouts/cadet-functional-geometry'
export * from '@kit'
export const board:Design=design
export const {slug,name,index,hue,alt,shell,deep,trim,routes}=board
export const pivot=board.pivot??274,arm=board.arm??140,heel=18.66,tip=11.598,rest=board.rest??117,stroke=rest-69.63
export const aux=board.aux??{x:0,y:0,length:0,side:1}
export const bumpers=board.pop,rollovers=board.feed
export const tracks:{pts:Pt[],r:number,kind:string,s:number}[]=[]
export const posts:{x:number,y:number,r:number,kind:string,s:number}[]=[]
export const rubbers:Pt[][]=[]
export const banks:{x:number,y:number,a:Pt,b:Pt,angle:number,l:number,i:number,j:number}[]=[]
const edge=(pts:Pt[],r=5,kind='metal',s=-1)=>tracks.push({pts,r,kind,s})
const pin=(x:number,y:number,r=9,kind='pin',s=+(x>X))=>posts.push({x,y,r,kind,s})
if(board.style==='cadet-survey'){
 const source=cadetGeometry.objects as any[]
 for(const o of source){
   if(o.layers.length&&!o.layers.includes(0))continue
   if(o.type===1000){
      const kind=o.group===469||o.group===470||o.group===471||o.group===472?'sling':o.group===286||o.group===287?'border':'metal'
      if(o.shape==='poly')edge([...o.pts,o.pts[0]],3,kind,o.pts[0][0]>X?1:0)
      else if(o.shape==='line')edge(o.pts,3,kind)
   }else if(o.type===1010)pin(o.p[0],o.p[1],o.r,'pin')
 }
 for(const g of [288,301])rubbers.push(source.find(o=>o.group===g).pts)
 // Exact physical drop bank rectangle centers and dimensions; rendering
 // follows the real measured face instead of adding invented obstacle lines.
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const pts=source.find(o=>o.group===432+i*3+j).pts as Pt[],x=pts.reduce((a,p)=>a+p[0],0)/4,y=pts.reduce((a,p)=>a+p[1],0)/4
   let longest=0,angle=0
   for(let k=0;k<4;k++){const p=pts[k],q=pts[(k+1)%4],v=Math.hypot(q[0]-p[0],q[1]-p[1]);if(v>longest){longest=v;angle=Math.atan2(q[1]-p[1],q[0]-p[0])}}
   const dx=Math.cos(angle)*longest/2,dy=Math.sin(angle)*longest/2
   banks.push({i,j,x,y,l:longest,angle,a:[x-dx,y-dy],b:[x+dx,y+dy]})
 }
 for(const [i,p] of bumpers.entries())pin(p[0],p[1],21,'pop',i)
}
export const feedY=6
const [u,v,w]=rollovers
if(board.style!=='cadet-survey')for(const x of [u-(v-u)/2,(u+v)/2,(v+w)/2,w+(w-v)/2])edge([[x,-17],[x,33]],4,'guide')
export const feeds=rollovers.map(x=>{
 const a=Math.min(673,x+80)
 return new Route([...curve([[894,207],[894,22],[818,-65],[669,-65]],22),
    ...curve([[669,-65],[a,-65],[x,-59],[x,feedY+12]],19).slice(1)],zero)
})
export const segments=tracks.flatMap((t,id)=>t.pts.slice(1).map(([x2,y2],i)=>{
 const [x,y]=t.pts[i],dx=x2-x,dy=y2-y
 return {...t,x,y,dx,dy,d2:dx*dx+dy*dy,id,left:Math.min(x,x2)-t.r-R,right:Math.max(x,x2)+t.r+R,top:Math.min(y,y2)-t.r-R,bottom:Math.max(y,y2)+t.r+R}
}).filter(l=>l.d2>.001))
