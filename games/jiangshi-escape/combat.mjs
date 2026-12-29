// Coordinates are metres. Forward is +z in the simulation and -Z in Three.js.
export const length=500,eye=1.62,dt=1/120,capacity=10
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const height=e=>e.kind===2?2.6:1.96
// Both the collision target and the skeleton use the same knee compression.
export function crouch(e){
 if(e.air||e.stun>0)return 0
 const load=clamp(1-e.wait/.18,0,1)
 const impact=e.landed?clamp(1-e.landed/.17,0,1):0
 return .082*Math.sin(Math.PI*load)*load*1.65+.104*Math.sin(Math.PI*impact)*(1-impact)*1.65
}
export const head=e=>e.y+height(e)*(.888-crouch(e)/1.96)
export const zones=['Old Village','Abandoned Market','Lantern Alley','Funeral Street','Temple Gates']
export const district=z=>clamp(Math.floor(z/100),0,zones.length-1)
// Street furniture and physics share the same footprint and height in metres.
const sizes={cart:[1.45,2.5,1.34],jar:[1.04,1.04,1.15],produce:[1.42,2.1,1.06],
 drum:[1.28,1.28,1.32],coffin:[1.08,2.4,.92],shrine:[1,1,1.8],censer:[1.42,1.42,1.26]}
