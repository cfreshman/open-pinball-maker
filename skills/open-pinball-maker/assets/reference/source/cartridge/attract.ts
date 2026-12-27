import type {Lamp} from './signals'

// Presentation clocks never touch Machine.time, the live switch masks or
// the plunger. The hand playing the game always has the first input.
export const showPeriod=14400
const promptDuration=4000
// This timeline belongs only to the dot-matrix display. The dish
// and table lights use uninterrupted time from the first frame.
export function creditSequence(elapsed:number){
 const t=Math.max(0,elapsed)%(promptDuration+showPeriod)
 return t<promptDuration
   ?{idle:-1,creditFrame:Math.floor(t/60)}
   :{idle:t-promptDuration,creditFrame:-1}
}
export const bannerStep=50
export const bannerFrame=(t:number)=>t<0||t%showPeriod>=10100?-1:Math.floor(t%showPeriod/bannerStep)
const turn=Math.PI*2
const wrap=(v:number)=>v-Math.floor(v)
function trail(v:number,w:number){return wrap(v)<w}

// Real inserts are switched by the show relay while waiting for a player.
// Each scene hands off to the next along a physical route on this table.
export function showLamp(item:Lamp,time:number){
  const t=time%showPeriod
  const {x,y,key,group}=item
  const a=Math.atan2(y-1133,x-480)/turn
  if(key==='save'||key.startsWith('kick'))return false
  if(group>=520&&group<=522)return group===521
  if(key.startsWith('jet'))return trail(t/1050+x/700-y/510,.74)
  if(key.startsWith('launch'))return trail(t/1330-(group-515)*.135,.48)
  if(key.startsWith('observation')||key.startsWith('chain')){
    const phase=t<7700?t/2160:7700/2160-(t-7700)/2450
    return t>13200||trail(phase-a,.36)||trail(phase-a-.52,.17)
  }
  if(key.startsWith('factor'))return trail(t/1130-x/315,.58)
  if(t<3600){
    // Two successive waves travel from the aprons to the backboard.
    return trail(t/1750+y/1690,.42)||trail(t/1750+y/1690-.54,.12)
  }
  if(t<7400){
    // Follow the orange ramp, the high deck, then the relay arc.
    const dt=t-3600
    if(key.startsWith('rise'))return trail(dt/1210-Number(key.slice(4))*.125,.61)
    if(key.startsWith('engine'))return trail(dt/1210-.34-Number(key.slice(6))*.11,.6)
    if(key.startsWith('relay'))return trail(dt/1120-Number(key.slice(5))*.13,.54)
    if(group>=528&&group<=530)return trail(dt/1150-.66-(group-528)*.11,.64)
    if(key.startsWith('aim'))return trail(dt/1120+(x>480?.5:0),.68)
    return trail(dt/2170+x/819-y/2000,.46)
  }
  if(t<11200){
    // Scanner sweep, in step with the moving receiving dish.
    return trail((t-7400)/1900+Math.abs(x-480)/540,.44)||trail(t/3050+y/1700,.18)
  }
  // Fill from the center outward and leave the whole deck lit for a beat.
  const r=Math.hypot(x-480,y-860)
  return t-11200>r*2.18||trail((t-11200)/1650-r/740,.46)
}

const glyph:Record<string,number[]>={
 I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],R:[30,17,17,30,20,18,17],T:[31,4,4,4,4,4,4],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],P:[30,17,17,30,16,16,16],
 S:[15,16,16,14,1,1,30],A:[14,17,17,31,17,17,17],C:[15,16,16,16,16,16,15]
}
const ship=['   ++             ','    +++           ','     +++++        ','  ##++++++#####   ',' +#####..++++###  ','  ##++++++#####   ','     +++++        ','    +++           ','   ++             ']
// Fixed, irregular star positions and a smoothly varying density field.
// Keep this independent of both game randomness and render rate.
function hashStar(x:number,y:number){
 let a=Math.imul(x,0x6d2b79f5)^Math.imul(y,0x27d4eb2d)^0x317142a1
 a=Math.imul(a^(a>>>15),0x7feb352d)
 a=Math.imul(a^(a>>>16),0x846ca68b)
 return ((a^(a>>>16))>>>0)/4294967296
}
function noise(x:number,y:number){
 const i=Math.floor(x),j=Math.floor(y)
 const ease=(v:number)=>v*v*(3-2*v)
 const u=ease(x-i),v=ease(y-j)
 const row=(r:number)=>hashStar(i,r)*(1-u)+hashStar(i+1,r)*u
 return row(j)*(1-v)+row(j+1)*v
}
function seedSky(){
 const field:{x:number,y:number,depth:number,phase:number,rate:number}[]=[]
 for(let i=0;field.length<49&&i<600;i++){
   const x=hashStar(i,1)*126,y=hashStar(i,2)*14.5
   const density=.57*noise(x*.061+11,y*.11)+.29*noise(y*.29+16,x*.13)+.14*noise(x*.39,y*.59)
   if(hashStar(i,3)>density+.05||field.some(s=>Math.hypot(s.x-x,s.y-y)<1.65))continue
   field.push({x,y,depth:hashStar(i,4)**1.4,phase:hashStar(i,5)*turn,rate:.001+hashStar(i,6)*.0026})
 }
 return field
}
const sky=seedSky()
// Hand-pixelled marquee. It uses only the upper strip of the existing
// display, leaving the launch instruction and both controls unobscured.
export function marquee(c:CanvasRenderingContext2D,frame:number){
 const t=frame*bannerStep
 const unit=6
 c.save()
 c.beginPath();c.rect(162,21,756,93);c.clip()
 c.translate(162,21)
 const ink=(x:number,y:number,color:string,size=1)=>{
   c.fillStyle=color;c.fillRect(Math.round(x)*unit,Math.round(y)*unit,unit*size,unit*size)
 }
 const amber='#ffbf4b',core='#fff1a6',red='#f17421'
 c.shadowBlur=4;c.shadowColor='#ff9824'
 const title=t>1600&&t<8200
 for(const star of sky){
    const {depth,phase,rate}=star
    const x=wrap((star.x-t*(.0036+.018*depth))/126)*126
    const shimmer=.5+.5*Math.sin(phase+rate*t)
    c.globalAlpha=(.31+.48*depth+.2*shimmer)*(title?.52:1)
    ink(x,star.y,shimmer>.94?'#ffe0a0':'#ed8932',.52+.46*depth)
 }
 c.globalAlpha=1
 if(title){
    const intensity=Math.min(1,(t-1600)/460,(8200-t)/450)
    c.globalAlpha=intensity
    c.shadowBlur=8
    for(const [i,ch] of [...'DEEP SPACE'].entries()){
      const letters=glyph[ch];if(!letters)continue
      for(let row=0;row<7;row++)for(let col=0;col<5;col++){
        if(letters[row]&(16>>col)){
           const x=4+12*i+2*col,y=1+row*2
           ink(x,y,trail(t/3270-x/156,.085)?core:amber,1.89)
        }
      }
    }
    c.globalAlpha=1
 }
 if(t<1800||t>7960){
    const u=t<1800?t/1800:(t-7960)/2140
    const x=u*194-32,y=3+Math.sin(u*turn)*2.5
    for(let i=0;i<6;i++)ink(x-1-i,y+4,(i+frame)%3===0?core:red,1)
    for(let i=0;i<ship.length;i++)for(let j=0;j<ship[i].length;j++){
      const h=ship[i][j]
      if(h!==' ')ink(x+j,y+i,h==='#'?core:h==='+'?amber:'#9a4115')
    }
 }
 c.restore()
}


