import * as T from './three.js'
import {maps,ground} from './surfaces.js'
import {clamp,ray} from './model.mjs'
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,9,6),tube=new T.CylinderGeometry(.5,.5,1,10),tip=new T.CylinderGeometry(0,.5,1,7)
const materials=new Map()
const surfaces=new Map([[0xba6740,2],[0x874538,2],[0xd0ba99,4],[0x27ad99,5],[0x4d2830,8],[0x532a31,8],[0xa5a4cb,7],[0x714d86,6],[0x13597c,5]])
function mesh(parent,geometry,x,y,z,w,h,d,color,flat=false){
 const key=color+':'+flat
 if(!materials.has(key)){
  const map=maps[surfaces.get(color)]
  materials.set(key,flat?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color:map?0xffffff:color,map:map||null,flatShading:true}))
 }
 const m=new T.Mesh(geometry,materials.get(key))
 m.castShadow=!flat&&w>.15&&h>.12;m.receiveShadow=!flat
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
const box=(p,...a)=>mesh(p,cube,...a),ball=(p,...a)=>mesh(p,sphere,...a),cyl=(p,...a)=>mesh(p,tube,...a)
function group(parent,x=0,y=0,z=0){
 const m=new T.Group();parent.add(m);m.position.set(x,y,z);return m
}
const black=0x201833,gold=0xffbc37,green=0x92dc3b,cream=0xffebbe,teal=0x138b86,wood=0x874538,ink=0x272842
const plane=new T.PlaneGeometry()
const glows=new Map()
function glow(parent,x,y,z,r,color){
 if(!glows.has(color)){
  const c=document.createElement('canvas')
  c.width=c.height=64
  const a=c.getContext('2d'),gradient=a.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#ffffffaa');gradient.addColorStop(.36,'#ffffff4a');gradient.addColorStop(1,'#ffffff00')
  a.fillStyle=gradient;a.fillRect(0,0,64,64)
  glows.set(color,new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color,transparent:true,depthWrite:false}))
 }
 const m=new T.Mesh(plane,glows.get(color))
 m.position.set(x,y,z);m.rotation.x=-.9;m.scale.setScalar(r);parent.add(m)
}
function floor(g,scene){
 const l=g.level,tex=ground(g)
 const m=new T.Mesh(plane,new T.MeshLambertMaterial({map:tex}))
 m.receiveShadow=true
 m.rotation.x=-Math.PI/2;m.scale.set(g.w,g.h,1);m.position.set(g.w/2,0,g.h/2);scene.add(m)
 box(scene,g.w/2,-.26,g.h/2,g.w+.4,.48,g.h+.4,ink)
 const wall=l?0x28445e:0x4d2830
 box(scene,g.w/2,.87,-.1,g.w+.4,1.75,.23,wall)
 box(scene,g.w/2,1.77,-.1,g.w+.5,.1,.32,l?teal:wood)
 for(let x=1;x<g.w;x+=5){
  box(scene,x,1,.04,1.4,1.22,.09,ink)
  for(const k of [-1,1])box(scene,x+k*.29,1,.1,.52,1,.08,l?0x84edff:0x62a2c9,true)
  box(scene,x,1,.16,1.3,.07,.09,wall)
  box(scene,x,.42,.13,1.55,.12,.33,l?ink:wood)
  if(!l)for(const side of [-1,1]){
   const panel=group(scene,x+side*.91,1,.13)
   panel.rotation.y=-side*.23
   box(panel,0,0,0,.46,1.26,.1,wood)
   for(let i=-2;i<=2;i++)box(panel,0,i*.2,.07,.39,.13,.08,0x713832).rotation.x=-.28
  }
  glow(scene,x,1.06,.25,2.6,0x62cdff)
  if(x+2<g.w){
   cyl(scene,x+2.48,1.27,.22,.42,.54,.42,l===2?0xff6dbe:0xffc657,true)
   glow(scene,x+2.48,1.42,.38,2.35,l===2?0xff63bf:0xff9b25)
   for(const y of [.97,1.57])cyl(scene,x+2.48,y,.22,.45,.09,.45,ink)
  }
 }
 for(const x of [-.09,g.w+.09]){
  box(scene,x,.32,g.h/2,.18,.66,g.h,wall)
  box(scene,x,.68,g.h/2,.22,.07,g.h,l?0x51cfd9:0xc17c4b)
  for(let z=1;z<g.h;z+=5){
   box(scene,x,.52,z,.3,1.04,.32,wall)
   box(scene,x,1.08,z,.32,.083,.34,l?0x85e6ff:0xffbd54,true)
   glow(scene,x,1.18,z,1.67,l?0x57cffb:0xffac3c)
  }
 }
 return ()=>{tex.dispose();m.material.dispose()}
}
function plant(p,x,y,z){
 cyl(p,x,y+.23,z,.5,.47,.5,0xb96445)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  const leaf=ball(p,x+.19*Math.cos(a),y+.64,z+.19*Math.sin(a),.26,.83,.27,i%2?0x46a560:0x198767)
  leaf.rotation.z=-.62*Math.cos(a);leaf.rotation.x=.62*Math.sin(a)
 }
}
function prop(scene,b,l){
 const {kind,w,d}=b,p=group(scene,b.x,0,b.z)
 const trim=l?0x263751:0x532a31
 if(kind==='fountain'){
  for(const [y,r,col] of [[.22,3,0xa5a4cb],[.46,2.74,0x2db8e0],[.63,1.1,0xffb33f],[.78,.85,0x39e3f9]])cyl(p,0,y,0,r,.27,r,col)
  ball(p,0,1.22,0,.6,.8,.6,0x63e7ff)
  glow(p,0,1.5,0,2.3,0x7cebff)
  for(let i=0;i<10;i++){
   const jet=group(p);jet.rotation.y=i*Math.PI/5
   cyl(jet,0,.87,.7,.051,.91,.051,0x9defff,true).rotation.x=-.86
   ball(jet,0,.626,1.04,.26,.08,.26,0x98ecff,true)
  }
 }else if(kind==='plant'){
  box(p,0,.2,0,w,.4,d,cream)
  for(const i of [-.85,0,.85])plant(p,0,.4,i)
 }else if(kind==='sofa'||kind==='bench'){
  const col=l?0xa03979:0x126b69
  box(p,0,.34,0,w,.6,d,col)
  box(p,0,.85,-d/2+.15,w,.77,.32,col)
  for(const k of [-1,1]){
   box(p,k*1.32,.69,0,.31,.58,d,col)
   box(p,k*.57,.67,.12,1.1,.22,d-.35,l?0xf58faf:0x27ad99)
   const cushion=box(p,k*.95,.98,-.21,.49,.54,.26,k>0?gold:cream);cushion.rotation.z=k*.26
  }
 }else if(kind==='shelf'){
  box(p,0,.56,0,w,1.12,d,trim)
  for(let i=-1;i<=1;i++){
   box(p,0,1.14,i,w,.05,.95,wood)
   for(let j=-2;j<=2;j++)box(p,j*.2,1.26,i,.15,.24,.63,[cream,teal,wood,gold,ink][j+2])
  }
  plant(p,0,1.38,-.9)
 }else{
  if(kind==='shop'){
   box(p,0,.45,0,w,.84,d,ink)
   box(p,0,.63,0,w+.02,.09,d+.02,0xff73c0,true)
   for(let j=-1;j<=1;j++){
    box(p,j*.73,1.14,-.36,.54,.52,.48,[teal,0xf4606a,gold][j+1])
    for(const k of [-1,1])box(p,j*.73+.11*k,1.46,-.36,.04,.18,.05,cream)
    box(p,j*.73,1.55,-.36,.26,.042,.05,cream)
    box(p,j*.73,1.17,-.11,.18,.18,.03,cream).rotation.z=.78
   }
  }else for(const i of [-1,1])for(const j of [-1,1])box(p,i*(w/2-.18),.38,j*(d/2-.2),.22,.76,.22,trim)
  box(p,0,.8,0,w,.2,d,l===2?0x714d86:l?0xd0ba99:0xba6740)
  box(p,0,.72,0,w+.015,.042,d+.015,l===2?gold:trim)
  if(kind==='desk'){
   box(p,-.46,1.17,-.24,.16,.66,.14,ink)
   box(p,-.46,1.56,-.24,1.31,.83,.13,ink)
   box(p,-.46,1.56,-.16,1.17,.68,.03,0x56bbc9,true)
   box(p,-.46,.94,.32,1,.07,.35,ink)
   for(let i=0;i<3;i++){
    box(p,-.46,.98,.21+i*.1,.86,.012,.052,0xb4bbc3)
    box(p,-.64,1.73-i*.12,-.137,.65-.13*i,.045,.015,0xcaefff,true)
   }
   box(p,.55,.93,-.27,.47,.07,.54,cream).rotation.y=.22
   box(p,.55,.97,-.27,.43,.04,.49,0x355476).rotation.y=.22
  }
  if(kind==='table'){
   plant(p,-.8,.9,-.2)
   box(p,.19,.914,-.23,.82,.024,.59,0x13597c)
   cyl(p,.17,.97,-.18,.28,.07,.28,cream)
   cyl(p,.17,1.075,-.18,.19,.16,.19,0xd1e8e9)
   cyl(p,.17,1.158,-.18,.15,.012,.15,0x52281e)
  }
 }
}
function shadow(p,size){
 const key='contact'
 if(!materials.has(key))materials.set(key,new T.MeshBasicMaterial({color:0x170f29,transparent:true,opacity:.36}))
 const m=new T.Mesh(tube,materials.get(key))
 m.scale.set(size,.009,size*.8);m.position.y=.015;p.add(m)
}
const taper=new T.CylinderGeometry(.37,.5,1,8)
function actor(scene,n,i){
 const toy=i<0,cat=n.cat,skin=toy?0x9beb3b:cat?0xff932d:[0xc77d52,0xffbf8c,0xb8684b][i%3]
 const root=group(scene),body=group(root),legs=[],arms=[]
 shadow(root,cat?.83:1.09)
 const clothes=toy?0xe12832:[0x4576b8,0xa33560,teal,0x8832aa,0xd55c32][i%5]
 const head=group(body,0,cat?.66:toy?1.23:1.77,cat?.37:.045)
 head.rotation.x=toy?-.53:cat?-.47:-.32
 let tail
 if(cat){
  ball(body,0,.42,0,.64,.63,1.07,skin)
  ball(body,0,.42,.25,.47,.52,.68,cream)
  for(let j=0;j<3;j++)box(body,0,.713,-.21+j*.155,.29,.029,.072,0x963b19)
  tail=group(body,0,.38,-.4)
  for(let j=0;j<5;j++){
   const part=cyl(tail,.05*j,.105+j*.148,-.08-Math.sin(j*.56)*.23,.137,.245,.137,j===4?cream:j%2?0xb54b21:skin)
   part.rotation.x=-.72+j*.28;part.rotation.z=-.28
  }
  cyl(body,0,.55,.32,.57,.09,.52,0xb81f3e)
 }else{
  const waist=toy?.48:.72
  mesh(body,taper,0,waist+.19,0,.77,toy?.61:.82,.64,clothes)
  cyl(body,0,waist,0,.77,.12,.64,toy?gold:ink)
  box(body,0,waist,.325,.16,.12,.044,gold)
  cyl(body,0,toy?.9:1.29,0,.43,.14,.43,cream)
  if(toy){
   ball(body,0,.67,-.33,.6,.6,.5,0xa05831)
   cyl(body,0,.91,-.34,.37,.094,.33,gold)
   box(body,-.3,.38,.24,.13,.4,.09,gold).rotation.z=-.43
  }else{
   box(body,0,1.07,.288,.09,.46,.068,ink)
   box(body,.19,1.12,.262,.13,.09,.065,cream)
   if(i%2){
    ball(head,0,.17,-.1,.96,.86,.82,black)
    ball(head,0,.48,-.32,.5,.45,.5,black)
    cyl(head,0,.38,-.32,.46,.075,.47,gold)
   }else{
    cyl(head,0,.31,-.015,.96,.32,.92,ink)
    cyl(head,0,.225,-.015,.975,.065,.935,0xcb933f)
    box(head,0,.175,.43,.76,.076,.31,black)
    box(head,0,.33,.454,.135,.135,.04,gold).rotation.z=.78
   }
  }
  for(const k of [-1,1]){
   const arm=group(body,k*.355,toy?.84:1.26,0)
   arm.rotation.z=k*(toy?.47:.19)
   cyl(arm,0,-.146,0,.23,.36,.23,clothes)
   cyl(arm,0,-.284,0,.235,.058,.235,toy?gold:cream)
   ball(arm,0,toy?-.36:-.46,.057,.215,toy?.235:.36,.24,skin)
   arms.push(arm)
  }
 }
 for(const k of [-1,1]){
  for(const z of cat?[-.28,.28]:[0]){
   const leg=group(body,k*.167,cat?.36:toy?.39:.65,z)
   const length=cat?.26:toy?.29:.55
   cyl(leg,0,-length/2,0,.238,length,.25,cat?skin:ink)
   ball(leg,0,-length,.074,.276,.184,.39,toy?green:cat?cream:black)
   legs.push(leg)
  }
 }
 const r=toy?1.12:cat?.76:.86
 ball(head,0,0,0,r,r*.93,r*.94,skin)
 for(const k of [-1,1]){
  if(cat||toy){
   const ear=mesh(head,tip,k*r*.47,cat?.296:.075,0,.37,cat?.435:.55,.275,skin)
   ear.rotation.z=-k*(toy?1.04:.2)
   const inner=mesh(head,tip,k*r*.47,cat?.291:.071,.075,.207,cat?.318:.393,.143,toy?0x63842b:0xffbd95)
   inner.rotation.z=ear.rotation.z
  }else ball(head,k*.417,-.048,0,.173,.24,.185,skin)
  const eye=group(head,k*r*.195,.035,r*.411)
  eye.rotation.y=k*.36
  ball(eye,0,0,0,r*.264,r*.306,.127,cream)
  ball(eye,0,.015,.049,r*.19,r*.235,.089,black)
  ball(eye,-.028,.059,.099,.053,.057,.023,0xffffff,true)
  if(!cat)box(eye,0,r*.165,.008,r*.23,.055,.05,black).rotation.z=k*.28
  if(cat)ball(head,k*.08,-.095,.31,.16,.124,.121,cream)
 }
 ball(head,0,-.087,r*.464,.124,.091,.1,cat?black:skin)
 if(toy){
  ball(head,.02,.513,0,.162,.27,.147,black).rotation.z=-.62
  ball(head,.093,.602,0,.185,.093,.11,black)
  ball(head,0,-.201,.465,.304,.132,.052,black)
  for(const k of [-1,1])mesh(head,tip,k*.085,-.203,.504,.062,.093,.06,cream).rotation.z=Math.PI
 }else if(!cat)box(head,0,-.169,.37,.168,.035,.045,0x642d2a)
 return {root,body,legs,arms,tail}
}
function fan(scene,n){
 const geom=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(60*9),3)
 geom.setAttribute('position',verts)
 const mat=new T.MeshBasicMaterial({transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false})
 mat.forceSinglePass=true
 const m=new T.Mesh(geom,mat);m.frustumCulled=false;scene.add(m)
 return {dispose(){geom.dispose();mat.dispose()},update(g){
  mat.color.set(n.seeing?0xff2540:n.cat?0xff8ebf:0xffc14b)
  let x,z
  for(let i=0;i<=60;i++){
   const angle=n.a-n.angle+i*n.angle/30,dx=Math.sin(angle),dz=Math.cos(angle)
   const d=ray(g,n,dx,dz,n.range)
   const j=(i-1)*3
   if(i){verts.setXYZ(j,n.x,.024,n.z);verts.setXYZ(j+1,x,.024,z)}
   x=n.x+dx*d;z=n.z+dz*d
   if(i)verts.setXYZ(j+2,x,.024,z)
  }
  verts.needsUpdate=true
 }}
}
const facet=new T.CylinderGeometry(.26,.5,.39,5)
const point=new T.CylinderGeometry(.5,0,.64,5)
function loot(scene,o){
 const p=group(scene,o.x,o.height+.2,o.z)
 if(o.kind==='gem'){
  mesh(p,point,0,-.026,0,.77,.82,.77,0x1598cf)
  mesh(p,facet,0,.30,0,.77,.36,.77,0x67faff)
  cyl(p,0,.377,0,.32,.016,.32,0xd5ffff,true)
 }else if(o.kind==='coins'){
  for(let j=0;j<4;j++)cyl(p,0,j*.086-.11,0,.48,.077,.48,j%2?0xffdb33:0xf2870e)
  cyl(p,0,.19,0,.338,.016,.338,0xffad18,true)
  box(p,0,.21,0,.142,.017,.142,0xffee67,true).rotation.y=.76
 }else{
  box(p,0,0,0,.66,.19,.39,0x50bd83)
  box(p,0,.096,0,.55,.011,.29,0x8ef491,true)
  box(p,0,0,0,.16,.22,.41,cream,true)
 }
 for(const k of [1,-1]){
  box(p,.232,.59,.087,k===1?.20:.048,k===1?.048:.23,.05,0xfffaca,true).rotation.x=-.84
 }
 return p
}
export function view(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
 const scene=new T.Scene(),light=new T.DirectionalLight(0xffe2be,2.22)
 light.intensity=2.65
 const ambient=new T.HemisphereLight(0xc8d6ff,0xc49aba,1.28)
 const rim=new T.DirectionalLight(0x81bcff,1.2)
 rim.position.set(2,1,-4)
 renderer.shadowMap.enabled=true
 light.castShadow=true
 light.shadow.mapSize.set(1024,1024)
 light.shadow.normalBias=.031;light.shadow.bias=-.00035
 light.shadow.radius=1.4
 let g,actors,items,ring,dispose=[],wide,high
 function resize(){
  const w=innerWidth,h=innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  renderer.setSize(w,h,false)
  high=Math.min(16,Math.max(10,(g.h*.84+3.5),Math.min(g.w+1,18)*h/w))
  wide=high*w/h
  if(wide<8.7){wide=8.7;high=wide*h/w}
  Object.assign(camera,{left:-wide/2,right:wide/2,top:high/2,bottom:-high/2})
  camera.updateProjectionMatrix()
 }
 function build(game){
  for(const fn of dispose)fn()
  g=game;scene.clear();scene.add(ambient,light,light.target,rim)
  light.position.set(g.w/2-8,15,g.h/2-8)
  light.target.position.set(g.w/2,0,g.h/2)
  const span=Math.hypot(g.w,g.h)/2+1
  Object.assign(light.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:45})
  light.shadow.camera.updateProjectionMatrix()
  dispose=[floor(g,scene)]
  for(const b of g.blocks)prop(scene,b,g.level)
  actors=[g.player,...g.guards].map((n,i)=>{
   const a=actor(scene,n,i-1)
   if(i){a.fan=fan(scene,n);dispose.push(a.fan.dispose)}
   return {...a,n}
  })
  items=g.loot.map(o=>loot(scene,o))
  ring=new T.Mesh(new T.RingGeometry(.59,.65,40),new T.MeshBasicMaterial({color:0xafff72}))
  ring.rotation.x=-Math.PI/2;scene.add(ring)
  dispose.push(()=>{ring.geometry.dispose();ring.material.dispose()})
  resize()
 }
 function draw(){
  const p=g.player
  for(const {n,root,body,legs,arms,tail,fan} of actors){
   root.position.set(n.x,0,n.z);root.rotation.y=n.a
   const walk=n.walk?Math.sin(g.time*13):0
   legs.forEach((leg,j)=>leg.rotation.x=walk*.59*(j===0||j===3?1:-1))
   arms.forEach((arm,j)=>arm.rotation.x=walk*.54*(j?1:-1)-(n===p?.32:0))
   if(tail)tail.rotation.z=.4*Math.sin(g.time*4)
   body.rotation.z=.044*walk
   body.position.y=Math.abs(walk)*.065+.02*Math.sin(g.time*4)
   if(n===p&&g.mark&&g.steal){root.rotation.y=Math.atan2(g.mark.x-p.x,g.mark.z-p.z);body.rotation.x=.28}
   else body.rotation.x=0
   fan?.update(g)
  }
  ring.position.set(p.x,.045,p.z);ring.material.color.set(g.seen?0xff344f:0x9fff61)
  items.forEach((m,i)=>{
   const o=g.loot[i];m.visible=!o.taken;m.rotation.y=.64*Math.sin(g.time*1.5+i)
   if(o.kind==='gem')m.rotation.x=.23*Math.sin(g.time*2+i)
   m.position.y=o.height+.23+.07*Math.sin(g.time*3+i)
  })
  const margin=wide*.46
  const x=g.w<margin*2?g.w/2:clamp(p.x,margin,g.w-margin)
  const span=high*.46,z=g.h<span*2?g.h/2-.58:clamp(p.z,span-1.5,g.h-span+1)
  camera.position.set(x,28,z+22);camera.lookAt(x,0,z)
  renderer.render(scene,camera)
 }
 return {build,resize,draw,loop:fn=>renderer.setAnimationLoop(fn)}
}
