// Independent one-shots, three mix buses and a common output. Samples are
// generated and decoded once. No fetch, seek or synth on the physics path.
import {bank,cue,MechanicalMedia} from './media'
export class CabinetAudio{
 theme=''
 ac?:AudioContext
 on=true
 private samples=bank()
 private media?:MechanicalMedia
 private buffer?:AudioBuffer
 private buses:GainNode[]=[]
 private output?:GainNode
 private active=new Set<AudioBufferSourceNode>()
 private ownsSession=false
 private lastTeeth=-1
 private spring?:AudioBufferSourceNode
 private level?:GainNode
 private inline?:HTMLAudioElement
 private pullEpoch=0
 private epoch=0
 private primed?:AudioContext
 constructor(){
   try{this.on=localStorage.getItem('pinball-audio')!=='off'}catch{}
   try{this.media=new MechanicalMedia(this.samples)}catch{}
 }
 private session(active:boolean){
   try{
     const s=(navigator as Navigator & {audioSession?:{type:string}}).audioSession
     if(!s)return
     if(active&&s.type!=='playback'){s.type='playback';this.ownsSession=s.type==='playback'}
     if(!active&&this.ownsSession){if(s.type==='playback')s.type='auto';this.ownsSession=false}
   }catch{}
 }
 private init(){
   const Context=window.AudioContext||(window as any).webkitAudioContext
   if(!Context)return
   const ac:AudioContext=new Context({latencyHint:'interactive'})
   const {hz,pcm}=this.samples
   const buffer=ac.createBuffer(1,pcm.length,hz)
   buffer.getChannelData(0).set(pcm)
   const limiter=ac.createDynamicsCompressor()
   limiter.threshold.value=-6;limiter.knee.value=5;limiter.ratio.value=14
   limiter.attack.value=.002;limiter.release.value=.086
   const volume=ac.createGain();volume.gain.value=.84
   limiter.connect(volume);volume.connect(ac.destination)
   this.buses=[.92,.72,1.08].map(gain=>{
     const b=ac.createGain();b.gain.value=gain;b.connect(limiter);return b
   })
   this.output=volume;this.buffer=buffer;this.ac=ac
 }
 enable(){
   if(!this.on||document.hidden)return
   this.session(true)
   try{
     if(!this.ac||this.ac.state==='closed')this.init()
     const ac=this.ac
     if(!ac)return
     if(this.output)this.output.gain.value=.84
     if(ac.state!=='running')ac.resume().catch(()=>{})
     if(this.primed!==ac){
       // Start a real render quantum synchronously in the gesture. Its
       // zero samples don't change the output or consume a game cue.
       const prime=ac.createBufferSource()
       prime.buffer=ac.createBuffer(1,128,ac.sampleRate)
       prime.connect(this.output!)
       prime.onended=()=>prime.disconnect()
       prime.start(0);this.primed=ac
     }
   }catch{}
 }
 credit(){
   if(!this.on||document.hidden)return
   this.enable()
   // Schedule on the same context as the whole game, in the trusted
   // click. The source starts at sample zero when the mixer is running.
   if(!this.mix('coin',1,true))this.media?.play('coin',1)
 }
 gesture(){
   if(!this.on||document.hidden)return
   if(this.ac?.state!=='running'||this.output?.gain.value===0)this.enable()
   if(!this.ac)this.media?.prime()
 }
 background(){
   this.primed=undefined
   this.epoch++;this.endPull(false)
   if(this.output)this.output.gain.value=0
   for(const v of this.active){try{v.stop();v.disconnect()}catch{}}
   this.active.clear();this.media?.stop()
   // Allow one render quantum for ended events before suspending.
   const ac=this.ac,id=this.epoch
   if(ac?.state==='running')setTimeout(()=>{
      if(id===this.epoch&&this.output?.gain.value===0)ac.suspend().catch(()=>{})
   },45)
   this.session(false)
 }
 toggle(){
   this.on=!this.on
   try{localStorage.setItem('pinball-audio',this.on?'on':'off')}catch{}
   if(!this.on){this.background();return}
   this.enable();this.sound('pop',.72)
 }
 startPull(){
   if(!this.on||document.hidden||this.lastTeeth>=0)return
   this.enable();this.lastTeeth=0
   const id=++this.pullEpoch
   const startWeb=()=>{
     if(this.pullEpoch!==id||this.lastTeeth<0||!this.on||!this.ac||!this.buffer||this.spring)return
     const ac=this.ac,{at,duration}=this.samples.marks.spring
     const v=this.spring=ac.createBufferSource(),g=this.level=ac.createGain()
     v.buffer=this.buffer;v.loop=true;v.loopStart=at;v.loopEnd=at+duration
     v.playbackRate.value=.69+.58*this.lastTeeth;g.gain.value=.76
     v.connect(g);g.connect(this.buses[0]);v.start(ac.currentTime,at)
   }
   if(this.ac?.state==='running'){startWeb();return}
   // A first drag may arrive while resume is pending. Hand off the
   // fallback immediately when the common mixer becomes available.
   if(this.ac){
     const ac=this.ac
     const handoff=()=>{
       if(ac.state!=='running'||id!==this.pullEpoch)return
       this.inline?.pause();startWeb()
     }
     ac.resume().then(handoff).catch(()=>{})
   }
   // A dedicated inline WAV loops only the spring, never neighboring samples.
   try{
     const p=this.inline??=new Audio(this.samples.springUrl)
     p.setAttribute('playsinline','');p.loop=true;p.preservesPitch=false
     p.currentTime=0;p.volume=.72;p.playbackRate=.69
     p.play().catch(()=>{if(id===this.pullEpoch){this.inline=undefined;startWeb()}})
   }catch{startWeb()}
 }
 pullMotion(power:number){
   if(this.lastTeeth<0||Math.abs(power-this.lastTeeth)<.003)return
   this.lastTeeth=power
   const speed=.69+.58*power
   if(this.spring&&this.ac){
     this.spring.playbackRate.setTargetAtTime(speed,this.ac.currentTime,.022)
     this.level?.gain.setTargetAtTime(power>.998?.34:.76,this.ac.currentTime,.05)
   }else if(this.inline){this.inline.playbackRate=speed;this.inline.volume=power>.998?.34:.72}
 }
 endPull(fire:boolean){
   this.pullEpoch++;this.lastTeeth=-1
   this.inline?.pause()
   if(this.spring){try{this.spring.stop();this.spring.disconnect();this.level?.disconnect()}catch{}}
   this.spring=undefined;this.level=undefined
 }
 sound(key:string,gain=1){
   if(!this.on||document.hidden)return
   if(this.mix(key,gain))return
   // A touch release can trigger a launch in the same task as resume().
   // Keep the first cue on this graph without replaying stale impacts.
   const ac=this.ac
   if(ac&&ac.state!=='closed'&&/^(launch|flip)$/.test(key)){
     const when=performance.now(),epoch=this.epoch
     let pending=true
     const finish=()=>{
       if(!pending||!this.on||document.hidden||epoch!==this.epoch||performance.now()-when>160)return
       pending=false
       if(!this.mix(key,gain))this.media?.play(key,gain)
     }
     ac.resume().then(finish,finish)
     setTimeout(finish,90)
     return
   }
   // Play immediately even during first-gesture unlock. If the media path
   // was denied, retry only this fresh cue on Web Audio.
   const t=performance.now(),id=this.epoch
   const retry=()=>{
     if(this.ac&&id===this.epoch&&performance.now()-t<140)this.mix(key,gain)
   }
   if(this.media)this.media.play(key,gain,retry)
   else retry()
 }
 private mix(key:string,gain:number,opening=false){
   const ac=this.ac
   if(!ac||ac.state==='closed'||(!opening&&ac.state!=='running')||!this.buffer||document.hidden||!this.on)return false
   const kind=cue(key),{at,duration}=this.samples.marks[kind]
   const group=/^(coin|flip|launch|kickback|nudge|serve|spring)$/.test(kind)?0:/^(wash|echo|award|complete|over|tilt|lock|ramp)$/.test(kind)?2:1
   const source=ac.createBufferSource(),level=ac.createGain()
   source.buffer=this.buffer
   source.playbackRate.value=1
   level.gain.value=gain
   source.connect(level);level.connect(this.buses[group])
   source.onended=()=>{
     this.active.delete(source);source.disconnect();level.disconnect()
   }
   this.active.add(source)
   source.start(ac.currentTime,at,duration)
   return true
 }
}
