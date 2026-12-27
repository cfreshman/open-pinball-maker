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

const glyph:Record<string,number[]>={
 I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],R:[30,17,17,30,20,18,17],T:[31,4,4,4,4,4,4],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],P:[30,17,17,30,16,16,16],
 S:[15,16,16,14,1,1,30],A:[14,17,17,31,17,17,17],C:[15,16,16,16,16,16,15]
}
// Keep both lines in the actual display. The press target is a native
// button covering the glass, so the first gesture can only insert a credit.
export function creditPanel(c:CanvasRenderingContext2D,frame:number){
 const title='INSERT CREDITS',pitch=7.6
 const start=540-(title.length*6-1)*pitch/2
 c.save();c.beginPath();c.rect(155,20,770,142);c.clip()
 c.fillStyle='#ffbd48';c.shadowColor='#ff9729';c.shadowBlur=9
 for(let j=0;j<title.length;j++){
    const letters=glyph[title[j]];if(!letters)continue
    for(let r=0;r<7;r++)for(let k=0;k<5;k++)if(letters[r]&(16>>k)){
       const x=start+(j*6+k)*pitch
       c.fillStyle=wrap(frame/83-(x-160)/975)<.079?'#fff2ac':'#ffbf4b'
       c.fillRect(x,38+r*9,pitch-.18,8.78)
    }
 }
 creditHint(c)
 // Small brass tokens turn in the empty space beside the lettering.
 const phase=frame/61*turn,w=3+16*Math.abs(Math.cos(phase))
 for(const x of [178,902]){
    c.fillStyle='#bd5816';c.beginPath();c.ellipse(x+2,71,w,23,0,0,turn);c.fill()
    c.fillStyle='#ffb12f';c.beginPath();c.ellipse(x,69,w,23,0,0,turn);c.fill()
    c.strokeStyle='#fff19d';c.lineWidth=3;c.stroke()
    if(w>9){c.fillStyle='#923600';c.fillRect(x-2,55,4,27);c.fillRect(x-w*.39,80,w*.78,3);c.fillRect(x-w*.3,57,w*.3,4)}
 }
 c.restore()
}


export function creditHint(c:CanvasRenderingContext2D){
 c.fillStyle='#ffdc8c';c.shadowBlur=4
 c.font='500 39px ui-monospace,Consolas,monospace';c.textAlign='center';c.textBaseline='middle'
 c.fillText('TAP ANYWHERE ON MACHINE',540,133,722)
}
