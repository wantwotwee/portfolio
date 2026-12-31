import {banquet} from './banquet.js'
import * as C from './cannon.js'

export function createParty({T,room,box,rod,orb,group,place,light,texture,sign,shadow,batch,glow,camera,renderer,tone,sound,$,dinner,release}){
 const red='#bf1527',berry='#750e22',gold='#efad38',white='#fff5dc',dark='#291826',green='#80c448',brown='#7c3e23'
 const palette=[red,gold,white],pick=i=>palette[i%3]
 const wall=texture(256,256,g=>{
  g.fillStyle='#f1dfc5';g.fillRect(0,0,256,256)
  for(let j=0;j<256;j+=16){g.fillStyle='#c98d4b25';g.fillRect(j,0,2,256)}
 },20)
 const p=room(wall,white,0xffdfb3),set=group(p)
 light(p,0xffefd3,3,0,2.43,-1.26,5)
 const lamp=glow('#fff9d1')
 for(const k of [-1,1]){
  box(set,berry,3.75*k,.46,1,.15,.92,7.6)
  box(set,gold,3.65*k,.93,1,.12,.07,7.6)
  for(let j=0;j<8;j++)rod(set,j%2?berry:red,k*(2.27+j*.213),1.77,4.38,.186,3.54)
  light(p,0xff9d39,2.5,k*2.31,2.26,3.14,4)
  box(set,gold,1.86*k,.012,.41,.074,.02,6.39)
 }
 box(set,red,0,.002,.41,3.68,.02,6.39)
 for(let j=0;j<21;j++){
  const x=(j-10)*.285
  orb(set,lamp,x,3.31+.018*x*x,4.01,.045,.045,.045)
 }
 const banner=texture(768,140,(g,w,h)=>{
  g.fillStyle='#971127';g.fillRect(0,0,w,h);g.strokeStyle='#ffcd67';g.lineWidth=5;g.strokeRect(9,9,w-18,h-18)
  g.fillStyle='#fff4cd';g.font='900 80px Georgia, serif';g.textAlign='center';g.fillText('Happy New Year!',384,96,707)
 },8)
 sign(set,banner,0,2.855,3.95,4.35,.738)
 for(let j=0;j<320;j++){
  box(set,pick(j),Math.random()*7-3.5,.019,Math.random()*6.8-2.55,.037,.005,.092).rotation.y=Math.random()*6
 }
 batch(set)
 const world=new C.World({gravity:new C.Vec3(0,-9.81,0)})
 world.solver.iterations=16
 const vec=(...a)=>new C.Vec3(...a)
 for(const [x,y,z,w,h,d] of [[0,-.1,0,8,.2,12],[0,3.65,0,8,.2,12],[0,1,4.28,8,6,.2],[0,1,-2.9,8,6,.2],[3.7,1,0,.2,6,10],[-3.7,1,0,.2,6,10]]){
  world.addBody(new C.Body({position:vec(x,y,z),shape:new C.Box(vec(w/2,h/2,d/2))}))
 }
 const parts=[],balls=[],dolls=[]
 const dishes=dinner?banquet({T,p,world,vec,group,box,orb,rod,place,shadow,light}):[]
 const question=$('question')
 let hits=0
 function count(value){
  hits=value
  $('hits').textContent=hits+' / 10 hits'
 }
 question.oncancel=e=>e.preventDefault()
 $('again').onclick=()=>{count(0);question.close()}
 $('dine').onclick=()=>location.assign('/dinner/')
 function part(doll,x,y,z,w,h,d){
  const home=vec(x,y,z)
  const body=new C.Body({mass:1,shape:new C.Box(vec(w/2,h/2,d/2)),position:home.clone(),angularDamping:.72,linearDamping:.32})
  world.addBody(body)
  const node=group(p,x,y,z)
  const item={body,home,node,doll,radius:Math.max(w,h)/2}
  parts.push(item)
  return item
 }
 function joint(a,b,x,y,z){
  const pivot=vec(x,y,z)
  const c=new C.PointToPointConstraint(a.body,pivot.vsub(a.home),b.body,pivot.vsub(b.home),140)
  c.collideConnected=false;world.addConstraint(c)
 }
 function figure(x,alien){
  const size=alien?.69:1,z=1.23
  const doll={alien,loose:0,shade:shadowPlane(x,z)}
  dolls.push(doll)
  const bone=(u,v,w,h,d)=>part(doll,x+u*size,v*size,z,w*size,h*size,d*size)
  const connect=(a,b,u,v)=>joint(a,b,x+u*size,v*size,z)
  const skin=alien?green:'#e99c68',coat=alien?brown:dark
  const body=bone(0,1.16,.56,.76,.36)
  doll.body=body
  const head=bone(0,1.861,alien?.84:.54,.604,.51)
  connect(body,head,0,1.55)
  for(const obj of [body,head])obj.node.scale.setScalar(size)
  const torso=body.node,n=head.node
  box(torso,coat,0,0,0,.56,.76,.36)
  if(alien){
   place(torso,new T.Mesh(new T.CylinderGeometry(.304,.516,.92,12),new T.MeshStandardMaterial({color:brown,flatShading:true})),0,-.164,0)
   rod(torso,'#492517',0,-.176,0,.43,.114)
   for(let k of [-1,1])box(torso,'#d39855',k*.113,.173,-.322,.091,.54,.066).rotation.z=k*-.53
   orb(n,green,0,0,0,.488,.361,.386)
   for(const k of [-1,1]){
    rod(n,green,k*.223,.385,0,.025,.37).rotation.z=-k*.36
    orb(n,gold,k*.289,.559,0,.078,.078,.078)
    orb(n,dark,k*.196,.015,-.327,.106,.126,.066)
    orb(n,white,k*.176,.067,-.383,.029,.032,.018)
   }
   orb(n,dark,0,-.136,-.354,.056,.032,.022)
  }else{
   box(torso,white,0,.15,-.19,.189,.445,.026)
   for(const k of [-1,1])box(torso,red,k*.069,.29,-.23,.135,.093,.046).rotation.z=k*.28
   for(let i=0;i<3;i++)orb(torso,gold,0,.116-i*.136,-.211,.021,.021,.018)
   rod(n,'#cf946e',0,-.298,0,.103,.134)
   orb(n,'#cf946e',0,-.025,.025,.199,.271,.207)
   orb(n,'#161316',0,.13,.059,.228,.208,.212)
   const portrait=new T.Texture()
   const loader=new T.ImageLoader()
   const portraitURL=new URL('./new-year-face.webp',import.meta.url)
   function setPortrait(image){
    portrait.image=image
    portrait.needsUpdate=true
   }
   loader.load(portraitURL.href,setPortrait,undefined,()=>{
    portraitURL.searchParams.set('retry',Date.now())
    loader.load(portraitURL.href,setPortrait)
   })
   portrait.colorSpace=T.SRGBColorSpace
   const surface=new T.PlaneGeometry(.535,.711,24,24)
   const vertices=surface.attributes.position
   for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i)
    vertices.setZ(i,.25-2.12*x*x-1.08*y*y)
   }
   const face=new T.Mesh(surface,new T.MeshBasicMaterial({map:portrait,alphaTest:.5}))
   face.rotation.y=Math.PI
   place(n,face,0,.043,0)
  }
  for(let k of [-1,1]){
   let arm=bone(k*.414,1.215,.227,.526,.322),leg=bone(k*.151,.418,.242,.786,.296)
   if(!alien){
    leg.body.mass=0
    leg.body.type=C.Body.STATIC
    leg.body.updateMassProperties()
   }
   connect(body,arm,k*.302,1.426);connect(body,leg,k*.15,.802)
   arm.node.scale.setScalar(size);leg.node.scale.setScalar(size)
   box(arm.node,coat,0,0,0,.231,.514,.303)
   box(arm.node,gold,0,-.21,0,.238,.034,.31)
   orb(arm.node,skin,0,-.319,0,.137,.153,.137)
   box(leg.node,alien?'#542e20':dark,0,0,0,.239,.751,.283)
   box(leg.node,alien?green:'#171419',0,-.332,-.051,.253,.142,.41)
  }
 }
 function shadowPlane(x,z){
  return shadow(p,x,z,1.58,1.2,.026)
 }
 if(!dinner){figure(.76,false);figure(-.76,true)}
 const sphere=new T.SphereGeometry(1,14,12)
 const latex=palette.map(color=>new T.MeshPhongMaterial({color,shininess:56,specular:0xffe3cd}))
 for(let j=0;j<42;j++){
  const k=j%2?1:-1,i=j>>1,high=i<14,r=.196+(j%4)*.026
  const x=k*(high?2.09+(i%4)*.425:1.52+(i%3)*.69)
  const y=high?1.19+Math.floor(i/4)*.593+(i%2)*.26:r*1.23
  const z=high?2.11+Math.sin(i*3)*.38:1.03-(i-14)*.537
  const node=group(p,x,y,z)
  place(node,new T.Mesh(sphere,latex[j%3])).scale.set(r,r*1.21,r)
  rod(node,pick(j),0,-r*1.21,0,.037,.069)
  const body=new C.Body({mass:.115,position:vec(x,y,z),shape:new C.Sphere(r),linearDamping:.82})
  world.addBody(body)
  balls.push({body,node,home:body.position.clone(),radius:r,high})
 }
 const pieces=Array.from({length:90},(_,i)=>({node:box(p,pick(i),0,0,0,.046,.014,.094),velocity:new T.Vector3()}))
 function reset(){
  count(0)
  for(const d of dolls)d.loose=0
  for(const a of [...parts,...dishes,...balls]){
   a.body.position.copy(a.home);a.body.velocity.setZero();a.body.angularVelocity.setZero();a.body.quaternion.set(0,0,0,1)
   a.body.aabbNeedsUpdate=true
  }
  for(const {node} of pieces)node.position.set(Math.random()*6-3,Math.random()*3.4,Math.random()*5-1)
 }
 reset()
 const overlay=new T.Scene(),eye=new T.PerspectiveCamera(55,1,.01,5)
 // The fingers curl independently around the palm as the wrist turns inward.
 function openHand(fist,k){
  const ivory='#ffffff',joints=[]
  orb(fist,ivory,0,0,0,.099,.116,.049)
  rod(fist,ivory,0,-.142,0,.062,.165)
  rod(fist,gold,0,-.127,0,.071,.018)
  rod(fist,berry,0,-.251,0,.075,.226)
  function digit(base,length,r,thumb){
   let parent=base
   for(const fraction of thumb?[.55,.45]:[.43,.32,.25]){
    const h=length*fraction
    const pivot=group(parent)
    rod(pivot,ivory,0,h/2,0,r,h)
    orb(pivot,ivory,0,h,0,r,r,r)
    joints.push({pivot,thumb})
    parent=group(pivot,0,h,0)
    r*=.94
   }
  }
  for(let i=0;i<4;i++){
   const base=group(fist,k*(i-1.5)*.044,[.066,.074,.07,.051][i],0)
   base.rotation.z=k*(1.5-i)*.16
   digit(base,[.144,.16,.146,.112][i],i===3?.019:.022,false)
  }
  const thumb=group(fist,-k*.064,-.045,.02)
  orb(thumb,ivory,0,0,0,.045,.063,.039)
  digit(thumb,.125,.029,true)
  return (time,aspect,target)=>{
   const ease=T.MathUtils.smoothstep
   const reach=ease(time,0,.24)-ease(time,.29,.68)
   const curl=ease(time,.14,.32)-ease(time,.43,.65)
   const lift=ease(time,.27,.43)-ease(time,.43,.64)
   const scale=Math.min(.78,aspect*.88)
   const depth=.8+.24*reach
   const x=k*Math.min(.36,aspect*.263)
   fist.scale.setScalar(scale)
   fist.position.set(x*(1-reach)+target.x*depth*reach,-.262*(1-reach)+(target.y*depth-.06*scale)*reach+.095*lift,-depth)
   fist.rotation.set(-.53-.56*reach+.52*lift,-k*(.48+.36*lift),k*(.36-.18*reach+.35*lift))
   thumb.rotation.z=k*(1.08-.76*curl)
   for(const {pivot,thumb} of joints)pivot.rotation.x=thumb?.22+.57*curl:.12+1.06*curl
  }
 }
 const gloves=[-1,1].map(k=>{
  const fist=group(overlay)
  if(dinner)return {fist,k,time:1,target:new T.Vector2(),pose:openHand(fist,k)}
  orb(fist,red,0,.025,0,.127,.135,.135)
  orb(fist,berry,-k*.09,-.005,.051,.063,.086,.076)
  rod(fist,berry,0,-.109,.066,.096,.113)
  rod(fist,gold,0,-.102,.066,.098,.024)
  rod(fist,white,0,-.154,.066,.098,.041)
  rod(fist,'#b9643d',0,-.31,.097,.081,.306)
  return {fist,k,time:1}
 })
 if(dinner)overlay.add(new T.HemisphereLight(0xe6f4ff,0xc2d7ff,1.25))
 overlay.add(new T.HemisphereLight(0xfff4cd,0xff8067,1.65))
 light(overlay,0xfff0ca,1.41,-.43,.6,.24)
 let entered=false,feedbackTimer
 function show(value){
  if(entered&&!value&&!dinner)reset()
  entered=value
  clearTimeout(feedbackTimer)
  $('feedback').textContent=value?(dinner?'Aim at a dish or glass':'Move closer · Drag to aim'):''
  feedbackTimer=setTimeout(()=>$('feedback').textContent='',2800)
  $('party').hidden=$('tools').hidden=$('target').hidden=!value
  $('caption').hidden=$('floors').hidden=value
  $('choices').classList.toggle('playing',value)
 }
 function local(){return camera.position.clone().sub(p.position)}
 function punch(index,aim){
  if(!entered||hits===10||question.open||gloves[index].time<(dinner?.65:.33))return
  sound();gloves[index].time=0;tone(dinner?320:199,.148,dinner?.07:.19,dinner?190:38,'triangle')
  const origin=local(),dir=aim||camera.getWorldDirection(new T.Vector3())
  if(dinner){
   const ray=dir.clone().applyQuaternion(camera.quaternion.clone().invert())
   gloves[index].target.set(-ray.x/ray.z,-ray.y/ray.z)
  }
  let hit,best=Infinity
  for(const a of [...parts,...dishes,...balls]){
   const v=new T.Vector3().copy(a.body.position).sub(origin),distance=v.length(),along=v.dot(dir)
   if(along<0||distance>(a.kind?4.2:3.1))continue
   const miss=Math.sqrt(Math.max(0,distance**2-along**2))
   const tolerance=a.radius+(aim?.08:a.doll?.72:a.kind?.28:.32)
   if(miss>tolerance)continue
   const score=miss/tolerance+distance*.11+(index?1:-1)*v.dot(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0))*-.21
   if(score<best){hit=a;best=score}
  }
  clearTimeout(feedbackTimer)
  $('feedback').textContent=hit?'':dinner?'Aim at the table':origin.z<-.68?'Step closer':'Aim at a dummy or balloon'
  feedbackTimer=setTimeout(()=>$('feedback').textContent='',1150)
  if(!hit)return
  if(hit.doll){
   if(hit.doll.alien)hit.doll.loose=Infinity
   else{
    if(!hit.body.mass)hit=hit.doll.body
    hit.doll.loose=.84
   }
   count(hits+1)
   if(hits===10)release()
  }
  if(hit.kind){
   // Wait for the fingers to close before the food slips out of the hand.
   gloves[index].grab={hit,dir}
   return
  }
  const s=hit.doll?(hit.doll.alien?1:.28):.064
  if(!hit.kind)hit.body.applyImpulse(vec((dir.x*13+(index?2:-2))*s,(6+dir.y*5)*s,dir.z*14*s),vec(0,.136,.098))
  tone(hit.doll?116:444,.31,.67,34,'triangle')
  for(let i=0;i<27;i++){
   const piece=pieces[(i+index*30)%pieces.length]
   piece.node.position.copy(hit.body.position)
   piece.velocity.set(Math.random()*5-2.5,Math.random()*4,Math.random()*5-2.5)
  }
 }
 world.addEventListener('preStep',()=>{
  for(const a of parts){
   const b=a.body
   if(!b.mass||a.doll.alien&&a.doll.loose>0)continue
   if(a.doll.loose>0){
    // Drive the hinged upper body into a deep bow, then ease the spring upright.
    const t=.84-a.doll.loose
    const angle=-2.32*(1-T.MathUtils.smoothstep(t,.28,.76))
    const height=a.home.y-.802
    const targetY=.802+height*Math.cos(angle)
    const targetZ=a.home.z+height*Math.sin(angle)
    b.force.x+=(a.home.x-b.position.x)*240-25*b.velocity.x
    b.force.y+=(targetY-b.position.y)*240-25*b.velocity.y+9.81
    b.force.z+=(targetZ-b.position.z)*240-25*b.velocity.z
    const error=angle-2*Math.atan2(b.quaternion.x,b.quaternion.w)
    b.torque.x+=8*Math.atan2(Math.sin(error),Math.cos(error))-.75*b.angularVelocity.x
    continue
   }
   for(const axis of ['x','y','z']){
    b.force[axis]+=(a.home[axis]-b.position[axis])*96-15*b.velocity[axis]
    b.torque[axis]-=(b.quaternion[axis]*7*Math.sign(b.quaternion.w)+.73*b.angularVelocity[axis])
   }
   b.force.y+=9.81
  }
  for(const a of balls){
   const b=a.body
   b.force.y+=a.high?1.128:.83
   if(a.high)for(const axis of ['x','y','z'])b.force[axis]+=(a.home[axis]-b.position[axis])*.44
  }
 })
 function fumble({hit,dir},side){
  const pos=hit.body.position
  for(const dish of dishes){
   const v=dish.body.position.vsub(pos)
   if(dish!==hit&&v.length()>.39)continue
   const scale=dish.body.mass*(dish===hit?1:.62)
   const food=dish===hit&&hit.kind!=='glass'&&hit.kind!=='plate'
   const speed=food?-1.42:1.85
   dish.body.applyImpulse(vec((dir.x*speed+v.x*10+side*.88)*scale,(food?3.65:2.4+Math.random())*scale,(dir.z*speed+v.z*10)*scale),vec(.038,.044,.025))
  }
  tone(hit.kind==='glass'?1150:590,.38,.32,318)
 }
 function tap(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
  punch(x<innerWidth/2?0:1,ray.ray.direction)
 }
 function constrain(pos){
  if(dinner){
   pos.z=Math.max(.21,pos.z)
   const x=pos.x,z=pos.z-p.position.z-.85
   if(Math.abs(x)<2.08&&Math.abs(z)<1.18){
    if(2.08-Math.abs(x)<1.18-Math.abs(z))pos.x=x<0?-2.08:2.08
    else pos.z=p.position.z+.85+(z<0?-1.18:1.18)
   }
  }
  for(const d of dolls){
   const centre=d.body.body.position
   const dx=pos.x-centre.x,dz=pos.z-p.position.z-centre.z
   const distance=Math.hypot(dx,dz)
   if(distance<.88&&distance>.0001){
    pos.x+=dx*(.88-distance)/distance
    pos.z+=dz*(.88-distance)/distance
   }
  }
  pos.z=Math.min(pos.z,6.29)
  pos.x=T.MathUtils.clamp(pos.x,-2.55,2.55)
 }
 function update(dt,reduced){
  if(question.open)return
  const pos=local()
  if(entered!==(camera.position.z>.1))show(!entered)
  for(const d of dolls)d.loose=Math.max(0,d.loose-dt)
  for(const a of balls){
   const v=a.body.position.vsub(vec(pos.x,a.body.position.y,pos.z))
   if(v.length()<.53&&v.length()>.001)a.body.velocity.vadd(v.unit().scale(dt*12),a.body.velocity)
  }
  world.step(1/60,dt,7)
  for(const a of [...parts,...dishes,...balls]){
   a.node.position.copy(a.body.position);a.node.quaternion.copy(a.body.quaternion)
  }
  for(const d of dolls){
   const pos=d.body.body.position;d.shade.position.set(pos.x,.026,pos.z)
  }
  for(const {node,velocity} of pieces){
   if(reduced)continue
   node.position.addScaledVector(velocity,dt);node.position.y-=dt*.46
   velocity.y-=dt*3;velocity.multiplyScalar(Math.exp(-3*dt))
   node.rotation.x+=dt*3;node.rotation.z+=dt
   if(node.position.y<0||node.position.y>3.66){node.position.set(Math.random()*6-3,3.41,Math.random()*5-1);velocity.set(0,0,0)}
  }
  eye.aspect=camera.aspect;eye.updateProjectionMatrix()
  for(const g of gloves){
   g.time+=dt
   if(dinner){
    g.pose(g.time,eye.aspect,g.target)
    if(g.grab&&g.time>=.26){
     fumble(g.grab,g.k)
     g.grab=null
    }
    continue
   }
   const t=Math.sin(Math.PI*Math.min(1,g.time/.33)),scale=Math.min(.85,eye.aspect*.84)
   g.fist.scale.setScalar(scale)
   g.fist.position.set(g.k*(Math.min(.35,eye.aspect*.276)*(1-t)+.069*t),-.259+.246*t,-.78-.23*t)
   g.fist.rotation.set(-.32-t*.73,0,g.k*.34)
  }
  if(hits===10&&gloves.every(g=>g.time>=.33))question.showModal()
 }
 function draw(){
  if(!entered)return
  renderer.autoClear=false;renderer.clearDepth();renderer.render(overlay,eye);renderer.autoClear=true
 }
 if(dinner)$('reset-party').onclick=()=>{
  for(const g of gloves){g.time=1;g.grab=null}
  reset()
 }
 return {update,constrain,draw,tap,punch,reset,hide:()=>show(false),get active(){return entered}}
}
