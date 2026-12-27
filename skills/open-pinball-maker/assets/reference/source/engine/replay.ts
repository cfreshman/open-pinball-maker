// Wall-clock gate: simulation time is frozen at the score screen.
// Ignore repeated taps until BOTH hands are clear and there's a quiet spell.
export class ScoreHold {
 private pending=new Set<string>()
 private earliest=0
 private reveal=0
 private armed=false
 private static readonly settle=300
 begin(keys:string[],now=performance.now()){
   this.pending=new Set(keys)
   this.reveal=now+2500
   this.earliest=this.reveal
   this.armed=true
 }
 get ending(){return this.reveal>0}
 get active(){return this.armed}
 tick(now=performance.now()){
   let changed=false
   if(this.reveal&&now>=this.reveal){this.reveal=0;changed=true}
   if(this.armed&&!this.pending.size&&now>=this.earliest){this.armed=false;changed=true}
   return changed
 }
 block(id:string,now=performance.now()){
   if(!this.armed)return false
   this.pending.add(id)
   this.earliest=Math.max(this.earliest,now+ScoreHold.settle)
   return true
 }
 up(id:string,now=performance.now()){
   if(this.pending.delete(id))this.earliest=Math.max(this.earliest,now+ScoreHold.settle)
 }
 blur(){this.pending.clear()}
}
