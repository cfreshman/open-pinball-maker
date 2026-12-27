import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../skills/open-pinball-maker/assets/', import.meta.url))
const map=JSON.parse(readFileSync(root+'reference/source/reference/deep-space.json')).physical
const draw=(x,y,r,col,w=4,fill='#111f2a')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${col}" stroke-width="${w}" fill="${fill}"/>`
const line=(p,col,w=5,fill='none',dash='')=>`<polyline points="${p.join(' ')}" stroke="${col}" stroke-width="${w}" fill="${fill}" stroke-dasharray="${dash||'none'}"/>`
let s=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -144 960 1804" width="960" height="1804" stroke-linecap="round" stroke-linejoin="round"><rect x="0" y="-144" width="960" height="1804" fill="#0a1521"/><title>Deep Space · physical plan in table coordinates</title>']
for(let x=0;x<960;x+=108)s.push(line([[x,-144],[x,1660]],'#213345',1.8))
for(let y=-108;y<1660;y+=108)s.push(line([[0,y],[960,y]],'#213345',1.8))
for(const r of map.ramps)for(const t of r.triangles)s.push(line([...t.pts,t.pts[0]],'#5692c2',1.8,'#244d7099'))
for(const o of [...map.objects].sort((a,b)=>a.type-b.type)){
 const c=o.layers?.length&&!o.layers.includes(0)?'#63b7f7':'#a7bbcc'
 const [color,width]=({1005:['#ffa14e',8],1006:['#ffa14e',6],1019:['#ffa14e',8],1015:['#61e7b7',4],1024:['#61e7b7',5],1020:['#61e7b7',4],1018:['#61e7b7',7],1016:['#61e7b7',5],1013:['#61e7b7',6],1017:['#ff8fb2',9],1012:['#ff8fb2',7],1029:['#ff8fb2',4],1022:['#ff8fb2',5],1007:['#ee6d74',6]})[o.type]||[c,4]
 if(o.p){
    s.push(draw(...o.p,o.r,color,width,o.type===1029?'none':o.type===1005?'#7c4419':'#0c1621'))
    if(o.type===1005)s.push(draw(...o.p,o.r+13,color,2,'none'))
 }else if(o.pts){
    const p=o.shape==='poly'?[...o.pts,o.pts[0]]:o.pts
    s.push(line(p,color,width,o.type===1006?'#7c4419':'none'))
 }
}
for(const x of [330.6711,629.3289]){
 const sign=x<480?1:-1,a=124.96*Math.PI/180
 s.push(line([[x,1497],[x+sign*Math.sin(a)*111.86,1497-Math.cos(a)*111.86]],'#f2d4ab',26))
 s.push(draw(x,1497,18.66,'#f2d4ab',4))
}
s.push(draw(901.256,1378.311,18,'#ffffff',3,'#dce7ef'),'</svg>')
writeFileSync(root+'engineering/board.svg',s.join('\n')+'\n')
