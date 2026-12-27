import {THREE as T} from '@kit'

// Shadow-only cabinet in millimeters. The playable scene has a much steeper
// view of the glass. Its open display mounts are not the cabinet enclosure.
export function buildCabinet(){
 const group=new T.Group()
 function box(name:string,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0){
   const o=new T.Mesh(new T.BoxGeometry(w,h,d))
   o.name=name;o.position.set(x,y,z);o.rotation.x=tilt;group.add(o)
 }
 // Fully enclosed floor, body, pitched glass unit and head hinge. These
 // pieces overlap, including inside the cabinet, as they do on a wooden box.
 box('lower shell',0,735,0,562,234,1316)
 box('sloping deck',0,872,0,568,202,1328,.086)
 box('rear riser',0,1004,-509,548,218,288)
 box('lockdown bar',0,924,637,583,65,86)
 box('front door',0,757,661,270,247,22)
 box('head pedestal',0,1102,-505,590,128,282)
 box('backbox',0,1434,-523,727,626,237,-.047)
 box('head crown',0,1744,-533,736,39,263)
 for(const side of [-1,1]){
   box('glass channel',282*side,970,0,18,41,1317,.086)
   for(const end of [-1,1]){
     const top=new T.Vector3(262*side,773,577*end)
     const foot=new T.Vector3(265*side,0,600*end)
     const leg=new T.Mesh(new T.BoxGeometry(39,top.distanceTo(foot),41))
     leg.name='channel leg'
     leg.position.lerpVectors(top,foot,.5)
     leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.clone().sub(foot).normalize())
     group.add(leg)
     const disc=new T.Mesh(new T.CylinderGeometry(24,27,19,16))
     disc.name='leveler';disc.position.copy(foot);disc.position.y=9.5;group.add(disc)
   }
 }
 group.updateMatrixWorld()
 return group
}

type Pt={x:number,y:number}
function outline(c:CanvasRenderingContext2D,points:Pt[]){
 // Each component is convex. Projecting its convex hull gives the exact
 // silhouette on a plane, with no light-map gaps between touching faces.
 const cross=(a:Pt,b:Pt,d:Pt)=>(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)
 points.sort((a,b)=>a.x-b.x||a.y-b.y)
 const p:Pt[]=[]
 function append(v:Pt,base:number){
    while(p.length>=base+2&&cross(p[p.length-2],p[p.length-1],v)<=0)p.pop()
    p.push(v)
 }
 for(const v of points)append(v,0)
 const end=p.length-1
 for(let i=points.length-2;i>=0;i--)append(points[i],end)
 c.moveTo(p[0].x,p[0].y)
 for(let i=1;i<p.length;i++)c.lineTo(p[i].x,p[i].y)
 c.closePath()
}
export function projectShadow(){
 const group=buildCabinet()
 const shapes=group.children.map(o=>{
   const m=o as T.Mesh,verts=m.geometry.getAttribute('position')
   const pts=Array.from({length:verts.count},(_,i)=>new T.Vector3().fromBufferAttribute(verts,i).applyMatrix4(m.matrixWorld))
   m.geometry.dispose();(m.material as T.Material).dispose()
   return pts
 })
 const mask=document.createElement('canvas')
 mask.width=1200;mask.height=534
 const c=mask.getContext('2d')!
 c.setTransform(.75,0,0,.75,600,0)
 c.fillStyle='#000008';c.globalCompositeOperation='lighter';c.globalAlpha=.81/68
 // Trace an overhead area source through the independent cabinet mesh.
 // The floor projection matches the front and rear levelers in the apron
 // view exactly. All distances are computed before perspective division.
 for(let i=0;i<68;i++){
    const r=Math.sqrt((i+.5)/68),a=i*2.399963229728653
    const dx=.071+.077*r*Math.cos(a),dz=-.314+.14*r*Math.sin(a)
    c.beginPath()
    for(const shape of shapes)outline(c,shape.map(p=>{
       const x=p.x+p.y*dx,z=p.z+p.y*dz
       const v=(600-z)/1200,depth=1/(1+v*(471/338-1))
       return {x:x*471/265*depth,y:591-127*v*depth*471/338}
    }))
    // A given ray can be occluded only once even through overlapping parts.
    c.fill('nonzero')
 }
 return mask
}
