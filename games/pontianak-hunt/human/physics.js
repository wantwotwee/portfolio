// Metres, seconds and radians. Track curvature is signed, positive to the right.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const turns=[]
let start=105
for(let i=0;i<48;i++){
 const dir=[1,-1,1,1,-1,-1,1,-1][i%8]
 const length=[70,78,64,80,62,74][i%6]
 const strength=[.011,.012,.014,.009,.016,.013][i%6]
 turns.push({start,end:start+length,length,dir,strength})
 start+=length+[68,87,60,75,66][i%5]
}
export function curve(s,b){
 if(!b||s<b.start||s>b.end)return 0
 return b.dir*b.strength*Math.min(1,(s-b.start)/13,(b.end-s)/13)
}
export const duration=90
// Each hazard occupies a straight with a clear run before the next drift.
const hazards=[{s:68,type:'deer',side:-1}]
for(let i=0;i<turns.length-1;i++){
 if(i%3===1)continue
 const index=hazards.length
 hazards.push({s:turns[i].end+Math.floor((turns[i+1].start-turns[i].end)*.64),
  type:['deer','hole','log'][index%3],side:[-1,1,-1,1,-1,1][index%6]})
}
export function create(){
 return {s:0,x:-1.35,speed:14,steer:0,path:0,slip:0,roll:0,turn:0,time:duration,
  score:0,combo:0,perfect:0,drifts:0,slide:null,held:false,off:false,impact:0,
  message:'',ttl:0,boost:0,used:-1,hazard:0,crossing:0,dodges:0,hits:0,
  passengers:6,threat:.24,attack:0,flash:0,taken:0,caught:false,repels:0}
}
function alert(g,text,duration=1.25){g.message=text;g.ttl=duration}
export function obstacle(g){
 const o=hazards[g.hazard]
 const x=o.side*(o.type==='deer'?Math.max(-6,5-g.crossing*2):o.type==='log'?2.64:1.5)
 return {...o,x,d:o.s-g.s}
}
export const canFlash=g=>g.attack>0&&g.attack<=1.65
function repel(g){
 g.attack=0;g.threat=.28;g.repels++;g.score+=750;g.flash=.55
 alert(g,'Driven back  +750')
}
export function headlights(g){
 if(canFlash(g))repel(g)
}
function pursuit(g,dt){
 g.flash=Math.max(0,g.flash-dt);g.taken=Math.max(0,g.taken-dt)
 const o=obstacle(g)
 if(o.type==='deer'&&o.d<64)g.crossing+=dt
 if(o.d<=3){
  const hit=o.type==='log'?g.x*o.side>-.75:Math.abs(g.x-o.x)<(o.type==='deer'?1.48:1.56)
  if(hit){
   g.impact=.58;g.hits++;g.speed*=o.type==='hole'?.74:.55
   g.threat+=.23;g.combo=0;g.boost=0
   if(g.slide)g.slide.dirty=true
   g.score=Math.max(0,g.score-200)
   alert(g,({hole:'Pothole',deer:'Emergency stop',log:'Fallen tree'})[o.type]+'  −200')
  }else if(!g.off){
   g.score+=150;g.dodges++;g.threat-=.095
   alert(g,'Clean pass  +150',.88)
   if(g.attack)repel(g)
  }
  g.hazard++;g.crossing=0
 }
 if(g.attack){
  g.attack=Math.max(0,g.attack-dt)
  if(!g.attack){
   g.threat=.36;g.taken=1.65;g.combo=0
   if(!g.passengers){g.caught=true;g.time=0;return}
   g.passengers--;g.score=Math.max(0,g.score-500)
   alert(g,g.passengers?'Passenger taken  −500':'You’re next',1.6)
  }
 }else{
  g.threat=clamp(g.threat+dt*(.051+.014*(1-g.time/duration)+(g.speed<12?.034:0)),.1,1)
  if(g.threat>=1)g.attack=3.25
 }
}
function settle(g,b){
 const slide=g.slide
 g.slide=null
 const exit=Math.abs(g.s-b.end)
 const coverage=slide.cover/b.length
 if(g.speed<9||coverage<.38||slide.dirty||exit>30){
  g.combo=0
  alert(g,slide.dirty||g.speed<9?'Drift lost':g.s<b.end?'Released early':'Released late')
  return
 }
 const perfect=slide.error<10&&exit<10&&coverage>.72&&Math.abs(g.x)<3.55
 const great=slide.error<19&&exit<19&&coverage>.57
 const base=perfect?500:great?300:150
 g.combo=Math.min(g.combo+1,5)
 g.score+=base*g.combo;g.drifts++
 g.threat-=perfect?.31:great?.22:.13
 if(perfect){g.perfect++;g.boost=1.45}
 alert(g,(perfect?'Perfect':great?'Great':'Good')+' drift  +'+base*g.combo,1.65)
 if(g.attack)repel(g)
}
export function step(g,input,dt){
 if(!g.time)return
 const b=turns[g.turn],k=curve(g.s,b),remaining=b.start-g.s
 g.ttl-=dt;g.time=Math.max(0,g.time-dt)
 g.impact=Math.max(0,g.impact-dt);g.boost=Math.max(0,g.boost-dt)
 const smooth=(from,to,rate)=>from+(to-from)*(1-Math.exp(-rate*dt))
 const dir=input.dir
 g.steer=smooth(g.steer,dir,dir?8:11)
 if(input.drift&&!g.held&&!g.slide&&g.used!==g.turn){
  if(g.speed<12)alert(g,'Build speed',.65)
  else if(remaining>18)alert(g,'Too early',.7)
  else if(remaining< -b.length*.47)alert(g,'Too late',.65)
  else if((dir||g.steer)*b.dir<.2)alert(g,'Steer into the bend',.65)
  else{
   g.slide={error:Math.abs(remaining),cover:0,dirty:false}
   g.used=g.turn;g.ttl=0
  }
 }
 g.held=input.drift
 if(g.slide&&(!input.drift||g.s>b.end+30||g.speed<9))settle(g,b)
 const drift=!!g.slide
 // Arcade steering assist damps residual yaw on straight sections. A slide rotates
 // the chassis faster than the velocity vector, with rear traction returning on exit.
 const target=(input.brake?6:input.gas?29:22)+(g.boost?5:0)-(drift?1.3:0)
 g.speed=smooth(g.speed,target,input.brake?1.45:g.boost?1.6:.75)
 const steerDemand=k*g.speed*g.speed/6.5
 // Excess cornering load pushes the slide outwards. Lift before tighter bends.
 const overload=Math.max(0,Math.abs(k)*g.speed*g.speed-7.4)
 const lateralTarget=drift?
  .112*(g.steer-.64*b.dir)-.014*g.x-b.dir*overload*.022:
  .145*(g.steer-clamp(steerDemand,-1.3,1.3))-.009*g.x
 g.path=smooth(g.path,lateralTarget,drift?3.1:5.4)
 g.slip=smooth(g.slip,drift?b.dir*(.14+.085*g.steer*b.dir):0,drift?5:4.5)
 g.roll=smooth(g.roll,.023*g.steer+g.slip*.13,5)
 g.x+=Math.sin(g.path)*g.speed*dt
 g.s+=Math.cos(g.path)*g.speed*dt
 const gravel=Math.abs(g.x)>4.25
 if(gravel){
  g.speed*=Math.exp(-.86*dt)
  if(!g.off){
   g.score=Math.max(0,g.score-100);g.combo=0;g.impact=.42;g.threat+=.17
   if(g.slide)g.slide.dirty=true
   alert(g,'Shoulder  −100')
  }
  if(Math.abs(g.x)>4.8){g.x=Math.sign(g.x)*4.78;g.path=-Math.sign(g.x)*.105}
 }else if(g.slide&&g.s>=b.start&&g.s<=b.end&&g.speed>=12&&g.steer*b.dir>-.3){
  g.slide.cover+=dt*g.speed
 }
 if(gravel||Math.abs(g.x)<3.8)g.off=gravel
 if(g.s>b.end+30&&!g.slide){
  if(g.used!==g.turn)g.combo=0
  g.turn++
 }
 pursuit(g,dt)
 if(!g.time&&!g.caught){
  if(g.slide)settle(g,b)
  g.score+=1000*g.passengers
 }
}
