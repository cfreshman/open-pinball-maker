import {bannerFrame} from './attract'
import {finish,mill} from '@kit'
import {cart,mainBatX,baseShift} from './table'
import {rear,lower,board,name,slug,alt,hue,shell} from './table'
const probe=true
import {THREE as T} from '@kit'
import {watchGPU,sampling,recordCopy,signal} from './measure'
import {mergeGeometries} from '@kit'
import {board as designBoard,aux,X,W,H,R,DEG,arm,heel,tip,side,pivot,batY,tracks,posts,bumpers,rubbers,clamp,shooter} from './table'
import type {Machine} from './machine'

import {springCap,keyArrow,keyFace,scoreLine,texCanvas,display,plaque,pads,glassH,glassW,head,foot,light,text,icon,ORANGE,AQUA,WHITE} from './screen'
type Pt=[number,number,number]
type Panel={tableTime:number,credit:boolean,creditFrame:number,idle:number,page:number,ending:boolean,paused:boolean,locked:boolean,record:number,sound:boolean,art:string,down:boolean[]}
const rad=Math.PI*2
const v3=(x:number,y:number,z:number)=>new T.Vector3(x,H-y,z)
const basic=(color:string)=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
const metal=(color:string,shine=36,reflect='#d6e0ee')=>new T.MeshPhongMaterial({color,shininess:shine,specular:reflect,side:T.DoubleSide})
function mapCanvas(c:CanvasRenderingContext2D,dynamic=false){
 const tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace
 if(dynamic){tex.generateMipmaps=false;tex.minFilter=T.LinearFilter}
 return tex
}
function lightRig(){
 // A studio reflection map with diffusers, windows, amber apron and dark gaps.
 const c=texCanvas(768,384)
 const fill=c.createLinearGradient(0,0,0,384)
 ;['#889ea4','#d2e6fb','#415575','#111c2d','#030509','#495668','#192031','#080e16'].forEach((v,i)=>fill.addColorStop(i/7,v))
 c.fillStyle=fill;c.fillRect(0,0,768,384)
 for(const [x,y,w,h] of [[2,114,23,87],[106,50,90,52],[260,73,130,16],[275,94,108,8],[454,80,36,141],[570,138,183,11],[506,260,132,14],[23,239,126,8],[319,258,142,5]]){
  c.fillStyle=y>238?'#ffb85f':'white';c.fillRect(x,y,w,h)
 }
 const t=mapCanvas(c);t.mapping=T.EquirectangularReflectionMapping;return t
}
export function setup(output:HTMLCanvasElement,art:HTMLImageElement,device:any={}){
 // Render the real scene into a GPU surface. Keep a persistent front buffer so a
 // moving 20 px ball doesn't force a full phone-screen redraw every frame.
 const canvas:HTMLCanvasElement=device.canvas??=document.createElement('canvas')
 const surface=output.getContext('2d',{alpha:false})!
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:!!device.triangle?.active,powerPreference:'high-performance'})
 if(!gl)throw Error('WebGL2 unavailable')
 const gpu=watchGPU(gl)
 const renderer:T.WebGLRenderer=device.renderer??=new T.WebGLRenderer({canvas,context:gl,antialias:!!device.triangle?.active,alpha:false})
 renderer.setClearColor(0x050710,1)
 const scene=new T.Scene(),fixed=new T.Scene(),D=4100,vh=glassH*.987
 let rebuild=true
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault()})
 canvas.addEventListener('webglcontextrestored',()=>{rebuild=true;renderer.shadowMap.needsUpdate=true})
 const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(vh/(2*D)),glassW/glassH,15,5500)
 const tilt=21.6*DEG,aim=837
 camera.position.set(W/2,aim-D*Math.sin(tilt),D*Math.cos(tilt));camera.up.set(0,0,1)
 camera.lookAt(W/2,aim,0);scene.add(camera)
 const study=location.hostname==='localhost'?new URLSearchParams(location.search).get('study'):null
 if(study==='angle'||study==='deck'){
    const deck=study==='deck'
    camera.position.set(deck?1204:1720,deck?-630:-1310,deck?1250:1370)
    camera.lookAt(deck?295:464,deck?814:1054,33)
    camera.fov=deck?27:30;camera.updateProjectionMatrix()
 }
 const env=lightRig()
 const silver=finish(metal('#a7c3d4',99),.61,.94,.94)
 const gold=finish(metal('#ffbf67',82,'#ffdeb2'),.61,.055,.79)
 const dark=finish(metal('#121e39',52,'#94c8e3'),.17,.91,.58)
 silver.envMap=env;silver.reflectivity=.48;silver.combine=T.MixOperation
 gold.envMap=env;gold.reflectivity=.34;gold.combine=T.MixOperation
 const shadow=basic('#06080e'),white=metal('#fff2db',65,'#e5f3ff'),ruby=metal('#bf2823',42),blue=metal('#126ca1',52),ink=finish(metal('#0c1932',47,'#4a84c3'),.14,.93,.65)
 const solid=[metal(shell,23,'#795a49'),metal(alt,27,'#527389')],led=[basic(hue),basic(alt)]
 const batches=new Map<T.Material,T.BufferGeometry[]>()
 function combine(mat:T.Material,geo:T.BufferGeometry,pos:T.Vector3,rot?:T.Euler){
   if(rot)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(rot))
   geo.translate(pos.x,pos.y,pos.z)
   if(!batches.has(mat))batches.set(mat,[])
   batches.get(mat)!.push(geo.index?geo.toNonIndexed():geo)
 }
 function box(x:number,y:number,z:number,w:number,d:number,h:number,m:T.Material,angle=0){
   combine(m,new T.BoxGeometry(w,d,h),v3(x,y,z),new T.Euler(0,0,-angle))
 }
 function cyl(x:number,y:number,z:number,r:number,h:number,m:T.Material,top=r,n=26){
   combine(m,new T.CylinderGeometry(top,r,h,n),v3(x,y,z),new T.Euler(Math.PI/2,0,0))
 }
 function hoop(x:number,y:number,z:number,r:number,t:number,m:T.Material){
   combine(m,new T.TorusGeometry(r,t,7,40),v3(x,y,z))
 }
 function tube(points:Pt[],r:number,m:T.Material,closed=false){
   const p=points.map(t=>v3(...t)),path=new T.CatmullRomCurve3(p,closed,'centripetal')
   const curve=p.length===2?new T.LineCurve3(p[0],p[1]):path
   combine(m,new T.TubeGeometry(curve,Math.max(2,p.length*2),r,8,closed),new T.Vector3())
 }
 function faces(points:Pt[],m:T.Material){
   const geo=new T.BufferGeometry(),arr:number[]=[]
   for(let i=1;i<points.length-1;i++)for(const pt of [points[0],points[i],points[i+1]])arr.push(pt[0],H-pt[1],pt[2])
   geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(arr.length*2/3),2));geo.computeVertexNormals();combine(m,geo,new T.Vector3())
 }
 function mesh(geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number){
   const obj=new T.Mesh(geo,mat);obj.position.copy(v3(x,y,z));scene.add(obj);return obj
 }
 function decal(c:CanvasRenderingContext2D,x:number,y:number,z:number,w:number,h:number){
   const m=new T.MeshBasicMaterial({map:mapCanvas(c),transparent:true,depthWrite:false})
   return mesh(new T.PlaneGeometry(w,h),m,x,y,z)
 }
 const lampTex=texCanvas(96,96);light(lampTex,48,48,48,'#ffffffde')
 const glowMap=mapCanvas(lampTex)
 function roundGlobe(c:CanvasRenderingContext2D,f:CanvasGradient){
    c.save();c.translate(72,72);c.rotate(-.49)
    c.strokeStyle='#ffe9a8';c.lineWidth=5;c.beginPath();c.ellipse(0,0,59,17,0,0,Math.PI*2);c.stroke()
    c.fillStyle=f;c.beginPath();c.arc(0,0,35,0,Math.PI*2);c.fill()
    c.beginPath();c.ellipse(0,0,59,17,0,0,Math.PI);c.stroke();c.restore()
 }
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(1,12,7),basic('#ffffff'),192)
 const haloes=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,opacity:.8,blending:T.AdditiveBlending}),192)
 scene.add(bulbs,haloes);bulbs.frustumCulled=haloes.frustumCulled=false
 bulbs.count=haloes.count=0
 const changes:{x:number,y:number,r:number}[]=[]
 const liveLamps:((game:Machine,t:number)=>void)[]=[]
 let ending=false,showTime=-1
 function lamp(x:number,y:number,z:number,r:number,color:string,condition:(game:Machine,t:number)=>boolean,ring=true){
   if(ring){cyl(x,y,z-3,r+4,5,dark);hoop(x,y,z,r+1,1.8,silver)}
   const idx=bulbs.count++
   haloes.count=bulbs.count
   const bulb=new T.Matrix4().makeScale(r,r,probe&&z<4?.42:r*.35).setPosition(v3(x,y,z+1))
   bulbs.setMatrixAt(idx,bulb)
   const onMat=new T.Matrix4().compose(v3(x,y,z+4),camera.quaternion,new T.Vector3(r*6.6,r*6.6,r*6.6))
   const offMat=new T.Matrix4().makeScale(0,0,0)
   let was:boolean|undefined
   const tint=new T.Color(color),off=tint.clone().multiplyScalar(.165)
   liveLamps.push((m,t)=>{
    const on=m.gameOver&&!ending&&showTime<0?Math.sin(y*.007+t*.007)>.12:condition(m,t)
    if(was===on)return
    const spot=v3(x,y,z+4).project(camera)
    changes.push({x:(spot.x+1)*.5,y:(1-spot.y)*.5,r:4*r+12})
    was=on;bulbs.setColorAt(idx,on?tint:off);bulbs.instanceColor!.needsUpdate=true
    haloes.setColorAt(idx,tint);haloes.instanceColor!.needsUpdate=true
    haloes.setMatrixAt(idx,on?onMat:offMat);haloes.instanceMatrix.needsUpdate=true
   })
 }
 const board=texCanvas(W*2,(H+rear)*2),bedTex=mapCanvas(board);bedTex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 function reprint(){
    board.save();board.scale(2,2);board.translate(0,rear);cart.paint(board,art,true);board.restore()
    bedTex.needsUpdate=true;rebuild=true
 }
 reprint();art.addEventListener('load',reprint)
 const bed=new T.MeshPhongMaterial({map:bedTex,specular:0x020305,shininess:80,emissiveMap:bedTex,emissive:0x787579})
 
 const mid=(H-rear)/2
 const playfield=mesh(new T.PlaneGeometry(W,H+rear),bed,480,mid,0);playfield.receiveShadow=true;fixed.add(playfield)
 // Continuous rails, sidewalls and chromed cabinet hardware.
 box(480,mid,-33,1016,1718+rear,60,dark)
 for(const s of [0,1]){
   const x=s?961:-1
   box(x,mid,28,34,1700+rear,132,dark);box(x,mid,99,27,1700+rear,9,silver)
   box(x,mid,106,15,1698+rear,6,ink);box(x+(s?-8:8),mid,103,3,1665+rear,6,led[s])
   for(let y=40-rear;y<1655;y+=145)cyl(x,y,110,6,6,silver,5,6)
   for(let y=70-rear;y<1600;y+=144)box(x+(s?-19:19),y,55,6,80,15,led[s])
 }
 if(probe){
   // Continue the rear deck underneath the display opening without a
   // second chrome rail across the glasshouse.
   box(480,-rear+3,12,984,13,29,dark)
 }else{
 box(480,-7,86,984,35,340,ink);box(480,-12,256,994,15,11,silver)
 box(480,-6,239,986,50,11,dark);box(480,-6,222,974,42,7,gold)
 for(let j=0;j<3;j++)box(480,11,27+j*45,914,8,8,j===2?gold:dark)
 for(let j=0;j<31;j++){box(34+j*30,15,90,9,8,128,dark);box(36+j*30,19,93,2,4,95,silver)}
 for(let j=0;j<11;j++)lamp(104+73*j,24,100,9,j%3?AQUA:ORANGE,(g,t)=>g.glow('orbit')||Math.floor(t/180)%11===j)
 }
 box(480,1656,37,1002,36,89,ink);box(480,1650,83,1002,18,10,silver)
 cart.build({idle:()=>showTime,glowMap,env,box,cyl,tube,hoop,faces,combine,mesh,decal,shadow,gold,white,ink,silver,blue,led,solid,fixed,scene,light:lamp,metal,basic,liveLamps,dirty})
 if(probe){
   // A short drain lip with a recessed trough, retaining the cabinet front.
   const native=true,cx=native?480:434,dy=native?1641:1618,span=native?833:790
   box(cx,dy,8,span,19,16,ink)
   box(cx,dy+2,18,span+4,7,6,silver)
   box(cx,dy+9,16,span+23,26,32,dark)
   for(const s of [0,1])for(let j=0;j<3;j++)box(side((native?393:343)+14*j,s)+baseShift,dy+3,24,5,15,4,shadow,.3)
 }else{
 box(434,1613,19,813,80,42,dark);box(434,1577,44,812,8,7,silver)
 for(let s=0;s<2;s++)for(let j=0;j<8;j++)box(side(65+j*23,s),1614,42,11,36,4,shadow,.27)
 const tag=texCanvas(540,76);text(tag,(name+' Pinball').toUpperCase().split('').join(' '),270,39,34,WHITE,520)
 fixed.add(decal(tag,X,1614,44,393,53))
 }
 const factor=texCanvas(236,124), fac=decal(factor,X,true?1420:1398,2,true?144:188,true?60:101)
 fac.visible=false;let lastStatus=''
 // Physically raised flippers, red rubber edge and separate nylon upper.
 const batIndices=aux.length?[0,1,2]:[0,1]
 const bx=(i:number)=>i===2?aux.x:mainBatX(i),by=(i:number)=>i===2?aux.y:batY
 const span=(i:number)=>i===2?aux.length:arm
 const fshadows=batIndices.map(i=>{
   const art=texCanvas(270,108)
   art.shadowBlur=11;art.shadowColor='#000';art.fillStyle='#000c';art.beginPath();art.roundRect(41,34,186,40,19);art.fill()
   return decal(art,bx(i),by(i),2,probe?188:270,probe?76:108)
 })
 const flippers=batIndices.map(i=>{
   const group=new T.Group();group.position.copy(v3(bx(i),by(i),0));scene.add(group)
   for(let k=0;k<2;k++){
     const shape=new T.Shape(),a=heel-5*k,b=tip-5*k
     shape.absarc(0,0,a,Math.PI/2,Math.PI*1.5,false)
     shape.absarc(span(i),0,b,-Math.PI/2,Math.PI/2,false);shape.closePath()
     const cap=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:k?6:30,bevelEnabled:true,bevelSegments:2,bevelThickness:3,bevelSize:2,curveSegments:14}),k?white:ruby)
     cap.position.z=k?36:4;group.add(cap)
   }
   cyl(bx(i),by(i),44,9,3,dark);cyl(bx(i),by(i),47,7,5,silver,6,8);box(bx(i),by(i),49.6,7,2,.7,ink,i?.35:-.35)
   return group
 })
 const gate=mesh(new T.BoxGeometry(78,6,7),silver,887,333-rear,29)
 gate.rotation.z=.315
 const spring=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:161},(_,i)=>new T.Vector3(Math.cos(i*Math.PI/8)*16,-i*195/160,Math.sin(i*Math.PI/8)*16))),162,3.5,7,false),silver,shooter,0,20)
 const plunger=mesh(new T.CylinderGeometry(25,25,23,28),gold,shooter,0,23)
 const handleArt=texCanvas(130,130);springCap(handleArt)
 const grip=mesh(new T.CylinderGeometry(32,34,19,36).rotateX(Math.PI/2),metal('#ffb653',55,'#ffebc0'),shooter,0,45)
 const handle=decal(handleArt,shooter,0,56,64,64)
 const sleeve=mesh(new T.CylinderGeometry(9,9,158,22),silver,shooter,0,19)
 const ringDial=mesh(new T.TorusGeometry(31,2,6,43),silver,shooter,0,54)
 const guide=texCanvas(400,80);text(guide,'PULL',200,40,54,ORANGE);icon(guide,'arrow-fat-left',66,41,46,ORANGE)
 const pull=decal(guide,shooter,1207,10,198,46);pull.rotation.z=Math.PI/2
 // Batch all non-moving meshes by finish to keep phone draw calls down.
 for(const [material,list] of batches){
   mill(material)
   const merged=mergeGeometries(list,false)
   if(!merged)throw Error('geometry batch')
   const group=new T.Mesh(merged,material);group.castShadow=material!==shadow;group.receiveShadow=true;fixed.add(group)
   for(const part of list)part.dispose()
 }
 const ceiling=new T.HemisphereLight(0xf8ecde,0x7a452a,.92);ceiling.position.set(0,0,1);scene.add(ceiling)
 const key=new T.DirectionalLight(0xffead1,1.86);key.position.set(-760,1410,1420);key.target.position.set(480,830,0);scene.add(key,key.target)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{near:100,far:4150,left:-1190,right:1190,top:1160,bottom:-1160});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.96;key.shadow.bias=-.00032;key.shadow.radius=2
 const rim=new T.DirectionalLight(0x96d5ff,1.05);rim.position.set(920,-640,870);scene.add(rim)
 const uvLight=new T.DirectionalLight(0x8248ff,.86);uvLight.position.set(-940,160,690);scene.add(uvLight);fixed.add(uvLight.clone())
 const hot=new T.PointLight(0xff7725,0,420,1.35);scene.add(hot)
 const shadowTex=texCanvas(128,128);light(shadowTex,64,64,64,'#000000ff')
 const contactMap=mapCanvas(shadowTex)
 // The steel sphere uses the same depth test as the deck in both views.
 const ballSteel=new T.MeshPhongMaterial({color:0xe8f2ff,emissive:0x536a7c,specular:0xffffff,shininess:58,reflectivity:.59,combine:T.MixOperation,envMap:env})
 ballSteel.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=1.0-max(0.,dot(normal,normalize(vViewPosition)));
     outgoingLight+=vec3(.76,.9,1.)*(.065+.95*pow(edge,2.3));
     #include <opaque_fragment>
   `)
 }
 const balls=[0,1].map(()=>mesh(new T.SphereGeometry(R,40,30),ballSteel,0,0,25))
 // The displays, key caps, and score plaque are in the playfield's world frame.
 // No meshes are parented to the camera. A cap physically moves into its socket.
 function rounded(w:number,h:number,r:number){
    const p=new T.Shape(),x=-w/2,y=-h/2
    p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r)
    p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
    p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r)
    p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);p.closePath()
    return p
 }
 function solidPlate(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,r:number,depth:number,bevel:number,mat:T.Material){
    const model=new T.Mesh(new T.ExtrudeGeometry(rounded(w,h,r),{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:5}),mat)
    model.position.set(x,y,z);parent.add(model);return model
 }
 function front(plane:T.Object3D,x:number,y:number,z:number,w:number,h:number,r:number,mat:T.MeshBasicMaterial){
    const geom=new T.ShapeGeometry(rounded(w,h,r)),uv=geom.attributes.uv,v=geom.attributes.position
    for(let i=0;i<v.count;i++)uv.setXY(i,v.getX(i)/w+.5,v.getY(i)/h+.5)
    const model=new T.Mesh(geom,mat);model.position.set(x,y,z);plane.add(model);return model
 }
 const panel=(obj:T.Object3D,kind:'score'|'controls')=>{obj.userData.cameraPanel=kind;return obj}
 const back=texCanvas(glassW,head),scoreTex=mapCanvas(back,true)
 // The display retains its original depth at the two side rails. Cut the
 // lower edge of the backing plates away over the open span of the field.
 function bezel(w:number,h:number,y:number,z:number,r:number,depth:number,bevel:number,recess:number,m:T.Material){
   const s=new T.Shape(),a=w/2,b=h/2,lip=450,k=Math.min(recess*.5,8)
   s.moveTo(-a+r,-b)
   s.lineTo(-lip-k,-b);s.quadraticCurveTo(-lip,-b,-lip,-b+k)
   s.lineTo(-lip,-b+recess-k);s.quadraticCurveTo(-lip,-b+recess,-lip+k,-b+recess)
   s.lineTo(lip-k,-b+recess);s.quadraticCurveTo(lip,-b+recess,lip,-b+recess-k)
   s.lineTo(lip,-b+k);s.quadraticCurveTo(lip,-b,lip+k,-b)
   s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
   s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b)
   s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
   s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
   const housing=new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:6}),m)
   housing.position.set(480,y,z);fixed.add(housing);panel(housing,'score')
 }
 bezel(1033,180,1739,223,26,7,3,45,dark)
 bezel(1025,181,1739.5,229,24,24,7,43,silver)
 bezel(1015,177,1741.5,256,22,9,5,15,ink)
 panel(front(scene,480,1742,271,1009,174,21,new T.MeshBasicMaterial({map:scoreTex})),'score')
 // Small enamel tabs sit on the cabinet lip, outside the playing surface.
 const tabs=new T.Group()
 scene.add(tabs)
 for(const i of [0,1]){
   const s=i?1:-1,neighbour='#d2d8de'
   const plate=texCanvas(232,132)
   const bevel=plate.createLinearGradient(0,0,0,132)
   for(const [p,col] of [[0,'#83909b'],[.29,'#35434b'],[.78,'#15212c'],[1,'#63707c']] as [number,string][])bevel.addColorStop(p,col)
   plate.beginPath();plate.roundRect(3,4,226,124,42);plate.fillStyle=bevel;plate.fill()
   plate.beginPath();plate.roundRect(10,12,212,106,35);plate.fillStyle='#07101a';plate.fill()
   plate.lineCap='round';plate.lineJoin='round';plate.strokeStyle=neighbour;plate.lineWidth=14
   plate.shadowBlur=3;plate.shadowColor='#070b10'
   plate.beginPath();plate.moveTo(116-s*15,34);plate.lineTo(116+s*18,65);plate.lineTo(116-s*15,96);plate.stroke()
   const mat=new T.MeshBasicMaterial({map:mapCanvas(plate),transparent:true,depthWrite:false})
   front(tabs,480+s*465,1619,241,119,66,17,mat)
 }
 let showTabs=false
 const overlay=new T.Group()
 overlay.position.set(480,649,268);scene.add(overlay)
 solidPlate(overlay,0,0,-12,822,933,48,11,7,silver)
 solidPlate(overlay,0,0,5,819,928,46,7,4,dark)
 const card=texCanvas(880,900),cardTex=mapCanvas(card,true)
 front(overlay,0,0,18,855,958,54,new T.MeshBasicMaterial({map:cardTex,transparent:true,depthWrite:false}))
 const film=texCanvas(512,512),sheen=film.createLinearGradient(0,0,480,185)
 for(const [s,col] of [[0,'#ffffff00'],[.19,'#ffffff15'],[.195,'#ffffff08'],[.39,'#faf6dc04'],[.4,'#ffffff00'],[1,'#6fbfff08']] as [number,string][])sheen.addColorStop(s,col)
 film.fillStyle=sheen;film.fillRect(0,0,512,512)
 const pane=front(overlay,0,0,20,808,929,49,new T.MeshBasicMaterial({map:mapCanvas(film),transparent:true,depthWrite:false}))
 pane.renderOrder=18
 const plastic=metal(shell,26,'#a98353')
 const housingColor=plastic.color.clone()
 const solidKey=metal('#141c24',25,'#394048')
 panel(solidPlate(fixed,480,-88,-2,976,154,18,58,4,dark),'controls')
 const keys=[0,1].map(i=>{
   const x=480+(i?236:-236)
   panel(solidPlate(fixed,x,-88,59,452,121,33,12,7,silver),'controls')
   panel(solidPlate(fixed,x,-88,71,444,116,32,3,6,solidKey),'controls')
   const key=new T.Group();panel(key,'controls');scene.add(key);key.position.set(x,-88,81)
   solidPlate(key,0,0,0,425,98,22,18,9,plastic)
   const mat=new T.MeshBasicMaterial(),plane=front(key,0,0,28,425,99,21,mat)
   return {key,mat}
 })
 // Side switches project from cabinet-local coordinates so clicks land
 // on the visible cap even if the desktop's aspect ratio changes.
 camera.updateMatrixWorld()
 const sideKeys=[-1,1].map(sign=>{
   const origin=v3(480+sign*484,1049,67)
   const normal=new T.Vector3(.833*sign,0,.553).normalize()
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal)
   const housing=mesh(new T.CylinderGeometry(23,27,12,32).applyQuaternion(q),silver,0,0,0)
   housing.position.copy(origin).addScaledVector(normal,5)
   const body=new T.Group()
   const neck=new T.Mesh(new T.CylinderGeometry(18,17,15,28).applyQuaternion(q),ruby)
   const cap=new T.Mesh(new T.CylinderGeometry(17,20,6,28).applyQuaternion(q),metal('#ff8730',50))
   const band=new T.Mesh(new T.CylinderGeometry(17,17,2,28).applyQuaternion(q),basic('#ffd985'))
   cap.position.copy(normal).multiplyScalar(8);band.position.copy(normal).multiplyScalar(6)
   body.add(neck,cap,band);scene.add(body)
   return {origin,normal,housing,body,trip:origin.clone().addScaledVector(normal,21).project(camera)}
 })
 device.sideSwitch=(x:number,y:number)=>device.single?.matches?-1:sideKeys.findIndex(({trip})=>
   Math.hypot((x-.5-trip.x*.5)*1080,(y-.5+trip.y*.5)*2040)<31)
 // Use the rendered handle center for hit testing, including a moving
 // handle. All points use the same normalized, letterboxed view.
 const handleCenter=new T.Vector3()
 device.handleCenter=()=>handleCenter
 let keysVisible=false
 const facesByMode=new Map<string,T.CanvasTexture[]>()
 function padFace(mode:string){
   const existing=facesByMode.get(mode);if(existing)return existing
   const p=texCanvas(1080,225);pads(p,[false,false],mode)
   const pair=[0,1].map(i=>{
      const a=texCanvas(498,116)
      if(mode==='play'){
        a.fillStyle=keyFace(a,0,116);a.fillRect(0,0,498,116)
        for(let k=0;k<5;k++)for(const s of [-1,1]){
          a.fillStyle='#14142042'
          a.fillRect(247+s*(143+18*k),29+k*4,4,58-8*k)
        }
        keyArrow(a,i?'arrow-fat-right':'arrow-fat-left',249,57,86)
      }else a.drawImage(p.canvas,21+i*540,45,498,116,0,0,498,116)
      const map=mapCanvas(a,true)
      renderer.initTexture(map);return map
   })
   facesByMode.set(mode,pair);return pair
 }
 padFace('play')

 // Fixed viewpoint: cache the rail and cabinet color AND depth. Dynamic geometry
 // tests against the cache, so a ball still passes under a rail or above it.

 fixed.add(ceiling.clone(),rim.clone())
 const fixedKey=key.clone()
 fixedKey.target.position.copy(key.target.position)
 fixed.add(fixedKey,fixedKey.target)
 key.castShadow=false
 const base=new T.WebGLRenderTarget(1296,2448,{samples:2,depthTexture:new T.DepthTexture(1296,2448),depthBuffer:true})
 base.texture.colorSpace=T.SRGBColorSpace
 // A floor shadow is wider than the ball. Its outer pixels can show
 // beside an overhang even when the entire ball is underneath. Test the
 // ball center against the same static depth buffer before shading it.
 const ballScreen=[new T.Vector3(),new T.Vector3()]
 const shadows=ballScreen.map(center=>{
   const contact=new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false})
   contact.onBeforeCompile=shader=>{
     shader.uniforms.fieldDepth={value:base.depthTexture}
     shader.uniforms.projectedBall={value:center}
     shader.fragmentShader='uniform sampler2D fieldDepth;\nuniform vec3 projectedBall;\n'+shader.fragmentShader.replace(
       '#include <clipping_planes_fragment>',
       '#include <clipping_planes_fragment>\nif(texture2D(fieldDepth,projectedBall.xy).r+0.000001 < projectedBall.z) discard;')
   }
   contact.customProgramCacheKey=()=> 'depth-checked-contact'
   return mesh(new T.PlaneGeometry(100,90),contact,0,0,2)
 })
 const composite=new T.ShaderMaterial({
   uniforms:{base:{value:base.texture},depthMap:{value:base.depthTexture}},
   depthTest:true,depthFunc:T.AlwaysDepth,depthWrite:true,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D base,depthMap;
   varying vec2 vUv;
   void main(){
     gl_FragColor=texture2D(base,vUv);
     gl_FragDepth=texture2D(depthMap,vUv).x;
     #include <colorspace_fragment>
   }`
 })
 const plate=new T.Mesh(new T.PlaneGeometry(2,2),composite)
 plate.frustumCulled=false;plate.renderOrder=-100;scene.add(plate)
 // Render the fixed scene through a camera with no dynamic display children.
 const stillCamera=new T.PerspectiveCamera().copy(camera,false)
 let viewWidth=output.clientWidth,viewHeight=output.clientHeight
 const observer=new ResizeObserver(e=>{const r=e[0]?.contentRect;if(r&&r.width&&r.height){viewWidth=r.width;viewHeight=r.height}})
 observer.observe(output)
 let digits='',held='',modal='',pw=0,ph=0
 const prevAngles=[0,0,0],prevSpin=[0,0],prevBall=[null,null] as ({x:number,y:number,w:number,h:number}|null)[]
 let prevGate=false,prevLaunch='',prevTime=0,scale=3,lastCost=0
 const areas:{x:number,y:number,w:number,h:number}[]=[]
 function dirty(x:number,y:number,w:number,h:number){
  let l=Math.floor(x*pw)-2,t=Math.floor(y*ph)-2,r=Math.ceil((x+w)*pw)+2,b=Math.ceil((y+h)*ph)+2
  l=Math.max(0,l);t=Math.max(0,t);r=Math.min(pw,r);b=Math.min(ph,b)
  if(l>=r||t>=b)return
  for(const rect of areas){
    if(l>rect.x+rect.w||r<rect.x||t>rect.y+rect.h||b<rect.y)continue
    const x0=Math.min(l,rect.x),y0=Math.min(t,rect.y)
    const w0=Math.max(r,rect.x+rect.w)-x0,h0=Math.max(b,rect.y+rect.h)-y0
    if(w0*h0>(rect.w*rect.h+(r-l)*(b-t))*1.25)continue
    rect.x=x0;rect.y=y0;rect.w=w0;rect.h=h0;return
  }
  areas.push({x:l,y:t,w:r-l,h:b-t})
 }
 device.triangle?.register(device.seat,renderer,fixed,scene,plate,()=>{rebuild=true})
 const pos=new T.Vector3()
 function ballRect(x:number,y:number,z:number){
    const screen=pos.set(x,H-y,z).project(camera)
    const ax=(screen.x+1)*.5,ay=(1-screen.y)*.5
    pos.set(x+z*.13,H-y-z*.23,2).project(camera)
    const bx=(pos.x+1)*.5,by=(1-pos.y)*.5
    return {x:Math.min(ax-.036,bx-.059),y:Math.min(ay-.021,by-.031),
      w:Math.max(ax+.036,bx+.059)-Math.min(ax-.036,bx-.059),
      h:Math.max(ay+.021,by+.031)-Math.min(ay-.021,by-.031)}
 }
 return (m:Machine,state:Panel,t:number)=>{
   if(gl.isContextLost())return false
   // Reduce pixel cost on slow devices. Never slow physics to catch up.
   changes.length=0;areas.length=0
   if(m.time<prevTime)lastCost=0
   if(!state.paused&&!m.ready&&m.frameRate>0&&m.time-lastCost>1470){
     lastCost=m.time
     if(m.frameRate<45)scale=Math.max(1.9,scale-.2)
   }
   prevTime=m.time
   const ratio=Math.min(devicePixelRatio,scale)
   const cw=Math.max(1,Math.round(viewWidth*ratio)),ch=Math.max(1,Math.round(viewHeight*ratio))
   let full=cw!==pw||ch!==ph||rebuild
   if(!device.triangle?.active&&(canvas.width!==cw||canvas.height!==ch))renderer.setSize(cw,ch,false)
   if(cw!==pw||ch!==ph){pw=cw;ph=ch;output.width=pw;output.height=ph}
   if(showTabs!==!!(device.single?.matches&&device.seats.length>1)){showTabs=!!(device.single?.matches&&device.seats.length>1);full=true}
   tabs.visible=showTabs

   if(aux.length&&Math.abs(prevAngles[2]-m.bats[2].state.angle)>.0002){
     prevAngles[2]=m.bats[2].state.angle;dirty(aux.side?.56:.04,.24,.39,.43)
   }
   for(let i=0;i<2;i++){
     const a=m.bats[i].state.angle
     if(Math.abs(prevAngles[i]-a)>.0002){prevAngles[i]=a;dirty((i?.42:.137)+baseShift/960,.655,.334,.25)}
     if(Math.abs(prevSpin[i]-m.spins[i])>.025){prevSpin[i]=m.spins[i];dirty(i?.70:.055,.274,.162,.125)}
     const b=m.balls[i],prev=prevBall[i]
     const curr=b&&b.mode!=='cup'?ballRect(b.p.x,b.p.y,b.p.z):null
     if(curr&&prev&&Math.abs(curr.x-prev.x)<.00001&&Math.abs(curr.y-prev.y)<.00001&&Math.abs(curr.h-prev.h)<.00001)continue
     if(prev)dirty(prev.x,prev.y,prev.w,prev.h)
     if(curr)dirty(curr.x,curr.y,curr.w,curr.h)
     prevBall[i]=curr
   }
   flippers.forEach((o,i)=>{o.rotation.z=Math.PI/2-m.bats[i].state.angle;const sh=fshadows[i];sh.rotation.z=o.rotation.z;sh.position.copy(v3(bx(i)+9+span(i)/2*Math.cos(o.rotation.z),by(i)+16-span(i)/2*Math.sin(o.rotation.z),2))})
   for(let i=0;i<2;i++){
     const b=m.balls[i],o=balls[i]
     shadows[i].visible=o.visible=!!b&&b.mode!=='cup'&&b.p.z>=-2
     if(o.visible){
      o.position.copy(v3(b.p.x,b.p.y,b.mode==='trap'?b.p.z+1:probe?b.p.z+1:Math.max(R+1,b.p.z+1)))
      ballScreen[i].copy(o.position).project(camera).multiplyScalar(.5).addScalar(.5)
      shadows[i].position.copy(v3(b.p.x+b.p.z*.13,b.p.y+b.p.z*.23,2))
     }
   }
   const rising=m.balls.some(b=>b.p.x>850&&b.p.y<415-rear&&b.p.y>285-rear&&b.v.y<0)
   if(rising!==prevGate){prevGate=rising;dirty(.78,.105,.22,.20)}
   gate.visible=false;gate.rotation.z=rising?1.4:.315;gate.position.x=rising?854:887;gate.position.y=H-(rising?309:333)+rear
   const loc=cart.launchY+R+m.power*cart.pullTravel
   const keyLaunch=m.ready+':'+!!m.automatic+':'+Math.round(m.power*400)
   if(keyLaunch!==prevLaunch){prevLaunch=keyLaunch;dirty(.765,.553,.235,.337)}
   spring.position.y=H-loc;spring.scale.y=(1550-loc)/195
   plunger.position.y=H-loc-12;handle.position.y=grip.position.y=H-loc-44
   handleCenter.copy(handle.position).project(camera)
   handleCenter.set((handleCenter.x+1)/2,(1-handleCenter.y)/2,0)
   handle.visible=grip.visible=m.ready||!!m.automatic;pull.visible=false;ringDial.visible=grip.visible;ringDial.position.y=grip.position.y;sleeve.position.y=H-loc-79
   ending=state.ending;showTime=state.tableTime
   for(const fn of liveLamps)fn(m,t)
   for(const q of changes)dirty(q.x-q.r/1080,q.y-q.r/2040,2*q.r/1080,2*q.r/2040)
   let use=-1;for(let j=0;j<bumpers.length;j++)if(m.glow('pop'+j))use=j
   hot.intensity=use>=0?2450:m.lit?1200:0
   hot.position.copy(use<0?v3(X,595,104):v3(...bumpers[use],148))
   const idle=state.paused?-1:state.idle
   const score=[state.credit,state.creditFrame,bannerFrame(idle),m.round,m.score,m.multiplier,scoreLine(m),state.sound,state.paused,state.ending].join('/')
   const scoreChanged=digits!==score
   if(scoreChanged){digits=score;display(back,m,state.sound,state.paused,state.ending,idle,state.credit,state.creditFrame);scoreTex.needsUpdate=true;dirty(0,0,1,.122);if(sampling)signal(4)}
   const status=m.multiplier+':'+(m.saveUntil>m.time)+':'+m.rules.stage
   if(status!==lastStatus){dirty(.32,.63,.31,.227);lastStatus=status;factor.clearRect(0,0,236,124);text(factor,m.multiplier+'×',118,40,49,WHITE);if(m.saveUntil>m.time)text(factor,'BALL SAVE',118,94,27,AQUA);fac.material.map!.needsUpdate=true}
   const page=state.page,mode=state.ending?'dark':state.locked?'hold':state.paused?(page<0?'end':(m.gameOver?'replay-':'')+(page===5?'credit':'pause')):'play'
   const bkey=state.down.join()+mode
   const buttonsChanged=bkey!==held||keysVisible===!!device.single?.matches
   if(buttonsChanged){
      held=bkey;keysVisible=!device.single?.matches
      plastic.color.copy(housingColor).multiplyScalar(state.ending?.08:1)
      const skins=padFace(mode)
      keys.forEach(({key,mat},i)=>{
        const pushed=!state.ending&&(state.down[i]||state.locked)
        mat.map=skins[i];mat.needsUpdate=true;mat.color.setScalar(pushed?.72:1)
        key.position.z=pushed?64:81
        const sw=sideKeys[i]
        sw.housing.visible=sw.body.visible=keysVisible
        sw.body.position.copy(sw.origin).addScaledVector(sw.normal,pushed?9:19)
        dirty(i?.944:0,.52,.056,.165)
      })
      dirty(0,.864,1,.136)
      if(sampling)signal(8)
   }
   overlay.visible=state.paused
   const mkey=state.paused?page+':'+m.score:''
   if(mkey!==modal){full=true;modal=mkey;if(state.paused){plaque(card,m,page,state.record,state.art);cardTex.needsUpdate=true}}
   if(device.triangle?.active)return true
   if(rebuild){
    renderer.setRenderTarget(base)
    renderer.shadowMap.needsUpdate=true
    renderer.render(fixed,stillCamera)
    renderer.setRenderTarget(null)
    rebuild=false
   }
   if(!full&&!areas.length)return true
   if(!full){
     const left=Math.min(...areas.map(a=>a.x)),top=Math.min(...areas.map(a=>a.y))
     const right=Math.max(...areas.map(a=>a.x+a.w)),bottom=Math.max(...areas.map(a=>a.y+a.h))
     renderer.setScissor(left,ph-bottom,right-left,bottom-top);renderer.setScissorTest(true)
   }
   if(gpu)gpu(true)
   renderer.render(scene,camera)
   if(gpu)gpu(false)
   const copied=sampling?performance.now():0
   if(full)surface.drawImage(canvas,0,0)
   else{
     for(const {x,y,w,h} of areas)surface.drawImage(canvas,x,y,w,h,x,y,w,h)
     renderer.setScissorTest(false)
   }
   if(sampling)recordCopy(performance.now()-copied,areas.length)
   return true
 }
}
