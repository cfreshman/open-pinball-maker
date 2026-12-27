// One set of original mechanical samples for the mixer and gesture playback.
const profile={
 wash:[.34,205],echo:[.25,1130],
 spring:[.864,132],launch:[.265,203],flip:[.091,149],pop:[.154,368],
 serve:[.128,126],hit:[.074,433],wire:[.092,1380],sling:[.127,187],
 target:[.102,790],roll:[.081,1140],drain:[.17,86],ramp:[.152,925],
 award:[.213,1620],over:[2.28,416],tilt:[.124,65],lock:[.12,98],nudge:[.119,58],rubber:[.052,184],
 complete:[.54,1290],kickback:[.305,148],coin:[1.17,1325]
}
type SoundKind=keyof typeof profile
export function bank(){
 const hz=24000,marks={} as Record<SoundKind,{at:number,duration:number}>
 let size=0
 for(const k of Object.keys(profile) as SoundKind[]){
   marks[k]={at:size/hz,duration:profile[k][0]}
   size+=Math.round(hz*(profile[k][0]+.38))
 }
 const raw=new Uint8Array(44+size*2),d=new DataView(raw.buffer)
 function tag(i:number,s:string){for(let j=0;j<s.length;j++)raw[i+j]=s.charCodeAt(j)}
 tag(0,'RIFF');d.setUint32(4,raw.length-8,true);tag(8,'WAVEfmt ');d.setUint32(16,16,true)
 d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,hz,true);d.setUint32(28,hz*2,true)
 d.setUint16(32,2,true);d.setUint16(34,16,true);tag(36,'data');d.setUint32(40,size*2,true)
 let seed=26937,previous=0
 const ping=(t:number,freq:number)=>Math.sin(t*2*Math.PI*freq)
 for(const kind of Object.keys(profile) as SoundKind[]){
   const [duration,hz0]=profile[kind],f=hz0,offset=Math.round(marks[kind].at*hz)
   for(let i=0;i<Math.round(hz*duration);i++){
     seed=(Math.imul(1664525,seed)+1013904223)>>>0
     const t=i/hz,u=seed/2147483648-1,snap=u-previous;previous=u
     let a=0
     if(kind==='coin'){
       // A nickel hits the chute and the star wheel, then a bell is
       // struck. Inharmonic partials against the softer metal rattle.
       for(const [delay,pitch,gain] of [[0,494,.97],[.034,781,.76],[.073,422,.41],[.131,197,.64],[.179,566,.43],[.238,415,.29]]){
          const age=t-delay
          if(age<0)continue
          const attack=Math.min(1,age*1800)
          a+=gain*attack*((.29*u+.07*snap)*Math.exp(-age*80)
            +.32*ping(age,pitch-460*age)*Math.exp(-age*49)
            +.16*ping(age,pitch*2.73)*Math.exp(-age*54)
            +.105*ping(age,pitch*6.53)*Math.exp(-age*30))
       }
       const b=t-.167
       if(b>0){
          const ring=.235*ping(b,f)+.112*ping(b,f+4.15)
             +.116*ping(b,2.533*f)*Math.exp(-b*4.5)
             +.083*ping(b,3.87*f)*Math.exp(-b*7)
             +.058*ping(b,5.44*f)*Math.exp(-b*15)
          a+=Math.min(1,b*1100)*(ring*Math.exp(-b*4.6)+.093*snap*Math.exp(-b*100))
       }
       a*=Math.min(1,(duration-t)*40)
     }else if(kind==='over'){
       // One timed sample, including a short breathing space after the
       // trough contact. All three strikes also work through inline media.
       for(let j=0;j<3;j++){
          const age=t-(j===0?.195:j===1?.565:1.025)
          if(age<0)continue
          const pitch=j===0?f:j===1?349.23:261.63
          const decay=j===2?3.95:6.5
          const bend=age*pitch+.045*(1-Math.exp(-17*age))
          const bell=.246*ping(bend,1)+.072*ping(bend,2.008)*Math.exp(-age*4)
            +.044*ping(bend,3.976)*Math.exp(-age*9)+.012*snap*Math.exp(-age*91)
          a+=bell*Math.exp(-age*decay)*Math.min(1,age*320,(duration-t)*14)
       }
     }else if(kind==='complete'){
       // Double strike on the same tuned steel plate, separated from
       // the on-contact leaf click. One buffer so mobile timing stays intact.
       for(const delay of [.044,.167]){
         const a0=t-delay
         if(a0<0)continue
         const strike=(delay<.1?.74:1)*Math.min(1,a0*900)
         const metal=.285*ping(a0,f)+.092*ping(a0,f*1.511)*Math.exp(-a0*5)+.053*ping(a0,f*2.69)*Math.exp(-a0*14)
         a+=strike*(metal*Math.exp(-a0*10)+.14*snap*Math.exp(-a0*137)+.21*ping(a0,238)*Math.exp(-a0*53))
       }
       a*=Math.min(1,(duration-t)*67)
     }else if(kind==='kickback'){
       // Solenoid impact and the release of the return spring.
       a=(.39*u+.42*ping(t,152-190*t))*Math.exp(-t*34)
       const age=t-.032
       if(age>=0)a+=.19*ping(age,410+age*1170)*Math.exp(-age*16)+.20*snap*Math.exp(-age*89)
       a*=Math.min(1,(duration-t)*65)
     }else if(kind==='wash')a=.24*ping(t,247-240*t)*Math.exp(-t*8)+.1*u*Math.exp(-t*12)
     else if(kind==='echo')a=.22*ping(t,1160)*Math.exp(-t*17)+.07*ping(t,1243)*Math.exp(-t*12)
     else if(kind==='spring'){
       // Nine complete pawl cycles. Fade the metal tail before the seam.
       const age=t%.096,idx=Math.floor(t/.096)
       const f=226+13*Math.sin(idx*2.1)
       a=(.16*snap+.19*ping(age,757+idx%3*31))*Math.exp(-age*146)
       a+=.16*ping(age,f)*Math.exp(-age*49)+.065*ping(age,145)*Math.exp(-age*21)
       a*=Math.min(1,(.096-age)*270,age*3000)
     }else if(kind==='launch'){
       a=(.35*u+.29*ping(t,203-t*236))*Math.exp(-t*32)+.18*ping(t,715)*Math.exp(-t*21)
       if(t>.036)a+=.27*ping(t-.036,101)*Math.exp(-(t-.036)*45)
     }else if(kind==='flip'){
       a=(.34*snap+.17*ping(t,735))*Math.exp(-t*190)+.27*ping(t,f)*Math.exp(-t*69)
     }else if(kind==='pop'||kind==='sling')a=(.15*u+.32*ping(t,f-908*t))*Math.exp(-t*29)
     else a=(.18*snap*Math.exp(-t*84)+(.16*ping(t,f)+.085*ping(t,f*2.37))*Math.exp(-t*4.8/duration))*(kind==='hit'?.66:1)
     d.setInt16(44+(offset+i)*2,Math.round(Math.min(1,Math.max(-1,a))*26000),true)
   }
 }
 const pcm=new Float32Array(size)
 for(let i=0;i<size;i++)pcm[i]=d.getInt16(44+i*2,true)/32768
 const start=44+2*Math.round(marks.spring.at*hz),bytes=2*Math.round(marks.spring.duration*hz)
 const spring=new Uint8Array(44+bytes)
 spring.set(raw.subarray(0,44));spring.set(raw.subarray(start,start+bytes),44)
 const sd=new DataView(spring.buffer);sd.setUint32(4,36+bytes,true);sd.setUint32(40,bytes,true)
 return {springUrl:URL.createObjectURL(new Blob([spring],{type:'audio/wav'})),url:URL.createObjectURL(new Blob([raw],{type:'audio/wav'})),marks,pcm,hz}
}

