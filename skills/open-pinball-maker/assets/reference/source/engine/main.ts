import {creditSequence} from './attract'
import {sampling,sample,soundCost,signal} from './measure'
import {ScoreHold} from './replay'
import {Machine} from './machine'
import {setup} from './scene'
import {CabinetAudio} from './audio'
import {cart} from './table'
import {texCanvas,display,pads,plaque,scoreLine,head,foot,glassW,glassH} from './screen'
import {rear,clamp,slug,name,board} from './table'
declare const QA:boolean
export function mount(cabinet:HTMLElement,device:any,active:boolean){
const layer=cabinet.querySelector('canvas:first-child') as HTMLCanvasElement,flat=cabinet.querySelector('canvas:nth-child(2)') as HTMLCanvasElement
let current=active
const identity=cart.title+' Pinball'
const seat=device.seat
const game=new Machine(),audio:CabinetAudio=device.audio
let needsCredit=true
const entry=document.createElement('button')
if(needsCredit){
   entry.type='button';entry.className='credit'
   entry.setAttribute('aria-label','Insert credits. Tap anywhere on the machine.')
   entry.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;z-index:3;background:transparent;color:transparent;appearance:none;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;-webkit-touch-callout:none'
   cabinet.append(entry)
}
function insertCredit(){
   if(!needsCredit||!current)return
   needsCredit=false
   // This must run inside click/keydown, before yielding to any other work.
   audio.credit()
   entry.remove()
   showAfter=performance.now()+9200
   pageChange();draw()
}
entry.addEventListener('click',insertCredit)
let settleUntil=0,settleAt=0
function effect(e:string,v:number){
 if(!current||!audio.on||document.hidden)return
 if(cart.voice){
    const cues=cart.voice(e,v,game.time)
    if(cues){for(const [key,gain] of cues)audio.sound(key,gain);return}
 }
 if(!sampling){audio.sound(e,v);return}
 const t=performance.now();audio.sound(e,v);soundCost(performance.now()-t)
}
game.effect=effect
const art=new Image()
const record=0;let paused=false,page=0,last=performance.now(),pointer=-1,start=0,wasEnd=false
let render:ReturnType<typeof setup>|null=null,drawFlat:Function
function nextArt(){
 art.src=cart.art
}
nextArt()
try{render=setup(layer,art,device)}catch(error){console.warn('Fallback',error)}
const presses=[new Set<string>(),new Set<string>()],launchKeys=new Set<string>(),holdScore=new ScoreHold()
function button(i:number,id:string,down:boolean){
 if(sampling)signal(2)
 const set=presses[i];if(down)set.add(id);else set.delete(id)
 game.setButton(i,!!set.size);device.triangle?.setButton(seat,i,!!set.size);cabinet.dataset[i?'right':'left']=set.size?'1':'0'
}
let autoSound=false
function release(){
 autoSound=false
 presses.forEach((s,i)=>{s.clear();button(i,'',false);game.bats[i].until=0})
 pointer=-1;launchKeys.clear();audio.endPull(false);game.cancelPull()
}
function pageChange(){
 if(needsCredit){cabinet.setAttribute('aria-label',identity+'. Insert credits.');return}
 cabinet.dataset.locked=String(holdScore.active)
 device.triangle?.setButtonLights(seat,!holdScore.ending)
 if(holdScore.ending){cabinet.setAttribute('aria-label','Final score '+game.score+'. Waiting for the ball to settle.');return}
 cabinet.setAttribute('aria-label',paused?(page===5?'Credits. Right returns.':(wasEnd?'Game over. Left plays again.':'Paused. Left resumes.')+' Right opens credits.'):identity+'. Pull down the right spring to launch. Tap the bottom quarter on the left or right for that flipper.')
}
function open(over=false){
 if(paused)return
 if(over){showAfter=performance.now()+12500;settleAt=performance.now();settleUntil=settleAt+250}
 if(over)holdScore.begin([...presses[0],...presses[1]].filter(k=>k!=='assist'))
 release();paused=true;page=over?-1:0;wasEnd=over
 pageChange()
}
function resume(){
 if(!paused||holdScore.active)return
 if(wasEnd){const effect=game.effect;Object.assign(game,new Machine());game.effect=effect;nextArt()}
 release();last=performance.now();paused=false;wasEnd=false;audio.enable();pageChange()
}
function toggleCredits(){if(holdScore.active)return;page=page===5?(wasEnd?-1:0):5;pageChange()}
function sync(eventTime?:number){
 const clock=performance.now()
 const now=eventTime&&eventTime<=clock?Math.max(last,eventTime):clock
 const gap=now-last
 if(game.gameOver&&!paused)open(true)
 if(paused){
   if(wasEnd&&settleAt<settleUntil){
     const ms=Math.floor(Math.min(now,settleUntil)-settleAt)
     if(ms>0){game.settleFlippers(ms);settleAt+=ms}
   }
   last=now;return
 }
 if(gap>950&&game.started&&!game.ready){open();last=now;return}
 const n=Math.max(0,Math.floor(Math.min(gap,260)))
 for(let i=0;i<n;i++)game.step()
 last=gap>260?now:last+n
 if(game.gameOver)open(true)
}
// The whole single-cabinet viewport receives touches, including the
// margins when the display is shorter than the glass. The captured
// pointer stays with its original control through release or cancellation.
const input:HTMLElement=device.inputRoot??cabinet
const toggles=new Map<number,{action:string,x:number,y:number}>()
function point(e:{clientX:number,clientY:number}){
 if(device.triangle?.active){
    const hit=device.triangle.pick(e.clientX,e.clientY)
    return hit&&hit.i===device.triangle.selected?hit.pos:{x:.5,y:.5}
 }
 const rect=cabinet.getBoundingClientRect()
 return {x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height}
}
function stretch(e:PointerEvent){
 if(e.pointerId!==pointer)return
 sync();game.drag((e.clientY-start)/Math.min(72,cabinet.clientHeight*.097));audio.pullMotion(game.power)
}
function perform(action:string){
 if(action==='sound'){audio.toggle();return}
 if(holdScore.active)return
 if(action==='pause'){paused?resume():open();return}

 if(paused&&page===5&&(action==='credits'||action==='source')){
   const url=action==='credits'?cart.credits:'./source.zip'
   window.open(url,'_blank','noopener')
 }
}
function cabinetAction(x:number,y:number){
 const rect=cabinet.getBoundingClientRect()
 const inCabinet=x>=0&&x<=1&&y>=0&&y<=1
 if(inCabinet&&y<.091)return x<.173?'sound':x>.827?'pause':''
 const bat=x<.5?'left':'right'
 if(paused){
    if(y>=.905&&x>=0&&x<=1)return bat
    return page===5&&y>.623&&y<.716&&x>.115&&x<.89?(x<.5?'credits':'source'):''
 }
 if(game.ready&&pointer===-1&&!launchKeys.size){
    if(device.triangle?.active&&x>.858&&y>.725&&y<.849)return 'plunger'
    const p=render?device.handleCenter?.():null
    const dx=(x-(p?.x??.94))*rect.width,dy=(y-(p?.y??.79))*rect.height
    if(dx*dx+dy*dy<=24*24)return 'plunger'
 }
 const side=device.sideSwitch?.(x,y)
 if(side===0||side===1)return side?'right':'left'
 if(inCabinet&&y>=.905)return bat
 if(device.inputRoot&&(device.single?.matches||matchMedia('(pointer:coarse)').matches)){
    const cy=rect.top+y*rect.height
    if(cy>=window.innerHeight*.75)return bat
 }
 return ''
}
input.onpointerdown=e=>{
 if(!current||needsCredit||e.button!==0)return
 const {x,y}=point(e),action=cabinetAction(x,y)
 if(!action)return
 e.preventDefault();(device.triangle?.active?device.canvas:cabinet).setPointerCapture(e.pointerId)
 const key=String(e.pointerId)
 if(action==='left'||action==='right'){
   if(holdScore.block(key))return
   const i=Number(action==='right');audio.enable()
   if(paused){if(i)toggleCredits();else resume();return}
   sync(e.timeStamp);if(!paused)button(i,key,true);else holdScore.block(key)
 }else if(action==='plunger'){
   if(pointer!==-1||launchKeys.size)return
   audio.startPull();sync();pointer=e.pointerId;start=e.clientY;game.drag(0)
 }else if(!holdScore.active||action==='sound')toggles.set(e.pointerId,{action,x,y})
}
input.onpointermove=e=>{
 if(!current||needsCredit)return
 if(e.pointerId===pointer){stretch(e);return}
 if(e.pointerType==='mouse'&&!e.buttons){
   const {x,y}=point(e),a=cabinetAction(x,y)
   const cursor=a==='plunger'?'ns-resize':a?'pointer':'default'
   if(cabinet.style.cursor!==cursor)cabinet.style.cursor=cursor
 }
}
input.onpointerup=input.onpointercancel=input.onlostpointercapture=e=>{
 if(!current)return
 const fire=e.type==='pointerup',key=String(e.pointerId)
 const toggle=toggles.get(e.pointerId)
 if(toggle){
    toggles.delete(e.pointerId)
    const {x,y}=point(e)
    if(fire&&cabinetAction(x,y)===toggle.action)perform(toggle.action)
 }
 if(e.pointerId===pointer){
   const owner=device.triangle?.active?device.canvas:cabinet
   if(fire&&owner.hasPointerCapture(e.pointerId)){audio.enable();stretch(e);pointer=-1;audio.endPull(game.power>=.035);game.launch()}
   else {pointer=-1;audio.endPull(false);game.cancelPull()}
 }
 for(const i of [0,1])if(presses[i].has(key)){
   if(fire)audio.enable()
   sync(e.timeStamp);button(i,key,false)
 }
 holdScore.up(key)
}
// Only the credit button opens the mixer. Later gestures can resume
// an interrupted session after a phone call or a tab change.
let showAfter=Infinity
function gesture(e:Event){
 if(!current||needsCredit||!e.isTrusted)return
 showAfter=performance.now()+9200
 audio.gesture()
}
for(const type of ['pointerdown','touchstart','pointerup','touchend','keydown'])
 window.addEventListener(type,gesture,{capture:true,passive:true})

const controls:Record<string,number>={ShiftLeft:0,KeyA:0,ArrowLeft:0,ShiftRight:1,KeyD:1,ArrowRight:1}
window.addEventListener('keydown',e=>{
 if(!current||e.repeat)return
 if(needsCredit){
    if(e.code==='Space'||e.code==='Enter'||e.code==='ArrowDown'||e.code in controls){
       e.preventDefault();insertCredit()
    }
    return
 }
 if(e.code==='KeyM'){perform('sound');return}

 if((e.code in controls||['Space','ArrowDown','Enter','Escape','KeyP'].includes(e.code))&&holdScore.block(e.code)){e.preventDefault();return}
 if(e.code==='Escape'||e.code==='KeyP'){if(paused)resume();else open();return}
 if(paused){if(e.code==='Space'||e.code==='Enter'||controls[e.code]===0){e.preventDefault();resume()}else if(controls[e.code]===1)toggleCredits();return}
 audio.enable();sync(e.timeStamp)
 if(holdScore.active){if(e.code in controls)holdScore.block(e.code);return}
 if(e.code in controls){e.preventDefault();button(controls[e.code],e.code,true)}
 if(e.code==='Space'||e.code==='ArrowDown'){
   e.preventDefault()
   if(pointer<0&&game.ready){
      if(!launchKeys.size){game.pull();audio.startPull()}
      launchKeys.add(e.code)
   }
 }
 if(e.code==='KeyZ'||e.code==='Slash')game.nudge(e.code==='KeyZ'?1:-1)
})
window.addEventListener('keyup',e=>{
 if(!current)return
 if(paused){holdScore.up(e.code);return}
 sync(e.timeStamp);holdScore.up(e.code)
 if(e.code in controls)button(controls[e.code],e.code,false)
 if((e.code==='Space'||e.code==='ArrowDown')&&launchKeys.delete(e.code)&&!launchKeys.size&&pointer<0&&game.ready){
   audio.endPull(true);game.launch()
 }
})
const leave=()=>{if(!current)return;toggles.clear();holdScore.blur();audio.background();release();if(game.started&&!game.ready&&!paused)open()}
window.addEventListener('pagehide',leave);window.addEventListener('blur',leave);document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else last=performance.now()})
function fallback(){
 const c=flat.getContext('2d')!,a=texCanvas(960,1660+rear),d=texCanvas(glassW,head),btn=texCanvas(glassW,foot),card=texCanvas(880,900)
 const play=cart.paintFallback(a.canvas,art)
 return (state:any)=>{
  play(game,false);display(d,game,audio.on,state.paused,state.ending,state.paused?-1:state.idle,state.credit,state.creditFrame);pads(btn,state.down,state.ending?'dark':state.locked?'hold':state.paused?(page<0?'end':page===5?(wasEnd?'replay-credit':'credit'):'pause'):'play')
  c.drawImage(a.canvas,0,head,glassW,glassH-head-foot);c.drawImage(d.canvas,0,0);c.drawImage(btn.canvas,0,glassH-foot)
  if(state.paused){plaque(card,game,page,record,state.art);c.drawImage(card.canvas,100,550)}
 }
}
const showcase=Object.assign(Object.create(game),{started:false,gameOver:false})
function draw(attract=false){
 const down=game.bats.map(b=>b.on||game.time<b.until)
 const ending=!attract&&holdScore.ending
 const now=performance.now()
 const waiting=!game.started&&game.ready&&game.pullTime<0&&!paused&&!down.some(Boolean)
 const scores=paused&&game.gameOver&&page<0&&!holdScore.active
 const elapsed=now-showAfter
 const {idle,creditFrame}=needsCredit?creditSequence(elapsed):{
    idle:!attract&&(waiting||scores)&&elapsed>=0?elapsed:-1,creditFrame:-1
 }
 // Only the display waits for INSERT CREDITS. Never stop or restart the
 // cabinet's 14.4 s show at the four-second display boundary.
 const tableTime=attract||needsCredit?Math.max(0,elapsed):idle
 const state={credit:needsCredit,creditFrame,idle,tableTime,page,ending,paused:!attract&&paused&&!ending,record,locked:!attract&&holdScore.active,sound:audio.on,art:name,down}
 let ok=false
 try{if(render)ok=render(attract?showcase:game,state,performance.now())}catch(e){console.warn('Fallback',e);render=null}
 // Begin at the first finished frame so shader compilation cannot
 // skip the opening pass of the rocket on a cold phone.
 if(showAfter===Infinity&&art.complete&&!document.hidden)showAfter=performance.now()+(needsCredit?0:2200)
 if(layer.hidden===ok)layer.hidden=!ok
 if(flat.hidden!==ok)flat.hidden=ok
 if(!ok){drawFlat??=fallback();drawFlat(state)}
 const msg=needsCredit?(creditFrame>=0?'INSERT CREDITS':'TAP ANYWHERE ON MACHINE'):ending?'FINAL SCORE':paused?(page<0?'GAME OVER':'PAUSED'):scoreLine(game)
 if(cabinet.dataset.message!==msg)cabinet.dataset.message=msg
 const n=String(game.score).padStart(8,'0')
 if(cabinet.dataset.score!==n)cabinet.dataset.score=n
 const screen=needsCredit?'credit':ending?'settling':paused?(page===5?'credits':wasEnd?'end':'pause'):game.ready?'ready':'play'
 const playingShow=tableTime>=0?'1':'0'
 if(cabinet.dataset.attract!==playingShow)cabinet.dataset.attract=playingShow
 if(cabinet.dataset.mode!==screen)cabinet.dataset.mode=screen
 if(cabinet.dataset.audio!==String(audio.on))cabinet.dataset.audio=String(audio.on)
}
let frameCount=0,startRate=0
function frame(t:number){
 if(!current)return
 if(!document.hidden){
  const enter=sampling?performance.now():0
  sync()
  const automatic=!paused&&game.autoDrawing&&audio.on
  if(automatic&&!autoSound)audio.startPull()
  else if(!automatic&&autoSound)audio.endPull(true)
  autoSound=automatic
  if(automatic||game.pullTime>=0&&game.ready)audio.pullMotion(game.power)
  const simEnd=sampling?performance.now():0
  if(holdScore.tick())pageChange()
  if(!paused&&!game.ready&&game.started&&!game.gameOver&&game.balls.length){
    if(!startRate){startRate=t;frameCount=0}
    else if(++frameCount&&t-startRate>=1100){
       game.frameRate=Math.round(1000*frameCount/(t-startRate));startRate=t;frameCount=0
    }
  }else startRate=0
  // Let the browser provide cadence. The scene renderer skips unchanged
  // pixels, and the physical simulation always advances in 1 ms steps.
  draw()
  if(sampling)sample(t,enter,simEnd,performance.now(),true,paused?3:game.ready?1:2,layer.hidden?flat:layer)
 }
 if(current)loop=requestAnimationFrame(frame)
}

let loop=0
const expose=()=>{if(QA)Object.assign(window,{probe:{audio,game,draw,sync,paused:()=>paused,steel:()=>!!render,art:()=>slug}})}
function focus(value:boolean){
 if(value===current)return
 if(!value){
   leave();current=false;cancelAnimationFrame(loop)
   if(wasEnd)game.settleFlippers(250)
 }else{
   current=true;pageChange();last=performance.now();startRate=0;expose();draw()
   loop=requestAnimationFrame(frame)
 }
}
pageChange()
art.addEventListener('load',()=>{if(!current)requestAnimationFrame(()=>{if(!current)draw()})})
if(current){expose();loop=requestAnimationFrame(frame)}else draw()
return {focus,identity,game,draw,insertCredit,credit:()=>needsCredit,canSwipe(e:PointerEvent){
 const {x,y}=point(e)
 return y>.101&&y<.883&&!cabinetAction(x,y)
},preview(){if(!current)draw(true)},idle:()=>paused||game.ready,release,locked:()=>pointer!==-1||launchKeys.size>0||presses.some(s=>s.size>0),paused:()=>paused,frame:()=>game.frameRate}
}
