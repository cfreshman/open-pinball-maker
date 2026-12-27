// Distances are in our cabinet's world units. A displayed diameter is 36
// units. Velocities are units / 10ms. Accelerations are units / (10ms)^2.
// See the physical timing fixtures in the reference kit.
export const diameter=36
export const gravity=25*Math.sin(.5)*diameter/.6*1e-4
export const drag=Math.exp(-.20/1000)
export const limit=diameter
export const liftMs=40,fallMs=80,travel=69.6*Math.PI/180
// Resolve direction separately from loss of speed. Gentle rolling
// contacts have no volume-dependent kick or artificial sideways drag.
export function reflect(v:any,x:number,y:number,into:number,e:number,t:number){
  if(into<.12){v.x+=x*into;v.y+=y*into;return}
  const tangential=-v.x*y+v.y*x
  const out=Math.hypot(v.x,v.y)-(1-e)*into
  const n=into*e,along=tangential*t,scale=out/Math.max(.00001,Math.hypot(n,along))
  v.x=(n*x-along*y)*scale;v.y=(n*y+along*x)*scale
}
