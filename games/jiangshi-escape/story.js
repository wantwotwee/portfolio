import {create,enemy,dt,tick,head,eye,clamp} from './combat.mjs'

const scenes=[
 [0,'The restless dead','In Chinese folklore, a Jiangshi is a corpse that hops after the living to drain their life force.'],
 [5.3,'The yellow seal','Throw a Taoist talisman at its forehead to turn it to ash.'],
 [9.4,'The temple','Only the temple’s protective seals can keep them out. Run 500 metres to safety. One touch is fatal.']
]
const duration=14.8
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}

// A separate simulation keeps the opening free of player input and scoring.
export function opening(world,tone){
 const film=document.querySelector('#film'),caption=document.querySelector('#caption')
 const stamp=document.querySelector('#stamp'),progress=document.querySelector('#progress')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const g=create(()=>.5),corpse=enemy(g,0,8.25)
 g.next=Infinity
 world.props(g)
 film.hidden=false
 let t=0,part=-1,previous=performance.now()
 function frame(now){
  const before=t
  if(!document.hidden)t+=clamp((now-previous)/1000,0,.1)
  previous=now
  if(document.hidden)return false
  if(t>=duration)return true
  const index=t<5.3?0:t<9.4?1:2
  const [start,title,line]=scenes[index]
  const elapsed=t-start,end=scenes[index+1]?.[0]??duration
  if(index!==part){
   part=index
   stamp.textContent='0'+(index+1)+' / '+title
   caption.textContent=line
   if(index===0)tone(113,49,4,.09)
   if(index===1)tone(294,147,2.3,.052)
   if(index===2)for(const f of [209,418,838,1267])tone(f,f*.998,4.4,.064)
  }
  const fade=ease(Math.min(elapsed,end-t)/.39)
  film.style.setProperty('--veil',1-fade)
  caption.style.opacity=stamp.style.opacity=fade
  progress.style.transform='scaleX('+t/duration+')'
  if(index===0){
   // Four hops toward a low camera, then cut to the player's eye line.
   while(g.time+dt<=Math.min(4.1,t))tick(g,{})
   for(const ev of g.events)if(ev.type==='hop')tone(143,34,.33,.16,0,'triangle')
   g.events.length=0
   if(still){corpse.z=3.6;corpse.y=corpse.air=corpse.landed=0;corpse.wait=1}
   g.cameraY=still?1:.65+.47*ease(t/5)
   g.pitch=still?0:.09-.17*ease(t/5)
  }else if(index===1){
   g.time=t;g.cameraY=eye;g.pitch=-.045
   corpse.z=still?3.6:3.6-.86*ease(elapsed/3)
   corpse.y=corpse.air=corpse.landed=0;corpse.wait=1
   const impact=start+2.65
   if(before<impact-.95&&t>=impact-.95)tone(990,110,.85,.05,0,'triangle')
   if(t<impact){
    const d=.65+(corpse.z-.79)*ease((elapsed-1.45)/1.2)
    if(!still)g.shots=[{x:0,z:0,dx:0,dz:1,d,pitch:(head(corpse)-eye)/corpse.z,age:elapsed*.16,casting:true}]
   }else{
    g.shots=[]
    if(before<impact){
     if(!still)world.burn({type:'burn',x:0,z:corpse.z,y:head(corpse)},t)
     tone(1250,85,.38,.08,0,'triangle');tone(690,660,.8,.05)
    }
    corpse.dead=Math.max(0,.73-(t-impact)*.72)
    if(!corpse.dead||still)g.enemies=[]
   }
  }else{
   g.time=t;g.enemies=[];g.shots=[]
   const move=still?.65:ease(elapsed/5.4)
   g.z=491+4*move;g.cameraY=1.1+.42*move;g.pitch=.15+.11*move
  }
  world.draw(g)
  return false
 }
 return frame
}
