// Board-independent mission runner. A table supplies its selection ladder,
// switch IDs, tracking modes, lamps and awards. The runner never moves a ball.
export type Task = {
  prompt:string, contacts:number[], lamps:number[], count:number,
  unique?:boolean, color?:string, sourceState:number, requires?:string
}
export type Mission = {
  id:number, name:string, start:number, award:number, progress:number, tasks:Task[]
}
export type Program = {
  prompts?:{empty?:string, select?:string, accept?:string}
  ranks:string[], ladder:number[][], rankSize:number,
  selectors:number[], accept:number, missions:Mission[], reserveMs:number[]
}
export type Result = {
  type:'selected'|'started'|'step'|'progress'|'complete'|'expired'|'abort'|'low'|'repeat'
  points?:number, promoted?:boolean, finished?:Mission
}

export class Progression {
  rank=0
  progress=0
  completed=0
  lastCompleted=0
  selected?:Mission
  active?:Mission
  stage=0
  remaining=0
  selectionMask=0
  visited=new Set<number>()
  reserve=-1
  nextTick=0
  constructor(readonly program:Program){}
  get rankName(){return this.program.ranks[this.rank]}
  get objective(){return this.active?.tasks[this.stage]}
  get state(){return this.objective?.sourceState??1}
  get fuel(){return this.program.reserveMs.length===0||this.reserve>=0}
  get available(){return this.program.ladder[this.rank]}
  get description(){
    if(!this.fuel)return this.program.prompts?.empty || 'RECHARGE'
    const t=this.objective
    if(t)return t.prompt.replace('#',String(this.remaining))
    if(this.selected)return (this.program.prompts?.accept || 'START ')+this.selected.name
    return this.program.prompts?.select || 'HIT MISSION TARGETS'
  }
  refuel(level:number,time:number){
    const timings=this.program.reserveMs
    if(!timings.length)return
    if(level<this.reserve)return
    this.reserve=Math.min(timings.length-1,level)
    this.nextTick=time+timings[this.reserve]
  }
  beginBall(time:number){
    this.clear()
    this.nextTick=0;this.reserve=-1
    this.refuel(this.program.reserveMs.length-1,time)
  }
  private clear(){
    this.selected=this.active=undefined
    this.selectionMask=this.stage=this.remaining=0
    this.visited.clear()
  }
  abort(){this.clear();this.nextTick=0;this.reserve=-1}
  tick(time:number):Result|undefined{
    if(!this.nextTick||time<this.nextTick)return
    if(--this.reserve<0){
      const playing=!!this.active
      this.clear();this.nextTick=0
      return {type:playing?'abort':'expired'}
    }
    this.nextTick+=this.program.reserveMs[this.reserve]
    if(this.reserve===1)return {type:'low'}
  }
  private resetTask(){
    this.visited.clear()
    this.remaining=this.objective?.count||0
  }
  // Allow a board to require a live upgrade, not just a past hit.
  rewind(stage:number){
    if(!this.active||this.stage<=stage)return
    this.stage=stage;this.resetTask()
  }
  contact(switchId:number,rankShift=0):Result|undefined{
    if(!this.active){
      const i=this.program.selectors.indexOf(switchId)
      if(i!==-1){
        this.selectionMask|=1<<i
        const all=this.selectionMask===(1<<this.program.selectors.length)-1
        const slot=all?this.program.selectors.length:i
        if(all)this.selectionMask=0
        const next=this.available[slot]
        if(next===this.lastCompleted){this.selected=undefined;return {type:'repeat'}}
        if(next===this.selected?.id)return
        this.selected=this.program.missions.find(q=>q.id===next)
        if(!this.selected)throw Error('Missing mission '+this.available[slot])
        return {type:'selected'}
      }
      if(!this.selected||switchId!==this.program.accept||!this.fuel)return
      this.active=this.selected;this.selected=undefined;this.stage=this.selectionMask=0
      this.resetTask()
      return {type:'started',points:this.active.start}
    }
    const t=this.objective!
    if(!t.contacts.includes(switchId)||t.unique&&this.visited.has(switchId))return
    this.visited.add(switchId)
    if(--this.remaining>0)return {type:'progress'}
    if(this.stage+1<this.active.tasks.length){
      this.stage++;this.resetTask();return {type:'step'}
    }
    const done=this.active
    const rank=this.rank
    this.rank=Math.min(this.program.ranks.length-1,Math.max(0,this.rank+rankShift))
    if(rankShift>=0)this.progress+=done.progress
    if(this.progress>=this.program.rankSize){
      this.progress=0
      this.rank=Math.min(this.program.ranks.length-1,this.rank+1)
    }
    this.lastCompleted=done.id;this.completed++
    this.clear()
    return {type:'complete',points:done.award,promoted:this.rank>rank,finished:done}
  }
}

