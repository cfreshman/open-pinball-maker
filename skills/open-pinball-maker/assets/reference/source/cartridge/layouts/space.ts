import {Design,Pt} from '@kit'
import {cadetGeometry} from './cadet-functional-geometry'
const src=cadetGeometry.objects as any[]
const P=(g:number):Pt=>src.find(o=>o.group===g).p
const center=(g:number):Pt=>{const p=src.find(o=>o.group===g).pts;return [p.reduce((a:number,q:Pt)=>a+q[0],0)/p.length,p.reduce((a:number,q:Pt)=>a+q[1],0)/p.length]}
export const design:Design={
 slug:'space',index:1,name:'Deep Space',hue:'#e9b953',alt:'#59d6ed',shell:'#12376d',deep:'#060e26',trim:'#fce6a4',art:'space',style:'cadet-survey',
 pivot:330.6711,arm:111.86,rest:124.96,
 pop:[P(372),P(380),P(388),P(396)],feed:[405,480,555],
 walls:[],pins:[],
 bank:[{a:center(432),b:center(434)},{a:center(435),b:center(437)},{a:center(438),b:center(440)}],
 cup:[{p:P(512),fire:[14.85,14.85],kind:'transmitter'},{p:P(514),fire:[14.85,-14.85],kind:'probe'}],
 rotor:[],
 routes:[],
 indicators:[[343,901,-.35,'gravity'],[805,765,.2,'relay'],[103,525,0,'rotor'],[676,258,0,'cup0'],[480,286,0,'scan']]
}
