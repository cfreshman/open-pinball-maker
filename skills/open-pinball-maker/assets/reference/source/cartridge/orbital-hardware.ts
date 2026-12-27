import {showLamp,showPeriod} from './attract'
import {mergeGeometries} from '@kit'
import {finish} from '@kit'
import {THREE as T} from '@kit'
import {H} from '@kit'
import {cadetGeometry} from './layouts/cadet-functional-geometry'
import {signalPlan} from './signals'
import {enamel,grit,line,polygon} from '@kit'
import type {Machine} from '../engine/machine'
type P=[number,number]
type V=[number,number,number]
type Mat=T.Material
type Event=(m:Machine,t:number)=>boolean
const tau=Math.PI*2,pi=Math.PI
const objects=cadetGeometry.objects as any[]
const group=(n:number)=>objects.find(o=>o.group===n)
const pos=(x:number,y:number,z:number)=>new T.Vector3(x,H-y,z)
const arc=(x:number,y:number,r:number,a:number,b:number,steps=16):P[]=>Array.from({length:steps+1},(_,i)=>[x+r*Math.cos(a+i*(b-a)/steps),y+r*Math.sin(a+i*(b-a)/steps)])
function avg(p:P[]):P{return [p.reduce((a,v)=>a+v[0],0)/p.length,p.reduce((a,v)=>a+v[1],0)/p.length]}
function inset(p:P[],s:number,c=avg(p)):P[]{return p.map(([x,y])=>[c[0]+(x-c[0])*s,c[1]+(y-c[1])*s])}
const goldLight='#ffad34',ice='#41ecff',pearl='#fff1ad',redLight='#ff5735'
export function observatory(h:any){
 const {cyl,hoop,tube,combine,box,mesh,silver,metal,basic,gold,ink,light,dirty,liveLamps}=h
 const midnight=finish(metal('#070e22',64,'#5295c5'),.12,1,.73)
 const carbon=finish(metal('#0f1830',72,'#547baf'),.20,.94,.7)
 const navy=finish(metal('#173c6e',83,'#76c7f1'),.45,.92,.73)
 const dark=basic('#040918'),ablative=metal('#27334a',44,'#586673'),steel=finish(metal('#517499',74,'#d3e4ff'),.53,.84,.72)
 const pearlMetal=finish(metal('#f2dfc3',58,'#bde9ff'),.19,.66,.78),cobalt=metal('#0467a5',38,'#7ad9e7'),rust=metal('#9f2d18',63,'#f9b378')
 const red=metal('#df4014',36,'#ffaa82'),brass=finish(metal('#ce852f',66,'#ffe5a9'),.56,.07,.76),turquoise=metal('#019ca8',45,'#95e5ee')
 const lineIce=basic('#65ecff'),lineGold=basic('#ffc057'),lineRed=basic('#ff6e24')
 // All static profiles are merged by finish by the cabinet renderer.
 function outline(p:P[],round=0){
   const shape=new T.Shape(),n=p.length
   const step=(a:P,b:P):P=>{
      const f=Math.min(.43,round/(Math.hypot(a[0]-b[0],a[1]-b[1])||1))
      return [a[0]+(b[0]-a[0])*f,H-a[1]-(b[1]-a[1])*f]
   }
   p.forEach((v,j)=>{
     const a=step(v,p[(j+n-1)%n]),b=step(v,p[(j+1)%n])
     if(j)shape.lineTo(...a);else shape.moveTo(...a)
     if(round)shape.quadraticCurveTo(v[0],H-v[1],...b)
   });shape.closePath()
   return shape
 }
 function shell(p:P[],z:number,height:number,m:Mat,roll=1.6,round=3,holes:P[][]=[]){
   const s=outline(p,round)
   for(const hole of holes)s.holes.push(outline(hole))
   const g=new T.ExtrudeGeometry(s,{depth:height-roll*2,bevelEnabled:!!roll,bevelSize:roll,bevelThickness:roll,bevelSegments:2,curveSegments:5})
   combine(m,g,new T.Vector3(0,0,z+roll))
 }
 function plate(p:P[],z:number,m:Mat,round=2){
   const g=new T.ShapeGeometry(outline(p,round),5),a=g.attributes.position,uv=g.attributes.uv
   const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),x0=Math.min(...xs),y0=Math.min(...ys)
   const w=Math.max(...xs)-x0,l=Math.max(...ys)-y0
   for(let i=0;i<a.count;i++)uv.setXY(i,(a.getX(i)-x0)/w,1-(H-a.getY(i)-y0)/l)
   combine(m,g,new T.Vector3(0,0,z))
 }
 // A thin interference finish for the shaped faceplates. The three
 // fresnel bands are under the clear coat and follow the real perimeter.
 function ceramic(p:P[],z:number,r=3,bright=false){
   const X=Math.min(...p.map(v=>v[0])),Y=Math.min(...p.map(v=>v[1]))
   const w=Math.max(...p.map(v=>v[0]))-X,d=Math.max(...p.map(v=>v[1]))-Y
   const width=Math.ceil(w*2),height=Math.ceil(d*2)
   const mat=enamel(width,height,c=>{
      c.save();c.scale(width/w,height/d);c.translate(-X,-Y)
      const diag=c.createLinearGradient(X,Y,X+w*.86,Y+d*.54)
      const palette=bright?['#112042','#24548c','#a3cce6','#485983','#141d43','#235cab','#468bc0','#123562']:
       ['#0c1734','#10306d','#177fba','#283a85','#0c1634','#403979','#153d75','#09203e']
      palette.forEach((s,j)=>diag.addColorStop(j/(palette.length-1),s))
      c.fillStyle=diag;c.fillRect(X,Y,w,d)
      const out=new Path2D()
      p.forEach(([u,v],j)=>j?out.lineTo(u,v):out.moveTo(u,v));out.closePath()
      c.lineJoin='round'
      const edge=c.createLinearGradient(X,Y,X+w,Y+d*.25)
      ;['#448ac9','#bdefff','#3e6388','#49cbff','#a8ecff','#3f77be'].forEach((k,j)=>edge.addColorStop(j/5,k))
      for(const [size,hue] of [[15,'#021025be'],[11,'#1c5887be'],[7.2,'#031633'],[4.2,edge]] as const){
         c.lineWidth=size;c.strokeStyle=hue;c.stroke(out)
      }
      const b=c.createLinearGradient(X,Y,X+w,Y+d)
      b.addColorStop(0,'#00021100');b.addColorStop(1,'#03132e78')
      c.fillStyle=b;c.fillRect(X,Y,w,d)
      // Two offset lines of reflected light beneath the clearcoat.
      const gloss=c.createLinearGradient(X,Y,X+w*.6,Y+d*.78)
      for(const [key,tint] of [[0,'#2fbeff00'],[.26,'#3ac8ff00'],[.295,'#99faff77'],[.309,'#75edff23'],[.32,'#38c3ff00'],[.63,'#1536aa00'],[.7,'#c08cff36'],[.8,'#764eff00']] as const)gloss.addColorStop(key,tint)
      c.fillStyle=gloss;c.fillRect(X,Y,w,d)
      c.restore()
      grit(c,Math.round(w*17),Math.ceil(w*d/10))
   },0x0c1422)
   mat.specular.set('#57779b');mat.shininess=64
   plate(p,z,finish(mat,bright?.34:.19,.94,.8),r)
 }



 function wire(p:P[],z:number,r:number,m:Mat,closed=false){
   const steps=p.filter((v,i)=>!i||Math.hypot(v[0]-p[i-1][0],v[1]-p[i-1][1])>.25)
   if(steps.length>1)tube(steps.map(([x,y])=>[x,y,z]),r,m,closed)
 }
 function fastener(x:number,y:number,z:number,r=5){
   cyl(x,y,z+.3,r+1,2,carbon,r+1,12);cyl(x,y,z+2,r,2.6,steel,r*.82,6)
   box(x,y,z+3.35,r*1.12,r*.29,.52,dark,(x+y)*.19)
 }
 function post([x,y]:P,z=0,r=8,height=36){
   cyl(x,y,z+4,r+2,7,carbon);cyl(x,y,z+height*.44,r,height*.76,pearlMetal,r-1,12)
   cyl(x,y,z+height*.46,r+1,11,rust);hoop(x,y,z+height*.65,r-1,1.8,gold)
   cyl(x,y,z+height-3,r+1,5,silver,r,12);fastener(x,y,z+height,Math.min(5,r*.7))
 }
 function vent(x:number,y:number,z:number,n:number,space:number,w:number,angle=0){
   for(let i=0;i<n;i++){
     const a=(i-(n-1)/2)*space
     box(x-Math.sin(angle)*a,y+Math.cos(angle)*a,z,w,space*.59,1.5,dark,angle)
     box(x-Math.sin(angle)*(a+1.7),y+Math.cos(angle)*(a+1.7),z+.1,w,1,1.6,steel,angle)
   }
 }
 function bar(a:P,b:P,z:number,w:number,height:number,m:Mat){
   box((a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(b[0]-a[0],b[1]-a[1]),w,height,m,Math.atan2(b[1]-a[1],b[0]-a[0]))
 }
 function rail(p:P[],z=0,height=23,material=steel,r=3.6){
   for(let i=1;i<p.length;i++)bar(p[i-1],p[i],z+height*.5,r*1.5,height,material)
   wire(p,z+height,r,silver)
   wire(p,z+4,r,midnight)
 }
 const warmGlass=basic('#ff9e21'),coldGlass=basic('#1cacfa')
 const lens=basic('#fff4c8'),hotEdge=basic('#f9590b')
 const ruby=metal('#a51317',52,'#eda58d')
 const star=(x:number,y:number,z:number,r:number,m:Mat)=>{
    const p:P[]=Array.from({length:16},(_,i)=>{const a=i*pi/8,k=r*(i%2?.18:i%4?.47:1);return [x+k*Math.cos(a),y+k*Math.sin(a)]})
    plate(p,z,m,0)
 }
 // A colored glass lens rests inside a machined bezel. The bright center
 // and halo animate while its unlit glass and rim stay in the fixed pass.
 const jewel=(x:number,y:number,z:number,r:number,tone:string,fn:Event)=>{
    cyl(x,y,z+1,r+3,3,midnight,r+2);hoop(x,y,z+2.7,r+1,1.5,brass)
    light(x,y,z+4,r,tone,fn,false)
    cyl(x-r*.3,y-r*.24,z+5+r*.35,r*.16,.6,pearlMetal,r*.16,10)
 }
 function reactor(i:number,upper=false){
    const o=group((upper?[405,413,421]:[372,380,388,396])[i])
    const [x,y]=o.p,z=upper?64:0,f=upper?.76:1.04
    const lathe=(rows:number[][],m:Mat)=>{
      const g=new T.LatheGeometry(rows.map(([u,v])=>new T.Vector2(u*f,v*f)),48)
      g.rotateX(pi/2);combine(m,g,pos(x,y,z))
    }
    const band=(r:number,z0:number,z1:number,m:Mat)=>cyl(x,y,z+(z0+z1)*.5*f,r*f,(z1-z0)*f,m)
    band(29,0,5,carbon);band(25,6,11,steel);band(20,10,41,hotEdge)
    band(22,14,34,warmGlass);band(21,19,30,lens)
    for(let j=0;j<10;j++){
       const a=tau*j/10
       box(x+22*f*Math.cos(a),y+22*f*Math.sin(a),z+25*f,4*f,4*f,25*f,brass,a)
    }
    band(26,33,39,ruby)
    lathe([[18,36],[33,37],[38,41],[40,47],[39,50],[23,62],[18,62],[12,61]],steel)
    const flash=upper?'engine'+i:'pop'+i
    for(const [u,v,t,m] of [[28,6,2,gold],[23,11,2.2,ruby],[23,36,2,silver],[37,41,2.9,carbon],[39,48,1.8,gold],[22,61,2,brass],[18,64,2,hotEdge]] as const)hoop(x,y,z+v*f,u*f,t*f,m)
    for(let j=0;j<12;j++){
       const a=tau*j/12
       const at=(r:number,h1:number):V=>[x+r*f*Math.cos(a),y+r*f*Math.sin(a),z+h1*f]
       tube([at(23,62),at(38,51)],.85*f,carbon)
       if(j%2===0)box(...at(39,47),2.7*f,7*f,6*f,ruby,a)
    }
    const dome=new T.SphereGeometry(16*f,32,14,0,tau,0,pi/2).rotateX(pi/2).scale(1,1,.69)
    combine(lens,dome,pos(x,y,z+63*f))
 }
 for(let i=0;i<4;i++)reactor(i)

 // The corner walls are plinths and stripe rails, not filled collision regions.
 const poly=(g:number):P[]=>group(g).pts
 for(const g of [280,281,285,291,297,300,305]){
   shell(poly(g),0,18,midnight,1,1)
 }
 rail(poly(280).slice(2),0,30,carbon)
 rail(poly(305).slice(0,14),0,30,carbon)
 rail(poly(300).slice(2,9),0,27,carbon)
 rail(poly(297).slice(3),0,31,carbon)
 for(const g of [286,287,289,290,292,293,294,295,299,329,330]){
   const p=poly(g)
   shell(p,0,26,carbon,1.1,2)
   const l=g===329||g===330
   if(l){
     const a:P=avg(p.slice(0,2)),b:P=avg(p.slice(2))
     bar(a,b,28,8,5,silver);bar(a,b,30,2.6,2.5,pearlMetal)
   }else{
     const [x,y]=avg(p),d=Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1]))
     box(x,y,26,10,d,4,silver)
     box(x,y,28.6,4,d*.93,2,g===287||g===286?brass:red)
   }
 }
 // Precision strips fitted to the cup mouths. Interrupt at each optical switch.
 for(const g of [331,332,333,334,335,336])shell(poly(g),0,21,steel,1,1)
 for(const o of objects)if(o.type===1010&&!o.layers.includes(2)&&o.group!==312)post(o.p,0,o.r)
 for(const g of [505,507]){
   const [a,b]=poly(g),[x,y]=avg([a,b])
   bar(a,b,4,9,5,rust);bar(a,b,6.7,3,2,brass)
 }
 // Lower field: the rubber spans the three post centers. Each foil fin
 // is set back from the active edge to reveal its true contact face.
 for(const s of [0,1]){
   const M=(x:number,y:number):P=>[s?960-x:x,y]
   const a=M(234,1203),b=M(235,1331),d=M(306,1381)
   const posts=[a,b,d]
   const cap=[M(223,1200),M(235,1191),M(245,1198),M(317,1377),M(309,1390),M(298,1389),M(221,1337)]
   shell(inset(cap,.92),2,31,carbon,1,5)
   for(const [v,u] of [[a,b],[b,d],[d,a]]){
     bar(v,u,16,22,17,rust);bar(v,u,25,21,5,pearlMetal)
   }
   for(const p of posts)post(p,0,11,36)
   shell(cap,33,8,brass,1.7,7)
   plate(inset(cap,.96),41.6,steel,5)
   const edge=[M(237,1200),M(311,1377)]
   bar(edge[0],edge[1],42,9,4,warmGlass)
   bar(edge[0],edge[1],44,3.2,2,lens)
   const foil=[M(231,1214),M(293,1368),M(229,1328)]
   plate(foil,42.5,pearlMetal,3)
   for(const z of [1257,1270,1283,1317,1330]){
      const d=(z-1214)*.35
      plate([M(234,z-4),M(232+d,z+4),M(235+d,z+12),M(234,z+4)],43.3,ruby,.7)
   }
   for(const p of posts)fastener(...p,43,6)

   const [u,v]=poly(501+s)
   // Solenoid pad in the bottom of the collecting pocket.
   const kx=s?832:60
   box(kx,1459,6,31,10,12,steel)
   box(kx,1466,6,29,4,13,lineGold)
   const leaf=mesh(new T.BoxGeometry(Math.hypot(u[0]-v[0],u[1]-v[1]),6,9),silver,(u[0]+v[0])/2,(u[1]+v[1])/2,10)
   leaf.rotation.z=-Math.atan2(v[1]-u[1],v[0]-u[0])
   let prev=true
   liveLamps.push((m:Machine)=>{const closed=m.tilted||!(m.rescue[s]||m.balls.some(b=>b.kicker?.side===s));if(prev!==closed){leaf.visible=prev=closed;dirty(s?.74:.04,.697,.2,.116)}})
   if(s===0)wire([[30,1405],[51,1517],[67,1502],[90,1403]],22,3.4,silver)
   else wire([[797,1449],[810,1469],[835,1483],[855,1500]],22,3.4,silver)
   const co=[M(54,1521),M(93,1509),M(111,1438),M(257,1542),M(257,1604),M(39,1604),M(39,1530)]
   shell(co,18,15,carbon,2,6)
   plate(inset(co,.957),33.1,brass,5)
   ceramic(inset(co,.936),33.5,4,true)
   ceramic([M(68,1584),M(123,1468),M(237,1549),M(237,1586)],34.2,4)
   for(let i=0;i<6;i++)bar(M(126+i*4,1495+i*8),M(160+i*4,1519+i*8),35,3.25,2,dark)
   bar(M(62,1588),M(223,1588),37,10,4,carbon);bar(M(69,1588),M(119,1588),40,6,3,lineGold);bar(M(135,1588),M(213,1588),40,4,2,steel)
   for(const p of [M(240,1587),M(112,1460),M(59,1545),M(221,1549)])fastener(...p,36,5)

   wire([M(93,1408),M(256,1528),M(263,1541),M(263,1601)],25,4,steel)
 }
 // Mechanical three-drop banks with separate impact state for every leaf.
 for(let i=0;i<9;i++){
    const o=group(432+i),[x,y]=avg(o.pts)
    const [a,b]=o.pts.map((p:P,j:number)=>[p,o.pts[(j+1)%4]]).sort(([a,b]:P[],[c,d]:P[])=>Math.hypot(c[0]-d[0],c[1]-d[1])-Math.hypot(a[0]-b[0],a[1]-b[1]))[0]
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),L=Math.hypot(b[0]-a[0],b[1]-a[1])
    const face=mesh(new T.BoxGeometry(L-1,14,39),brass,x,y,19.5);face.rotation.z=-angle
    const part=(g:T.BufferGeometry,m:Mat,y:number,z:number)=>{const p=new T.Mesh(g,m);p.position.set(0,y,z);face.add(p)}
    part(new T.BoxGeometry(L-4,16,22),warmGlass,0,9)
    part(new T.BoxGeometry(L*.47,10,2),brass,0,20)
    part(new T.BoxGeometry(L*.23,5,1.5),lineGold,0,21)
    box(x,y,1,L+2,20,2,dark,angle)
    const bank=Math.floor(i/3),n=i%3,normal=angle+(Math.cos(angle)*(1497-y)-Math.sin(angle)*(480-x)>0?1:-1)*pi/2
    let last=0
    liveLamps.push((m:Machine)=>{
       const v=m.rules.flags[bank]&1<<n?Math.min(1,(m.time-m.rules.knocked[i])/90):0
       if(last!==v){face.position.z=19.5-43*v;face.visible=v<1;last=v;dirty(.17,.13,.67,.47)}
    })
 }


 // Skyway. Reuse the triangulation and normals of the simulation, including
 // the transverse banking. Never close a ramp with a wire across its mouth.
 const ramps=cadetGeometry.ramps as any[]
 const striped=()=>enamel(384,1536,c=>{
   const g=c.createLinearGradient(0,0,384,0)
   const cols=['#ffe49a','#470d18','#fb691b','#df3913','#ad1918','#76121e','#ad1b12','#dc3a10','#ff9238','#561423','#ffdd9a']
   cols.forEach((q,j)=>g.addColorStop(j/10,q))
   c.fillStyle=g;c.fillRect(0,0,384,1536)
   for(const x of [17,362]){
     c.fillStyle='#e1b684';c.fillRect(x,0,3,1536)
     for(let j=0;j<19;j++){c.fillStyle='#efc57d';c.fillRect(x-4,85*j,10,3)}
   }
   for(const x of [35,230]){
     const shine=c.createLinearGradient(x-60,0,x+250,1536)
     shine.addColorStop(0,'#eaffff00');shine.addColorStop(.46,'#d1edff04');shine.addColorStop(.53,'#d5eeff65');shine.addColorStop(.6,'#efefff12');shine.addColorStop(1,'#d3edff00')
     c.globalAlpha=.55;c.fillStyle=shine;c.fillRect(0,0,384,1536);c.globalAlpha=1
   }
   grit(c,93,14000)
 },0x240905)
 const rampSkin=finish(striped(),.24,.09,.66)
 rampSkin.defines={...rampSkin.defines,FLIGHT_TILES:1}
 rampSkin.specular.set(0x783320)
 const data=ramps[0].triangles
 function height(t:any,x:number,y:number){const a=t.native;return Math.max(0,((8-x/60)*a[0]+((y+66.78)/60-14)*a[1]+a[2])*60)}
 const nodes=(p:P[])=>p.map(([x,y]):V=>{
    let z=0,dist=1e8
    for(const t of data)for(const [u,v] of t.pts){
       const d=Math.hypot(x-u,y-v);if(d<dist){dist=d;z=height(t,u,v)}
    }
    return [x,y,z+.8]
 })
 const inner=nodes([[282,847],[277,833],[272,818],[265,801],[253,773],[245,762],[238,751],[227,741],[216,733],[203,725]])
 const outer=nodes([[387,809],[370,783],[355,764],[341,747],[316,720],[302,708],[288,697],[272,687],[254,678],[233,668]])
 const lengths=(p:V[])=>{const a=[0];p.slice(1).forEach((v,i)=>a.push(a[i]+Math.hypot(p[i][0]-v[0],p[i][1]-v[1],p[i][2]-v[2])));return a.map(t=>t/a[a.length-1])}
 const rows=[inner,outer],uv=rows.map(lengths)
 // The solver's triangles have exact contact heights. Average only the
 // shading normals at a shared XY, keeping every original XYZ and UV.
 const positions:number[]=[],tex:number[]=[],keys:string[]=[]
 const normalSum=new Map<string,T.Vector3>()
 for(const t of data){
   const tri=t.pts.map(([x,y]:P)=>pos(x,y,height(t,x,y)+1))
   const n=new T.Vector3().subVectors(tri[1],tri[0]).cross(new T.Vector3().subVectors(tri[2],tri[0]))
   if(n.z<0)n.negate()
   t.pts.forEach(([x,y]:P,i:number)=>{
     const k=x+','+y
     if(!normalSum.has(k))normalSum.set(k,new T.Vector3())
     normalSum.get(k)!.add(n)
     keys.push(k)
     positions.push(...tri[i].toArray())
     for(const [s,row] of rows.entries()){
        const j=row.findIndex(p=>Math.hypot(x-p[0],y-p[1])<1.2)
        if(j>=0){tex.push(s,uv[s][j]);return}
     }
     throw new Error('unmapped ramp vertex '+k)
   })
 }
 const launchBed=new T.BufferGeometry()
 launchBed.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 launchBed.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 launchBed.setAttribute('normal',new T.Float32BufferAttribute(keys.flatMap(k=>normalSum.get(k)!.normalize().toArray()),3))
 combine(rampSkin,launchBed,new T.Vector3())
 const skinEdge=(seq:V[],outer:boolean)=>{
    const n=seq.length
    const top=seq.map(([x,y,z],k)=>[x,y,z+16+Math.min(1,k/3)*8] as V)
    for(let i=1;i<n;i++){
      const a=seq[i-1],b=seq[i]
      const at=(p:V,h:number)=>[p[0],p[1],Math.max(0,p[2]+h)]
      h.faces([at(a,-9),at(b,-9),at(b,6),at(a,6)],rust)
      if(outer&&i>1){
         const A=at(a,-7),B=at(b,-7)
         tube([A,B],2.4,lineGold)
      }
    }
    tube(seq.map(([x,y,z])=>[x,y,z+3]),4.2,steel)
    tube(top,3.4,gold)
    for(let j=0;j<n;j+=2){
      const [x,y,z]=seq[j]
      cyl(x,y,(top[j][2]+z)/2,3.7,top[j][2]-z,brass)
      cyl(x,y,top[j][2]+1,4,4,silver)
    }
 }
 for(const [i,row] of rows.entries())skinEdge(row,i===1)
 tube([inner[0],outer[0]],2.25,silver)
 // Cross the engine deck through an open arc. Only the sidewalls of the
 // left track are raised here. Leave the lower entrance and exit clear.
 const rim=poly(103)
 const deck:P[]=[[233,668],[203,725],...rim.slice(18),...rim.slice(0,3)]
 const hole=group(104),[hx,hy]=hole.p
 const bore=arc(hx,hy,18,0,tau,26).slice(0,-1)
 shell(deck,52,11,steel,1.1,2,[bore])
 shell(deck,63,1.1,rust,0,2,[bore])
 const surface:P[]=[[233,668],[203,725],...rim.slice(18,29)]
 const railSeq:V[]=[inner.at(-1)!,...rim.slice(18,40).map(([x,y]):V=>[x,y,64])]
 const returnSeq:V[]=[...rim.slice(47),...rim.slice(0,3),...[[233,668]]].map(([x,y]):V=>[x,y,64])
 const topper=enamel(360,1080,c=>{
    const a=c.createLinearGradient(0,0,360,0)
    ;['#380e1b','#ec5012','#b11c16','#781020','#e23908','#3a0c1a'].forEach((s,i)=>a.addColorStop(i/5,s))
    c.fillStyle=a;c.fillRect(0,0,360,1080)
    grit(c,23,9304)
 },0x260705)
 topper.defines={...topper.defines,FLIGHT_TILES:1}
 topper.specular.set(0x5f2111)
 const panel=outline(deck,2);panel.holes.push(outline(bore))
 const pg=new T.ShapeGeometry(panel),pp=pg.attributes.position
 for(let i=0;i<pp.count;i++)pg.attributes.uv.setXY(i,(pp.getX(i)-18)/220,1-(H-pp.getY(i)-645)/610)
 combine(finish(topper,.22,.08,.62),pg,new T.Vector3(0,0,64.23))
 for(const p of [railSeq,returnSeq]){
    skinEdge(p,true)
    for(const i of [3,9,14]){const [x,y]=p[i];if(x>25){cyl(x,y,27,5,51,steel);hoop(x,y,7,7,2,brass)}}
 }
 for(let i=0;i<3;i++)reactor(i,true)
 for(const g of [306,307,308,309]){
   shell(poly(g),64,16,midnight,1,2)
   if(g<308){const [x,y]=avg(poly(g));for(const dy of [-14,14])post([x,y+dy],64,5,26)}
   else wire(poly(g),81,3,gold)
 }
 cyl(hx,hy,46,20,8,dark);hoop(hx,hy,65,21.5,3.3,gold);hoop(hx,hy,61,19.6,2,silver)
 for(let s of [-1,1])fastener(128+24*s,1199,65,4)
 // Perimeter assembly. The long steel launch lane fits between the
 // cabinet channel and the curved return. The aft gallery stands over it.
 function gallery(p:P[],level:number,finish:Mat=brass){
    const spline=new T.CatmullRomCurve3(p.map(([x,y])=>pos(x,y,0)))
    const n=Math.ceil(spline.getLength()/29)
    const points=spline.getPoints(n).map(t=>[t.x,H-t.y] as P)
    wire(points,level+5,2.8,finish)
    wire(points,level+28,3.3,gold)
    for(let j=0;j<=n;j++){
       const [x,y]=points[j];if(j%2&&j<n)continue
       cyl(x,y,level+15,3.2,30,brass,3.2,12);cyl(x,y,level+28,4,5,silver,3,12)
    }
 }
 // One continuous curved fascia follows the physical back wall. The
 // shooter rail borders the open playfield, with the score chassis behind.
 const portCurve=poly(305).slice(0,17),portBow=poly(300).slice(3,8)
 const upperArch=poly(297).slice(3,9),outerBow=poly(280).slice(2)
 const aftRim=[...portCurve,...portBow,...upperArch,...outerBow]
 const bulkhead:P[]=[[10,-143],[948,-143],[948,475],...aftRim.slice().reverse(),[10,426]]
 shell(bulkhead,0,15,midnight,.9,2)
 shell(bulkhead,15,4,steel,.85,2)
 plate(bulkhead,19.2,carbon)
 wire(aftRim,19,3.8,brass)
 wire(aftRim,26,2.6,gold)
 for(let j=0;j<aftRim.length;j++){
    const [x,y]=aftRim[j]
    cyl(x,y,18,3.3,18,brass,3.2,10)
    cyl(x,y,27,3.4,2,silver,3.1,10)
 }
 const cabin:P[]=[...upperArch,...outerBow.slice(0,6)]
 const sill:P[]=cabin.map(([x,y])=>[x,y-9])
 wire(sill,33,8,ink)
 wire(sill,43,3.7,silver)
 for(let j=0;j<sill.length-1;j++){
    const [x,y]=sill[j],[u,v]=sill[j+1],n=Math.round(Math.hypot(u-x,v-y)/13)
    const pt=(t:number):P=>[x+(u-x)*t/n,y+6+(v-y)*t/n]
    for(let i=0;i<n;i++)bar(pt(i+.10),pt(i+.91),36,4,7,i===0?warmGlass:lineGold)
 }
 // A fan of separate service panels steps down into the curved apron.
 // The greenhouse is joined to the dish by the recessed service lines.
 const blueSteel=finish(metal('#294366',48,'#7289b2'),.36,.90,.79)
 const ridge=finish(metal('#435c7f',60,'#adbefa'),.39,.93,.68)
 const seam=finish(metal('#07132a',26,'#134395'),.18,.86,.77)
 const spanBack:P[]=[[186,1],[247,41],[274,50],[336,26],[383,11],[425,4],[469,1],[517,2],[571,10],[618,23],[665,40],[708,61],[746,85],[795,121],[831,157],[866,201],[898,260],[926,337]]
 const aftDeck:P[]=[[22,-165],[936,-165],[936,345],...spanBack.slice().reverse(),[154,-27],[110,-25],[76,-13],[42,24],[22,80]]
 shell(aftDeck,19.4,6,seam,1,5)
 shell(aftDeck,25.5,4,blueSteel,1,4)
 const flange:P[]=[[32,38],[58,-3],[97,-26],[153,-32],[203,-8],[269,38],...spanBack.slice(3)]
 wire(flange,30,2.5,steel)
 const cuts=[[43,89],[134,142],[183,184],[249,226],[323,288],[392,367],[435,426],[521,533],[562,589],[627,667],[698,794],[772,877],[856,931],[925,935]]
 function depth(x:number){
   let pts:P[]=[[21,58],[43,17],[84,-20],[150,-31],...spanBack]
   let i=pts.findIndex(v=>v[0]>=x);if(i<=0)return 0
   let [a,b]=pts[i-1],[u,v]=pts[i];return b+(v-b)*(x-a)/(u-a)
 }
 for(let i=0;i<cuts.length-1;i++){
   const [a,b]=cuts[i],[u,v]=cuts[i+1]
   const verts:P[]=[[a+3,-165],[u-3,-165],[v-3,depth(v)-10],[b+3,depth(b)-10]]
   if(i>=8&&i<=11)continue
   shell(verts,29.6,4,(i+1)%3===0?carbon:blueSteel,.65,5)
   if(i>=5&&i<=7)for(let [x,y] of verts.slice(2))fastener(x+(x<b+6?8:-8),y-7,33.4,2.9)
 }
 const duct:P[]=[[382,-62],[427,-76],[528,-76],[617,-58],[685,-31],[739,16],[790,64],[856,74]]
 for(let k of [-1,1]){
   const route:P[]=duct.map(([x,y])=>[x-k*Math.max(0,Math.min(6,(x-620)*.05)),y+k*7])
   wire(route,36,6,carbon)
   wire(route,40,4,k===1?brass:steel)
 }
 for(const [x,y,r] of [[409,-73,-.14],[564,-70,.22],[622,-56,.36],[708,-10,.72],[827,70,.11]]){
   box(x,y,41,8,22,10,ink,r);box(x,y,47,4,22,2,ridge,r)
 }
 // A short recessed intake ties into the underside of the score display.
 const intake:P[]=[[389,-161],[571,-161],[550,-54],[532,-38],[426,-38],[409,-54]]
 shell(intake,31,16,carbon,1.5,7)
 shell(inset(intake,.94),47,5,steel,1,7)
 plate(inset(intake,.90),52.3,midnight,6)
 vent(480,-77,53,8,6.7,111)
 for(const s of [-1,1]){
   box(480+s*64,-76,53,4,35,3,brass,-.22*s)
   fastener(480+s*54,-50,52,3.1)
 }
 for(const [x,y,w,j] of [[647,-13,66,5],[883,150,48,4]]){
    vent(x,y,x<110&&y>130?20:35,j,6,w,.02)
 }
 for(let i=0;i<3;i++){
    const a=73+i*6
    wire([[845,a],[832,a],[819,a-4],[790,a-7]],37,2,i===0?gold:steel)
 }
 for(const [x,y,r] of [[790,64,46]]){
   cyl(x,y,28,r+4,19,midnight,r+4,36);hoop(x,y,37,r+1,2.4,ridge)
   hoop(x,y,38,r-3,2,brass)
   for(let i=0;i<8;i++)fastener(x+Math.cos(i*pi/4)*(r+1),y+Math.sin(i*pi/4)*(r+1),38,2.4)
 }


 // Both edges of the glasshouse stay on the score housing side of
 // the real shooter rail. Every transverse rib is a section of the
 // same roof, from the pinch beside the bumper to the intake.
 function conservatory(){
    const back:P[]=[[45,15],[31,10],[26,-6],[26,-38],[32,-67],[51,-85],[103,-91],[154,-91],[205,-91],[251,-91],[295,-91],[338,-90],[361,-85],[377,-69],[384,-49],[385,-29]]
    const front:P[]=[[47,15],[61,10],[74,1],[87,-7],[102,-12],[122,-16],[149,-15],[186,-9],[217,5],[243,24],[270,39],[302,36],[337,27],[364,14],[381,-6],[385,-27]]
    const elev=[1,14,21,29,37,44,46,47,52,59,66,63,56,44,26,1]
    // Interpolate the stations in lockstep to align each arch with
    // its two socket feet, including the angled left-hand end.
    const spline=(p:P[])=>new T.CatmullRomCurve3(p.map(([x,y],i)=>new T.Vector3(x,y,elev[i])),false,'catmullrom',.55)
    const [A,B]=[spline(back),spline(front)]
    function foot(t:number,v:number):P{
       const a=A.getPoint(t),b=B.getPoint(t)
       return [a.x+(b.x-a.x)*v,a.y+(b.y-a.y)*v]
    }
    const roof=(t:number,s:number):V=>[...foot(t,.5-.5*Math.cos(s*pi)),57+Math.sin(s*pi)*A.getPoint(t).z]
    const frame=(s:number):P[]=>Array.from({length:61},(_,j)=>foot(j/60,s))
    const base:P[]=[...frame(0),...frame(1).reverse()]
    shell(base,19,20,midnight,1.4,.4)
    shell(base,39,5,steel,1,.4)
    shell(base,44,8,carbon,.7,.4)
    plate(base,52.4,basic('#102726'),.15)
    wire(base,39,2.25,brass,true);wire(base,53,2.2,gold,true)
    // The illuminated strip faces the player, below the clear canopy.
    const trim=frame(1)
    for(let i=2;i<trim.length-2;i++){
       const a=trim[i-1],b=trim[i]
       const at=(f:number):P=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
       bar(at(.09),at(.91),47,2.85,5,i%6===0?lineIce:lineGold)
    }
    const grow=basic('#bfffa3'),earth=basic('#1d1913')
    for(const v of [.06,.94])wire(frame(v).slice(4,-3),54,1.27,grow)
    for(let j=1;j<14;j++){
       const tray:P[]=[]
       for(let i=0;i<=5;i++)tray.push(foot((j+.05+i*.18)/15,.115))
       for(let i=5;i>=0;i--)tray.push(foot((j+.05+i*.18)/15,.885))
       plate(tray,52.7,earth,.75)
       bar(foot(j/15,.06),foot(j/15,.94),53,1.6,2.4,ridge)
    }
    // Each blade has an arched center vein and two folded sides. Tints
    // range from deep cool shadows to translucent sunlit tips.
    const xyz:number[]=[],rgb:number[]=[]
    let seed=9031
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
    const palettes=[
      ['#032d22','#00bf61','#bfff54'],['#072820','#4eb523','#efff6c'],
      ['#052441','#099f6c','#88ffe6'],['#032d18','#229b33','#a9ff48']]
    function plant(u:number,v:number,size:number,theme:number,rotation:number,count:number){
      const colors=palettes[theme].map(s=>new T.Color(s))
      for(let k=0;k<count;k++){
        const a=rotation+k*2.39996
        const f=k/count,L=(.83+.24*rand())*size
        const length=L*(1-.65*f),width=L*(.17+rand()*.12),lift=L*(.42+f*.81)
        const blade=(t:number,s:number)=>{
          const w=width*Math.pow(Math.sin(pi*t),.76)*(1.35-.7*t)
          const l=length*Math.pow(t,1.14)
          return pos(u+l*Math.cos(a)-s*w*Math.sin(a),v+l*Math.sin(a)+s*w*Math.cos(a),
            52.85+lift*t+L*.40*Math.sin(t*pi)-.42*w*Math.abs(s))
        }
        const sun=.55+rand()*.75
        const add=(t:number,s:number)=>{
          const color=colors[0].clone().lerp(colors[1],Math.min(1,t*1.06))
            .lerp(colors[2],.62*t*t+(s===0?.19:0)).multiplyScalar(sun*(s===-1?.34:1))
          xyz.push(...blade(t,s).toArray());rgb.push(color.r,color.g,color.b)
        }
        for(let j=0;j<5;j++)for(const s of [-1,1]){
          const l=j/5,r=(j+1)/5
          add(l,0);add(l,s);add(r,s);add(l,0);add(r,s);add(r,0)
        }
      }
    }
    // Leave the perimeter clear, particularly at the rounded end caps.
    const radiusAt=(x:number,y:number)=>{
       let d=1e6
       for(let i=0;i<base.length;i++){
         const [a,b]=base[i],[u,v]=base[(i+1)%base.length]
         const t=Math.max(0,Math.min(1,((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2||1)))
         d=Math.min(d,Math.hypot(a+t*(u-a)-x,b+t*(v-b)-y))
       }
       return Math.max(0,d*.81-1.8)
    }
    // Taller groups grow toward the highest part of the skylight.
    for(let i of [4,7,10,12]){
       const [x,y]=foot((i+.02)/15,.48)
       plant(x,y,Math.min(i<8?18:24,radiusAt(x,y)),i===4||i===10?1:0,1.23*i,10)
    }
    const flower=basic('#ff9626'),center=basic('#fffe9e'),stalk=basic('#60af28')
    for(let i=1;i<14;i++){
       const t=(i+.5)/15
       const w=A.getPoint(t).distanceTo(B.getPoint(t))
       const n=Math.max(1,Math.floor(w/27))
       for(let j=0;j<n;j++){
          const u=(j+.5)/n,[x,y]=foot(t,u)
          const k=Math.min(radiusAt(x,y),w*.30,(j===0||j===n-1)?17:26)
          plant(x,y,k,(i+j)%4,rand()*tau,8)
          if((i+j)%3===0&&k>=14){
             for(let b=0;b<3;b++){
                const a=tau*b/3+rand(),z=68+rand()*6
                const X=x+6*Math.cos(a),Y=y+6*Math.sin(a)
                tube([[x,y,53],[x,y,62],[X,Y,z]],.45,stalk)
                for(let r=0;r<5;r++)combine(flower,new T.SphereGeometry(1.35,5,4).scale(1,1,.65),
                  pos(X+Math.cos(r*tau/5)*1.56,Y+Math.sin(r*tau/5)*1.56,z))
                cyl(X,Y,z+.6,1.05,1.3,center,.8,6)
             }
          }
       }
    }
    for(let i=2;i<14;i++)for(const v of [.239,.68]){
       const [x,y]=foot(i/15,v)
       plant(x,y,Math.min(i===2?10:16.5,radiusAt(x,y)),(i+2)%4,rand()*tau,7)
    }
    const canopy=new T.BufferGeometry()
    canopy.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    canopy.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    canopy.computeVertexNormals()
    combine(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),canopy,new T.Vector3())
    // Single-sided glass is drawn after the opaque plants and ribs.
    const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:`varying vec3 N;
       void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 N;
       void main(){
         vec3 n=normalize(N);
         float glancing=pow(1.-abs(n.z),2.);
         float reflection=pow(max(0.,dot(n,normalize(vec3(-.48,.51,.77)))),14.);
         float glint=pow(max(0.,dot(n,normalize(vec3(-.48,.51,.77)))),120.);
         float strip=smoothstep(.10,.47,n.y)*(1.-smoothstep(.018,.083,abs(n.x-.23*n.y+.59)));
         float alpha=.053+glancing*.79+reflection*.21+glint*.72+strip*.53;
         vec3 light=mix(vec3(.015,.41,.72),vec3(.90,1.,1.),min(1.,reflection+strip+glancing));
         gl_FragColor=vec4(light,min(.96,alpha));
         #include <colorspace_fragment>
       }`})
    const panelMesh=new T.BufferGeometry(),p:number[]=[],index:number[]=[]
    const N=90,M=30
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
       p.push(...pos(...roof(i/N,j/M)).toArray())
       const k=i*(M+1)+j
       if(i<N&&j<M)index.push(k,k+1,k+M+1,k+M+1,k+1,k+M+2)
    }
    panelMesh.setAttribute('position',new T.Float32BufferAttribute(p,3))
    panelMesh.setIndex(index);panelMesh.computeVertexNormals()
    h.fixed.add(new T.Mesh(panelMesh,glass))
    for(const v of [0,.31,.5,.69,1]){
       tube(Array.from({length:N+1},(_,i)=>roof(i/N,v)),v===.5?1.85:1.23,v===.5?brass:steel)
    }
    for(let i=1;i<15;i++){
       const t=i/15
       tube(Array.from({length:M+1},(_,j)=>roof(t,j/M)),1.55,i%3?brass:steel)
       for(const v of [0,1]){
          const [x,y]=foot(t,v)
          cyl(x,y,53,3,10,steel,3,10);cyl(x,y,59,2.4,3,brass)
       }
    }
    for(const t of [5/15,10/15]){
       const [x,y,z]=roof(t,.5)
       cyl(x,y,z+2,5,5,steel,4)
       light(x,y,z+6,3.6,redLight,(m:Machine,t:number)=>!!m.glow('lane')||t%1680<240,false)
    }

    // A recessed circular reservoir sits below the open stretch of wall.
    const sump:P[]=[[29,179],[64,214],[92,228],[93,246],[66,279],[36,333],[28,316]]
    shell(sump,19.5,10,carbon,1.2,6);shell(inset(sump,.93),30,3,steel,.8,6)
    const x=58,y=243
    cyl(x,y,36,26,8,ink,26,36);hoop(x,y,40,23,2.6,gold)
    cyl(x,y,40,21,3,basic('#0b483d'),21,36)
    const water=finish(metal('#00a788',63,'#91fff2'),.54,.88,.93)
    combine(water,new T.SphereGeometry(19,32,14,0,tau,0,pi/2).rotateX(pi/2).scale(1,1,.67),pos(x,y,41))
    for(let k of [-1,1])tube(Array.from({length:16},(_,j):V=>[x+8*k,y+18*Math.cos(j*pi/15),41+12*Math.sin(j*pi/15)]),1.8,steel)
    hoop(x,y,43,19.5,1.3,lineIce)

    for(let j=0;j<3;j++)box(45,275+j*6,35,15-j*3,3,3,j===1?lineGold:ink)
 }
 conservatory()


 // Receiving dish, including its own turned azimuth base, elevation
 // pivots, separate back shell, segmented ivory reflector and feed arms.
 function receiver(x:number,y:number){
    cyl(x,y,15,41,29,carbon,38,20)
    cyl(x,y,32,40,9,brass,38);hoop(x,y,34,36,4,silver)
    cyl(x,y,49,26,29,navy,24,16);hoop(x,y,50,26,2,gold)
    for(let j=0;j<12;j++){
       const a=j*tau/12;box(x+25*Math.cos(a),y+25*Math.sin(a),48,5,5,14,brass,a)
    }
    // All parts of the reflector, its feed and the indicator turn on
    // the same elevation bearings. The outer ring turns in azimuth.
    const mount=new T.Group(),reflector=new T.Group()
    const pivot=pos(x,y,84)
    mount.position.copy(pivot);h.scene.add(mount);mount.add(reflector)
    const pieces=new Map<Mat,T.BufferGeometry[]>()
    function attach(m:Mat,geo:T.BufferGeometry,c:T.Vector3){
       geo.translate(c.x,c.y,c.z)
       if(!pieces.has(m))pieces.set(m,[])
       pieces.get(m)!.push(geo.index?geo.toNonIndexed():geo)
    }
    for(const s of [-1,1]){
       const post=new T.Mesh(new T.BoxGeometry(9,20,44),steel)
       post.position.set(s*15,0,-14);mount.add(post)
       const seam=new T.Mesh(new T.BoxGeometry(6,3,34),brass)
       seam.position.set(s*15,-11,-14);mount.add(seam)
    }

    const axis=new T.Vector3(-.54,.10,.87).normalize()
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis)
    const origin=pos(x-11,y,128)
    const loc=(a:number,r:number,h:number)=>new T.Vector3(r*Math.cos(a),r*Math.sin(a),h).applyQuaternion(q).add(origin)
    const dishMetal=finish(metal('#bbcfdf',60,'#b0ceeb'),.65,.86,.86)
    const skin=(top:boolean)=>{
       const profile=Array.from({length:20},(_,j)=>{const r=73*j/19;return new T.Vector2(r,r*r/228+(top?0:-4))})
       if(!top)profile.reverse()
       const g=new T.LatheGeometry(profile,64).rotateX(pi/2)
       attach(top?dishMetal:brass,g.applyQuaternion(q),origin)
    }
    const strut=(p:T.Vector3[],r:number,m:Mat)=>attach(m,new T.TubeGeometry(p.length===2?new T.LineCurve3(p[0],p[1]):new T.CatmullRomCurve3(p),p.length*2,r,7),new T.Vector3())
    skin(true);skin(false)
    for(let j=0;j<16;j++){
       const a=j*tau/16
       strut(Array.from({length:10},(_,k)=>loc(a,k*73/9,(k*73/9)**2/228+.5)),.72,brass)
       if(j%4===0)strut([loc(a,63,17.4),loc(a,3,59)],1.6,gold)
    }
    for(const r of [12,36,73])attach(r===73?gold:brass,new T.TorusGeometry(r,r===73?2.6:.72,6,64).applyQuaternion(q),loc(0,0,r*r/228))
    attach(steel,new T.CylinderGeometry(15,15,31,20).rotateZ(pi/2),pos(x,y,84))
    attach(gold,new T.CylinderGeometry(5,8,17,18).rotateX(pi/2).applyQuaternion(q),loc(0,0,63))
    const b=loc(0,0,73)
    for(const [mat,geometries] of pieces){
      const merged=mergeGeometries(geometries,false)!
      const mesh=new T.Mesh(merged,mat)
      mesh.position.copy(pivot).negate();reflector.add(mesh)
      for(const part of geometries)part.dispose()
    }
    const feed=new T.Mesh(new T.SphereGeometry(5,12,8),basic(ice))
    feed.position.copy(b).sub(pivot);reflector.add(feed)
    const gleam=new T.Sprite(new T.SpriteMaterial({map:h.glowMap,color:ice,depthWrite:false,blending:T.AdditiveBlending}))
    gleam.scale.setScalar(37);gleam.position.copy(feed.position);reflector.add(gleam)
    let last=-1,angle=0,slope=0,lit=false
    liveLamps.push((m:Machine,t:number)=>{
      const idle=h.idle(),at=idle>=0
      const phase=at?idle%showPeriod/showPeriod*tau:0
      const beacon=m.rules.transmit||!!m.glow('sink512')||(!m.started&&t%1370<640)
      // Ease back to the cradle on contact without blocking a shot.
      const decay=Math.exp(-Math.max(0,t-last)/88)
      const az=at?-.55*Math.sin(phase*2)*(1-Math.cos(phase))*.5:angle*decay
      const el=at?.14*(1-Math.cos(phase*3)):slope*decay
      last=t
      if(Math.abs(az-angle)+Math.abs(el-slope)<.0006&&beacon===lit&&!(idle<0&&(angle||slope)))return
      angle=mount.rotation.z=Math.abs(az)<.0003?0:az
      slope=reflector.rotation.x=Math.abs(el)<.0003?0:el
      lit=beacon;gleam.visible=lit;feed.material.color.set(lit?ice:'#217981')
      dirty(.615,.073,.254,.16)
    })

 }
 receiver(790,64)
 // Molded control islands follow the contact edges. Their windows sit
 // above the bank slots. No decorative cages close these mouths.
 for(const id of [284,296,298,302,304]){
   let pts=poly(id)
   shell(pts,2,24,carbon,1.3,4)
   shell(pts,26,6,brass,1,4)
   const center:P=id===302?[133,589]:id===304?[729,454]:avg(pts)
   ceramic(inset(pts,.965,center),32.5,3,id===298)
 }
 const railLeft=poly(302).slice(0,12)
 gallery(railLeft,28)
 for(let i=0;i<2;i++){
   const p=poly(471+i)
   shell(p,3,23,rust,1.2,3)
   wire(i?p.slice(0,2):p.slice(2,6),27,4,pearlMetal)
 }
 // The relay's visible, curved lane runs between the actual walls
 // 304 and 282. The two straight transport planes run underground.
 const outerSpine=poly(282).slice(4,15)
 const curveInner=poly(304).slice(19).reverse()
 
 shell(poly(282),0,23,carbon,1.15,3)
 shell(poly(282),23,5,steel,.95,3)
 wire(outerSpine,28,3.6,silver)
 wire(curveInner,33,3.2,brass)
 wire(outerSpine,39,2.55,gold)
 for(let i=0;i<outerSpine.length;i+=2)post(outerSpine[i],25,4.1,15)
 // Each short shield is supported on both sides. The metal starts
 // above the 36-unit ball. The four clear spans remain playable.
 const spars:[P,P][]=[
    [[739,552],[833,574]],
    [[770,456],[846,462]],
    [[746,356],[818,327]],
    [[692,270],[744,218]]
 ]
 for(const [i,[a,b]] of spars.entries()){
    const phi=Math.atan2(b[1]-a[1],b[0]-a[0]),L=Math.hypot(b[0]-a[0],b[1]-a[1])
    const P=(d:number,y:number):P=>[a[0]+Math.cos(phi)*d-Math.sin(phi)*y,a[1]+Math.sin(phi)*d+Math.cos(phi)*y]
    const plateShape=(s:number,h:number):P[]=>[P(-5+s,-h+6),P(2+s,-h),P(L-s-2,-h),P(L+5-s,-h+5),P(L+5-s,h-5),P(L-s-2,h),P(2+s,h),P(-5+s,h-6)]
    for(const anchor of [a,b]){
       const [x,y]=anchor
       cyl(x,y,34,6,28,brass,6,12)
       cyl(x,y,42,8,6,steel,8,12)
    }
    shell(plateShape(0,18),46,9,carbon,1.7,3)
    shell(plateShape(2,16),55,4,steel,.85,2)
    ceramic(plateShape(4,13),59.5,4)
    bar(P(8,-8),P(L-8,-8),60,3,2,pearlMetal)
    bar(P(10,11),P(L-10,11),60,3,2,cobalt)
    for(let k=0;k<3;k++){
       const d=L/2+11*(k-1)
       bar(P(d-3,2),P(d+3,2),60,4.2,2,k===1?lineIce:turquoise)
    }
    fastener(...P(3,2),60.5,4.1);fastener(...P(L-3,2),60.5,4.1)
 }
 // The upper exit and the lower transfer use dark, recessed entrances.
 // Never draw the hidden conduit or put an arrow over a solid wall.
 const bay=poly(283)
 shell(bay,1,21,carbon,1,3);ceramic(bay,22.5,2)
 const lower:P[]=[[803,701],[865,701],[865,722],[858,742],[813,742],[805,724]]
 plate(lower,3,dark,5)
 bar([806,708],[865,708],25,8,13,carbon)
 bar([806,710],[865,710],32,3,3,brass)
 for(const x of [810,861])post([x,715],0,6,34)
 for(let j=0;j<3;j++)light(824+j*11,709,34,3.35,ice,(m:Machine,t:number)=>m.glow('rampEnter105')||!m.started&&Math.floor(t/210)%3===j,false)



 rail([[741,794],[742,935],[751,942]],0,28,carbon)
 gallery([[812,773],[812,907],[812,973]],27)
 vent(776,812,23,7,7,28)
 vent(774,898,23,6,7,27)
 for(const [x,y] of [[779,776],[775,863],[781,927]])fastener(x,y,23,5)
 for(const [x,y] of [[274,266],[354,210],[418,579],[512,609],[144,585],[272,670],[718,453],[666,175]])fastener(x,y,33,5)
 vent(325,222,34,3,6,45,-.54)
 vent(449,577,34,3,5,33,.35)
 for(const g of [338,340,342,344]){
    const o=group(g),[x,y]=g===344?avg(o.pts):o.exit as P
    const r=g===344?20:17
    cyl(x,y,3,r,5,dark);hoop(x,y,5,r,3,gold);hoop(x,y,6,r-4,1.6,steel)
    if(g===344){
       for(const d of [-1,1])bar([x+d*18,y+5],[x+d*18,y+22],9,3.4,8,brass)
       for(let j=0;j<5;j++){
         const a=pi+j*pi/4
         light(x+Math.cos(a)*21,y+Math.sin(a)*21,8,3.3,'#7cfbea',(m:Machine,t:number)=>m.glow('sink344')||!m.started&&Math.floor(t/161)%5===j,false)
       }
    }
 }
 for(const [i,g] of [512,514].entries()){
    const {p:[x,y]}=group(g)
    cyl(x,y,2,25,4,dark);hoop(x,y,6,26,3.5,gold);hoop(x,y,4,21,1.7,steel)
 }
 // Each light shares an identifier and predicate with the working model.
 const controls=signalPlan()
 for(const item of controls){
    const {key,x,y,form,r,angle,tone}=item
    const jet=key.startsWith('jet'),sling=key.startsWith('sling')
    const z=jet?(item.group>=405?118:75):sling?46:item.z
    const on=(m:Machine,t:number)=>h.idle()>=0?showLamp(item,h.idle()):item.on(m,t)
    if(form==='dot'){
       if(jet){light(x,y,z>100?121:79,z>100?9:13,z>100?'#a2faff':'#fff8c7',(m,t)=>on(m,t)||h.idle()<0&&!m.tilted,false);continue}
       if(key.startsWith('chain')||key.startsWith('observation')||item.number===62){
          cyl(x,y,z+1,r+1.2,2,midnight)
          hoop(x,y,z+2,r+.8,.9,brass)
          light(x,y,z+2.2,r,tone,on,false)
       }else jewel(x,y,z,r,tone,on)
       continue
    }
    const points=form==='arrow'?[[0,-1.46],[1,.24],[.36,.1],[.36,1.1],[-.36,1.1],[-.36,.1],[-1,.24]]:
      form==='strip'?[[-2.1,-.61],[2.1,-.61],[2.1,.61],[-2.1,.61]]:
      form==='slot'?[[-.85,-1.12],[.85,-1.12],[.85,1.12],[-.85,1.12]]:[[0,-1],[1,0],[0,1],[-1,0]]
    const contour=(s:number):P[]=>points.map(([u,v])=>[x+s*(u*Math.cos(angle)-v*Math.sin(angle)),y+s*(u*Math.sin(angle)+v*Math.cos(angle))])
    const zz=z+(key.startsWith('rise')?3:key.startsWith('transmit')?4:0)
    plate(contour(r+4),zz+.65,brass,1.25)
    plate(contour(r+2.5),zz+.97,dark,1)
    const lensMat=basic(tone),tint=new T.Color(tone)
    const lensFace=new T.Mesh(new T.ShapeGeometry(outline(contour(r),1)),lensMat)
    lensFace.position.z=zz+1.2;h.scene.add(lensFace)
    light(x,y,zz+1.35,r*(form==='strip'?.39:.48),tone,on,false)
    let prev=-1
    liveLamps.push((m:Machine,t:number)=>{
       const level=+on(m,t)
       if(prev!==level){prev=level;lensMat.color.copy(tint).multiplyScalar(level?1:form==='arrow'?.08:.19)}
    })
 }
 // The stock timed drain post comes up only after it has been earned.
 const postBody=mesh(new T.CylinderGeometry(10.5,10.5,33,20).rotateX(pi/2),silver,480,1568.22,16)
 const cap=mesh(new T.CylinderGeometry(9,9,4,20).rotateX(pi/2),warmGlass,480,1568.22,34)
 let raised=true
 liveLamps.push((m:Machine)=>{
    const up=m.rules.postUntil>m.time&&!m.tilted
    if(up!==raised){raised=cap.visible=postBody.visible=up;dirty(.469,.81,.07,.107)}
 })
 // Only render the shutters present in the source data.
 for(const g of [448,450,452,442,444,446,454,456,458,460,462,464,466]){
    const o=group(g),[x,y]=avg(o.pts),list=o.pts as P[]
    let angle=0,L=0
    for(let i=0;i<4;i++){
      const a=list[i],b=list[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1])
      if(l>L){L=l;angle=Math.atan2(b[1]-a[1],b[0]-a[0])}
    }
    box(x,y,12,L+1,7,24,carbon,angle);box(x,y,24,L,12,8,brass,angle)
    box(x,y,29,L-5,10,4,warmGlass,angle)
    box(x,y,31,L*.39,6,1.6,lens,angle)
 }
 for(const o of objects.filter(o=>o.type===1015||o.type===1020)){
    const [x,y]=avg(o.pts),z=o.layers.includes(2)?64:0
    if(o.group>=531)continue
    box(x,y,z+.32,28,37,1,midnight)
    for(const u of [-13,13])box(x+u,y,z+2,2,33,2,steel)
 }

 for(const id of [481,489]){
   const [a,b]=poly(id),[x,y]=avg([a,b]),len=Math.hypot(a[0]-b[0],a[1]-b[1])
   const phi=-Math.atan2(b[1]-a[1],b[0]-a[0])
   if(id===481)post(a,0,6,48)
   else {post([801,639],0,5,49);bar([801,639],a,46,5,5,silver)}
   post(b,0,6,48);bar(a,b,45,5,5,silver)
   const axle=new T.Group();axle.position.copy(pos(x,y,44));axle.rotation.z=phi;h.scene.add(axle)
   const panel=new T.Group();axle.add(panel)
   const part=(w:number,d:number,l:number,x:number,z:number,m:Mat)=>{
     const o=new T.Mesh(new T.BoxGeometry(w,d,l),m)
     o.position.set(x,0,z);panel.add(o)
   }
   part(len-13,6,30,0,-14,id===481?turquoise:cobalt)
   for(const s of [-1,1]){
     part(4,7,30,(len/2-9)*s,-14,brass)
     part((len-27)/2,7,2,s*(len-25)*.25,-15,lineIce)
   }
   part(6,8,26,0,-14,pearlMetal)
   let prev=0
   liveLamps.push((m:Machine)=>{
      const next=m.rules.spin[id===481?0:1].frame*tau/8+.34
      if(prev===next)return
      panel.rotation.x=next;prev=next
      dirty(id===481?.025:.685,id===481?.255:.321,.22,.14)
   })
 }
 for(const [a,b] of [poly(345),poly(347),poly(349),poly(350),poly(353)]){
   const length=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(length>135){rail([a,b],0,17,carbon,3);continue}
   bar(a,b,7,4,8,steel)
   cyl(a[0],a[1],10,4,20,brass)
 }
 rail([[855,1077],[855,1045],[855,1001]],0,24,steel)
 rail([[870,769],[870,437]],0,18,carbon,3)
 for(const y of [437,769])post([870,y],0,5,24)

 // Fine relief on the underside of the receiving dish. The triangular
 // bearings and braces rise from the solid rear corner outside the launch.
 for(let s of [-1,1]){
    const a:V=[790+s*29,79,36],b:V=[790+s*13,64,80],c:V=[790+s*29,49,36]
    tube([a,b],3.4,gold);tube([c,b],3,steel);tube([a,c],2.7,steel)
    cyl(a[0],a[1],24,7,17,carbon)
    for(let i=0;i<4;i++){
       const u=846+s*13,v=13+i*10
       box(u,v,49,18,4,3,steel)
    }
 }
 // Airlocks, illuminated window bands and a pair of relay towers.
 function habitat(x:number,y:number,w:number,d:number,z:number){
    const p:P[]=[[-.5,-.34],[-.34,-.5],[.29,-.5],[.5,-.22],[.5,.29],[.31,.5],[-.33,.5],[-.5,.3]].map(([a,b])=>[x+a*w,y+b*d])
    shell(p,17,z-16,carbon,1.6,5);shell(p,z-1,6,brass,1,4)
    plate(inset(p,.94),z+5.8,steel,4);plate(inset(p,.78),z+6.2,midnight)
    vent(x-4,y,z+7,5,6,w*.42)
    for(let i=-2;i<3;i++){
       box(x+w*.125*i,y+d/2,z-17,w*.09,4,12,i===1?lineIce:lineGold)
       box(x+w*.125*i,y+d/2+2.1,z-17,w*.09,1,2,brass)
    }
    for(let s of [-1,1])fastener(x+w*.416*s,y,z+6,3.5)
 }
 habitat(884,75,83,96,75)
 
 for(const [x,y,z] of [[883,76,132],[918,189,95]]){
   for(let s of [-1,1])tube([[x+s*16,y,23],[x+s*4,y,z-21]],2.4,steel)
   for(let j=0;j<4;j++)bar([x-(14-2*j),y],[x+(14-2*j),y],30+j*19,4,3,brass)
   cyl(x,y,z*.6,3,z*.81,silver,2.8,10);cyl(x,y,z-4,7,12,rust);light(x,y,z+4,5,redLight,(_m:Machine,t:number)=>t%1270<680,false)
 }
 for(const s of [0,1]){
   const tx=s?937:22
   for(let j=0;j<12;j++){
      const y=118+j*124
      box(tx,y,104,8,97,4,carbon)
      box(tx,y,108,3,76,2,j%4===0?lineGold:steel)
      fastener(tx,y-53,106,4)
   }
 }
 // Internal channel side guides seen below the two inclined routes.
 // All polygon segments are obtained from the actual physical layout.

 rail(poly(102).slice(0,5),0,19,carbon,2.9)
 rail(poly(303).slice(0,6),0,19,steel,3.2)
 rail(poly(283).slice(0,3),0,22,steel,3)
 rail(poly(283).slice(5,7),0,22,steel,3.4)
 for(const [x,y] of [[793,973],[793,1043],[837,1044],[828,740],[301,169],[605,219],[135,523]]){
    cyl(x,y,9,4,17,brass,4);fastener(x,y,18,3.5)
 }
 for(const [a,b] of [poly(346),poly(348)])bar(a,b,5,4,6,steel)
 // Pattern the top of each chassis without expanding the cabinet's hit box.
 for(const [x,y,a,l] of [[342,209,-.54,35],[770,854,pi/2,105],[743,471,-1.33,47],[496,593,.35,28],[704,562,-1.13,72],[188,613,.52,60]]){
   if(x===743)continue
   box(x,y,x===770?27:33,l,10,2,rust,a)
   box(x-Math.sin(a)*6,y+Math.cos(a)*6,x===770?27.4:33.8,l,1,2,silver,a)
 }

}
