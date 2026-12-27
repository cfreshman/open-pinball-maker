import {banks} from './table'
import type {Machine} from '../engine/machine'
export class Rules{
 nativeEngineRoll=0;nativeBanks=[0,0,0,0];fuel=0
 stage=0;loops=0;landings=0;rank=0;best=0;relay=0;last='';chain=0;comboEnd=0;energy=0
 hits:Record<string,number>={};spins=[0,0,0];omega=[0,0,0];flags=[0,0,0]
 knocked=Array(9).fill(-9999);reset=[0,0,0];popMask=0;wing=0;holdUntil=0;over=0
 lightMask=0;well=0;deckVisits=0;deckExits=0;samples=0;nextSound=0;shots=0;jetHits=0;bankWins=0
 tick(m:Machine){
   for(let i=0;i<3;i++){
     if(this.reset[i]&&m.time>=this.reset[i]&&!m.balls.some(b=>b.mode==='deck'&&banks.some(d=>d.i===i&&Math.hypot(d.x-b.p.x,d.y-b.p.y)<56))){
       this.flags[i]=0;this.reset[i]=0
     }
     const k=Math.floor(this.spins[i]/6.283)
     this.spins[i]+=this.omega[i];this.omega[i]*=.997
     if(Math.abs(this.omega[i])<.0001)this.omega[i]=0
     if(Math.floor(this.spins[i]/6.283)!==k){m.add(90);m.emit('roll',.28)}
   }
 }
}
