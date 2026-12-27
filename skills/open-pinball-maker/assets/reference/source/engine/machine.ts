import {cart,mainBatX} from './table'
import {cadetPlan,cadetBall,cadetSweep,cadetSettle} from '@kit'
import {gravity as acceleration,drag,limit as maximum,reflect} from '@kit'

import {board,rear,lower,drainY,aux,X,W,H,R,DEG,DT,clamp,arm,heel,tip,batY,pivot,side,rest,stroke,segments,posts,shooter,rollovers} from './table'
const probe=true
declare const Probe:any
const {Vertex2D,Vertex3D,FlipperHit,BallHit,CollisionEvent,Matrix2D}=Probe
const tilt=(probe?5.78:6.5)*DEG, g=1.81751*5/7, gravity=probe?acceleration:g*Math.sin(tilt)
const table={globalDifficulty:1}, events={fireVoidEventParm(){},fireGroupEvent(){}}
const dot=(x:number,y:number,u:number,v:number)=>x*u+y*v
const vec=(x:number,y:number,z=0)=>new Vertex3D(x,y,z)
type Source='tray'|'lane'|'deck'|'ramp'|'cup'|'sky'|'trap'|'rail'|'gone'
let uid=0
export class Ball{
 returnRoute?:string
 kicker?:{side:number,since:number,x:number,y:number,roll:number}
 returning=false
 power=1;shotAt=-10000;bat=-1;reachedLower=false;nativeLayer=0;nativeRamp=0;nativePlane:any;nativeHeight=0;nativeHold:any;nativeCooldown=0;nativeInside=new Set<number>()
 id=++uid;data={radius:R,mass:1};state:any;hit:any;p:any;v:any;move:any
 mode:Source='deck';inPlay=false;offset=0;tr:number=0;speed=0;rail=0;gate=-1;gateAt=0;trapAt=0;throwX=0;throwY=0;flagAt=0;skillEnd=0;laneKey=-1;age=0;hold=0;idle=0;plane=0;lift=0;fall=0
 constructor(x:number,y:number,vx=0,vy=0){
   this.state={pos:vec(x,y,R),orientation:new Matrix2D()}
   this.hit=new BallHit(this,this.data,this.state,vec(vx,vy),table)
   this.move=this.hit.getMoverObject();this.p=this.state.pos;this.v=this.hit.vel
 }
}
function bat(index:number,physics:any){
 const sign=index===1||index===2&&aux.side===1?-1:1
 const config={center:index===2?new Vertex2D(aux.x,aux.y):new Vertex2D(mainBatX(index),batY),baseRadius:heel,endRadius:tip,flipperRadius:index===2?aux.length:arm,
  angleStart:rest*sign*DEG,angleEnd:stroke*sign*DEG,zLow:0,zHigh:R*2}
 // Drive the VPX moving rubber with the same finite-inertia coil used
 // in V1. Torque follows inertia, so the longer bats do not lag.
 const drive=1400*(config.flipperRadius/140)**2
 const state:any={},data={mass:1.08,return:.245,strength:drive,torqueDamping:.3,torqueDampingAngle:6,
   rampUp:1.18,elasticity:.78,elasticityFalloff:.12,friction:.7,scatter:0,isEnabled:true,getName:()=>index?'right':'left'}
 const collider=new FlipperHit(config,data,state,events,physics,table)
 collider.calcHitBBox()
 return {length:config.flipperRadius,heel,tip,index,sign,x:index===2?aux.x:mainBatX(index),y:index===2?aux.y:batY,start:rest*DEG,end:stroke*DEG,nextAngle:0,state,collider,mover:collider.getMoverObject(),on:false,until:0}
}
export class Machine{
 physics={timeMsec:0,gravity:vec(0,gravity)}
 bats=[bat(0,this.physics),bat(1,this.physics),...(aux.length?[bat(2,this.physics)]:[])]
 rules=cart.createRules()
 balls:Ball[]=[];time=0;score=0;round=1;gameOver=false;next=0;pullTime=-1;spring=-1;multiplier=1
 locks=[false,false];laneMask=0;bank=0;chains=0;bestChain=0;pending=0
 saved=false;saveUntil=0;bonusUntil=0;tiltHeat=0;tilted=false;lastNudge=-999;started=false;frameRate=0;spins=[0,0];spinForce=[0,0];charge=0;dropMask=0;targetsUntil=0;rescue=[false,false];skill=1;combo=0;comboEnd=0;lastPath='';jackpot=0;fuel=0;superJackpot=false;awardAt=0;boostUntil=0;skyShots=0
 lamps:Record<string,number>={};call='';info='';until=0;lastAuto=0;mix=0
 effect:(event:string,n:number)=>void=()=>{}
 // Only the plunger draws from this stream. Flipper contacts remain deterministic.
 random:()=>number=Math.random
 automatic?:{ball:Ball,start:number,release:number,end:number,peak:number,save:boolean}
 constructor(){this.serve()}
 notify(t:string,d='',ms=1300){this.call=t;this.info=d;this.until=this.time+ms}
 flash(key:string,n=150){this.lamps[key]=this.time+n}
 glow(key:string){return (this.lamps[key]||0)>this.time}
 add(n:number){if(!this.tilted)this.score+=Math.round(n*this.multiplier*(this.balls.length>1?2:1))}
 emit(e:string,n=1){this.effect(e,n)}
 serve(){
  const b=new Ball(shooter,cart.launchY);b.mode='lane';this.balls.push(b);this.pullTime=-1;this.next=0
  this.tilted=false;this.tiltHeat=0;this.emit('serve')
 }
 get ready(){return !this.automatic&&this.balls.some(b=>b.mode==='lane')}
 get autoDrawing(){const a=this.automatic;return !!a&&this.time>=a.start&&this.time<a.release}
 get power(){
   const a=this.automatic
   if(!a)return this.spring>=0?this.spring:this.pullTime<0?0:clamp((this.time-this.pullTime)/2500)
   if(this.time>=a.release){
     const t=clamp((this.time-a.release)/(a.end-a.release))
     return a.peak*(1-t*t)
   }
   const t=clamp((this.time-a.start)/(a.release-a.start))
   return a.peak*t*t*(3-2*t)
 }
 private autoFeed(){
   // A trough feeds the same shooter used for a manual plunge. The
   // machine owns this ball until its stroke finishes, even across pause.
   const ball=new Ball(shooter,cart.launchY)
   const save=this.balls.length===0&&this.saved
   ball.mode='lane';this.balls.push(ball)
   const start=this.time+100+Math.floor(this.random()*61)
   const release=start+470+Math.floor(this.random()*141)
   const peak=.78+.18*this.random()
   const end=release+Math.round(2860*peak/(13+27*peak))
   this.automatic={ball,start,release,end,peak,save}
   if(save)this.notify('BALL SAVE','',end-this.time+270)
   this.emit('serve')
 }
 get lit(){return this.locks[0]&&this.locks[1]}
 setButton(i:number,on:boolean){
  const f=this.bats[i]
  if(on&&!f.on){if(this.ready)this.skill=(this.skill+(i?1:2))%3
    else if(!this.tilted){
      const rotate=(n:number)=>i?((n<<1)|(n>>2))&7:((n>>1)|((n&1)<<2))
      this.laneMask=rotate(this.laneMask)
      this.rules.rotateLanes?.(rotate)
    }
    f.until=this.time+(probe?40:54);if(!this.tilted&&!this.gameOver)this.emit('flip',.72)}
  f.on=on
  if(aux.length&&aux.side===i){this.bats[2].on=on;this.bats[2].until=f.until}

 }
 drag(amount:number){if(this.ready){this.pullTime=this.time;this.spring=clamp(amount)}}
 cancelPull(){this.pullTime=-1;this.spring=-1}
 pull(){
  if(this.gameOver){const fx=this.effect;Object.assign(this,new Machine());this.effect=fx}
  if(this.ready&&this.pullTime<0)this.pullTime=this.time
 }
 launch(){
  const b=this.balls.find(b=>b.mode==='lane')
  if(!b||this.automatic||this.pullTime<0)return
  const power=this.power
  this.cancelPull();if(power<.035)return
  this.fire(b,power)
 }
 private fire(b:Ball,power:number){
  this.random() // Keep both historical random draws for replay compatibility.
  this.random()
  b.power=power;b.p.y=cart.launchY;b.v.set(0,-60*power*(1+this.random()*.1),0);b.mode='deck';this.started=true
  // Fuel and the first task must be ready while the ball is still in
  // the launch channel. Automatic saves retain the current mission.
  this.rules.deploy(this)
  this.emit('launch',power*.5+.5);if(!this.automatic)this.until=0
 }
 nudge(dx:number){
  if(this.ready||this.tilted||this.gameOver||this.time-this.lastNudge<180)return
  this.tiltHeat+=1;this.lastNudge=this.time;this.emit('nudge');this.flash('nudge',190)
  for(const b of this.balls)if(b.mode==='deck'){b.v.x+=dx*(probe?.6:5.7);b.v.y-=probe?(dx?.3:.6):dx?3:6}
  if(this.tiltHeat>2.65){this.tilted=true;this.saveUntil=0;this.notify('TILT','Flippers disabled',3800);this.emit('tilt')}
  else if(this.tiltHeat>1.6)this.notify('CAREFUL','Tilt warning',1250)
 }
 enter(b:Ball){
  if(b.inPlay)return
  b.inPlay=true;this.rules.deploy(this);b.skillEnd=this.time+2350
  if(this.balls.length===1&&!this.saved)this.saveUntil=this.time+8500
  this.add(100);this.flash('launch',600)
 }
 topLane(i:number,b:Ball){
  if(this.tilted)return
  const skill=b.skillEnd>this.time&&this.skill===i
  if(skill){this.add(3500);this.notify('SKILL SHOT','',1900)}
  b.skillEnd=0
  this.flash('lane'+i,310);this.emit('roll')
  this.rules.top(this,i)
  if(skill)this.emit('award')
 }
 advance(b:Ball){if(!cart.table.lowerField?.advance(this,b))cart.advanceBall(this,b)}
 cadetImpact(f:any,b:Ball,gain:number){
   if(gain>0)b.returning=false
   if(gain>4){b.shotAt=this.time;b.bat=f.index}
   if(gain>5&&!this.glow('rubber')){this.emit('rubber',.65);this.flash('rubber',70)}
 }
 settleFlippers(ms:number){for(const f of this.bats)cadetSettle(f,ms)}
 step(){
  this.time++;this.physics.timeMsec=this.time
  if(this.gameOver)return
  this.rules.tick(this)
  this.tiltHeat=Math.max(0,this.tiltHeat-.00036)
  if(this.next&&this.time>=this.next)this.serve()
  if(this.pending&&this.time>=this.pending){
   this.pending=0
   this.autoFeed()
  }
  if(this.automatic&&this.time>=this.automatic.end){
    const {ball,peak}=this.automatic
    this.fire(ball,peak)
    this.automatic=undefined
    if(!this.saved)this.saveUntil=this.time+3200
  }
  for(const bat of this.bats){
    const up=!this.tilted&&(bat.on||this.time<bat.until)
    cadetPlan(bat,up)
  }
  for(const b of this.balls)this.advance(b)
  for(const bat of this.bats)cadetSweep(bat,this.balls,(b,gain)=>this.cadetImpact(bat,b,gain))
  if(this.balls.length===2){
   const [a,b]=this.balls
   if(a.mode==='deck'&&b.mode==='deck'&&Math.abs(a.p.z-b.p.z)<2*R){
    const dx=a.p.x-b.p.x,dy=a.p.y-b.p.y,d=Math.hypot(dx,dy)
    const span=Math.sqrt(4*R*R-(a.p.z-b.p.z)**2)
    if(d>0&&d<span){
      const x=dx/d,y=dy/d,h=(span-d)/2
      a.p.x+=x*h;a.p.y+=y*h;b.p.x-=x*h;b.p.y-=y*h
      const q=-.94*dot(a.v.x-b.v.x,a.v.y-b.v.y,x,y)
      if(q>0){a.v.x+=x*q;a.v.y+=y*q;b.v.x-=x*q;b.v.y-=y*q;if(q>1)this.emit('hit')}
    }
   }
  }
  if(this.balls.some(b=>b.mode==='gone')){
    const failedReturn=this.balls.some(b=>b.mode==='gone'&&b.returning)
    this.balls=this.balls.filter(b=>b.mode!=='gone');this.emit('drain');this.jackpot=0
    if(!this.balls.length&&!this.pending){
      if((this.time<this.saveUntil||failedReturn)&&!this.tilted){
        this.notify('BALL SAVE','',1950);this.pending=this.time+460+Math.floor(this.random()*121);this.saveUntil=0;this.saved=true
      }else if(this.rules.extraBalls>0){
        this.rules.extraBalls--;this.rules.endBall();this.next=this.time+960;this.saved=false
        this.emit('award');this.notify('EXTRA BALL','',1300)
      }else if(this.round>=3){
        this.gameOver=true;this.emit('over')
      }else{
        this.rules.endBall();this.round++;this.rules.comboEnd=0;this.saved=false;this.dropMask=0;this.rescue=[false,false];this.comboEnd=this.boostUntil=this.charge=0;this.next=this.time+(probe?960:1140);this.bank=0;this.locks=[false,false];this.multiplier=1;this.laneMask=0;this.chains=0
        this.notify('BALL '+this.round,'Ready to launch',1150)
      }
    }
  }
 }
}
