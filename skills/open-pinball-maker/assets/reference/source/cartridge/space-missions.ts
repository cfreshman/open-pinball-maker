// Deep Space switch and lamp IDs are the records in the supplied table.
// Mission selection, stages, thresholds and rank rewards cross-checked
// against control.cpp at cb9b7b886244a27773f66b0b19fdc2998392565e.
// See vendor/SPACECADET-MIT-LICENSE. The UI and machine run in TypeScript.
import type {Task,Mission,Program} from '@kit'
const drops=[432,433,434,435,436,437,438,439,440]
const spots=[442,444,446,448,450,452,454,456,458,460,462,464,466]
const jets=[372,380,388,396],upper=[520,521,522]
const lanes=[...upper,523,524,525,526,527,528,529,530]
const holes=[338,340,342],flags=[481,489]
const laneGuide=[301,302,307,316,320,321],spotsGuide=[306,308,310,313,319]
function step(sourceState:number,prompt:string,contacts:number[],lamps:number[],count=1,unique=false):Task{
 return {sourceState,prompt,contacts,lamps,count,unique}
}
function mission(id:number,name:string,award:number,progress:number,...tasks:Task[]):Mission{
 return {id,name,award,progress,tasks,start:id<6?10000:id<15?20000:30000}
}
const cadet=[3,4,2,5],junior=[9,11,10,16],officer=[6,8,7,15],command=[12,13,14,17],admiralty=[15,16,17,18]
export const spaceProgram:Program={
  prompts:{empty:'REFUEL SHIP',select:'HIT MISSION TARGETS',accept:'RAMP TO START '},
 ranks:['CADET','ENSIGN','LIEUTENANT','CAPTAIN','LT COMMANDER','COMMANDER','COMMODORE','ADMIRAL','FLEET ADMIRAL'],
 ladder:[cadet,junior,junior,officer,officer,command,command,admiralty,admiralty],
 rankSize:18,selectors:[448,450,452],accept:101,
 reserveMs:[3,14,3,12,3,10,3,8,3,6,3,4].map(s=>s*1000),
 missions:[
  mission(2,'TARGET PRACTICE',500000,6,step(2,'ATTACK BUMPERS • # LEFT',jets,[308,311],8)),
  mission(3,'LAUNCH TRAINING',500000,6,step(3,'LAUNCH RAMP • # LEFT',[101],[317],3)),
  mission(4,'RE-ENTRY',500000,6,step(4,'TOP LANES • # LEFT',upper,[307],3)),
  mission(5,'SCIENCE',750000,9,step(5,'DROP TARGETS • # LEFT',drops,[303,309,315],9)),
  mission(6,'STRAY COMET',1000000,8,step(6,'RIGHT HAZARDS • # LEFT',[460,462,464],[306],3,true),
   step(6,'SHOOT HYPERSPACE',[512],[304])),
  mission(7,'BLACK HOLE',1000000,8,step(7,'LIGHT UPPER DECK LANES',[528,529,530],[316],3,true),
   step(7,'SHOOT BLACK HOLE',[514],[314])),
  mission(8,'RADIATION',1000000,8,step(8,'LEFT HAZARDS • # LEFT',[454,456,458],[313],3,true),
   step(8,'HIT A WORMHOLE',holes,[2,3,4])),
  mission(9,'BUG HUNT',750000,7,step(9,'TARGETS • # LEFT',[...drops,...spots],spotsGuide,15)),
  mission(10,'ALIEN MENACE',750000,7,step(10,'LIGHT ALL TOP LANES',upper,[307],3,true),
   step(20,'ATTACK BUMPERS • # LEFT',jets,[308,311],8)),
  mission(11,'RESCUE',750000,7,step(11,'CLEAR BOOSTER BANK',[432,433,434],[303],3,true),
   step(11,'SHOOT HYPERSPACE',[512],[304])),
  mission(12,'SATELLITE',1250000,9,step(12,'REMOTE BUMPER • # LEFT',[396],[308],3)),
  mission(13,'RECON',1250000,9,step(13,'LANES • # LEFT',lanes,laneGuide,15)),
  mission(14,'DOOMSDAY',1250000,9,step(14,'OUTLANES • # LEFT',[523,527],[301,320],3)),
  mission(15,'COSMIC PLAGUE',1750000,11,step(15,'SPINNER TICKS • # LEFT',flags,[19,20,305,312],75),
   step(21,'HIT SPACE WARP',[537],[310])),
  mission(16,'SECRET MISSION',1500000,10,
   step(16,'HIT YELLOW WORMHOLE',[342],[7,3]),
   step(22,'HIT RED WORMHOLE',[338],[5,4]),
   step(23,'HIT GREEN WORMHOLE',[340],[6,2])),
  mission(17,'TIME WARP',2000000,12,step(17,'REBOUNDS • # LEFT',[469,470,471,472],[300,322],25),
   step(24,'HYPERSPACE OR RAMP',[512,101],[55,26,304,317])),
  mission(18,'MAELSTROM',5000000,18,
   step(18,'DROP TARGETS • # LEFT',drops,[303,309,315],3),
   step(25,'SPOT TARGETS • # LEFT',spots,spotsGuide,3),
   step(26,'LANES • # LEFT',lanes,laneGuide,5),
   step(27,'SHOOT FUEL CHUTE',[536],[318]),
   step(28,'SHOOT LAUNCH RAMP',[101],[317]),
   step(29,'HIT A SPINNER',flags,[19,20,305,312]),
   step(30,'HIT A WORMHOLE',holes,[2,3,4]),
   step(31,'FINISH AT HYPERSPACE',[512],[130,304]))
 ]
}
export const outerRing=[144,52,145,51,146,50,147,49,148,48,149,47,150,46,151,45,152,44]
export const innerRing=[154,155,156,157,158,159,160,161,162]

