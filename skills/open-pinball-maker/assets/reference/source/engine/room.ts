import {bindSeat} from './seat.js'
import {CabinetAudio} from './audio'
import {floor} from './floor'
import {makeRoom} from './ring'

const root=document.querySelector<HTMLElement>('#arcade')!
const room=document.createElement('div')
room.id='room'
root.appendChild(room)
const template=document.querySelector<HTMLTemplateElement>('#machine-template')!
const cfg=await fetch(new URL('../lineup.json',import.meta.url)).then(r=>r.json())
if(!Array.isArray(cfg.seats)||!cfg.seats.length)throw Error('An arcade needs a seat')
const cartridges=await Promise.all(cfg.seats.map(async(folder:string)=>{
 if(!/^[a-z0-9][a-z0-9_-]*$/.test(folder))throw Error('Invalid cartridge path')
 const url=new URL('../cartridges/'+folder+'/',import.meta.url)
 const spec=await fetch(new URL('manifest.json',url)).then(r=>r.json())
 if(spec.api!==1||spec.main!=='index.js')throw Error('Unsupported cartridge format')
 const entry=await import(new URL('index.js',url).href)
 const cart=entry.default()
 if(cart.api!==1||!cart.title||!cart.id||!cart.table||typeof cart.createRules!=='function'||typeof cart.build!=='function'||!['advanceBall','paint','paintFallback','marquee'].every(k=>typeof cart[k]==='function'))throw Error('Incomplete cartridge')
 return cart
}))
const count=cartridges.length,wrap=(i:number)=>(i%count+count)%count
let index=wrap(Number(cfg.initial)||0),busy=false
const machines=cartridges.map((cart,i)=>{
 const el=template.content.firstElementChild!.cloneNode(true) as HTMLElement
 el.dataset.table=cart.id;el.dataset.seat=String(i)
 room.append(el);return el
})
const single=matchMedia('(max-width:700px),(pointer:coarse),(max-height:550px)')
const visible=cartridges.map(c=>[c.id,c.title,c.trim,c.coat])
const ring=count>1?makeRoom(visible,root):undefined
const audio=new CabinetAudio(),rug=floor(room),shared:any={}
const seats=cartridges.map(c=>c.id)
const views=cartridges.map((cart,i)=>{
 const device:any={seat:i,seats,single,triangle:ring,audio,inputRoot:count>1?machines[i]:document.body}
 for(const k of ['canvas','renderer'])Object.defineProperty(device,k,{get:()=>shared[k],set:v=>{shared[k]=v}})
 const factory=bindSeat(cart)
 return {device,factory,cart}
})
const games:any[]=[]
const mount=(i:number)=>{
 if(games[i])return games[i]
 const {factory,device}=views[i]
 games[i]=factory.mount(machines[i],device,i===index&&!busy)
 return games[i]
}
const offset=(i:number)=>{
 const delta=wrap(i-index)
 return delta>count/2?delta-count:delta
}
function place(p=0,lift=0){
 if(ring?.active){ring.view(index,p,lift);return}
 const stride=(machines[index].offsetWidth||innerWidth)*1.175
 room.style.transform='translateY('+(-8*lift)+'%) scale('+(1-.238*lift)+')'
 for(let i=0;i<count;i++){
   let d=offset(i)
   if(count===2&&i!==index&&p<0)d=-1
   const el=machines[i]
   el.style.transform='translate3d(calc(-50% + '+(d-p)*stride+'px),-50%,0)'
   el.style.opacity=String(Math.max(0,Math.min(1,1.56-Math.abs(d-p))))
   el.style.pointerEvents=i===index?'auto':'none'
 }
}
function select(chosen:number){
 index=wrap(chosen)
 machines.forEach((el,i)=>{
    const selected=i===index
    el.id=selected?'cabinet':''
    el.children[0].id=selected?'steel':''
    el.children[1].id=selected?'flat':''
    el.setAttribute('role',selected?'application':'button')
    el.setAttribute('aria-hidden',String(!selected&&single.matches))
    el.tabIndex=selected?0:-1
    if(!selected)el.setAttribute('aria-label',cartridges[i].title)
 })
 audio.theme=cartridges[index].id
 const game=mount(index)
 game.focus(true)
 document.title=game.identity
 root.dataset.activeSeat=String(index)
 place()
}
let ringUnavailable=false
function size(){
 if(busy)return
 if(ring)ring.enable(!single.matches&&!ringUnavailable)
 room.style.visibility=ring?.active?'hidden':'visible'
 if(!ring?.active){
    const w=machines[index].offsetWidth
    rug.fit(w*1.175);rug.cover(0)
    if(count===1&&!machines[0].querySelector('.chassis'))machines[0].append(views[0].factory.chassis(views[0].device,seats[0]))
 }
 select(index)
 if(ring?.active&&!shared.renderer){ringUnavailable=true;return size()}
 if(ring?.active){
   for(let i=0;i<count;i++)mount(i)
   ring.view(index,0,0)
 }else if(count>1){
   mount(wrap(index+1));mount(wrap(index-1))
   for(const [i,g] of games.entries())if(i!==index)g?.preview()
 }
}
function travel(dir:number){
 if(count<2||busy||!dir||games[index]?.locked())return
 const next=wrap(index+dir)
 busy=true;root.dataset.moving='1';root.classList.add('moving')
 games[index].focus(false)
 mount(next).preview()
 let start=0
 const duration=ring?.active?980+Math.abs(dir)*190:820
 function step(now:number){
    if(!start)start=now
    const u=Math.min(1,(now-start)/duration)
    const p=u*u*(3-2*u)
    place(dir*p,4*p*(1-p))
    if(u<1)requestAnimationFrame(step)
    else{
      busy=false;root.dataset.moving='0';root.classList.remove('moving')
      select(next);if(index===next)size()
    }
 }
 requestAnimationFrame(step)
}
const held=new Set<number>()
let finger:null|{id:number,x:number,y:number,tab:number}=null
const web=(e:PointerEvent)=>ring!.pick(e.clientX,e.clientY)
root.addEventListener('pointerdown',e=>{
 if(busy){e.stopImmediatePropagation();e.preventDefault();return}
 if(e.button!==0||count<2)return
 const g=games[index]
 if(ring?.active){
    const h=web(e)
    e.stopImmediatePropagation();e.preventDefault()
    if(!h)return
    if(h.i!==index){if(!held.size)travel(offset(h.i));return}
    if(g.credit()){g.insertCredit();return}
    held.add(e.pointerId)
    machines[index].onpointerdown?.call(machines[index],e)
    return
 }
 if(!e.isPrimary||g.locked())return
 const box=machines[index].getBoundingClientRect()
 const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height
 const tab=y>=.083&&y<=.135?(x<.149?-1:x>.851?1:0):0
 if(tab||y>.139&&y<.725){
    finger={id:e.pointerId,x:e.clientX,y:e.clientY,tab}
    if(tab){e.stopImmediatePropagation();e.preventDefault();root.setPointerCapture(e.pointerId)}
 }else if(e.target===root||e.target===room){
    if(g.credit()){g.insertCredit();return}
    machines[index].onpointerdown?.call(machines[index],e)
 }
},true)
root.addEventListener('pointermove',e=>{
 if(busy){e.stopImmediatePropagation();return}
 if(ring?.active){
    e.stopImmediatePropagation()
    if(held.has(e.pointerId)){machines[index].onpointermove?.call(machines[index],e);return}
    if(!e.buttons)root.style.cursor=web(e)?'pointer':'default'
 }
},true)
for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,e=>{
 const ev=e as PointerEvent
 if(ring?.active){
    e.stopImmediatePropagation()
    if(held.delete(ev.pointerId))machines[index].onpointerup?.call(machines[index],ev)
    return
 }
 if(finger&&finger.id===ev.pointerId){
    const f=finger;finger=null
    if(type!=='pointerup'||busy)return
    const dx=ev.clientX-f.x,dy=ev.clientY-f.y
    const d=f.tab||(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3?-Math.sign(dx):0)
    if(d){e.preventDefault();e.stopImmediatePropagation();travel(d)}
 }
},true)
window.addEventListener('keydown',e=>{
 if(!busy&&count>1&&!e.repeat&&['BracketLeft','BracketRight'].includes(e.code)){
    e.preventDefault();e.stopImmediatePropagation()
    travel(e.code==='BracketLeft'?-1:1)
 }else if(busy)e.stopImmediatePropagation()
},true)
window.addEventListener('blur',()=>{held.clear();finger=null})
window.addEventListener('resize',size);single.addEventListener('change',size)
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
root.dataset.count=String(count);root.dataset.moving='0'
size()
let previous=0
function frame(now:number){
 if(!document.hidden&&ring?.active){
   if(now-previous>=65){
      for(let i=0;i<count;i++)if(i!==index||busy)games[i]?.preview()
      previous=now
   }
   ring.render()
 }
 requestAnimationFrame(frame)
}
if(count>1)requestAnimationFrame(frame)
if(QA)Object.assign(window,{arcade:{ring,views,games,travel,get index(){return index},get busy(){return busy}}})