export type Bank=ReturnType<typeof bank>
export function cue(key:string){return (Object.hasOwn(profile,key)?key:'hit') as SoundKind}

// The first live spring authorizes inline media on a drag. If Safari hasn't
// started Web Audio yet, keep using that resource until the mixer takes over.
// An occupied player is never re-seeked by an unrelated impact.
class Voice{
 player=new Audio()
 active:SoundKind|null=null
 timer=0;seq=0
 priming=false;primed=false
 prime(){
   if(this.primed||this.priming||this.active)return
   const p=this.player,n=++this.seq
   this.priming=true
   // The bank reserves 380 ms of silence after every cue. Use its
   // final silent tail to prime this very same inline player.
   const {at,duration}=this.sound.marks.coin
   try{
     p.currentTime=at+duration+.04
     p.play().then(()=>{
       this.primed=true
       if(n===this.seq)p.pause()
     }).catch(()=>{}).finally(()=>{this.priming=false})
   }catch{this.priming=false}
 }
 constructor(private sound:Bank){
  const el=this.player
  el.setAttribute('playsinline','');el.preload='auto';el.src=sound.url;el.load()
 }
 stop(){
   this.seq++;clearTimeout(this.timer)
   this.active=null;this.player.pause()
 }
 play(key:SoundKind,gain:number,failed:()=>void){
   const p=this.player,{at,duration}=this.sound.marks[key],seq=++this.seq,time=performance.now()
   this.active=key
   const check=()=>{
    if(seq!==this.seq)return
    const left=at+duration-p.currentTime
    if(left>.005&&left<duration+.04&&!p.paused&&performance.now()-time<duration*1000+300)
      this.timer=window.setTimeout(check,left*1000+8)
    else this.stop()
   }
   const blocked=()=>{
    if(seq!==this.seq)return
    this.stop();failed()
   }
   try{
    p.volume=Math.min(1,Math.max(0,gain))
    p.currentTime=at
    p.play().then(()=>{
       if(seq===this.seq)this.timer=window.setTimeout(check,duration*1000+8)
    }).catch(blocked)
   }catch{blocked()}
 }
}
export class MechanicalMedia{
 private players:Voice[]
 constructor(private sound:Bank){this.players=[new Voice(sound)]}
 prime(){this.players[0].prime()}
 play(key:string,gain=1,failed=()=>{}){
   const kind=cue(key)
   if(kind==='spring'&&this.players.some(p=>p.active===kind))return
   let voice=this.players.find(p=>!p.active)
   if(!voice){voice=new Voice(this.sound);this.players.push(voice)}
   voice.play(kind,gain,failed)
 }
 stop(){for(const v of this.players)if(v.active||v.priming)v.stop()}
 release(){for(const v of this.players)if(v.active==='spring')v.stop()}
}
