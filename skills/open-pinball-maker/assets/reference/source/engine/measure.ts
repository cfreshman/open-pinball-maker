// Enabled only by a one-session link from the owner. Numeric timing summaries
// never include input, media, hardware IDs, URLs or account information.
const params=new URLSearchParams(location.hash.slice(1)),key=params.get('frames')
const start=performance.now()
export const sampling=!!key&&/^[a-f0-9]{32}$/.test(key)
const build=24
const sort=(xs:number[])=>xs.sort((a,b)=>a-b)
const pct=(a:number[],q:number)=>a[Math.max(0,Math.ceil(a.length*q)-1)]||0
const f=(n:number)=>Math.round(n*100)/100
const enabled=()=>sampling&&performance.now()-start<300000
let sections=0,last=0,phase=-1,lastSend=0,begin=0,birth=0,draws=0
let gpuTime:number[]=[],gaps:number[]=[],physics:number[]=[],render:number[]=[],copies:number[]=[],lag:number[]=[]
let ticket=0,seq=0
let signals=0,mediaTime=0,copyCost=0,copyCount=0,maxPhys=0,maxDraw=0
let lastCost=[0,0,0,0,0,0],worst:number[]=[],late=0,events=0
export function signal(kind:number){signals|=kind}
export function soundCost(ms:number){signals|=1;mediaTime+=ms}
if(sampling){
 const safe=location.pathname+location.search
 try{history.replaceState(history.state,'',safe)}catch{}
 ticket=Math.floor(Math.random()*100000000)
}
function post(fields:number[]){
 if(!enabled())return
 const body=[build,ticket,seq++,...fields].map(f).join(',')
 fetch('/_frames?s='+body,{method:'POST',cache:'no-store',keepalive:true,credentials:'omit',headers:{'X-Table-Test':key!},referrerPolicy:'no-referrer'}).catch(()=>{})
}
export function recordCopy(delta:number,n=0){if(enabled()){copies.push(delta);copyCost=delta;copyCount=n}}
export function watchGPU(gl:WebGL2RenderingContext){
 if(!sampling)return null
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 if(!ext)return null
 let pending:WebGLQuery|null=null,collecting=false,count=0
 return (open:boolean)=>{
   if(!enabled()||gl.isContextLost())return
   if(!open){
     if(collecting){gl.endQuery(ext.TIME_ELAPSED_EXT);collecting=false}
     return
   }
   if(pending&&gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)){
     if(!gl.getParameter(ext.GPU_DISJOINT_EXT))gpuTime.push(gl.getQueryParameter(pending,gl.QUERY_RESULT)/1e6)
     gl.deleteQuery(pending);pending=null
   }
   if(!pending&&(count++%8===0)){pending=gl.createQuery();if(pending){gl.beginQuery(ext.TIME_ELAPSED_EXT,pending);collecting=true}}
 }
}
export function sample(raf:number,enter:number,simEnd:number,finish:number,didDraw:boolean,mode:number,canvas:HTMLCanvasElement){
 if(!enabled()||document.hidden)return
 // Attribute a gap to work in the preceding callback and compare with
 // the following catch-up step. Log numeric durations only.
 const cost=[simEnd-enter,finish-simEnd,signals,mediaTime,copyCost,copyCount]
 if(mode===2&&last&&phase===mode){
  const dt=raf-last
  if(dt>23)late++
  if(signals)events++
  if(dt>(worst[0]||0))worst=[dt,...lastCost,...cost,enter-(last+lastCost[0]+lastCost[1])]
  maxPhys=Math.max(maxPhys,cost[0]);maxDraw=Math.max(maxDraw,cost[1])
 }
 lastCost=cost;signals=mediaTime=copyCost=copyCount=0
 if(!sections){post([9,innerWidth,innerHeight,devicePixelRatio,canvas.width,canvas.height,canvas.id==='steel'?1:0]);sections++}
 if(phase!==mode||!last||raf-last>1200){
   if(last&&last-begin>420)send(canvas)
   phase=mode;last=begin=raf;birth=enter;draws=0;gaps=[];render=[];physics=[];copies=[];gpuTime=[];lag=[]
   return
 }
 gaps.push(raf-last);last=raf
 physics.push(simEnd-enter);lag.push(Math.max(0,enter-raf))
 if(didDraw){draws++;render.push(finish-simEnd)}
 if(raf-begin>=1800)send(canvas)
}
function send(c:HTMLCanvasElement){
 if(!gaps.length||!enabled())return
 const elapsed=last-begin
 if(elapsed<350)return
 const q=sort(gaps),p=sort(physics),d=sort(render),r=sort(copies),g=sort(gpuTime)
 post([phase,innerWidth,innerHeight,devicePixelRatio,c.width,c.height,
  elapsed,1000*q.length/elapsed,1000*draws/elapsed,pct(q,.5),pct(q,.95),q.at(-1)!,q.filter(n=>n>23).length,
  pct(p,.5),pct(p,.95),pct(d,.5),pct(d,.95),pct(r,.5),pct(r,.95),g.length?pct(g,.5):-1,g.length?pct(g,.95):-1,pct(sort(lag),.95),
  1000*q.length/Math.max(1,performance.now()-birth),maxPhys,maxDraw,events,...worst])
 worst=[];events=late=maxPhys=maxDraw=0
 lastSend=last;begin=last;birth=performance.now();draws=0;gaps=[];physics=[];render=[];lag=[];copies=[];gpuTime=[]
}
