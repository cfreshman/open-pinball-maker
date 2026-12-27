// Browser-only inspection adapter. Never imported by a shipped cartridge or host.
export function startStudio(T,kit,create,setup,Machine,art,output){
 const items=new Map(), pending=[]
 const scan=({batches,scene,fixed,bulbs})=>({
   counts:new Map([...batches].map(([mat,list])=>[mat,list.length])),
   children:new Set([...scene.children,...fixed.children]),start:bulbs.count
 })
 const inspector=globalThis.__opmStudio={
   printed:true,lit:false,parts:null,
   group(id,build,refs){
     if(items.has(id)||pending.length)throw Error('Duplicate or nested assembly '+id)
     pending.push(id)
     const before=scan(refs),value=build()
     const parts=[],extra=[]
     for(const [m,list] of refs.batches)for(const g of list.slice(before.counts.get(m)||0)){
       // Geometry has the original transforms and is about to be merged by the normal renderer.
       parts.push(new T.Mesh(g.clone(),m))
     }
     for(const o of [...refs.scene.children,...refs.fixed.children])if(!before.children.has(o))extra.push(o)
     if(!parts.length&&!extra.length)throw Error('No physical meshes in '+id)
     items.set(id,{parts,extra,from:before.start,to:refs.bulbs.count})
     pending.pop()
     return value
   }
 }
 const game=new Machine(),ball=game.balls[0],draw=setup(output,art,{seats:[create.id],seat:0})
 const {camera,scene,fixed,renderer,balls,reprint,bulbs,haloes}=inspector.parts
 const ctx=output.getContext('2d')
 const {H}=kit
 const panel={credit:false,creditFrame:-1,idle:-1,tableTime:-1,page:0,ending:false,paused:false,record:0,locked:false,sound:false,art:create.title,down:[false,false]}
 function data(c){return c.toDataURL('image/png').split(',')[1]}
 function point(v){const [x,y,z]=v;return new T.Vector3(x,H-y,z)}
 const crop=(cx,cy,w,h)=>{
   const o=document.createElement('canvas')
   o.width=Math.min(output.width,w);o.height=Math.min(output.height,h)
   const left=Math.min(output.width-o.width,Math.max(0,Math.round(cx-o.width/2)))
   const top=Math.min(output.height-o.height,Math.max(0,Math.round(cy-o.height/2)))
   o.getContext('2d').drawImage(output,left,top,o.width,o.height,0,0,o.width,o.height)
   return {data:data(o),rect:[left,top,o.width,o.height]}
 }
 function setState(spec,lit,printed){
   inspector.printed=printed;inspector.lit=lit
   game.started=true;game.time=4096;ball.mode='deck';ball.inPlay=true
   ball.p.set(...spec.ball);ball.v.set(0,0,0);game.glow=()=>lit
   create.inspectionState?.(game,{id:spec.id,lit,printed})
   reprint()
   draw(game,panel,4096)
 }
 function isolated(spec){
   const {parts,extra,from,to}=items.get(spec.id)
   const [x,y,w,d]=spec.footprint
   const center=point([x+w/2,y+d/2,spec.height/2])
   const world=new T.Scene()
   world.background=new T.Color(0x182333)
   const cameraSpan=spec.span
   for(const light of scene.children.filter(o=>o.isLight)){
     const copy=light.clone()
     if(copy.target){copy.target.position.copy(light.target.position);world.add(copy.target)}
     world.add(copy)
   }
   // Clone whole groups so that pivots, nested children and physical mounts stay in place.
   for(const o of [...parts,...extra]){
     const copy=o.clone(true)
     copy.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=false}})
     world.add(copy)
   }
   world.updateMatrixWorld(true)
   const bounds=new T.Box3().setFromObject(world,true)
   if(bounds.isEmpty())throw Error('Empty assembly '+spec.id)
   let meshes=0,triangles=0
   world.traverse(o=>{if(o.isMesh){meshes++;triangles+=Math.floor((o.geometry.index||o.geometry.attributes.position).count/3)}})
   if(!triangles)throw Error('Missing mesh geometry')
   for(const inst of [bulbs,haloes])if(to>from){
     const copy=inst.clone()
     copy.count=to-from
     for(let i=from;i<to;i++){
       const m=new T.Matrix4();inst.getMatrixAt(i,m);copy.setMatrixAt(i-from,m)
       if(inst.instanceColor){const c=new T.Color();inst.getColorAt(i,c);copy.setColorAt(i-from,c)}
     }
     world.add(copy)
   }
   const model=balls[0].clone()
   model.position.copy(point(spec.ball));model.visible=true;world.add(model)
   const cam=new T.OrthographicCamera(-cameraSpan/2,cameraSpan/2,cameraSpan/2,-cameraSpan/2,.1,16000)
   cam.up.set(0,0,1)
   const outputViews={}
   const size=renderer.getSize(new T.Vector2())
   renderer.setScissorTest(false);renderer.setRenderTarget(null);renderer.setSize(800,800,false)
   const fit={}
   for(const [name,dir] of Object.entries({front:[0,-1,.16],side:[1,0,.16],oblique:[.79,-1,.8]})){
     cam.position.copy(center).addScaledVector(new T.Vector3(...dir).normalize(),5000)
     cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
     let extent=0
     for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
       const p=new T.Vector3(x,y,z).project(cam);extent=Math.max(extent,Math.abs(p.x),Math.abs(p.y))
     }
     fit[name]=+extent.toFixed(4)
     renderer.render(world,cam)
     outputViews[name]=data(renderer.domElement)
   }
   renderer.setSize(size.x,size.y,false)
   return {outputViews,geometry:{meshes,triangles,fit,bounds:[bounds.min.toArray(),bounds.max.toArray()]}}
 }
 function take(spec,lit,printed,isolates){
   if(!items.has(spec.id))throw Error('Unregistered assembly '+spec.id)
   setState(spec,!lit,printed)
   setState(spec,lit,printed)
   const [x,y,w,d]=spec.footprint
   const center=point([x+w/2,y+d/2,spec.height/2]).project(camera)
   const cw=Math.min(output.width,Math.ceil(spec.span*output.width/1080*1.18))
   const ch=Math.min(output.height,Math.ceil(spec.span*output.height/2040*1.18))
   const detail=crop((center.x+1)*.5*output.width,(1-center.y)*.5*output.height,cw,ch)
   const frame=document.createElement('canvas')
   frame.width=1179;frame.height=2379
   const c=frame.getContext('2d');c.fillStyle='#070b17';c.fillRect(0,0,1179,2379)
   c.drawImage(output,0,Math.round((frame.height-output.height)/2))
   const full=data(frame)
   const context=isolates?isolated(spec):{}
   return {full,detail,...context,size:[output.width,output.height]}
 }
 return {ids:[...items.keys()],take}
}
