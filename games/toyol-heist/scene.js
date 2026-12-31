import {patrol} from './patrol.js'
import {bake,furnishings} from './scenery.js'
import {toyol} from './toyol.js?v=4'
import * as T from './three.js'
import {maps,ground,irradiance} from './surfaces.js?v=4'
import {clamp,ray} from './model.mjs?v=4'
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,9,6),tube=new T.CylinderGeometry(.5,.5,1,10),tip=new T.CylinderGeometry(0,.5,1,7)
const materials=new Map()
const surfaces=new Map([
 [0x27ad99,5],[0x532a31,8],[0x13597c,5],[0x604835,13],[0x474e56,14],
 [0x918a7d,10],[0xb59470,17],[0xff932d,15],[0x4576b8,16],[0x874538,13],
 [0xba6740,13],[0xd0ba99,12],[0xa5a4cb,12],[0x714d86,13],[0x4d2830,13],
 [0x28445e,10],[0x126b69,5],[0x26354a,16]
])
const roomLight={value:null},roomScale={value:new T.Vector3()}
function lightRoom(shader){
 shader.uniforms.roomLight=roomLight
 shader.uniforms.roomScale=roomScale
 shader.vertexShader='varying vec2 roomUV; uniform vec3 roomScale;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\n roomUV=(modelMatrix*vec4(position,1.)).xz*roomScale.xy;')
 shader.fragmentShader='varying vec2 roomUV; uniform sampler2D roomLight;\n'+shader.fragmentShader.replace(
  '#include <opaque_fragment>',`
  vec3 bounce=texture2D(roomLight,roomUV).rgb;
  outgoingLight*=.115+1.65*bounce*bounce;
  #include <opaque_fragment>`)
}
function mesh(parent,geometry,x,y,z,w,h,d,color,flat=false){
 const key=color+':'+flat
 if(!materials.has(key)){
  const map=maps[surfaces.get(color)]
  materials.set(key,flat?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color:map?(color===0x26354a?0x8493aa:0xffffff):color,map:map||null,flatShading:false}))
 }
 if(!flat)materials.get(key).onBeforeCompile=lightRoom
 const m=new T.Mesh(geometry,materials.get(key))
 m.castShadow=!flat&&w>.15&&h>.12;m.receiveShadow=!flat
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
const box=(p,...a)=>mesh(p,cube,...a),ball=(p,...a)=>mesh(p,sphere,...a),cyl=(p,...a)=>mesh(p,tube,...a)
function group(parent,x=0,y=0,z=0){
 const m=new T.Group();parent.add(m);m.position.set(x,y,z);return m
}
const black=0x171318,gold=0xffbc37,cream=0xffebbe,teal=0x138b86,wood=0x874538,ink=0x242932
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
 m.material.onBeforeCompile=lightRoom
 m.receiveShadow=true
 m.rotation.x=-Math.PI/2;m.scale.set(g.w,g.h,1);m.position.set(g.w/2,0,g.h/2);scene.add(m)
 box(scene,g.w/2,-.26,g.h/2,g.w+.4,.48,g.h+.4,ink)
 const wall=l?0x28445e:0x4d2830
 box(scene,g.w/2,.87,-.1,g.w+.4,1.75,.23,wall)
 box(scene,g.w/2,1.77,-.1,g.w+.5,.1,.32,l?teal:wood)
 box(scene,g.w/2,.12,.067,g.w,.23,.085,0x604835)
 if(l===1){
  for(const y of [1.56,1.71])cyl(scene,g.w/2,y,.15,.074,g.w,.074,0x474e56).rotation.z=Math.PI/2
  for(let x=2.1;x<g.w;x+=5){
   cyl(scene,x,.91,.15,.09,1.64,.09,0x474e56)
   for(const y of [.4,1.28,1.77])cyl(scene,x,y,.15,.138,.088,.138,ink)
  }
 }
 for(let x=1;x<g.w;x+=5){
  box(scene,x,1,.04,1.4,1.22,.09,ink)
  for(const k of [-1,1])box(scene,x+k*.29,1,.1,.52,1,.08,l?0x688595:0x5183a7,true)
  box(scene,x,1,.16,1.3,.07,.09,wall)
  box(scene,x,.42,.13,1.55,.12,.33,l?ink:wood)
  if(l===1){
   for(let j=0;j<9;j++)box(scene,x,.52+j*.115,.18,1.38,.037,.1,0x474e56).rotation.x=-.34
   if(x+2<g.w){
    box(scene,x+2.45,.865,.06,1.5,1.73,.12,0x604835)
    box(scene,x+2.45,1.16,.13,.82,.39,.05,0x688595,true)
    box(scene,x+2.98,.82,.16,.22,.045,.1,0xc39855)
    box(scene,x+2.45,1.87,.08,1.6,.06,.15,0xe5fbff,true)
   }
  }
  if(!l)for(const side of [-1,1]){
   const panel=group(scene,x+side*.91,1,.13)
   panel.rotation.y=-side*.23
   box(panel,0,0,0,.46,1.26,.1,wood)
   for(let i=-2;i<=2;i++)box(panel,0,i*.2,.07,.39,.13,.08,0x713832).rotation.x=-.28
  }
  glow(scene,x,1.06,.25,2.6,0x62cdff)
  if(l!==1&&x+2<g.w){
   cyl(scene,x+2.48,1.27,.22,.42,.54,.42,l===2?0xffc067:0xffc657,true)
   glow(scene,x+2.48,1.42,.38,2.35,l===2?0xffa740:0xff9b25)
   for(const y of [.97,1.57])cyl(scene,x+2.48,y,.22,.45,.09,.45,ink)
  }
 }
 for(const x of [-.09,g.w+.09]){
  box(scene,x,.32,g.h/2,.18,.66,g.h,wall)
  box(scene,x,.68,g.h/2,.22,.07,g.h,l?0x474e56:0xc17c4b)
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
const {decorate,carousel}=furnishings({box,ball,cyl,mesh,group,glow})
function prop(scene,b,l){
 const {kind,w,d}=b,p=group(scene,b.x,0,b.z)
 const trim=l?0x263751:0x532a31
 decorate(p,b,l)
 if(kind==='plant'){
  box(p,0,.2,0,w,.4,d,cream)
  for(const i of [-.85,0,.85])plant(p,0,.4,i)
 }else if(kind==='sofa'||kind==='bench'){
  const col=l?0x612731:0x126b69
  box(p,0,.34,0,w,.6,d,col)
  box(p,0,.85,-d/2+.15,w,.77,.32,col)
  for(const k of [-1,1]){
   box(p,k*1.32,.69,0,.31,.58,d,col)
   box(p,k*.57,.67,.12,1.1,.22,d-.35,l?0x823945:0x27ad99)
   const cushion=box(p,k*.95,.98,-.21,.49,.54,.26,k>0?gold:cream);cushion.rotation.z=k*.26
  }
 }else if(kind==='shelf'){
  box(p,0,.56,0,w,1.12,d,trim)
  for(let i=-1;i<=1;i++){
   box(p,0,1.14,i,w,.05,.95,wood)
   for(let j=-2;j<=2;j++)box(p,j*.2,1.26,i,.15,.24,.63,[cream,teal,wood,gold,ink][j+2])
  }
  plant(p,0,1.38,-.9)
 }else if(['table','desk','shop'].includes(kind)){
  if(kind==='shop'){
   box(p,0,.45,0,w,.84,d,ink)
   box(p,0,.63,0,w+.02,.09,d+.02,0xffc776,true)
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
   box(p,-.46,1.56,-.16,1.17,.68,.03,0x14212c,true)
   box(p,-.46,.94,.32,1,.07,.35,ink)
   const id=Math.floor(b.x/5)+Math.floor(b.z/5)
   for(let i=0;i<3;i++){
    box(p,-.46,.98,.21+i*.1,.86,.012,.052,0xb4bbc3)
    for(let j=0;j<6;j++)box(p,-.88+j*.155,.994,.21+i*.1,.132,.012,.055,0x3d4447)
    if(id%2)box(p,-.64,1.73-i*.12,-.137,.65-.13*i,.025,.015,0x75caff,true)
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
function fan(scene,n,lens){
 const geom=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(60*9),3)
 geom.setAttribute('position',verts)
 const colors=new T.BufferAttribute(new Float32Array(60*3*4),4)
 for(let i=0;i<60;i++){
  const a=.28+.19*Math.sin(Math.PI*(i+.5)/60)**2
  colors.setXYZW(i*3,1,1,1,.37)
  colors.setXYZW(i*3+1,1,1,1,a)
  colors.setXYZW(i*3+2,1,1,1,a)
 }
 geom.setAttribute('color',colors)
 const mat=new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false})
 mat.forceSinglePass=true
 const m=new T.Mesh(geom,mat);m.frustumCulled=false;scene.add(m)
 // A translucent shaft ends at the same clipped ray as the floor footprint.
 const shaft=lens?geom.clone():null
 const source=new T.Vector3()
 let beam
 if(shaft){
  beam=new T.Mesh(shaft,mat)
  beam.frustumCulled=false;scene.add(beam)
  const rgba=shaft.attributes.color
  for(let i=0;i<60;i++){
   const a=Math.sin(Math.PI*(i+.5)/60)**3
   rgba.setXYZW(3*i,1,1,1,.13*a)
   rgba.setXYZW(3*i+1,1,1,1,.035*a)
   rgba.setXYZW(3*i+2,1,1,1,.035*a)
  }
 }
 return {dispose(){geom.dispose();mat.dispose();shaft?.dispose()},update(g){
  lens?.getWorldPosition(source)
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
  if(shaft){
   const points=shaft.attributes.position
   points.array.set(verts.array)
   for(let i=0;i<60;i++)points.setXYZ(3*i,source.x,source.y,source.z)
   points.needsUpdate=true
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
 light.intensity=1.86
 const ambient=new T.HemisphereLight(0xc6ddff,0xb79886,1.04)
 const rim=new T.DirectionalLight(0x95c5ff,.88)
 rim.position.set(2,1,-4)
 renderer.shadowMap.enabled=true
 light.castShadow=true
 light.shadow.mapSize.set(1024,1024)
 light.shadow.normalBias=.031;light.shadow.bias=-.00035
 light.shadow.radius=1.4
 let g,hero,actors,items,ring,marker,ride,dispose=[],wide,high
 function resize(){
  const w=innerWidth,h=innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  renderer.setSize(w,h,false)
  high=Math.max(8.9,8.1*h/w)
  wide=high*w/h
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
  roomLight.value?.dispose()
  roomLight.value=irradiance(g);roomScale.value.set(1/g.w,1/g.h,0)
  const shell=group(scene)
  dispose=[floor(g,shell)]
  ride=null
  for(const b of g.blocks){
   if(b.kind==='carousel'){
    ride=carousel(scene,b)
    dispose.push(bake(ride))
   }
   else prop(shell,b,g.level)
  }
  dispose.push(bake(shell))
  light.color.set([0xffd6a6,0xe7f2ff,0xffd0a1][g.level])
  hero=toyol(scene)
  if(!hero.root.userData.shadow){shadow(hero.root,1.08);hero.root.userData.shadow=true}
  actors=g.guards.map((n,i)=>{
   const a=patrol(scene,n,i,glow,shadow)
   a.fan=fan(scene,n,a.lens);dispose.push(a.fan.dispose)
   return {...a,n}
  })
  items=g.loot.map(o=>loot(scene,o))
  ring=new T.Mesh(new T.RingGeometry(.35,.386,40),new T.MeshBasicMaterial({color:0xafff72}))
  ring.rotation.x=-Math.PI/2;scene.add(ring)
  // Only draw an overhead locator where the camera ray crosses a tall prop.
  marker=new T.Mesh(new T.RingGeometry(.21,.245,28),new T.MeshBasicMaterial({
   color:0xcbff78,transparent:true,opacity:.88,depthTest:false,depthWrite:false}))
  marker.rotation.x=-.86;marker.renderOrder=5;scene.add(marker)
  dispose.push(()=>{for(const m of [marker,ring]){m.geometry.dispose();m.material.dispose()}})
  resize()
 }
 function draw(){
  const p=g.player
  hero.pose(g)
  if(ride)ride.rotation.y=g.time*.38
  for(const {pose,fan} of actors){
   pose(g.time)
   fan.update(g)
  }
  marker.visible=g.blocks.some(b=>{
   const distance=b.z-p.z-b.d/2
   const height=b.kind==='carousel'?2.65:b.kind==='shop'?2:b.kind==='shelf'?1.87:b.kind==='arcade'?1.6:1.23
   return distance>0&&distance<(height-.59*hero.root.scale.y)*24/28&&Math.abs(b.x-p.x)<b.w/2+.15
  })
  marker.position.set(p.x,.94*hero.root.scale.y,p.z);marker.material.color.set(g.seen?0xff566c:0xcbff78)
  ring.position.set(p.x,.045,p.z);ring.material.color.set(g.seen?0xff344f:0x9fff61)
  items.forEach((m,i)=>{
   const o=g.loot[i];m.visible=!o.taken;m.rotation.y=.64*Math.sin(g.time*1.5+i)
   if(o.kind==='gem')m.rotation.x=.23*Math.sin(g.time*2+i)
   m.position.y=o.height+.23+.07*Math.sin(g.time*3+i)
  })
  const margin=wide*.36
  const x=g.w<margin*2?g.w/2:clamp(p.x,margin,g.w-margin)
  const span=high*.41,z=g.h<span*2?g.h/2-.58:clamp(p.z,span-1.08,g.h-span+.52)
  camera.position.set(x,28,z+24);camera.lookAt(x,0,z)
  renderer.render(scene,camera)
 }
 return {build,resize,draw,loop:fn=>renderer.setAnimationLoop(fn)}
}
