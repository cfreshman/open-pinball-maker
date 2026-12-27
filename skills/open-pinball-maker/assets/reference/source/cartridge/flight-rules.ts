import {Rules} from './rules'
import {Progression,Result} from '@kit'
import {spaceProgram,innerRing,outerRing} from './space-missions'
import type {Machine} from '../engine/machine'
const holes=[338,340,342],jets=[372,380,388,396]
const portIndex:Record<number,number>={2:340,3:342,4:338,5:338,6:340,7:342}
const spots=[[442,444,446],[448,450,452],[454,456,458],[460,462,464]]
const stepTime=[1,2,3,5,10]
export class FlightRules extends Rules{
 readonly course=new Progression(spaceProgram)
 deployed=false
 hyperspace=0;hyperUntil=0;postUntil=0;extraBallUntil=0;wellLit=false
 multiplierUntil=0;boosters=0;boostUntil=0;medals=0;medalUntil=0
 engineUntil=0;weaponsUntil=0;weapons=0;engine=0
 extraBalls=0;destination=0;warpMask=0;missionUntil=0
 startedAt=0;rankAt=0;lastSwitch=0;lastAt=0
 spin=[{rate:0,at:0,frame:0},{rate:0,at:0,frame:0}]
 rotateLanes(rotate:(mask:number)=>number){this.nativeEngineRoll=rotate(this.nativeEngineRoll)}
 get stageName(){return this.course.active?.name||this.course.selected?.name||''}
 get state(){return this.course.state}
 get transmit(){return this.course.objective?.contacts.includes(512)??false}
 deploy(m:Machine){
   if(this.deployed||m.tilted)return
   this.deployed=true;this.course.beginBall(m.time);this.startedAt=m.time
 }
 endBall(){
   this.deployed=false;this.course.abort()
   this.destination=this.warpMask=this.engine=this.weapons=this.engineUntil=this.weaponsUntil=0
   this.multiplierUntil=this.boostUntil=this.boosters=this.hyperspace=this.hyperUntil=0
   this.nativeBanks.fill(0);this.nativeEngineRoll=this.popMask=this.medals=this.fuel=this.samples=0
   this.postUntil=this.extraBallUntil=this.missionUntil=0;this.wellLit=false
   for(const f of this.spin){f.rate=0;f.frame=0}
 }
 // The renderer always asks the live objective. Transient counters never
 // select a mission and repeated switches never silently advance a stage.
 goal(m:Machine){return this.course.objective?.prompt||this.course.description}
 hint(m:Machine){return this.course.description}
 description(m:Machine){
   const p=this.course
   return p.rankName+' '+p.progress+'/18 • '+(this.stageName||'MISSIONS '+p.completed)
 }
 event(m:Machine,key:string){
   if(m.tilted)return
   this.hits[key]=(this.hits[key]||0)+1
   m.flash(key,key==='pop'?260:680)
   if(['gravity','rotor','relay','cup0','scan','bank'].includes(key)){
      this.shots++
      this.chain=m.time<this.comboEnd&&this.last!==key?Math.min(8,this.chain+1):1
      this.best=Math.max(this.best,this.chain);this.comboEnd=m.time+6810;this.last=key
   }
 }
 announce(m:Machine,s:string,ms=1000){
   if(this.missionUntil<=m.time)m.notify(s,'',ms)
 }
 private update(m:Machine,r?:Result){
   if(!r)return
   const p=this.course
   if(r.points)m.score+=r.points
   if(r.type==='repeat'){
     m.notify('DONE • PICK ANOTHER','',830);this.missionUntil=m.time+830
   }else if(r.type==='selected'){
     if(!p.selectionMask)m.emit('complete')
     m.flash('pick',650)
     m.notify(p.selected!.name+' SELECTED','',900)
     this.missionUntil=m.time+900
   }else if(r.type==='started'){
     this.nativeBanks[1]=0
     const id=p.active!.id
     if(id===6)this.nativeBanks[3]=0
     if(id===8)this.nativeBanks[2]=0
     if(id===10){this.weapons=0;this.weaponsUntil=0;m.laneMask=0}
     if(id===7){this.engine=this.engineUntil=this.nativeEngineRoll=0}
     if(id===11){this.boosters=this.boostUntil=0;this.reset[0]=m.time+1}
     if(id===5||id===9)this.reset.fill(m.time+1)
     m.emit('award');m.flash('startMission',1000)
     m.notify(p.active!.name+' STARTED','',1220);this.missionUntil=m.time+1220
   }else if(r.type==='progress'||r.type==='step'){
     if(r.type==='step'){m.emit('complete');m.flash('step',750)}
     m.notify(p.description,'',840);this.missionUntil=m.time+840
   }else if(r.type==='complete'){
     this.loops=p.completed;this.nativeBanks[1]=0
     m.emit('complete');m.flash('burst',1500)
     m.notify(r.promoted?'RANK UP • '+p.rankName:'COMPLETE +'+r.points,'',2050)
     this.missionUntil=m.time+2050
   }else if(r.type==='low')this.announce(m,'LOW FUEL',1150)
   else if(r.type==='abort'||r.type==='expired'){
     this.nativeBanks[1]=0;m.notify(r.type==='abort'?'MISSION ABORTED':'REFUEL SHIP','',1250)
     this.missionUntil=m.time+1250
   }
 }
 private progress(m:Machine,g:number){
   const p=this.course
   const shift=p.state===24?(g===101?1:g===512?-1:0):0
   const result=p.contact(g,shift)
   this.update(m,result)
 }
 contact(m:Machine,g:number){
   if(m.tilted)return
   if(!this.deployed)this.deploy(m)
   this.lastSwitch=g;this.lastAt=m.time
   const p=this.course
   if(g===101){m.add(5000);this.event(m,'gravity')}
   if(g>=531&&g<=536){
     this.fuel|=1<<(g-531);if(this.fuel===63){this.fuel=0;this.complete(m,"REFUELED","fuel")}
     const level=(g-531)*2+1
     if(p.reserve<=level){p.refuel(level,m.time);m.flash('refuel',650);this.announce(m,'REFUELED',650)}
   }
   if(g>=523&&g<=527){
     m.add(g===523||g===527?20000:g===524?10000:5000)
     if((g===523||g===527)&&this.extraBallUntil>m.time){
       this.extraBalls++;this.extraBallUntil=0;m.emit('award');this.announce(m,'EXTRA BALL')
     }
   }
   if(g===510){this.wellLit=false;m.add(50000);m.emit('award');this.announce(m,'GRAVITY RESTORED')}
   if(g===512)this.hyper(m)
   if(g===514){m.add(20000);this.announce(m,'BLACK HOLE');this.event(m,'scan')}
   if(g===344)this.announce(m,'ESCAPE CHUTE')
   if(holes.includes(g)){
      this.event(m,'scan');m.add(this.destination===g?5000:this.destination?7500:2500)
      if(this.destination===g)m.saveUntil=Math.max(m.saveUntil,m.time+4000)
      this.destination=0
      this.announce(m,'WORMHOLE',750)
   }
   if(g===537){this.warpMask=3;m.add(10000);m.flash('warp',2500)}
   if(g===466&&p.active?.id!==16){
      this.destination=holes[(holes.indexOf(this.destination)+1)%3]
      this.announce(m,'WORMHOLE OPEN',850)
   }
   this.progress(m,g)
 }
 private hyper(m:Machine){
   this.event(m,'cup0')
   const level=this.hyperspace
   this.hyperspace=(level+1)%5;this.hyperUntil=m.time+60000
   m.add([10000,20000,20000,50000,150000][level])
   if(level===2)this.postUntil=m.time+60000
   if(level===3)this.extraBallUntil=m.time+60000
   if(level===4)this.wellLit=true
   m.emit('award')
   this.announce(m,['HYPERSPACE +10000','JACKPOT','CENTER POST','EXTRA BALL LIT','GRAVITY WELL LIT'][level],1200)
 }
 wormholeExit(id:number){return holes.includes(id)&&this.destination&&this.course.active?.id!==16?this.destination:id}
 spot(m:Machine,g:number){
   if(m.tilted)return
   if(!this.deployed)this.deploy(m)
   const i=spots.findIndex(a=>a.includes(g))
   m.add(i===1?1000:750);m.emit('target',.8)
   if(i>=0){
      this.nativeBanks[i]|=1<<spots[i].indexOf(g)
      if(this.nativeBanks[i]===7){
         this.nativeBanks[i]=0
         if(i===0){this.course.refuel(11,m.time);this.complete(m,'REFUELED','stand0')}
         if(i===2||i===3){m.rescue[i===2?0:1]=true;this.complete(m,i===2?'LEFT KICKBACK LIT':'RIGHT KICKBACK LIT','stand'+i)}
      }
   }
   this.contact(m,g)
 }
 complete(m:Machine,label:string,id:string){
   if(m.tilted)return
   m.flash('complete-'+id,730);m.emit('complete');this.announce(m,label,950)
 }
 jet(m:Machine,i:number){
   if(m.tilted)return
   this.event(m,'pop');this.popMask|=1<<i
   m.add([500,1000,1500,2000][this.weapons]+(m.time<m.boostUntil?1000:0))
   if(this.popMask===15){this.popMask=0;this.complete(m,'JET BOOST','jets');m.boostUntil=m.time+15600}
  this.contact(m,jets[i])
 }
 drop(m:Machine,i:number,j:number){
   if(m.tilted||this.flags[i]&1<<j)return
   this.flags[i]|=1<<j;this.knocked[3*i+j]=m.time
   m.flash('hit'+i+j,370);m.emit('target',.9);m.add([500,1500,500][i])
   if(this.flags[i]===7){
     this.bankWins++;this.reset[i]=m.time+3400;this.event(m,'bank')
     if(i===0){this.boosters=Math.min(4,this.boosters+1);this.boostUntil=m.time+60000;m.add(5000)
       this.complete(m,['','SPINNERS UPGRADED','JACKPOT LIT','BONUS LIT','BONUS HELD'][this.boosters],'drop0')}
     if(i===1){this.medals=Math.min(3,this.medals+1);this.medalUntil=m.time+30000
       if(this.medals===3)this.extraBalls++;else m.add(this.medals===1?10000:50000)
       this.complete(m,this.medals===3?'EXTRA BALL':'MEDAL '+this.medals,'drop1')}
     if(i===2){
       m.multiplier=stepTime[Math.min(4,stepTime.indexOf(m.multiplier)+1)]
       this.multiplierUntil=m.time+30000
       this.complete(m,'MULTIPLIER ×'+m.multiplier,'drop2')
     }
   }
   this.contact(m,432+3*i+j)
 }
 top(m:Machine,i:number){
   m.add(2000)
   m.laneMask^=1<<i
   if(m.laneMask===7){
     m.laneMask=0;this.weapons=Math.min(3,this.weapons+1);this.weaponsUntil=m.time+60000
     this.complete(m,'WEAPONS UPGRADED','lanes')
     if(this.state===10)this.finishUpgrade(m,520)
   }else if(this.state===10)return
   this.contact(m,520+i)
 }
 private finishUpgrade(m:Machine,first:number){
   // The flipper can rotate lane lights. The physical completed set
   // decides the upgrade regardless of which switches were traversed.
   const current=this.state
   for(let i=0;i<3&&this.state===current;i++)this.progress(m,first+i)
 }
 launchLane(m:Machine,i:number){
   m.add(500);this.nativeEngineRoll^=1<<i
   if(this.nativeEngineRoll===7){
     this.nativeEngineRoll=0;this.engine=Math.min(3,this.engine+1);this.engineUntil=m.time+60000
     this.complete(m,'ENGINES UPGRADED','engineRoll')
     if(this.state===7&&!this.course.stage)this.finishUpgrade(m,528)
   }else if(this.state===7&&!this.course.stage)return
   this.contact(m,528+i)
 }
 startSpin(m:Machine,g:number,speed:number){
   const index=g===481?0:1,f=this.spin[index]
   f.rate=Math.max(5,Math.min(50000,speed*20/.6))
   this.event(m,index?'relay':'rotor')
   this.advanceSpin(m,index)
 }
 private advanceSpin(m:Machine,i:number){
   const f=this.spin[i]
   f.frame=(f.frame+1)%8
   if(!f.frame&&this.destination&&this.course.active?.id!==16)this.destination=holes[(holes.indexOf(this.destination)+1)%3]
   m.add(this.boosters?2500:500);this.contact(m,i?489:481)
   if(!f.frame)m.emit('roll',.35)
   f.rate*=.65
   if(f.rate<5){f.rate=0;f.at=0}
   else f.at=m.time+Math.max(1,Math.round(1000/f.rate))
 }
 tick(m:Machine){
   super.tick(m)
   if(!this.deployed||m.gameOver||m.tilted||m.ready)return
   this.update(m,this.course.tick(m.time))
   for(const [i,f] of this.spin.entries())if(f.at&&m.time>=f.at)this.advanceSpin(m,i)
   if(this.weapons&&m.time>=this.weaponsUntil){this.weapons--;this.weaponsUntil=m.time+60000}
   if(this.engine&&m.time>=this.engineUntil){
     this.engine--;this.engineUntil=m.time+60000
     if(!this.engine&&this.course.active?.id===7)this.course.rewind(0)
   }
   if(this.hyperspace&&m.time>=this.hyperUntil){this.hyperspace--;this.hyperUntil=m.time+60000}
   if(this.medals&&m.time>=this.medalUntil){this.medals--;this.medalUntil=m.time+30000}
   if(this.boosters&&m.time>=this.boostUntil){
     this.boosters=0
     if(this.course.active?.id===11)this.course.rewind(0)
   }
   if(m.multiplier>1&&m.time>=this.multiplierUntil){m.multiplier=stepTime[stepTime.indexOf(m.multiplier)-1]||1;this.multiplierUntil=m.time+30000}
 }
 lamp(m:Machine,id:number,t:number){
   const p=this.course,blink=t%670<454
   if(m.tilted)return false
   if(p.objective?.lamps.includes(id))return blink
   if(!p.active&&!m.ready&&id===(!p.fuel?318:p.selected?317:319))return blink
   const k=outerRing.indexOf(id)
   if(k>=0)return m.glow('burst')||k<p.progress||(!!p.active&&Math.floor(t/110)%18===k)
   const j=innerRing.indexOf(id)
   if(j>=0)return j<=p.rank
   if(id>=101&&id<=103)return !!(p.selectionMask&1<<id-101)||!p.active&&!p.selected&&blink
   if(id>=70&&id<=72)return !!(this.nativeBanks[0]&1<<id-70)
   if(id>=104&&id<=106)return !!(this.nativeBanks[2]&1<<id-104)
   if(id>=107&&id<=109)return !!(this.nativeBanks[3]&1<<id-107)
   if(id>=179&&id<=184){
     const level=p.reserve-(id-179)*2
     return level>0||level===0&&blink
   }
   if(id>=8&&id<=10&&m.ready)return m.skill===10-id
   if(id>=8&&id<=10)return m.glow('complete-lanes')||!!(m.laneMask&1<<10-id)
   if(id>=169&&id<=171)return m.glow('complete-engineRoll')||!!(this.nativeEngineRoll&1<<id-169)
   if(id>=21&&id<=24)return this.hyperspace>=id-20||m.glow('sink512')
   if(id>=58&&id<=61)return this.boosters>=62-id
   if(id>=38&&id<=40)return this.medals>=id-37
   if(id>=11&&id<=13)return m.multiplier>1&&stepTime.indexOf(m.multiplier)>=id-10
   if(id>=67&&id<=69)return m.glow('skill'+(id-67))||m.ready&&m.power>(id-67)/6
   if(id>=131&&id<=133)return m.glow('skill'+Math.min(4,id-128))||m.ready&&m.power>(id-128)/6
   if(id>=185&&id<=194)return (m.ready||!!p.active)&&Math.floor(t/127)%5===id%5
   if(id===19||id===20)return this.boosters>0||m.glow('flag'+(id===19?489:481))
   if(id===17||id===18)return this.extraBallUntil>m.time
   if(id===1)return this.postUntil>m.time||m.time<m.saveUntil
   if(id===62)return this.wellLit&&blink
   if(id===29||id===30)return m.rescue[id===29?1:0]
   if(id===56)return !!p.selected
   if(id===54||id===55)return !!p.selected&&blink
   if(id===198)return !!p.active||!!p.selected&&blink
   if(id===199||id===200)return !!this.extraBalls||m.time<m.saveUntil
   if(id>=63&&id<=66)return !!this.medals&&id-63<this.medals
   if(id===195||id===196)return m.rescue[id===195?1:0]
   if(id===16)return p.completed>0
   if(id===110)return !!this.destination
   if(id===25||id===26)return !!this.hyperspace
   if(id===27||id===28||id===77)return !!this.warpMask
   if(id===84||id===85)return m.glow('sling'+(id===84?1:0))
   const hole=portIndex[id]
   if(hole)return p.active?.id!==16&&(m.glow('sink'+hole)||this.destination===hole&&blink)
   return false
 }
}

