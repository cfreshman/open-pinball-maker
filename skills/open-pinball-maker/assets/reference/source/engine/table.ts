declare const CARTRIDGE:any
export const cart=CARTRIDGE
export const baseShift=cart.table.lowerField?.layout.shift??0
export const mainBatX=(s:number)=>(s?960-cart.table.pivot:cart.table.pivot)+baseShift
export * from '@kit'
export const {board,slug,name,index,hue,alt,shell,deep,trim,routes,pivot,arm,heel,tip,rest,stroke,aux,bumpers,rollovers,tracks,posts,rubbers,banks,feedY,feeds,segments}=cart.table
