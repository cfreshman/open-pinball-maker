// Coordinates refer to the board plane. The player camera supplies perspective.
export function illustrationFor(layout){
 const [left,right]=layout.pivots
 const x=+(0.5*(left[0]+right[0])).toFixed(4),y=+(left[1]-363.78).toFixed(4)
 if(left[1]!==right[1]||Math.abs(x-layout.axis)>.00001)throw Error('Unaligned lower assembly')
 return {x,y,abovePivots:363.78}
}
// Use with a separate square central illustration, inside the cartridge paint() call.
// If the circle is part of the full flat print, use illustrationFor for its UV registration.
export function paintIllustration(ctx,image,layout,radius=206){
 const {x,y}=illustrationFor(layout)
 if(!(radius>0))throw Error('Use a positive radius')
 ctx.save()
 ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.clip()
 ctx.drawImage(image,x-radius,y-radius,2*radius,2*radius)
 ctx.restore()
}
