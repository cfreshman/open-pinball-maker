import {bannerFrame,creditPanel,creditHint} from './attract'
import {cart} from './table'
import type {Machine} from './machine'
import {board,hue,alt,name,slug,deep,shell} from './table'
declare const ICONS:Record<string,string[]>
type C=CanvasRenderingContext2D
export const glassW=1080, glassH=2040,head=189,foot=225
export const ORANGE=hue,AQUA=alt,WHITE='#fff4d3'
const mono='ui-monospace,Consolas,monospace'
const paths=Object.fromEntries(Object.entries(ICONS).map(([k,v])=>[k,v.map(d=>new Path2D(d))]))
export function icon(c:C,name:string,x:number,y:number,d:number,col:string){
 c.save();c.translate(x-d/2,y-d/2);c.scale(d/256,d/256);c.fillStyle=col
 for(const path of paths[name])c.fill(path)
 c.restore()
}
export function texCanvas(w:number,h:number){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 return canvas.getContext('2d')!
}
export function round(c:C,x:number,y:number,w:number,h:number,r:number,col:any){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
}
export function band(c:C,y:number,h:number,colors:string[]){
 const k=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,j)=>k.addColorStop(j/(colors.length-1),s));return k
}
export function light(c:C,x:number,y:number,r:number,col:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
export function text(c:C,s:string,x:number,y:number,size:number,col:any,max=1080,f=mono,bold=800){
 c.font=bold+' '+size+'px '+f;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,max)
}
function bolt(c:C,x:number,y:number){
 round(c,x-10,y-10,20,20,10,'#06080c');round(c,x-8,y-8,16,16,8,band(c,y-8,16,['#dfdcd0','#4d596a','#20272e','#888c90']))
 round(c,x-5,y-1,10,3,1,'#10131b')
}
function mesh(c:C,x:number,y:number,w:number,h:number){
 for(let i=0;i<h;i+=8)for(let j=0;j<w;j+=8){c.fillStyle='#010307';c.fillRect(x+j+((i/8)%2)*4,y+i,5,5)}
}
function frame(c:C,w:number,h:number){
 round(c,0,0,w,h,0,band(c,0,h,['#495669','#171d27','#111825','#0e1520','#030607']))
 for(let i=2;i<h;i+=4)round(c,0,i,w,1,0,'#ffffff07')
 round(c,0,h-9,w,3,0,'#848a8c')
}
const pattern=texCanvas(6,6)
pattern.fillStyle='#16060050';pattern.fillRect(0,0,6,1);pattern.fillRect(0,0,1,6)
function dmd(c:C,x:number,y:number,w:number,h:number){c.fillStyle=c.createPattern(pattern.canvas,'repeat')!;c.fillRect(x,y,w,h)}
export const scoreLine=(m:Machine)=>{
 if(m.gameOver)return 'GAME OVER'
 if(m.ready)return m.pullTime<0?'PULL DOWN TO LAUNCH':'SPRING    '+Math.round(m.power*100)+'%'
 if(m.tilted)return 'TILT'
 if(m.until>m.time){
   // Display a single actionable next shot, not two chained statuses.
   // Retain the event itself for score-only details, save/serve and warnings.
   const detail=m.info.trim().toUpperCase().replace(/^SHOOT THE /,'SHOOT ')
   if(m.call==='CENTER LIT'&&detail.startsWith('COLLECT '))return 'SHOOT CENTER'
   if(detail.startsWith('SHOOT ')||detail.startsWith('LIGHT '))return detail
   return m.call
 }
 return m.rules.hint(m)
}
function seven(c:C,score:string){
 const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
 for(let i=0;i<score.length;i++){
   const active=segments[Number(score[i])],x=188+i*61
   c.save();c.translate(x+5,32);c.transform(.94,0,-.04,.93,0,0)
   for(const [k,u,v,ang] of [['a',6,0,0],['b',42,5,1],['c',42,43,1],['d',6,78,0],['e',1,43,1],['f',1,5,1],['g',6,39,0]] as [string,number,number,number][]){
     c.save();c.translate(u,v);c.rotate(Math.PI/2*ang)
     c.fillStyle=active.includes(k)?hue:shell+'45'
     c.beginPath();c.moveTo(-3,0);c.lineTo(2,-5);c.lineTo(29,-5);c.lineTo(34,0);c.lineTo(29,5);c.lineTo(2,5);c.closePath();c.fill();c.restore()
   }
   c.restore()
 }
}
export function display(c:C,m:Machine,on:boolean,pause:boolean,ending=false,idle=-1,credit=false,creditFrame=-1){
 frame(c,glassW,head)
 for(const x of [16,1064])for(const y of [19,162])bolt(c,x,y)
 round(c,141,10,798,165,27,'#697580')
 round(c,142,10,796,161,26,'#080b10')
 round(c,152,18,776,144,20,band(c,18,144,['#2c160e','#0c0807','#1d1009']))
 for(const x of [72,1008]){
  mesh(c,x-47,32,89,121)
  round(c,x-54,39,108,108,54,'#030406');round(c,x-49,44,98,98,49,band(c,44,98,['#566273','#1e222e','#070a12']))
  round(c,x-43,50,86,86,43,'#101824')
  icon(c,x<100?(on?'speaker-high':'speaker-slash'):(pause?'play':'pause'),x,93,54,'#dbe6ee')
 }
 c.save();c.shadowBlur=10;c.shadowColor=hue
 if(credit&&creditFrame>=0){
   creditPanel(c,creditFrame);c.restore();dmd(c,154,19,770,144);return
 }
 const score=String(m.score).padStart(8,'0')
 const frameNo=bannerFrame(idle)
 if(frameNo>=0)cart.marquee(c,frameNo)
 else{
 seven(c,score.slice(-8))
 text(c,'BALL '+m.round,793,51,39,hue,180)
 text(c,'× '+m.multiplier,793,95,34,hue)
 }
 if(credit)creditHint(c)
 else text(c,ending?'FINAL SCORE':pause&&!m.gameOver?'PAUSED':scoreLine(m),540,138,37,hue,694)
 c.restore()
 dmd(c,154,19,770,144)
}
// All three player controls share the same amber insert and recessed ink.
export function keyFace(c:C,y:number,h:number,down=false){
 return band(c,y,h,down?['#985023','#ffb653','#d97620']:['#ffb653','#ffe2a1','#ffb653','#e68727','#8e4216'])
}
export function keyArrow(c:C,name:string,x:number,y:number,size:number){
 icon(c,name,x,y+size*.032,size,'#ffce72')
 icon(c,name,x,y,size,'#441900')
}
export function springCap(c:C){
 round(c,5,5,120,120,60,keyFace(c,5,120))
 keyArrow(c,'arrow-fat-down',65,65,90)
}
export function pads(c:C,pressed:boolean[],mode:string){
 frame(c,1080,foot)
 for(let i=0;i<2;i++){
  const x=2+i*540,down=pressed[i],a=down?18:6
  round(c,x,2,536,220,48,band(c,0,220,['#979ca4','#25323f','#121920','#737778']))
  round(c,x+4,5,528,211,45,'#060509')
  round(c,x+12,11,512,196,40,'#843012')
  round(c,x+12,a+5,512,183,40,band(c,a,184,[WHITE,hue,shell,'#1c1a29',shell]))
  round(c,x+18,a+11,500,167,33,keyFace(c,a+11,167,down))
  for(let k=0;k<5;k++)for(const s of [-1,1])round(c,x+266+s*(143+18*k),a+58+k*4,4,72-k*8,2,'#14142042')
  if(mode==='dark'){
   // The key comes back up with the flipper. Its unlit ink stays visible.
   round(c,x+9,8,518,199,39,band(c,8,196,['#3a4244','#191e22','#080d12']))
   round(c,x+18,17,500,166,33,band(c,17,166,['#1c2229','#252b30','#14191f']))
   icon(c,i?'arrow-fat-right':'arrow-fat-left',x+268,103,103,'#0c1118')
  }else if(mode==='hold'){
   round(c,x,1,536,222,47,'#080b12bf')
   for(let n=-1;n<2;n++)round(c,x+260+n*36,87,14,35,4,'#ebbc89')
  }else if(mode==='play'){
   const name=i?'arrow-fat-right':'arrow-fat-left'
   keyArrow(c,name,x+268,a+95,103)
  }else text(c,i?(mode.includes('credit')?'BACK':'CREDITS'):mode==='end'||mode.includes('replay')?'PLAY AGAIN':'RESUME',x+268,a+99,47,'#4c1706',343)
 }
}
export function plaque(c:C,m:Machine,page:number,record:number,name:string){
 c.clearRect(0,0,880,900)
 c.save();c.shadowColor='#000';c.shadowBlur=24;round(c,22,25,836,848,55,'#020306');c.restore()
 round(c,25,20,830,840,50,band(c,20,840,['#d4d2bc','#77736a','#2c3241','#84848d','#ddd3b6']))
 round(c,31,26,818,828,44,band(c,15,840,['#101b2b','#050911','#17202e']))
 for(const x of [62,818])for(const y of [62,818])bolt(c,x,y)
 text(c,board.name.toUpperCase()+' PINBALL',440,93,36,WHITE)
 round(c,75,151,730,545,18,'#020204')
 round(c,81,157,718,533,15,'#190d07')
 if(page!==5){
    text(c,m.gameOver?'GAME OVER':'PAUSED',440,260,105,ORANGE,675,'Arial',900)
    text(c,m.score.toLocaleString('en-US'),440,411,129,WHITE,653,'Arial',900)
    if(m.rules.course){
       const p=m.rules.course
       text(c,p.rankName+'  '+p.progress+'/'+(p.program?.rankSize??18)+'   •   '+p.completed+' COMPLETE',440,535,34,AQUA,660)
       text(c,m.gameOver?'':m.ready?'PULL DOWN TO LAUNCH':p.description,440,619,34,WHITE,660)
    }else text(c,m.rules.description(m),440,626,34,AQUA)
    text(c,'BALL '+m.round+'     /     '+m.multiplier+'×',440,770,39,WHITE,708)
 }else{
    text(c,'CREDITS',440,226,53,ORANGE)
    ;[cart.byline||'Open Pinball Maker','VPX-JS  1.3.4  /  freezy','Three.js  /  Phosphor Icons',cart.dataCredit||'SpaceCadetPinball / MIT',cart.creditLine,name,'GPL v2  /  No warranty'].forEach((t,i)=>text(c,t,440,300+i*55,33,WHITE,664))
    text(c,'LICENSES       SOURCE ZIP',440,774,34,AQUA)
 }
 dmd(c,82,160,715,527)
}
