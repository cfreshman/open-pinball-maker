import {THREE as T,mergeGeometries} from '@kit'
declare const QA:boolean
export function makeRoom(visible:any[],row:HTMLElement){
const turn=2*Math.PI/visible.length
const width=716,halfLength=683,radius=halfLength+width/(2*Math.tan(turn/2))+47
const colors=visible.map(r=>r[2]),names=visible.map(r=>r[1].toUpperCase())
// At half a turn between neighbors, aim between the playfields at their
// projected radius. The larger rings need less room as the angle narrows.
const inset=radius*(1-Math.cos(turn/2))
const retreat=265+.41*inset
const angleOf=(i:number)=>(i-1)*turn
const radial=(a:number,r:number,y:number)=>new T.Vector3(r*Math.sin(a),y,r*Math.cos(a))
const mix=(a:number,b:number,f:number)=>a+(b-a)*f
const gloss=(color:number)=>new T.MeshPhongMaterial({color,shininess:42,specular:0x626e7e})
const matte=(color:number)=>new T.MeshBasicMaterial({color})
type Panel={pivot:T.Group,inner:T.Group,kind:'score'|'controls'}
type Cabinet={root:T.Group,local:T.Group,items:[T.Object3D,T.Object3D][],panels:Panel[],sideButtons:T.Mesh[],power:{value:number},spot:T.SpotLight,restore:()=>void}
function casing(root:T.Group,i:number){
 const chrome=gloss(0xbfcbd3),rib=gloss(0x374357),rubber=gloss(0x0a0b14),black=gloss(0x141827)
 const accent=matte(colors[i])
 const enamel=gloss(visible[i][3])
 const group=new Map<T.Material,T.BufferGeometry[]>()
 const sideButtons:T.Mesh[]=[]
 function geometry(g:T.BufferGeometry,x:number,y:number,z:number,mat:T.Material,angle=0){
   g.rotateX(angle);g.translate(x,y,z)
   if(!group.has(mat))group.set(mat,[])
   group.get(mat)!.push(g.index?g.toNonIndexed():g)
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,a=0)=>geometry(new T.BoxGeometry(w,h,d),x,y,z,m,a)
 const stud=(x:number,y:number,z:number,r:number)=>geometry(new T.SphereGeometry(r,10,6),x,y,z,chrome)
 // Dimensions in mm. All four feet touch y=0 and sit inside the enclosure's footprint.
 for(const s of [-1,1])for(const f of [-1,1]){
    const x=s*287,z=f*575
    box(x,380,z,45,722,42,rib)
    box(x+s*20,380,z,8,722,43,chrome)
    box(x,380,z+f*20,47,722,7,chrome)
    geometry(new T.CylinderGeometry(32,35,22,16),x,11,z,rubber)
    geometry(new T.CylinderGeometry(32,32,5,16),x,24,z,chrome)
    stud(x,693,z+f*26,8)
 }
 box(0,715,0,638,252,1300,black)
 box(0,815,0,642,129,1300,enamel,.089)
 box(0,602,0,650,24,1309,rib)
 box(0,591,0,642,6,1292,chrome)
 // Attached, closed head cabinet. Its monitor is the table's real score display.
 box(0,928,-638,668,251,42,black)

 box(0,996,-641,width,275,46,enamel)

 box(0,1130,-619,width,25,96,rib)
 box(0,1139,-617,width,6,95,chrome)
 for(const s of [-1,1]){
    box(323*s,711,0,12,141,1290,enamel)
    box(327*s,812,0,13,28,1302,chrome,.088)
    box(329*s,778,0,6,9,1293,accent,.088)
    box(328*s,621,0,7,5,1294,accent)
    box(331*s,749,569,12,226,63,rib)
    box(333*s,757,-570,12,240,64,rib)
    for(const q of [-1,1])for(const y of [676,782])stud(338*s,y,569*q,9)
    for(let j=0;j<8;j++)box(359*s,908+j*19,-622,4,6,49,rubber)
    box(345*s,962,-663,11,235,5,chrome)
    box(350*s,997,-580,9,222,6,accent)
    const key=new T.CylinderGeometry(19,20,16,20);key.rotateZ(Math.PI/2)
    // Keep the actual button separate from the static cabinet mesh so its
    // axial travel can reflect the same held input as the front controls.
    const button=new T.Mesh(key,matte(colors[i]))
    button.position.set(338*s,770,440);button.castShadow=true;button.receiveShadow=true
    button.userData.flipperSide=s<0?0:1;button.userData.held=false
    root.add(button);sideButtons[button.userData.flipperSide]=button
 }
 // Toughened glass edge, coin mech and front fittings.
 box(0,816,645,651,26,21,rib)
 box(0,785,656,620,6,4,accent);box(0,619,656,622,5,5,accent)
 box(0,698,656,218,176,20,chrome);box(0,698,667,207,165,11,rubber)
 for(const s of [-1,1]){
    box(36*s,723,673,48,74,8,rib);box(36*s,741,680,32,23,5,accent)
    box(36*s,709,679,27,6,3,rubber);box(36*s,656,678,40,23,4,black)
    for(let a=0;a<5;a++)box((146+a*18)*s,700,655,9,56,6,rubber)
    for(const y of [644,765])stud(288*s,y,656,8)
 }
 // Side vinyl printed in the cabinet's own color. Faces outward on both sides.
 const label=document.createElement('canvas')
 label.width=1200;label.height=162
 const c=label.getContext('2d')!,tone='#'+colors[i].toString(16).padStart(6,'0')
 c.fillStyle='#080c18';c.fillRect(0,0,1200,162)
 c.font='italic 900 103px Arial';c.fillStyle=tone;c.textAlign='center';c.textBaseline='middle';c.fillText(names[i],600,85,700)
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
 const ink=new T.MeshBasicMaterial({map})
 for(const s of [-1,1]){
   const print=new T.Mesh(new T.PlaneGeometry(1043,129),ink)
   print.position.set(334*s,700,0);print.rotation.y=s*Math.PI/2;root.add(print)
 }
 for(const [mat,list] of group){
   const shell=new T.Mesh(mergeGeometries(list,false),mat)
   shell.castShadow=true;shell.receiveShadow=true;root.add(shell)
   for(const g of list)g.dispose()
 }
 return sideButtons
}
function carpet(world:T.Scene){
 const image=new Image()
 const tile=document.createElement('canvas');tile.width=180;tile.height=203
 const ctx=tile.getContext('2d')!
 ctx.fillStyle='#090c20';ctx.fillRect(0,0,180,203)
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(18500/341,18500/384);map.anisotropy=8
 image.onload=()=>{ctx.drawImage(image,17,26,180,203,0,0,180,203);map.needsUpdate=true}
 image.src='./carpet.jpg'
 const floor=new T.Mesh(new T.PlaneGeometry(18500,18500),new T.MeshLambertMaterial({map,color:0xbeb2d4}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;world.add(floor)
 return floor
}
class Triangle{
 world=new T.Scene()
 eye=new T.PerspectiveCamera(27,1,35,14000)
 rigs:Cabinet[]=[]
 active=false
 ground?:T.Mesh
 renderer?:T.WebGLRenderer
 canvas?:HTMLCanvasElement
 tx=0;pull=0;selected=1
 ray=new T.Raycaster()
 shadows=true
 constructor(private row:HTMLElement){
   this.world.background=new T.Color(0x080615)
   this.world.fog=new T.FogExp2(0x090626,.000064)
   const fill=new T.HemisphereLight(0xb3afff,0x46398c,.40)
   const key=new T.DirectionalLight(0xcccaff,.68)
   key.position.set(-760,4150,1050);key.castShadow=true
   key.shadow.mapSize.set(2048,2048)
   Object.assign(key.shadow.camera,{left:-2840,right:2840,top:2840,bottom:-2840,near:20,far:8000})
   key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00007;key.shadow.normalBias=2.3
   this.world.add(fill,key,key.target)
   if(QA)Object.assign(window,{triangle:this})
 }
 register(i:number,renderer:T.WebGLRenderer,fixed:T.Scene,scene:T.Scene,plate:T.Mesh,restore:()=>void){
   this.renderer=renderer;this.canvas=renderer.domElement
   const root=new T.Group(),pitch=new T.Group(),local=new T.Group()
   const theta=angleOf(i)
   root.name=names[i];root.userData.machine=i
   root.position.copy(radial(theta,radius,0));root.rotation.y=theta
   pitch.position.y=939;pitch.rotation.x=-Math.PI/2+.088;pitch.scale.setScalar(.60)
   local.position.set(-480,-805,0)
   root.add(pitch);pitch.add(local);this.world.add(root)
   const sideButtons=casing(root,i)
   const spot=new T.SpotLight(0xfff2e2,0,4000,.465,.54,0)
   spot.position.copy(radial(theta,1200,3070));spot.target.position.copy(radial(theta,radius,830))
   // Shadow maps belong to the stationary fixtures, so changing their
   // intensities never slides the footprint across the room.
   spot.castShadow=true;spot.shadow.mapSize.set(visible.length>4?512:1024,visible.length>4?512:1024)
   spot.shadow.camera.near=1290;spot.shadow.camera.far=4020
   spot.shadow.bias=-.00017;spot.shadow.normalBias=1.5;spot.shadow.radius=2.5
   this.world.add(spot,spot.target)
   const items:[T.Object3D,T.Object3D][]=[]
   for(const home of [fixed,scene])for(const o of home.children){
     if(o===plate||o instanceof T.Light||o instanceof T.Camera)continue
     if(o instanceof T.Mesh||o instanceof T.Group)items.push([o,home])
   }
   const power={value:1}
   const panels:Panel[]=(['score','controls'] as const).map(kind=>{
      const pivot=new T.Group(),inner=new T.Group()
      // Preserve all original per-object positions, including live key travel.
      // Only the common panel pivot rotates in the desktop world.
      // Hinge the score face at the lower bezel, not its center. A center
      // pivot pushes its lower edge through the cabinet's silver back rail.
      pivot.position.set(480,kind==='score'?1656:-88,kind==='score'?271:82)
      inner.position.copy(pivot.position).negate()
      pivot.userData.panelKind=kind;pivot.add(inner)
      return {pivot,inner,kind}
   })
   const rig=this.rigs[i]={root,local,items,panels,sideButtons,power,spot,restore}
   if(this.active)this.install(rig)
 }
 install(rig:Cabinet){
   for(const panel of rig.panels)rig.local.add(panel.pivot)
   for(const [o] of rig.items){
      const panel=rig.panels.find(p=>p.kind===o.userData.cameraPanel)
      ;(panel?.inner??rig.local).add(o)
   }
   rig.root.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]){
        if(mat.userData.roomGain)continue
        mat.userData.roomGain=true
        const brightness=rig.power
        const original=mat.onBeforeCompile.bind(mat)
        mat.onBeforeCompile=(shader:any,renderer:any)=>{
           original(shader,renderer)
           shader.uniforms.roomGain=brightness
           shader.fragmentShader='uniform float roomGain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
              'outgoingLight *= roomGain;\n#include <opaque_fragment>')
        }
        mat.needsUpdate=true
      }
   })
   this.shadows=true
 }
 enable(on:boolean){
   if(this.active===on)return
   this.active=on
   if(on)this.ground??=carpet(this.world)
   this.rigs.forEach(rig=>{
     if(on)this.install(rig)
     else{
        rig.power.value=1
        for(const [o,home] of rig.items)home.add(o)
        for(const panel of rig.panels){panel.pivot.removeFromParent();panel.pivot.quaternion.identity()}
        rig.restore()
     }
   })
   if(this.canvas&&!on)this.canvas.remove()
 }
 view(selected:number,delta:number,lift:number){
   this.selected=selected;this.tx=delta;this.pull=lift
   const theta=angleOf(selected)+delta*turn
   const approach=radius+2103+retreat*lift,h=3150+110*lift
   const targetR=radius-inset*lift,targetH=988-104*lift
   this.eye.position.copy(radial(theta,approach,h))
   this.eye.up.set(0,1,0);this.eye.lookAt(radial(theta,targetR,targetH))
   this.eye.fov=mix(20.7,25.5,lift)
   this.eye.aspect=this.row.clientWidth/this.row.clientHeight
   this.eye.updateProjectionMatrix();this.eye.updateMatrixWorld()
   this.rigs.forEach((r,i)=>{
      const t=Math.max(0,Math.min(1,1-Math.abs(Math.atan2(Math.sin(theta-angleOf(i)),Math.cos(theta-angleOf(i))))/turn))
      const f=t*t*(3-2*t)
      r.power.value=.127+.873*f
      r.spot.intensity=2.42*f
      if(this.active){
        // Flat readable interfaces at their physical cabinet anchors. The
        // camera, cabinet, table, floor and lights do not change.
        const parentQ=r.local.getWorldQuaternion(new T.Quaternion()).invert()
        // Panels are interactive only in the centered close-up. Rejoin the
        // actual cabinet face as the camera pulls back for a physical orbit.
        const ease=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)}
        const facing=(1-ease(lift/.30))*ease((t-.84)/.16)
        const desired=parentQ.multiply(this.eye.quaternion)
        for(const panel of r.panels){
          panel.pivot.quaternion.identity().slerp(desired,facing)
          panel.pivot.updateMatrixWorld(true)
        }
      }
   })
 }
 setButtonLights(machine:number,on:boolean){
   this.rigs[machine]?.sideButtons.forEach(button=>{
     const m=button.material as T.MeshBasicMaterial
     m.color.setHex(on?colors[machine]:0x1d222a)
   })
 }
 setButton(machine:number,side:number,held:boolean){
   const button=this.rigs[machine]?.sideButtons?.[side]
   if(!button||button.userData.held===held)return
   button.userData.held=held
   // Eight millimeters of inward axial movement in cabinet world units.
   button.position.x=(side?1:-1)*(338-(held?8:0))
 }
 render(){
   const r=this.renderer;if(!r||!this.active)return
   const canvas=r.domElement
   if(!canvas.isConnected){
      canvas.id='world';canvas.setAttribute('role','application');canvas.setAttribute('aria-label','Pinball arcade')
      this.row.appendChild(canvas)
   }
   const dpr=Math.min(devicePixelRatio,1.6),w=Math.round(this.row.clientWidth*dpr),h=Math.round(this.row.clientHeight*dpr)
   if(w!==canvas.width||h!==canvas.height)r.setSize(w,h,false)
   if(this.shadows){this.view(this.selected,this.tx,this.pull);r.shadowMap.needsUpdate=true;this.shadows=false}
   r.render(this.world,this.eye)
 }
 pick(x:number,y:number){
   if(!this.active)return null
   const rect=this.row.getBoundingClientRect()
   const v=new T.Vector2((x-rect.x)*2/rect.width-1,1-(y-rect.y)*2/rect.height)
   this.ray.setFromCamera(v,this.eye)
   const hits=this.ray.intersectObjects(this.rigs.filter(Boolean).map(r=>r.root),true)
   for(const h of hits){
     let o:T.Object3D|null=h.object
     while(o&&o.visible&&o.userData.machine===undefined)o=o.parent
     if(!o||!o.visible||o.userData.machine===undefined)continue
     const i=o.userData.machine,rig=this.rigs[i],local=rig.local.worldToLocal(h.point.clone())
     let panelObj:T.Object3D|null=h.object
     while(panelObj&&panelObj!==rig.root&&!panelObj.userData.panelKind)panelObj=panelObj.parent
     const panel=panelObj?.userData.panelKind
     // Use the actual tilted panel's coordinate frame, not the playfield
     // projection. This preserves the existing left/right and display hit zones.
     const pp=panel?panelObj!.worldToLocal(h.point.clone()):null
     const lateral=h.object.userData.flipperSide
     const pos=lateral!==undefined?{x:lateral?.75:.25,y:.94}:pp?{x:(pp.x+540)/1080,y:panel==='score'?.05:.94}:
       {x:(local.x+60)/1080,y:local.y>=1640?.05:local.y< -26?.94:.105+(1640-local.y)/1666*.77}
     return {i,pos,local,point:h.point,object:h.object}
   }
   return null
 }
}

return new Triangle(row)
}
