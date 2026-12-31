// One atlas, one opaque draw per collectible. The lower tiles supply material
// details on the sides, so the engraving stays on the face of each piece.
import * as T from './three.js'
import {bake} from './scenery.js'
const image=new Image()
image.src='heirlooms.jpg'
await image.decode()
function texture(size,draw){
 const c=document.createElement('canvas')
 c.width=c.height=size
 draw(c.getContext('2d'),size)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
const atlas=texture(1024,a=>{
 a.scale(256,256)
 function tile(i,paint){
  a.save();a.translate(i%4,i>>2);a.beginPath();a.rect(0,0,1,1);a.clip();paint();a.restore()
 }
 function fill(style){a.fillStyle=style;a.fillRect(0,0,1,1)}
 function gradient(vertical,colors){
  const g=a.createLinearGradient(0,0,vertical?0:1,vertical?1:0)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  fill(g)
 }
 const gold=['#733607','#ffbd43','#fff4a4','#ae580e','#f6aa29','#fff5a5','#d57112','#824214']
 const src=[[1,2,624,596],[632,4,615,592],[3,604,622,631],[633,602,615,624]].map(rect=>rect.map(n=>n*image.naturalWidth/1254))
 for(let i=0;i<4;i++)tile(i,()=>a.drawImage(image,...src[i],0,0,1,1))
 tile(4,()=>{
  gradient(false,gold)
  for(let i=0;i<96;i++){a.fillStyle='#53260888';a.fillRect(i/96,0,.004,1)}
  for(let i=0;i<6;i++){a.fillStyle='#632906';a.fillRect(0,i/6,.999,.035);a.fillStyle='#ffd86e';a.fillRect(0,i/6+.035,1,.012)}
 })
 tile(5,()=>{
  gradient(true,['#96d88c','#386743','#86ab64','#244a33'])
  for(let j=0;j<23;j++){a.fillStyle=j%2?'#d6f2a878':'#153525a0';a.fillRect(0,j/23,1,.018)}
 })
 tile(6,()=>gradient(false,['#b7874d','#fff0be','#fff7db','#edda9e','#bd8e58']))
 tile(7,()=>{
  a.drawImage(image,...src[1],0,0,1,1)
  a.globalCompositeOperation='multiply';fill('#ff3036')
 })
 tile(8,()=>gradient(false,gold))
 tile(9,()=>gradient(true,['#c81745','#53051a','#290412','#8d0c30']))
 tile(10,()=>gradient(true,['#dfffff','#3796de','#0f3269','#79efff']))
 tile(11,()=>gradient(true,['#fff1a3','#ffc138','#8d4206']))
})
const time={value:0}
const finish=new T.MeshBasicMaterial({map:atlas})
finish.onBeforeCompile=shader=>{
 shader.uniforms.lootTime=time
 shader.vertexShader='varying vec3 objectPos;varying float delay;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  objectPos=position;
  delay=dot(modelMatrix[3].xz,vec2(1.57,2.17));
 `)
 shader.fragmentShader='varying vec3 objectPos; varying float delay; uniform float lootTime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  // A narrow moving reflection across metal, soft light on the folded notes.
  float lane=fract(lootTime*.39+delay)*3.6-1.8-objectPos.x+.32*objectPos.z;
  float shine=exp(-lane*lane*92.);
  vec2 cell=floor(vec2(vMapUv.x,1.-vMapUv.y)*4.);
  float id=cell.y*4.+cell.x;
  if(id==1.||id==4.||id==8.||id==11.)outgoingLight+=vec3(1.,.74,.23)*(.08+shine*.94);
  if(id==0.)outgoingLight*=vec3(.75,1.38,.97);
  if(id==4.)outgoingLight*=vec3(.68,.48,.32);
  if(id==1.)outgoingLight*=vec3(1.28,1.06,.8);
  if(id==3.)outgoingLight+=vec3(.04,.19,.28)+vec3(.72,.93,1.)*shine;
  if(id==2.)outgoingLight*=1.5;
  #include <opaque_fragment>
 `)
}
const circle=new T.CylinderGeometry(.5,.5,1,32),box=new T.BoxGeometry(),bead=new T.SphereGeometry(.5,10,7)
function part(p,geo,x,y,z,w,h,d,side,top=side){
 const g=geo.clone(),{position,normal,uv}=g.attributes
 for(let i=0;i<uv.count;i++){
  const cap=normal.getY(i)>.99&&side!==top
  const id=cap?top:side
  const u=cap?position.getX(i)+.5:uv.getX(i),v=cap?.5-position.getZ(i):uv.getY(i)
  uv.setXY(i,((id%4)+.012+u*.976)/4,1-((id>>2)+.012+(1-v)*.976)/4)
 }
 const m=new T.Mesh(g,finish)
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m)
 return m
}
function bills(p){
 for(let i=0;i<3;i++){
  const layer=part(p,box,0,.032+i*.06,0,.9,.062,.484,5,0)
  layer.rotation.y=(2-i)*.033
 }
 part(p,box,.035,.099,0,.16,.203,.508,6)
 part(p,circle,.045,.217,0,.179,.038,.179,7)
}
function coins(p){
 for(const [x,z,h,r] of [[0,-.163,.376,.38],[-.218,.062,.226,.357],[.205,.093,.16,.374],[-.089,.295,.036,.28],[.067,.32,.063,.28]]){
  part(p,circle,x,h/2,z,r,h,r,4,1)
 }
}
function ring(p){
 // Pinched velvet pillow with a raised centre and a gold welt.
 const g=new T.BoxGeometry(1,1,1,12,3,12)
 const quilt=part(p,g,0,.084,0,.87,.165,.69,9,2)
 const pos=quilt.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const bulge=(1-4*x*x)*(1-4*z*z)
  pos.setXYZ(i,x*(1-.31*z*z),y+(y>0?.24*bulge:0),z*(1-.31*x*x))
 }
 for(const s of [-1,1])for(const t of [-1,1])part(p,bead,s*.4,.103,t*.32,.069,.08,.072,11)
 // Open gold band and shoulders under the prong setting.
 const setting=new T.Group()
 setting.position.set(0,.432,.113);setting.rotation.x=-.68;p.add(setting)
 const band=new T.RingGeometry(.225,.294,40)
 for(const s of [-1,1]){
  const edge=part(setting,band,0,0,s*.054,1,1,1,8)
  if(s<0)edge.rotation.y=Math.PI
  const rim=part(setting,circle,0,0,0,s>0?.588:.45,.108,s>0?.588:.45,8)
  const indices=Array.from(rim.geometry.index.array.slice(0,32*6))
  rim.geometry.setIndex(s>0?indices:indices.reverse())
  rim.rotation.x=Math.PI/2
 }
 const crown=new T.Group()
 crown.position.set(0,.255,0);crown.rotation.x=1.17;setting.add(crown)
 part(crown,circle,0,0,0,.435,.084,.435,8,11)
 part(crown,new T.CylinderGeometry(.5,.36,1,16),0,.079,0,.436,.108,.436,10,3)
 for(const s of [-1,1])for(const t of [-1,1]){
  part(crown,bead,s*.147,.086,t*.147,.054,.134,.054,11)
 }
}
const shapes={}
for(const [kind,build] of Object.entries({cash:bills,coins,gem:ring})){
 const p=new T.Group();build(p);bake(p);shapes[kind]=p.children.find(child=>child.isMesh)
}
const plane=new T.PlaneGeometry()
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(64,a=>{
 const grad=a.createRadialGradient(32,32,6,32,32,32)
 grad.addColorStop(0,'#130608f0');grad.addColorStop(.6,'#0b0304ab');grad.addColorStop(1,'#10050200')
 a.fillStyle=grad;a.fillRect(0,0,64,64)
})})
const sparkle=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,a=>{
 a.translate(64,64)
 const g=a.createRadialGradient(0,0,0,0,0,60)
 g.addColorStop(0,'#ffffff');g.addColorStop(.24,'#9ce7ffc9');g.addColorStop(1,'#92dbff00')
 a.fillStyle=g;a.fillRect(-64,-64,128,128)
 a.fillStyle='#fff';a.beginPath()
 for(let i=0;i<8;i++){const r=i%2?6:62;a.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r)}
 a.closePath();a.fill()
})})
const dust=[0xffaf28,0xffdf7b,0xfff5bf].map(color=>new T.MeshBasicMaterial({color}))
function burst(parent){
 const p=new T.Group();parent.add(p)
 for(let j=0;j<16;j++)p.add(new T.Mesh(box,dust[j%3]))
 return p
}
export function loot(scene,o,i){
 const gem=o.kind==='gem',root=new T.Group()
 scene.add(root)
 root.position.set(o.x,o.height+.012,o.z-(gem?.15:0))
 root.rotation.y=gem?.09:Math.sin(i*7.4+1)*.32
 const m=shapes[o.kind].clone(),shadow=new T.Mesh(plane,shade)
 shadow.rotation.x=-Math.PI/2
 shadow.scale.set(1.46,gem?1.08:1,1)
 root.add(shadow,m)
 let glint,particles,start
 if(gem){
  glint=new T.Mesh(plane,sparkle);glint.rotation.set(-.86,.02,.34)
  glint.position.set(.13,.826,-.083)
  root.add(glint)
 }
 return t=>{
  time.value=t
  if(!o.taken){
   if(glint)glint.scale.setScalar(.39*Math.max(0,Math.sin(t*3.2+i*2.3))**14)
   return
  }
  if(!root.visible)return
  start??=t
  const age=t-start
  if(age>.55){root.visible=false;root.clear();return}
  particles??=burst(root)
  if(glint)glint.visible=false
  const k=Math.max(0,1-age/.145)
  m.scale.setScalar(k);m.position.y=age*1.6;m.visible=k>0
  shadow.visible=k>.6
  particles.children.forEach((s,j)=>{
   const a=j*2.4,u=age/(.35+(j%5)*.048)
   s.visible=u<1
   const radius=.08+(.41+.09*(j%4))*Math.sin(Math.min(1,u)*2.34)
   s.position.set(Math.sin(a)*radius,.18+u*(2.5-u*1.82)+.13*Math.sin(a),Math.cos(a)*radius)
   s.rotation.set(a+u*6,a,u*9)
   s.scale.setScalar(.081*(1-u*u))
  })
 }
}
