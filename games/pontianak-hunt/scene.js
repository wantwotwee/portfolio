import * as T from './three.js'
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.1,155)
const loader=new T.TextureLoader()
const plane=new T.PlaneGeometry()
const [night,tree,ghost,limbs,mpv,sheet,pounce]=await Promise.all(['night.webp','tree.webp','spirit.webp','limbs.webp','car.svg','launch.webp','pounce.webp'].map(async name=>{
 const map=await loader.loadAsync(name)
 map.colorSpace=T.SRGBColorSpace
 return map
}))
function sprite(map,w,h,parent=scene,extra={}){
 const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,...extra}))
 mesh.material.forceSinglePass=true
 mesh.scale.set(w,h,1)
 parent.add(mesh)
 return mesh
}
function texture(size,draw){
 const el=document.createElement('canvas')
 el.width=el.height=size
 draw(el.getContext('2d'),size)
 const t=new T.CanvasTexture(el)
 t.colorSpace=T.SRGBColorSpace
 return t
}
const glow=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.26,'#ffffff87');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const sky=sprite(night,1,1)
sky.renderOrder=-5
sky.material.fog=false
scene.fog=new T.Fog(0x355f7d,18,78)
const asphalt=texture(1024,(c,n)=>{
 c.fillStyle='#122233';c.fillRect(0,0,n,n)
 for(let i=0;i<75000;i++){
  const x=Math.random()*n,y=Math.random()*n
  const shine=Math.pow(Math.sin(x*.019+Math.sin(y*.025)*.24),10)
  c.fillStyle=Math.random()<.35?'#030d1988':'rgba(149,198,230,'+Math.random()*(.095+shine*.31)+')'
  c.fillRect(x,y,Math.random()*24,Math.random()*4)
 }
 c.fillStyle='#abcdde95'
 for(const x of [115,901])c.fillRect(x,0,8,n)
 for(let i=0;i<3;i++)c.fillRect(507,i*n/3,10,155)
 for(let i=0;i<24000;i++){
  c.fillStyle='#03111c4f';c.fillRect(Math.random()*n,Math.random()*n,6,2)
 }
 const shade=c.createLinearGradient(0,0,n,0)
 for(const [p,s] of [[0,'#081c17'],[.09,'#03191ddd'],[.28,'#0000'],[.72,'#0000'],[.91,'#03191ddd'],[1,'#081c17']])shade.addColorStop(p,s)
 c.fillStyle=shade;c.fillRect(0,0,n,n)
})
asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.y=6;asphalt.anisotropy=4
// Project the painted verge onto the shoulders, keeping it aligned with the lane.
const ground=sprite(night,240,130,scene,{color:0xabcadd})
ground.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
 float side=(vMapUv.x-.5)*240.;
 float depth=max(130.*vMapUv.y,1.);
 float v=clamp(5.1/depth,.008,.46);
 float u=sign(side)*min(.49,(.65+max(0.,abs(side)-5.)*.088)*v);
 diffuseColor*=texture2D(map,vec2(.5+u,.53-v));
 `).replace('#include <opaque_fragment>', 'diffuseColor.a*=1.0-smoothstep(43.0,92.0,vFogDepth);\n#include <opaque_fragment>')
}
ground.rotation.x=-Math.PI/2;ground.position.set(0,-.05,-65);ground.renderOrder=-4.5
const road=sprite(asphalt,13,108)
road.rotation.x=-Math.PI/2;road.position.set(0,0,-54);road.renderOrder=-4
road.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a*=1.0-smoothstep(40.0,90.0,vFogDepth);\n#include <opaque_fragment>')
}
const trees=Array.from({length:26},(_,i)=>{
 const s=i%2?1:-1,w=13+Math.random()*7
 const mesh=sprite(tree,-s*w,w*(.91+Math.random()*.3))
 mesh.material.color.setScalar(.32+Math.random()*.38)
 mesh.position.set(s*(4.28+w*.245),mesh.scale.y*.43,0)
 mesh.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a*=smoothstep(0.05,0.12,vMapUv.y)*smoothstep(0.,.07,vMapUv.x);')
 }
 return mesh
})
const car=new T.Group();scene.add(car)
sprite(mpv,2.8,2.1,car).position.y=1.05
for(const s of [-1,1]){
 const lamp=sprite(glow,1.5,1.2,car,{color:0xff1710,blending:T.AdditiveBlending})
 lamp.position.set(s*.87,1.08,.05)
 const reflection=sprite(glow,.65,6,car,{color:0xff1a17,blending:T.AdditiveBlending,opacity:.7})
 reflection.position.set(s*.87,.02,2);reflection.rotation.x=-Math.PI/2
}
const soul=texture(256,c=>{
 c.shadowColor='#a6eeff';c.shadowBlur=17;c.fillStyle=c.strokeStyle='#ddf9ff'
 c.beginPath();c.arc(128,42,19,0,7);c.fill()
 c.lineWidth=16;c.lineCap='round';c.lineJoin='round'
 for(const s of [-1,1]){
  c.beginPath();c.moveTo(128,80);c.lineTo(128+s*36,89);c.lineTo(128+s*61,61);c.stroke()
  c.beginPath();c.moveTo(128+s*10,137);c.lineTo(128+s*22,178);c.lineTo(128+s*12,224);c.stroke()
 }
 c.fillRect(106,69,44,78)
})
const passenger=sprite(soul,2.5,2.5)
passenger.renderOrder=3
const spirit=sprite(ghost,3.25,3.25)
spirit.renderOrder=4
const flowers=limbs.clone(),thorns=limbs.clone()
flowers.repeat.y=thorns.repeat.y=.49
flowers.offset.y=.51
const gates=Array.from({length:4},()=>[sprite(thorns,1,1),sprite(flowers,1,1)])
const motes=Array.from({length:14},()=>sprite(glow,.22,.22,scene,{color:0xffcf54,blending:T.AdditiveBlending}))
// The four poses share the same foot line, adjusted for the artwork's padding.
const poses=Array.from({length:4},(_,i)=>{
 const map=sheet.clone()
 map.repeat.set(.5,.5);map.offset.set(i%2*.5,i<2?.5:0)
 return map
})
const perch=sprite(flowers,1,1)
perch.renderOrder=3
const souls=Array.from({length:6},()=>sprite(soul,1.3,1.3,scene,{color:0xffebbe}))
const smooth=(a,b,v)=>{
 const p=Math.min(1,Math.max(0,(v-a)/(b-a)))
 return p*p*(3-2*p)
}
let portrait,F
function resize(){
 const a=innerWidth/innerHeight
 portrait=a<1
 F=Math.min(1.05,a*1.32)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(2200000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=a;camera.fov=360/Math.PI*Math.atan(.5/F)
 camera.setViewOffset(innerWidth,innerHeight,0,.205*innerHeight,innerWidth,innerHeight)
 camera.updateProjectionMatrix()
 const width=Math.max(a,1.78*1.45)*132/F
 sky.scale.set(width,width/1.78,1)
 sky.position.set(0,7,-132)
}
addEventListener('resize',resize);resize()
const hint=document.getElementById('hunt')
const anchor=spirit.position.clone()
const wash=document.querySelector('#wash')
export function draw(g,t,dt,mode,reel){
 const menu=mode==='intro',opening=mode==='opening'
 const ending=mode==='victory'||mode==='retreat'||mode==='over'
 const won=g.score===6
 const rise=opening?1-smooth(5.8,8,reel):0
 const leave=ending?smooth(0,5.8,reel):0
 const launch=opening?{age:reel-5.8,x:0,y:3.5,tip:-5,side:-1,bloom:3.5}:ending?null:g.launch
 const {x,y,travel,hit,grab}=g
 const ease=1-Math.exp(-6*dt)
 const attack=1.65-grab
 const dive=ending||!grab?0:smooth(.3,.825,attack)*(1-smooth(.825,1.65,attack))
 const windup=ending||!grab?0:smooth(0,.23,attack)*(1-smooth(.23,.55,attack))
 const follow=menu&&!portrait?-3.65:x*(portrait?.61:.26)*(1-leave)-rise*(portrait?.5:2)
 camera.position.x+=(follow-camera.position.x)*(menu?1:ease)
 camera.position.y=3.5+.39*10/F+(y-3.5)*.46+rise*1.6
 // Keep the car visible to the side when the spirit closes in.
 const steer=Math.max(0,1-g.carGap/15)

 const bank=ending?0:6*Math.tanh(g.vx/6)
 camera.rotation.z=.012*bank+(ending?0:hit)*.04*Math.sin(t*35)
 asphalt.offset.y=-travel/18
 trees.forEach((mesh,i)=>{
  const z=(i*3.6+93.6-travel%93.6)%93.6
  mesh.position.z=-z
  mesh.visible=z>2&&z<66;mesh.material.opacity=Math.min(1,Math.max(0,(66-z)/36),z/6)
 })
 const approach=opening?1-smooth(0,7.9,reel):0
 car.position.set(-1.65-.65*steer+.32*Math.sin((travel-25*approach)*.047),0,-22-g.carGap+22*approach-54*leave)
 car.rotation.z=.008*Math.sin(travel*.45)
 car.rotation.y=.035*Math.cos(travel*.047)
 spirit.position.set(x*(1-dive)+car.position.x*dive,y+.075*Math.sin(t*3)-dive*(y-1.45),-10-dive*(11.8+g.carGap))
 passenger.visible=!ending&&grab>0&&grab<.95
 if(passenger.visible){
  passenger.position.copy(spirit.position)
  passenger.position.x+=1.15
  passenger.position.y-=.87
  passenger.rotation.z=.5
  passenger.material.opacity=Math.min(1,grab*2.6)
 }
 spirit.rotation.z=-bank*.066+.025*Math.sin(t*2)+Math.PI*2*hit
 spirit.rotation.x=.16*Math.tanh(g.vy/4)
 spirit.scale.setScalar((portrait?2.62:3.25)*(1+.012*Math.sin(t*4)))
 spirit.material.opacity=hit>.1?.68:1
 spirit.material.map=grab&&!ending&&attack<.94?pounce:ghost
 if(windup){
  spirit.position.y+=.65*windup
  spirit.position.z+=.48*windup
  spirit.scale.multiplyScalar(1+.1*windup)
 }
 perch.visible=!!launch&&launch.age<.85
 if(launch&&launch.age<1.15){
  const {age}=launch,side=-launch.side
  const plant=smooth(0,.14,age),push=smooth(.37,.65,age),land=smooth(.63,1.15,age)
  const pose=age<0?1:age<.13?0:age<.37?1:age<.56?2:age<.91?3:-1
  const size=portrait?2.62:3.25
  const sag=.22*plant*(1-push)
  const foot=launch.bloom+rise*1.6-sag
  const tip=side*Math.min(side*launch.tip+1.85,side*launch.x-.65),w=9-side*tip
  perch.scale.set(-side*w,1.72,1)
  perch.position.set(side*(9-w/2),foot,-10+5*push)
  perch.material.opacity=1-smooth(.44,.79,age)
  if(pose>=0){
   spirit.material.map=poses[pose]
   spirit.scale.setScalar(size*(pose===1?.89:1))
  }
  const base=foot+size*(pose===1?.335:.43)
  spirit.position.set(launch.x+(x-launch.x)*land,base+(y-base)*land+.62*push*(1-land),-10-2.7*push*(1-land))
  spirit.rotation.set(0,0,0)
 }
 if(ending){
  const gather=smooth(0,2.4,reel)
  spirit.position.set(x*(1-gather)-(won?0:5*leave),y+(4.6-y)*gather+(won?0:6*leave),-10-4*leave)
  spirit.rotation.set(0,0,won?0:leave*.68)
  spirit.material.opacity=1-smooth(won?4.2:3.1,5.8,reel)
 }
 souls.forEach((m,i)=>{
  m.visible=ending&&won
  if(!m.visible)return
  const theta=i*Math.PI/3+reel*.95
  const radius=(portrait?2.45:4.6)*smooth(.05,1.5,reel)*(1-smooth(2.6,4.8,reel))
  m.position.set(Math.cos(theta)*radius,4.8+Math.sin(theta)*radius*.46,-13+Math.sin(theta)*2)
  m.material.opacity=smooth(0,1,reel)*(1-smooth(3.6,4.8,reel))
 })
 gates.forEach(([bad,good],i)=>{
  const gate=g.gates[i]
  for(const b of [bad,good]){
   b.visible=!ending&&!!gate&&gate.z>9.3
   if(!b.visible)continue
   const hazard=b===bad,sign=hazard?gate.side:-gate.side
   const tip=hazard?gate.tip:gate.tip-gate.side*1.85
   const w=9-sign*tip
   b.position.set(sign*(9-w/2),hazard?gate.height:gate.bloom,-gate.z)
   b.scale.set(-sign*w,1.72,1)
   b.material.opacity=(1-rise)*Math.min(1,(gate.z-9.3)*1.5,Math.max(0,(56-gate.z)/20))
   b.renderOrder=2-i
  }
 })
 const next=g.gates[0]
 motes.forEach((m,i)=>{
  m.visible=!ending
  if(launch&&launch.age<1.15){
   const flight=Math.max(0,launch.age-.38)
   m.position.set(launch.x+Math.cos(i*4)*(.8+flight*5),launch.bloom+rise*1.6+Math.sin(i*7+t)*.45+flight*(i%5),-10+flight*8)
   m.material.opacity=.8*(1-smooth(.45,1.05,launch.age))
   return
  }
  const p=i/14
  m.position.set(next.tip-next.side*(2+3*p),next.bloom+.7*Math.sin(i*83+t*2),-next.z+.64)
  m.material.opacity=.68+.3*Math.cos(i*37+t*5)
  m.renderOrder=3
 })
 const dawn=Math.max(0,(23-g.left)/23)
 wash.style.backgroundColor=ending?'rgba(255,190,105,'+(won?.5*Math.exp(-12*(reel-4.5)**2):leave*.32)+')':hit>.7?'#ff152848':g.boost>0?'#ffd16e14':'rgba(255,175,96,'+dawn*.37+')'
 renderer.render(scene,camera)
 if(!hint.hidden&&hint.classList.contains('boost')){
  anchor.copy(spirit.position)
  anchor.y+=spirit.scale.y*.5
  anchor.project(camera)
  hint.style.setProperty('--x',((1+anchor.x)*50)+'%')
  hint.style.setProperty('--y',((1-anchor.y)*innerHeight/2-5)+'px')
 }
}
export function loop(fn){renderer.setAnimationLoop(fn)}
