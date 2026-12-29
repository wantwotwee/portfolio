// World coordinates are positive upwards. Advance in 120 Hz steps, with swept landings.
export const W=450,H=800,dt=1/120
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const wrap=x=>(x%W+W)%W
export const vehicles=[
 {name:'Kancil',width:150,height:64,seats:2},
 {name:'MPV',width:201,height:76,seats:6},
 {name:'Van',width:209,height:87,seats:10},
 {name:'Bus',width:264,height:97,seats:30}
]
const bonuses=['Reach','Mist','Wings','Moon','Revive','Bloom']
const types=['bough','bough','flowers','bough','road','bough','rot','bough','leaf','sway','road','flowers','bats']
export const meters=g=>Math.floor(g.peak/9)
export const score=g=>g.points+meters(g)
export const frenzy=g=>g.rage>0||g.power==='Moon'
export function create(random=Math.random){
 const g={x:110,y:0,vx:0,vy:0,face:1,time:0,peak:0,camera:-116,combo:0,best:0,souls:0,points:0,
  branches:[],last:0,hold:.13,launch:785,roads:0,nextRoad:17,random,finished:false,
  rage:0,power:'',timer:0,revive:false,flash:0,toast:'',ttl:0,dive:null,events:[]}
 grow(g)
 return g
}
function grow(g){
 let y=g.branches.at(-1)?.y??0
 while(y<g.camera+H+600){
  const i=g.last++,r=g.random,difficulty=Math.min(1,i/75)
  if(i)y+=i<5?106:95+r()*19+difficulty*12
  let kind=types[i]
  if(!kind){
   if(i===g.nextRoad){kind='road';g.nextRoad+=5+Math.floor(r()*3)}
   else{
    const roll=r()
    kind=roll<.15?'flowers':roll<.28?'rot':roll<.4?'sway':roll<.49?'leaf':roll<.55?'bats':roll<.59?'gold':'bough'
   }
  }
  const side=i%2?1:-1
  const length=i<5?[235,228,207,219,450][i]:198+r()*55-difficulty*48
  const b={i,y,side,kind,width:length,base:length,used:false,broken:false,phase:r()*6}
  if(kind==='road'){
   const model=[1,0,2,1,3][g.roads%5]
   b.car={...vehicles[model],model,dir:g.roads%2?-1:1,age:-1,x:-300,speed:138+52*difficulty}
   b.width=W;g.roads++
  }else if(i>=6&&i%5===1)b.bonus=bonuses[Math.floor(i/5-1)%bonuses.length]
  // A short optional hazard never replaces the safe route.
  if(i>13&&!b.car&&length<204&&r()<.24)b.spark=true
  g.branches.push(b)
 }
}
export const center=b=>b.side<0?b.width*.53:W-b.width*.53
export const landable=(b,x)=>!b.broken&&(b.car||(b.side<0?x:W-x)<=b.width+7)
export function target(g){
 if(g.finished||g.dive)return null
 return g.branches.find(b=>b.car&&!b.taken&&b.car.age>=0&&g.y>=b.y-12&&b.y>g.camera+28&&g.y<b.y+290&&
  b.car.x>12&&b.car.x<W-12&&Math.abs(g.x-b.car.x)<(g.power==='Reach'?W:b.car.width*.5+56))
}
function say(g,text,sound){
 g.toast=text;g.ttl=1.08
 if(sound)g.events.push(sound)
}
export function hunt(g){
 const b=target(g)
 if(!b)return false
 const car=b.car
 b.taken=true
 g.dive={b,x:g.x,y:g.y,t:0,perfect:Math.abs(g.x-car.x)<43}
 g.hold=0;g.vx=0;g.face=g.x<car.x?1:-1
 g.ttl=0;g.events.push('swoop')
 return true
}
function collect(g,b){
 if(!b.bonus)return
 const bonus=b.bonus
 b.bonus=null
 if(bonus==='Revive')g.revive=true
 else{g.power=bonus;g.timer=bonus==='Wings'?3:7}
 say(g,({Revive:'Second life',Mist:'Midnight mist',Reach:'Ghostly reach',Moon:'Blood moon',Bloom:'Frangipani rain',Wings:'Spirit wings'})[bonus],'flower')
}
function land(g,b){
 g.y=b.y
 const fresh=!b.used
 b.used=true
 if(b.kind==='rot')b.broken=true
 if(fresh){
  g.combo++;g.best=Math.max(g.best,g.combo)
  if(g.combo%5===0)say(g,g.combo%20===0?'Blood moon frenzy':'×'+g.combo+'  Jump streak','flower')
  if(g.combo%10===0)g.points+=g.combo%20===0?300:100
 }else g.combo=0
 const flower=b.kind==='flowers'||b.kind==='gold'||g.power==='Bloom'
 g.hold=b.kind==='leaf'?.21:.085
 g.launch=785+Math.min(110,Math.floor(g.combo/5)*32)
 if(g.combo&&g.combo%20===0){g.rage=6;g.events.push('laugh')}
 if(flower||g.rage>0){
  g.launch=b.kind==='gold'?1350:g.rage?1260:1065
  if(flower&&fresh){g.points+=25;g.events.push('laugh')}
 }else if(b.kind==='leaf')g.launch=970
 if(b.kind==='bats'&&fresh&&Math.abs(g.x-center(b))<45){g.bats=1.6;g.combo=0;say(g,'Bats broke the combo');g.events.push('bats')}
 if(b.bonus)collect(g,b)
 g.landed=b
 g.events.push('jump')
}
function advanceObjects(g,delta){
 for(const b of g.branches){
  if(b.kind==='sway'){
   b.phase+=delta*2.8;b.width=b.base+34*Math.sin(b.phase)
  }
  const c=b.car
  if(!c)continue
  if(c.age<0&&g.peak>b.y-240)c.age=.46
  if(c.age>=0){
   c.age+=delta
   const a=(c.age*c.speed)%(W+c.width)
   c.x=c.dir>0?a-c.width/2:W+c.width/2-a
  }
 }
}
function dive(g){
 const d=g.dive,c=d.b.car
 d.t+=dt
 const u=Math.min(1,d.t/.34)
 g.x=d.x+(c.x-d.x)*u
 g.y=d.y+(d.b.y+c.height-d.y)*u*u+42*Math.sin(Math.PI*u)
 if(d.t<.34)return
 const n=Math.min(c.seats,(g.rage?2:1)*(g.power==='Moon'?2:1))
 g.souls+=n;g.points+=500*n+(d.perfect?250:0)
 say(g,(d.perfect?'Perfect hunt':'Hunt')+'  +'+n+(n>1?' souls':' soul'),'laugh')
 g.capture={x:g.x,y:g.y-20,age:0}
 g.x=clamp(g.x,14,W-14);g.vy=1130;g.dive=null
}
export function step(g,dir){
 if(g.finished)return
 g.time+=dt;g.ttl-=dt;g.timer-=dt;g.rage=Math.max(0,g.rage-dt);g.flash-=dt
 if(g.timer<=0)g.power=''
 if(g.bats>0)g.bats-=dt
 if(g.capture)g.capture.age+=dt
 advanceObjects(g,dt*(g.power==='Mist'?.45:1)*(g.dive?.32:1))
 if(g.dive){dive(g);return}
 if(g.hold>0){
  g.hold-=dt
  if(g.hold<=0){g.vy=g.launch;g.landed=null}
 }else{
  const old=g.y
  g.vx+=(dir*450-g.vx)*(1-Math.exp(-dt*(dir?13:17)))
  if(dir)g.face=Math.sign(dir)
  g.x=wrap(g.x+dt*g.vx)
  if(g.power==='Wings')g.vy=300
  else g.vy-=dt*(g.vy>0?1806:g.combo>=15?1590:2070)
  g.y+=g.vy*dt
  if(g.vy<0){
   for(let j=g.branches.length-1;j>=0;j--){
    const b=g.branches[j]
    if(b.y>old||b.y<g.y)continue
    if(b.spark&&(b.side<0?W-g.x:g.x)<90){
     g.combo=0;g.flash=.38;g.rage=0;g.vy=-580;say(g,'Lightning strike','fall')
    }else if(landable(b,g.x)){land(g,b);break}
   }
  }
 }
 g.peak=Math.max(g.peak,g.y)
 const drift=g.time<3?0:Math.min(89,24+g.time*.64)
 g.camera+=Math.max(drift*dt,(g.y-352-g.camera)*(1-Math.exp(-7*dt)))
 if(g.y<g.camera-30||g.camera>g.peak+10){
  if(!g.revive){g.finished=true;g.events.push('fall');return}
  g.revive=false;g.combo=0;g.hold=0;g.y=g.camera+40;g.vy=1380;g.peak=Math.max(g.peak,g.y);say(g,'Second life','flower')
 }
 while(g.branches[0].y<g.camera-265)g.branches.shift()
 grow(g)
}
