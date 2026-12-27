import {signalPlan} from './signals'
type C=CanvasRenderingContext2D
const tau=2*Math.PI,cx=480,cy=1133.22,lights=signalPlan()
export function print(c:C,art:HTMLImageElement){
 c.save()
 c.fillStyle='#060714';c.fillRect(0,-145,960,1806)
 if(art.naturalWidth){
   const W=art.naturalWidth,H=art.naturalHeight
   // UV anchors for sky, center medallion and the short gap above the bats.
   const rows=[[0,-144],[.19,200],[.54,1002],[.715,1294],[.838,1418],[1,1660]]
   for(let i=1;i<rows.length;i++){
     const [a,y]=rows[i-1],[b,Y]=rows[i]
     for(let j=y;j<Y;j++){
        const v=a+(b-a)*(j-y)/(Y-y),sh=(b-a)*H/(Y-y)
        const fade=Math.min(1,Math.max(0,(j-1160)/145))*Math.min(1,Math.max(0,(1570-j)/158))
        const ship=Math.min(1,Math.max(0,(y-844)/135))*Math.min(1,Math.max(0,(1380-y)/156))
        const k=fade*fade*(3-2*fade),w=960-279*k-158*ship*(1-k),x=(960-w)*.5
        c.drawImage(art,0,v*H,W,sh,x,j,w,1.05)
        if(x>.01){
           c.drawImage(art,0,v*H,8,sh,0,j,x,1.05)
           c.drawImage(art,W-8,v*H,8,sh,960-x,j,x,1.05)
        }
     }
   }
 }
 const edge=c.createLinearGradient(0,0,960,0)
 for(const [k,col] of [[0,'#04030cdb'],[.23,'#05010d22'],[.44,'#03030a00'],[.73,'#04050b22'],[1,'#06020ad9']] as const)edge.addColorStop(k,col)
 c.fillStyle=edge;c.fillRect(0,-144,960,1804)
 function halo(x:number,y:number,r:number,col:string,fall=0){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(fall,col);g.addColorStop(1,col.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function circle(x:number,y:number,r:number,col:string,w:number,a=0,b=tau){
    c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 // Reserve the brightest highlights for the ball and switch caps.
 // The print itself is unchanged. These glazes lie below all inserts.
 const contrast=c.createLinearGradient(0,40,0,1490)
 for(const [k,v] of [[0,'#00051a16'],[.24,'#0407193b'],[.57,'#03061928'],[.70,'#03061513'],[.86,'#00001009'],[1,'#02021432']] as const)contrast.addColorStop(k,v)
 c.fillStyle=contrast;c.fillRect(0,-144,960,1804)
 halo(296,455,198,'#07071942',.25)
 halo(565,770,148,'#04091c32',.2)
 // A small soft foot under each real part, offset down the key light.
 for(const [x,y,r] of [[300,241,63],[453,603,85],[762,838,81],[756,935,60],[111,545,64],[213,635,78],[667,266,69],[695,550,60],[200,318,47],[228,1310,83],[748,1310,83],[328,1497,52],[632,1497,52]]){
    halo(x+6,y+12,r,'#00020bb0',.34)
 }
 for(const [x,y] of [[405,416],[563,376],[480,550],[134,116]]){
   halo(x,y+10,86,'#ff7921a1');circle(x,y,46,'#aa6740',1.6)
   halo(x+5,y+3,51,'#07050cfd',.60);halo(x-4,y+34,32,'#ffa93884')
 }
 for(const [x,y,r] of [[352,842,85],[619,260,61],[455,615,91],[311,254,105],[738,867,95],[810,1294,103],[134,1251,85],[241,1314,105],[716,1312,104],[800,82,155],[156,26,118],[510,30,162]])halo(x,y,r,'#fc762346')
 for(const [x,y,l] of [[321,328,52],[467,684,63],[677,878,67],[125,921,94],[200,1314,58],[750,1314,58]])halo(x,y,l,'#11070ad4')
 circle(cx,cy,206,'#d2a35ba1',1.9);circle(cx,cy,178,'#5b87ab9f',1.5)
 // Two concentric tracks carry earned progress and rank, with the
 // original illustration visible through the inset brass markers.
 circle(cx,cy,151,'#060a1894',16)
 circle(cx,cy,161,'#d9905277',1.3)
 circle(cx,cy,141,'#e3c3935a',1.1)
 circle(cx,cy,99,'#ffdda337',1.35)
 for(const l of lights)if(l.z<4&&l.number!==62){
    if(l.key.startsWith('chain')||l.key.startsWith('observation'))continue
    halo(l.x+1,l.y+2,l.r*1.72,'#020411ce',.46)
    halo(l.x,l.y+3,l.r*2.35,l.tone+'33')
 }
 const bay=c.createLinearGradient(869,0,937,0)
 ;['#030204','#161322','#322537','#100f19','#020308'].forEach((k,i)=>bay.addColorStop(i/4,k))
 for(const [x,y,r] of [[137,465,44],[110,541,46],[117,591,53],[680,569,57],[721,432,44],[627,229,55],[589,264,51],[226,989,57],[606,94,48],[62,1354,63],[837,1351,63],[210,1402,74],[741,1410,55],[516,654,38],[418,641,52]])halo(x,y,r,'#fe7b2544')
 c.fillStyle=bay;c.fillRect(870,451,61,1180)
 for(const x of [873,926]){c.fillStyle='#79553a';c.fillRect(x,454,1.5,1148)}
 c.restore()
}
