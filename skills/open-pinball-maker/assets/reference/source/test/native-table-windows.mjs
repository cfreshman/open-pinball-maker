import {Machine,Ball,board} from './agency-model.mjs'
import {writeFileSync} from 'node:fs'
const rows=[]
function fam(g){if([372,380,388,396].includes(g))return 'pops';if(g>=432&&g<=434)return 'right-drop';if(g>=435&&g<=437)return 'center-drop';if(g>=438&&g<=440)return 'upper-drop';if([442,444,446].includes(g))return 'medal';if([448,450,452].includes(g))return 'engine-bank';if([454,456,458].includes(g))return 'left-hazard';if([460,462,464,466].includes(g))return 'right-hazard';return ''}
for(const side of [0,1])for(const speed of [4.8,7.2,9.6])for(let press=540;press<=1500;press+=2){
 const m=new Machine(),b=new Ball(side?765:195,1253.22,0,speed);m.balls=[b];m.random=()=>.5;b.inPlay=m.started=true
 let hit=0,first='',firstAt=0,targetXY,goal=[],trace=[],contact
 const e=m.rules.event.bind(m.rules);m.rules.event=(mm,k)=>{e(mm,k);if(['gravity','relay','cup0','scan','rotor'].includes(k))goal.push([m.time,k])}
 const old=m.flash.bind(m)
 m.flash=(k,n)=>{old(k,n);if(hit&&!first){
  let f=k.startsWith('native')?fam(Number(k.slice(6))):k==='rampEnter101'?'launch-ramp':k==='rampEnter105'?'relay-ramp':k==='flag481'?'fuel-flag':k==='flag489'?'relay-flag':k.startsWith('sink')?'sink':''
  if(f){first=f;firstAt=m.time;targetXY=[+b.p.x.toFixed(1),+b.p.y.toFixed(1)]}
 }}
 m.effect=k=>{if(k==='rubber'&&!hit){hit=m.time;contact=[+b.p.x.toFixed(1),+b.p.y.toFixed(1),+b.v.x.toFixed(2),+b.v.y.toFixed(2)]}}
 for(let t=0;t<8000;t++){
  if(t===press)m.setButton(side,true);if(t===press+100)m.setButton(side,false)
  m.step()
  if(first&&['launch-ramp','relay-ramp'].includes(first)&&!goal.length&&t-firstAt<4500)continue
  if(first||b.mode==='gone'||!m.balls.includes(b)||hit&&t-hit>5000)break
 }
 rows.push({side,speed,press,hit,first,firstAt,targetXY,goal,contact,layer:b.nativeLayer,mode:b.mode})
}
writeFileSync('native-table-windows.json',JSON.stringify(rows))
