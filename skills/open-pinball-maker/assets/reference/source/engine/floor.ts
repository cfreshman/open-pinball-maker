// Stationary tiles in room coordinates. Each texel is a sample of the same
// perspective projection, regardless of which table happens to be centered.
export function floor(room:HTMLElement){
 const texture=new Image(),strip=document.createElement('div')
 strip.className='arcade-floor';room.prepend(strip)
 const tiles=new Map<number,HTMLCanvasElement>()
 let unit=0,height=0,center=0
 let repeat:HTMLCanvasElement
 function prepare(){
   // Align at a quiet part of the print to hide JPEG block noise.
   const pixels=document.createElement('canvas')
   pixels.width=pixels.height=294
   const raw=pixels.getContext('2d')!;raw.drawImage(texture,0,0)
   const p=raw.getImageData(0,0,294,294).data
   function origin(dx:number,dy:number,count:number){
     let low=Infinity,pos=0
     for(let t=1;t<294-count;t++){
       let e=0
       for(let i=0;i<294;i++)for(let j=0;j<3;j++){
         const a=(t*(dx+dy*294)+i*(dy+dx*294))*4+j
         e+=Math.abs(p[a]-p[a+4*count*(dx+dy*294)])
       }
       if(e<low){low=e;pos=t}
     }
     return pos
   }
   const x=origin(1,0,180),y=origin(0,1,203)
   repeat=document.createElement('canvas');repeat.width=180;repeat.height=203
   const ink=repeat.getContext('2d')!
   // Light the source once instead of filtering the moving floor every frame.
   ink.filter='saturate(1.32) brightness(1.09)'
   ink.drawImage(texture,x,y,180,203,0,0,180,203)

 }
 function tile(k:number){
   const canvas=document.createElement('canvas')
   canvas.className='rug';canvas.dataset.world=String(k);canvas.setAttribute('aria-hidden','true')
   const dpr=Math.min(devicePixelRatio,1.55)
   canvas.width=Math.ceil((unit+1)*dpr);canvas.height=Math.ceil(height*dpr)
   canvas.style.width=unit+1+'px';canvas.style.height=height+'px'
   canvas.style.left='calc(50% + '+((k-.5)*unit)+'px)'
   const c=canvas.getContext('2d')!
   c.fillStyle=c.createPattern(repeat,'repeat')!
   let v=0
   for(let row=0;row<canvas.height;row+=2){
      const f=row/canvas.height,w=unit*canvas.width/(unit+1)/540*(.52+1.2*f),h=w*(.32+.57*f)
      const x=-((k-.5)*unit*canvas.width/(unit+1))%(180*w)
      c.setTransform(w,0,0,h,x,row-v*h)
      c.fillRect(-x/w,v,canvas.width/w,2.04/h)
      v+=2/h
   }
   strip.append(canvas);tiles.set(k,canvas)
 }
 function cover(camera:number){
   center=camera
   if(!repeat||!unit)return
   const count=Math.ceil(room.clientWidth/unit*.85)+1
   for(const [k,c] of tiles)if(Math.abs(k-center)>count){c.remove();tiles.delete(k)}
   for(let k=center-count;k<=center+count;k++)if(!tiles.has(k))tile(k)
 }
 function fit(stride:number){
   if(unit===stride&&height===room.clientHeight)return
   for(const c of tiles.values())c.remove()
   tiles.clear();unit=stride;height=room.clientHeight
   cover(center)
 }
 texture.onload=()=>{prepare();cover(center)};texture.src='./carpet.jpg'
 return {fit,cover}
}