const layouts=[
 ['cart','jar','jar','cart','jar'],['produce','cart','produce','jar','produce'],
 ['drum','jar','drum','cart','drum'],['coffin','shrine','coffin','coffin','shrine'],
 ['censer','shrine','censer','shrine','censer']
]
export function create(random=Math.random){
 const props=[]
 for(const [stage,items] of layouts.entries())for(const [i,type] of items.entries()){
  const [w,d,h]=sizes[type]
  const x=stage===0&&i===0?3.35:1.65+random()*1.27
  props.push({x:(i%2?1:-1)*x,z:stage*100+7+i*19,w,d,h,type})
 }
 return {x:0,z:0,vx:0,vz:0,yaw:0,pitch:.022,turn:0,time:0,peak:0,step:0,travel:0,ammo:capacity,reload:0,
  cooldown:0,bell:0,charge:3,shots:[],enemies:[],events:[],props,kills:0,thrown:0,hits:0,stamina:1,
  next:2,wave:0,boss:false,cleared:false,result:'',random}
}
export function enemy(g,x,z,kind=0,style='normal'){
 const e={x,z,y:0,facing:Math.atan2(g.x-x,z-g.z),landed:0,kind,style,hp:kind===2?3:1,wait:.55,air:0,stun:0,dead:0,dx:0,dz:0}
 g.enemies.push(e);return e
}
function spawn(g){
 if(g.wave===0)enemy(g,0,15)
 else{
  const rank=district(g.peak),wave=g.wave,r=g.random
  const count=1+(rank>0&&wave%3!==0?1:0)+(rank>=3&&wave%2?1:0)
  const side=wave%2?1:-1
  for(let i=0;i<count;i++){
   let x=side*(r()*2+.1),z=g.z+13+r()*5,style='normal'
   if(i===1||(wave%4===1&&i===0)){x=(i?-side:side)*3.54;z=g.z+7+r()*4}
   if((i===1&&wave%3===2)||i===2){z=g.z-5-r()*2;style='stalker';x=side*(r()*2)}
   else if(rank>1&&wave%4===2&&i===0)style='leaper'
   const e=enemy(g,x,Math.min(491,z),rank&&r()<.24+rank*.088?1:0,style)
   e.wait=.3+i*.41
  }
 }
 g.wave++;g.next=g.peak+(g.wave===1?20:25-g.peak*.022+g.random()*4)
}
export function reload(g){
 if(!g.result&&!g.reload&&g.ammo<capacity){g.reload=1.18;g.events.push({type:'reload'})}
}
export function bell(g){
 if(g.result||g.charge<3||g.bell>0)return
 g.charge=0;g.bell=3;g.events.push({type:'bell'})
}
export function turn(g){if(!g.turn&&!g.result)g.turn=Math.PI}
export function fire(g,touch=false){
 if(g.result||g.cooldown>0||g.reload>0||g.turn)return false
 if(!g.ammo){reload(g);return false}
 const dx=Math.sin(g.yaw),dz=Math.cos(g.yaw)
 const shot={x:g.x,z:g.z,dx,dz,pitch:Math.tan(g.pitch),age:0,d:0,touch}
 g.shots.push(shot);g.ammo--;g.thrown++;g.cooldown=.315
 g.events.push({type:'throw'})
 return true
}
function collide(g,o,r){
 for(const b of g.props){
  if(Math.abs(o.z-b.z)>2.1)continue
  const a=b.w/2+r-Math.abs(o.x-b.x),c=b.d/2+r-Math.abs(o.z-b.z)
  if(a<=0||c<=0)continue
  if(a<c)o.x+=a*(o.x<b.x?-1:1)
  else o.z+=c*(o.z<b.z?-1:1)
 }
 // Keep the outer curb clear of stalls and temple columns.
 const edge=(o.z<95?4.36:3.88)-r
 o.x=clamp(o.x,-edge,edge)
}
function strike(g,e,isHead){
 g.hits++
 const y=isHead?head(e):e.y+1.1
 if(isHead)e.hp--
 if(e.hp===0){
  e.dead=.73;g.kills++;g.charge=Math.min(3,g.charge+1)
  if(e.kind===2)g.cleared=true
 }else{
  e.stun=isHead?1.02:.74
  e.wait=.14;e.air=0
 }
 g.events.push({type:e.dead?'burn':isHead?'seal':'stun',x:e.x,z:e.z,y})
}
function flight(g,s){
 // Sweep the full path travelled this tick, so a fast throw cannot skip a target.
 const from=s.d,to=from+dt*52
 s.d=to;s.age+=dt
 let first=Infinity,victim=null,isHead=false
 for(const e of g.enemies){
  if(e.dead)continue
  const x=e.x-s.x,z=e.z-s.z,d=x*s.dx+z*s.dz
  if(d<Math.max(0,from-.09)||d>to||d>=first)continue
  const offset=Math.abs(x*s.dz-z*s.dx),y=eye+s.pitch*d
  const forgiveness=Math.min(.16,d*(s.touch?.017:.007))
  const aim=Math.hypot(offset,(y-head(e))*.9)<(e.kind===2?.235:.175)+forgiveness
  if(aim||(offset<height(e)*.174&&y>e.y&&y<e.y+height(e)*.82)){
   first=d;victim=e;isHead=aim
  }
 }
 const d=Math.min(first,to),x=s.x+s.dx*d,z=s.z+s.dz*d,y=eye+s.pitch*d
 if(y<0||Math.abs(x)>4.86||g.props.some(b=>Math.abs(b.x-x)<b.w/2&&Math.abs(b.z-z)<b.d/2&&y<b.h))return false
 if(victim){strike(g,victim,isHead);return false}
 return to<42
}
function hop(g,e){
 if(e.dead){e.dead=Math.max(0,e.dead-dt);return}
 if(g.bell>0)return
 const x=g.x-e.x,z=g.z-e.z,d=Math.hypot(x,z)
 e.landed=Math.max(0,e.landed-dt)
 const turnRate=(e.air?1.5:9)*dt
 e.facing+=clamp(angle(Math.atan2(x,-z)-e.facing),-turnRate,turnRate)
 if(e.stun>0){e.stun-=dt;e.y=Math.max(0,e.y-2.2*dt);return}
 if(d<(e.kind===2?1:.73)){g.result='Caught';g.killer=e;return}
 if(e.wait>0){e.wait-=dt;return}
 if(!e.air){
  e.duration=e.style==='leaper'?.68:e.kind===1?.42:.54
  const leap=Math.min(d,e.style==='leaper'?3.65:e.kind===2?1.12:e.style==='stalker'?3.21:e.kind===1?1.85:1.41)
  e.dx=x/d*leap;e.dz=z/d*leap
  // Slide around the near end of a cart instead of hopping through its load.
  for(const b of g.props){
   const reach=b.w/2+.38
   if(Math.abs(e.z-b.z)>b.d/2+leap+.25||Math.abs(e.x-b.x)>reach)continue
   if((b.z-e.z)*e.dz>0&&Math.abs(e.z-b.z)>=b.d/2){
    e.dx=clamp(b.x-Math.sign(b.x)*(reach+.14)-e.x,-leap,leap)
    e.dz*=.35
   }
  }
 }
 const delta=dt/e.duration
 e.x+=e.dx*Math.min(delta,1-e.air);e.z+=e.dz*Math.min(delta,1-e.air)
 e.air=Math.min(1,e.air+delta);e.y=4*e.air*(1-e.air)*(e.style==='leaper'?.99:.39)
 collide(g,e,.32)
 if(e.air>=1){
  e.air=0;e.landed=.17;e.wait=e.kind===1?.23:.4
  g.events.push({type:'hop',x:e.x,z:e.z})
 }
}
export function tick(g,input){
 if(g.result)return
 g.time+=dt
 for(const k of ['cooldown','bell','reload']){
  if(g[k]<=0)continue
  g[k]=Math.max(0,g[k]-dt)
  if(!g[k]&&k==='reload'){g.ammo=capacity;g.events.push({type:'ready'})}
 }
 if(!g.ammo&&!g.cooldown)reload(g)
 if(g.turn){const a=Math.min(g.turn,dt*18);g.yaw+=a;g.turn-=a}
 g.yaw=angle(g.yaw+dt*(input.yaw||0));g.pitch=clamp(g.pitch+dt*(input.pitch||0),-.98,.98)
 const a=input.right||0,b=input.forward||0,n=Math.max(1,Math.hypot(a,b))
 const run=input.run&&b>0&&g.stamina>0&&!g.exhausted
 g.stamina=clamp(g.stamina+dt*(run?-.29:.17),0,1)
 if(!g.stamina)g.exhausted=true
 if(g.stamina>.23)g.exhausted=false
 const v=(run?6.5:3.85)/n,cos=Math.cos(g.yaw),sin=Math.sin(g.yaw)
 const blend=1-Math.exp(-dt*(a||b?18:26))
 g.vx+=(v*(cos*a+sin*b)-g.vx)*blend
 g.vz+=(v*(cos*b-sin*a)-g.vz)*blend
 const ox=g.x,oz=g.z
 g.x+=g.vx*dt;g.z+=g.vz*dt;collide(g,g,.28)
 g.z=clamp(g.z,-2,g.cleared?length:496)
 g.travel+=Math.hypot(g.x-ox,g.z-oz)
 if(g.travel>g.step+1.65){g.step=g.travel;g.events.push({type:'step'})}
 g.peak=Math.max(g.peak,g.z)
 if(g.peak>=g.next&&g.peak<473)spawn(g)
 if(!g.boss&&g.peak>=477){enemy(g,0,495,2);g.boss=true;g.events.push({type:'ancient'})}
 if(input.fire)fire(g,input.touch)
 g.shots=g.shots.filter(s=>flight(g,s))
 for(const e of g.enemies)hop(g,e)
 g.enemies=g.enemies.filter(e=>(e.hp||e.dead)&&(e.kind===2||Math.abs(g.z-e.z)<46))
 if(g.z>=length)g.result='Escaped'
}
