// Draw measured shot choices; no interpolation, score or quality verdict.
import {sha} from './fingerprints.mjs'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const palette=['#fac06a','#81ddbd','#ff917d','#b9a5ed','#48cbe5','#a6d977','#f6e383','#829ff8','#efadd0','#a0bce0','#ffd8a2','#d8a9e3','#72e5de','#c9d88a','#7ed4c7']
export function timingChart(d){
 const rows=d.sweeps.flatMap((s,i)=>s.variants.map((v,j)=>({s,v,j,i})))
 const labels=[...new Set([...Object.values(typeof d.method.targets==='object'?d.method.targets:{}).filter(x=>typeof x==='string'),...rows.flatMap(r=>r.v.trials.map(t=>t.destination).filter(Boolean))])]
 // In raw-cue mode method.targets is a prose string, not a target map.
 const names=labels.filter(x=>x.length>1)
 const colors=new Map(names.map((n,i)=>[n,palette[i%palette.length]]))
 const W=1440,X=225,P=1170,HROW=16,GAP=5,top=148,panelH=Math.max(64,rows.length*HROW+d.sweeps.length*GAP),legendTop=top+2*panelH+120
 const coverage=d.targetCoverage||[],height=legendTop+Math.ceil((names.length+2)/4)*26+Math.max(1,coverage.length)*20+185
 const S=['<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+height+'" viewBox="0 0 '+W+' '+height+'" font-family="Arial,sans-serif" fill="#eaf0f5"><rect width="100%" height="100%" fill="#121b26"/>','<metadata>trace-sha256:'+sha(JSON.stringify(d))+'</metadata>']
 const text=(x,y,t,size=17,fill='#b5c3d2',weight='normal')=>S.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'">'+esc(t)+'</text>')
 const rect=(x,y,w,h,c)=>S.push('<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+Math.max(.6,w).toFixed(2)+'" height="'+h+'" fill="'+c+'"/>')
 text(36,42,(d.board||'Cartridge').toUpperCase()+' / ACTUAL SHOT TIMING',30,'#f0f4fa','bold')
 text(36,73,rows.reduce((n,r)=>n+r.v.trials.length,0)+' trials | '+d.method.step+'ms sampled inputs | exact Machine contact and mapped first target',17)
 text(36,99,'A. TIME FROM OBSERVED APPROACH CUE',22,'#fff','bold')
 const timeMin=Math.min(0,...d.sweeps.map(s=>s.start)),timeMax=Math.max(1,...d.sweeps.map(s=>s.end))
 const positions=rows.flatMap(r=>r.v.trials.map(t=>t.pressPosition).filter(Number.isFinite))
 const posMin=Math.min(0,...positions),posMax=Math.max(1,...positions)
 const scale=(v,min,max)=>X+(v-min)/(max-min)*P
 function panel(y0,mode,min,max){
   let y=y0
   for(const {s,v,j,i} of rows){
     if(j===0){let f=s.feed;let prefix=f.origin?.startsWith('artificial')?'FIXTURE':'OBSERVED feed';text(36,y+18,(f.side?'R':'L')+' / '+Math.round(Math.hypot(f.vx,f.vy)*100/(d.method.ballDiameter||36))+' D/s · '+prefix,13);text(36,y+36,'#'+(i+1)+'  ±'+Math.abs(v.delta||0).toFixed(1)+' units',11)}
     rect(X,y,P,HROW-1,'#273746')
     let last
     for(const t of v.trials){
       const val=mode==='time'?t.pressAt:t.pressPosition;if(!Number.isFinite(val))continue
       const pos=scale(val,min,max),c=colors.get(t.destination)||'#273746'
       if(t.contact&&t.destination){const w=mode==='time'?P*d.method.step/(max-min):Math.max(1.5,Math.min(11,last==null?2:Math.abs(pos-last)));rect(pos,y,w,HROW-1,c)}
       last=pos
     }
     y+=HROW;if(j===s.variants.length-1)y+=GAP
   }
   for(let i=0;i<=8;i++){const n=min+(max-min)*i/8;text(X+i*P/8-10,y+20,mode==='time'?Math.round(n):n.toFixed(2),13)}
   text(X,y+42,mode==='time'?'Milliseconds after approach cue (not a fixed human reaction time)':'Visible horizontal position at press, heel → tip, in ball diameters',15)
 }
 panel(top,'time',timeMin,timeMax)
 text(36,top+panelH+78,'B. ALIGN BY VISIBLE BALL POSITION',22,'#fff','bold')
 panel(top+panelH+108,'position',posMin,posMax)
 let y=legendTop+58
 const legend=['No mapped target',...names]
 for(let i=0;i<legend.length;i++){const x=36+(i%4)*350,yy=y+Math.floor(i/4)*26;rect(x,yy-12,25,12,colors.get(legend[i])||'#273746');text(x+32,yy,legend[i],13)}
 y+=Math.ceil(legend.length/4)*26+24
 text(36,y,'Required target evidence · ordinary credits and reconstructed-feed sweeps are not equivalent',15,'#fff','bold');y+=22
 for(const q of coverage){text(36,y,q.target+' — ordinary cue within 6.5s of powered contact: '+q.ordinaryAfterContact+' · ordinary all: '+q.ordinary+' · observed-feed sweep: '+q.observedSweep+' · designer fixture: '+q.fixtureSweep+(q.ordinaryAfterContact?'':'  /  NOT PROVED in ordinary flipper play'),13,q.ordinaryAfterContact?'#b5c3d2':'#ffb782');y+=20}
 if(!coverage.length){text(36,y,'No explicit required target map supplied; raw cue chart is exploratory only.',14,'#ffb782');y+=20}
 text(36,y+24,'Compare against assets/engineering/timing-windows.png at similar normalized approach speeds. Original reference widest nominal bands: L 28/30/31ms; R 46/28/57ms.',13)
 text(36,y+46,'One sampled hit is not a timing window. Blank = miss/unmapped. Perturbed feeds are reconstructed; traces retain actual contacts and returns.',13)
 return S.join('\n')+'</svg>\n'
}
