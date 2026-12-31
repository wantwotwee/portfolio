import {dressPlan} from './layout.mjs'
export const levels=[
 {name:'Kampung House',target:500,limit:75,cols:2,rows:2,props:['sofa','table','table','shelf']},
 {name:'Office After Hours',target:950,limit:90,cols:3,rows:2,props:['desk','shelf','desk','desk','table','desk']},
 {name:'Midnight Mall',target:1600,limit:110,cols:4,rows:3,props:['shop','plant','shop','shop','shop','carousel','bench','shop','bench','shop','plant','shop']}
]
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const sizes={sofa:[3,1.6],table:[2.7,1.55],shelf:[1.35,3],desk:[3,1.55],shop:[2.9,1.7],plant:[1.6,2.8],carousel:[3,3],bench:[3,1.3]}
export function create(level=0,random=Math.random){
 const l=levels[level],w=l.cols*5+2,h=l.rows*5+2
 const g={...l,w,h,level,random,time:0,money:0,alert:0,dash:null,player:{x:1,z:h-1,a:Math.PI},guards:[],blocks:[],loot:[],events:[],result:''}
 function item(x,z,value,kind='cash',height=0){g.loot.push({x,z,value,kind,height})}
 l.props.forEach((kind,i)=>{
  const x=3.5+i%l.cols*5,z=3.5+Math.floor(i/l.cols)*5,[width,depth]=sizes[kind]
  g.blocks.push({kind,x,z,w:width,d:depth})
  if(['table','desk','shop'].includes(kind))item(x+.55,z+depth/2-.23,kind==='shop'?200:150,'gem',.91)
  else item(x-width/2-.6,z,100,'coins')
 })
 item(2.55,h-1,50)
 for(let i=0;i<l.cols;i++)item(3.5+5*i,1,100,'coins')
 for(let j=0;j<l.rows;j++)item(w-1,3.5+5*j,75)
 if(level)for(let j=1;j<l.rows;j++)for(let i=0;i<l.cols;i++)item(3.5+5*i,1+5*j,75)
 dressPlan(g,item)
 function patrol(x,z,r,b,cat=false,offset=0,reverse=false){
  const points=[[x,z],[r,z],[r,b],[x,b]].map(([a,c])=>({x:1+5*a,z:1+5*c}))
  if(reverse)points.reverse()
  const p=points[offset],next=points[(offset+1)%4]
  g.guards.push({...p,points,index:(offset+1)%4,cat,a:Math.atan2(next.x-p.x,next.z-p.z),
   range:cat?3.35:4.15+level*.32,angle:cat?.82:.6,speed:(cat?1.42:1.04)+level*.16,
   wait:0,turn:(level?2.8:4.7)+random()*4,look:0})
 }
 patrol(0,0,2,1)
 patrol(1,1,2,2,true,1)
 if(level===1){patrol(3,0,4,2,true,1);patrol(2,0,3,2,false,2,true);patrol(0,0,1,2,false,2,true);patrol(1,0,3,1,false,2)}
 if(level===2){
  patrol(2,0,4,1,false,2);patrol(0,1,1,3,false,1);patrol(3,1,4,3,false,2)
  patrol(1,2,3,3,false,1,true);patrol(2,1,4,2,true,0,true);patrol(1,0,3,2,false,3)
  patrol(0,0,4,3,false,2,true);patrol(2,0,3,3,false,0)
 }
 return g
}
// First intersection of a ray with the room border or an axis-aligned obstacle.
export function ray(g,p,dx,dz,max){
 const ix=1/(dx||1e-9),iz=1/(dz||1e-9)
 let d=Math.min(max,((dx>=0?g.w:0)-p.x)*ix,((dz>=0?g.h:0)-p.z)*iz)
 for(const b of g.blocks){
  const x=(b.x-p.x)*ix,z=(b.z-p.z)*iz,w=b.w/2*Math.abs(ix),h=b.d/2*Math.abs(iz)
  const near=Math.max(x-w,z-h)
  if(near>=0&&near<d&&near<=Math.min(x+w,z+h))d=near
 }
 return d
}
export function sees(g,n){
 const p=g.player,dx=p.x-n.x,dz=p.z-n.z,d=Math.hypot(dx,dz)
 if(d<.49)return true
 return d<=n.range&&dx*Math.sin(n.a)+dz*Math.cos(n.a)>=Math.cos(n.angle)*d&&ray(g,n,dx/d,dz/d,d)>=d
}
export const dashDuration=.26,dashCooldown=1.5,dashDistance=2.4
export function dash(g,dx=0,dz=0){
 if(g.result||(g.dash&&g.time-g.dash.start<dashCooldown))return false
 const p=g.player
 if(Math.hypot(dx,dz)>.08)p.a=Math.atan2(dx,dz)
 g.dash={start:g.time,x:p.x,z:p.z,dx:Math.sin(p.a),dz:Math.cos(p.a),stopped:false}
 return true
}
function moveGuard(g,n,dt){
 n.walk=false
 if(n.look>0){n.look-=dt;if(n.look<=0)n.a+=Math.PI;return}
 if(n.wait>0){n.wait-=dt;return}
 n.turn-=dt
 if(n.turn<=0){n.turn=3+g.random()*5;n.look=.75;n.a+=Math.PI;return}
 const goal=n.points[n.index],d=distance(n,goal)
 n.a=Math.atan2(goal.x-n.x,goal.z-n.z)
 const step=Math.min(d,n.speed*dt)
 n.x+=step*Math.sin(n.a);n.z+=step*Math.cos(n.a);n.walk=true
 if(d<=step){n.index=(n.index+1)%4;n.wait=.4+g.random()*.7}
}
function blocked(g,x,z){
 return g.blocks.some(b=>Math.abs(x-b.x)<b.w/2+.29&&Math.abs(z-b.z)<b.d/2+.29)||
  g.guards.some(n=>Math.hypot(n.x-x,n.z-z)<.47)
}
export const score=g=>g.money+Math.ceil(Math.max(0,g.limit-g.time)*20)
export function tick(g,dt,dx,dz){
 // Short steps keep loot, patrol detection and thin barriers active throughout a slide.
 while(dt>0&&!g.result){
  const step=Math.min(dt,1/60)
  move(g,step,dx,dz)
  dt-=step
 }
}
function move(g,dt,dx,dz){
 const p=g.player,d=g.dash,age=d?g.time-d.start:Infinity
 g.time+=dt
 if(g.time>=g.limit){g.result='Time’s up';return}
 if(age<dashDuration&&!d.stopped){
  const u=age/dashDuration,v=Math.min(1,(age+dt)/dashDuration)
  const step=dashDistance*(v-u)*(2-u-v)
  const x=p.x+d.dx*step,z=p.z+d.dz*step
  if(x<.38||z<.38||x>g.w-.38||z>g.h-.38||blocked(g,x,z))d.stopped=true
  else {p.x=x;p.z=z}
  p.walk=false
 }else{
  const speed=dt*3.5/Math.max(1,Math.hypot(dx,dz))
  const x=clamp(p.x+dx*speed,.38,g.w-.38),z=clamp(p.z+dz*speed,.38,g.h-.38)
  if(!blocked(g,x,p.z))p.x=x
  if(!blocked(g,p.x,z))p.z=z
  p.walk=!!(dx||dz)
  if(p.walk)p.a=Math.atan2(dx,dz)
 }
 let seen=false
 for(const n of g.guards){
  moveGuard(g,n,dt)
  n.seeing=sees(g,n)
  if(n.seeing)seen=true
 }
 g.seen=seen
 g.alert=clamp(g.alert+dt*(seen?1.05+g.level*.12:-.75),0,1)
 if(g.alert>=1){g.result='Spotted!';return}
 for(const o of g.loot){
  if(o.taken||distance(p,o)>(o.height?.98:.73))continue
  o.taken=true;g.money+=o.value;g.events.push(o.value)
 }
 if(g.money>=g.target)g.result='Heist complete'
}
