import {cart} from './table'
import {projectShadow} from './cast'
import {THREE as T} from '@kit'

// The front of the cabinet is below the playing view. Bake the rigid metalwork
// once in the shared renderer so a swipe needs no new shaders or physics pass.
export function chassis(device:any,table:string){
 const canvas=document.createElement('canvas')
 canvas.className='chassis';canvas.width=840;canvas.height=462;canvas.setAttribute('aria-hidden','true')
 const r=device.renderer as T.WebGLRenderer
 if(!r)return canvas
 const prevSize=r.getSize(new T.Vector2()),prevAlpha=r.getClearAlpha(),prevColor=r.getClearColor(new T.Color())
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-560,560,0,-616,1,3600)
 cam.position.set(0,0,1900)
 const meta=[cart.id,cart.title,cart.trim,cart.coat] as const
 const bright='#'+meta[2].toString(16).padStart(6,'0'),coat='#'+meta[3].toString(16).padStart(6,'0'),trim=coat
 const metal=(color:string,gloss=55)=>new T.MeshPhongMaterial({color,specular:0x2d3946,shininess:gloss})
 const flat=(color:string)=>new T.MeshBasicMaterial({color})
 const rim=metal('#4d5964'),shell=metal(coat,92),black=metal('#09121e'),steel=metal('#9ba8ad'),glint=flat('#f8f4e2'),rubber=flat('#020407'),stripe=flat(trim),neon=flat(bright)
 const block=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,20),pin=new T.SphereGeometry(1,12,7)
 function part(geo:T.BufferGeometry,material:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
   const item=new T.Mesh(geo,material);item.position.set(x,-y,z);item.scale.set(w,h,d);item.rotation.z=angle;scene.add(item)
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,mat:T.Material,a=0)=>part(block,mat,x,y,z,w,h,d,a)
 const bolt=(x:number,y:number,z:number)=>part(pin,steel,x,y,z,9,9,6)
 const fill=new T.HemisphereLight(0xf4f6ff,0x373444,1.25)
 const key=new T.DirectionalLight(0xe2dbff,2.9);key.position.set(-328,840,370)
 key.target.position.set(0,-210,0)
 const edge=new T.DirectionalLight(0x946bff,2.15);edge.position.set(1100,60,-80)
 scene.add(fill,key,edge,key.target)
 // Short rear legs sit in shadow under the painted apron.
 box(0,87,-166,917,187,115,rubber)
 for(const s of [-1,1]){
   box(330*s,292,-105,40,307,39,black,s*.049)
   box(317*s,292,-84,6,307,3,rim,s*.049)
   part(rod,black,338*s,457,-109,38,15,29)
 }
 box(0,95,0,980,221,59,black);box(0,94,36,958,194,13,shell)
 box(0,196,42,949,15,17,rim);box(0,202,54,948,4,3,steel)
 box(0,17,48,957,21,4,rubber)
 box(0,7,52,968,6,4,rim)
 box(0,43,48,944,7,4,stripe)
 for(let i=0;i<4;i++)for(const s of [-1,1]){
    box(s*(189+13*i),108,57,7,70-10*i,5,i===0?neon:stripe,-s*.27)
 }
 box(0,36,47,944,3,4,neon)
 for(const s of [-1,1]){
   // Brushed front channels have paired carriage bolts and screw levelers.
   const a=s*.077
   const shin=(x:number,z:number,w:number,d:number,mat:T.Material)=>box(s*x,308,z,w,466,d,mat,a)
   shin(453,64,63,42,black);shin(451,88,52,10,rim)
   shin(465,95,15,4,steel);shin(473,98,4,4,glint);shin(435,97,5,3,steel)
   shin(455,98,7,3,black);shin(431,98,3,3,stripe)
   box(s*435,105,100,64,145,11,rim,a)
   box(s*407,104,107,3,143,4,steel,a)
   bolt(s*432,63,110);bolt(s*439,148,110)
   part(rod,steel,s*471,550,71,14,55,14)
   for(let q=0;q<5;q++)part(rod,black,s*471,533+q*7,71,16,2,16)
   part(rod,rim,s*471,572,71,39,12,32)
   part(rod,rubber,s*471,584,72,43,14,38)
   part(rod,steel,s*471,574,72,42,3,37)
   // Recessed vents and a glossy double pinstripe.
   for(let q=0;q<6;q++){
      const x=(244+21*q)*s
      box(x,113,53,12,52,6,rubber,s*.25)
      box(x-3,112,57,2,49,3,rim,s*.25)
   }
   box(s*278,164,49,228,7,5,stripe);box(s*278,174,49,228,4,5,neon)
 }
 box(0,109,64,308,193,25,rubber);box(0,108,80,293,178,10,rim)
 box(0,108,87,277,164,5,black);box(0,108,92,249,138,5,rubber)
 for(const s of [-1,1]){
    box(s*44,82,101,49,68,12,rim);box(s*44,82,109,40,57,7,stripe)
    box(s*44,71,115,27,25,6,neon);box(s*44,100,115,26,7,8,rubber)
    box(s*44,146,104,52,34,11,black);box(s*44,146,113,39,19,8,rubber)
    bolt(s*114,53,97);bolt(s*114,155,97)
 }
 try{
    r.setSize(canvas.width,canvas.height,false);r.setClearColor(0,0)
    r.render(scene,cam)
    const ctx=canvas.getContext('2d')!
    // Finish the enamel and chrome separately from the receiving surface.
    ctx.drawImage(device.canvas,0,0)
    ctx.save()
    ctx.globalCompositeOperation='source-atop'
    const lacquer=ctx.createLinearGradient(0,0,0,440)
    for(const [t,v] of [[0,'#000511ca'],[.08,'#00051340'],[.20,'#00020506'],[.344,'#00060dcc'],[.48,'#000409ac'],[.74,'#00040913'],[.83,'#e6f5ff26'],[1,'#01071366']] as [number,string][])lacquer.addColorStop(t,v)
    ctx.fillStyle=lacquer;ctx.fillRect(0,0,840,445)
    ctx.globalCompositeOperation='lighter'
    for(const side of [-1,1]){
       const u=420+side*34
       const lamps=ctx.createRadialGradient(u,55,3,u,55,47)
       lamps.addColorStop(0,bright+'99');lamps.addColorStop(1,bright+'00')
       ctx.fillStyle=lamps;ctx.fillRect(u-51,5,102,100)
    }
    ctx.restore()
    // Every cabinet has identical geometry. Project the full closed body onto
    // the plane through both pairs of feet once, then reuse the light pass.
    device.cast??=projectShadow()
    const frame=document.createElement('canvas')
    frame.width=device.cast.width;frame.height=device.cast.height
    frame.className=canvas.className;frame.setAttribute('aria-hidden','true')
    const out=frame.getContext('2d')!
    out.drawImage(device.cast,0,0)
    out.drawImage(canvas,(frame.width-canvas.width)/2,0)
    return frame
 }finally{
    r.setClearColor(prevColor,prevAlpha);r.setSize(prevSize.x,prevSize.y,false)
    for(const geo of [pin,rod,block])geo.dispose()
    for(const mat of [rim,shell,black,steel,glint,rubber,stripe,neon])mat.dispose()
 }
}


