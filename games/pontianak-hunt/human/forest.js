import * as T from '../three.js'
import {turns,curve,clamp,obstacle} from './physics.js'
const canvas=document.querySelector('#world')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.15,180)
scene.fog=new T.Fog(0x325673,22,122)
const loader=new T.TextureLoader()
const tree=await loader.loadAsync('../tree.webp')
tree.colorSpace=T.SRGBColorSpace
function paint(n,fn){
 const c=document.createElement('canvas');c.width=c.height=n
 fn(c.getContext('2d'),n)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
const asphalt=paint(1024,(c,n)=>{
 c.fillStyle='#1c2e42';c.fillRect(0,0,n,n)
 for(let i=0;i<110000;i++){
  const x=Math.random()*n,y=Math.random()*n
  const shine=Math.pow(Math.sin(x*.017+Math.sin(y*.028)*.12),8)
  c.fillStyle=Math.random()<.49?'#040b1480':'rgba(162,204,255,'+Math.random()*(.16+shine*.49)+')'
  c.fillRect(x,y,Math.random()*15,Math.random()*4)
 }
 c.fillStyle='#dbe5dc'
 for(const x of [150,865])c.fillRect(x,0,9,n)
 for(let i=0;i<3;i++)c.fillRect(506,i*n/3,12,152)
 for(let i=0;i<38000;i++){
  c.fillStyle='#06131a47';c.fillRect(Math.random()*n,Math.random()*n,9,3)
 }
 for(const side of [0,1]){
  c.fillStyle='#142325'
  c.fillRect(side*885,0,139,n)
  for(let i=0;i<14000;i++){
   c.fillStyle=['#080f17','#343824','#223837','#474022','#061720'][i%5]
   c.fillRect(side*885+Math.random()*135,Math.random()*n,5,7)
  }
 }
})
asphalt.wrapT=T.RepeatWrapping;asphalt.anisotropy=4
const arrow=paint(128,c=>{
 c.fillStyle='#111722';c.fillRect(0,0,128,128)
 c.fillStyle='#ffbb39';c.beginPath()
 for(const [x,y] of [[10,6],[64,6],[118,64],[64,122],[10,122],[64,64]])c.lineTo(x,y)
 c.fill()
})
function mesh(geo,options){
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,...options}))
 m.material.forceSinglePass=true;m.frustumCulled=false
 scene.add(m);return m
}
const plane=new T.PlaneGeometry()
const road=mesh(new T.PlaneGeometry(1,1,1,145),{map:asphalt})

// Reflections are brightest along the twin headlight beams and the moonlit lane.
road.material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 viewRoad;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nviewRoad=mvPosition.xyz;')
 s.fragmentShader='varying vec3 viewRoad;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float d=max(1.,-viewRoad.z);
 float x=abs(viewRoad.x);
 float light=(1.-smoothstep(5.,31.,d))*(1.-smoothstep(0.,3.+d*.28,abs(x-1.7)));
 diffuseColor.rgb*=vec3(.92,1.15,1.5)+light*vec3(5.2,1.9,.32);
 diffuseColor.rgb+=vec3(.14,.073,.019)*light*(.24+diffuseColor.b*3.);
 `)
}
// Continuous banks under the tree canopy and steel rails on exposed bends.
const bankMap=paint(512,(c,n)=>{
 for(let i=0;i<2;i++){
  c.save()
  c.translate(i*n,0);c.scale(i?-1:1,1)
  c.drawImage(tree.image,0,tree.image.height*.77,tree.image.width*.35,tree.image.height*.21,0,0,n/2,n)
  c.restore()
 }
})
bankMap.wrapS=T.RepeatWrapping
const railMap=paint(128,c=>{
 const grad=c.createLinearGradient(0,0,0,128)
 ;['#c5dfed','#5c7586','#1c3045','#b6cdd8','#3c4f5c','#182536'].forEach((v,i)=>grad.addColorStop(i/5,v))
 c.fillStyle=grad;c.fillRect(0,0,128,128)
 c.fillStyle='#ffcc50';c.fillRect(58,14,5,35)
})
railMap.wrapS=T.RepeatWrapping
const banks=[-1,1].map(side=>({
 side,plants:mesh(new T.PlaneGeometry(1,1,1,145),{map:bankMap,alphaTest:.3,color:0x92a8ba}),
 rail:mesh(new T.PlaneGeometry(1,1,1,145),{map:railMap})
}))
const woods=Array.from({length:48},(_,i)=>{
 const m=mesh(plane,{map:tree,transparent:true,depthWrite:false,alphaTest:.05})
 m.material.color.setScalar(.38+.34*Math.sin(i*23)**2)
 m.material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a*=smoothstep(.0,.12,vMapUv.x)*smoothstep(.0,.085,vMapUv.y);')
 }
 return m
})
const [deer,log]=await Promise.all(['deer.webp','log.webp'].map(async name=>{
 const m=await loader.loadAsync(name);m.colorSpace=T.SRGBColorSpace;return m
}))
const hole=paint(512,c=>{
 const grad=c.createRadialGradient(246,250,45,245,260,232)
 ;['#101925','#142232','#03060b','#756953','#161c26'].forEach((color,i)=>grad.addColorStop([0,.58,.76,.88,1][i],color))
 c.fillStyle=grad;c.beginPath()
 for(let i=0;i<90;i++){
  const a=i*Math.PI/45,r=202+Math.sin(a*6)*15+25*Math.random()
  c.lineTo(256+r*Math.cos(a),256+r*Math.sin(a))
 }
 c.closePath();c.fill();c.strokeStyle='#b09874';c.lineWidth=10;c.stroke()
 for(let i=0;i<70;i++){
  c.fillStyle='#89acbd66';c.fillRect(172+Math.random()*132,180+Math.random()*100,Math.random()*32,3)
 }
})
const hazards={deer:mesh(plane,{map:deer,transparent:true}),log:mesh(plane,{map:log,transparent:true}),hole:mesh(plane,{map:hole,transparent:true})}
function renderHazard(g){
 const o=obstacle(g)
 for(const m of Object.values(hazards))m.visible=false
 if(o.d>100||Math.abs(o.x)>5.7)return
 const m=hazards[o.type],r=track[o.s]
 m.visible=true
 if(o.type==='hole'){
  m.scale.set(2.5,3.2,1);place(m,r,o.x,.025);m.rotation.order='YXZ';m.rotation.x=-Math.PI/2
 }else if(o.type==='deer'){
  m.scale.set(-o.side*1.94,1.12,1)
  place(m,r,o.x,.57+.15*Math.abs(Math.sin(g.crossing*9)))
 }else{
  m.scale.set(-o.side*5.35,1.16,1);place(m,r,o.x,.55)
 }
}
const markers=Array.from({length:19},()=>[mesh(plane,{map:arrow}),mesh(plane,{color:0x839298})])
// Sample a ribbon using the same curvature as the vehicle. Each metre has a tangent.
const track=[]
let X=0,Z=0,A=0,j=0
for(let s=0;s<6500;s++){
 if(s>turns[j].end)j++
 const k=curve(s,turns[j])
 track.push({x:X,z:Z,a:A,k})
 A+=k;X+=Math.sin(A);Z-=Math.cos(A)
}
export function resize(){
 const a=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1900000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight)
 cam.fov=a<1?84:61
 cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*(a<1?.105:.042),innerWidth,innerHeight)
 cam.updateProjectionMatrix()
}
resize()
function place(m,p,x,y){
 m.position.set(p.x+x*Math.cos(p.a),y,p.z+x*Math.sin(p.a));m.rotation.y=-p.a
}
export function render(g,t){
 const s=Math.floor(g.s),fraction=g.s-s,p=track[s],q=track[s+1]
 const yaw=p.a+p.k*fraction
 cam.position.set(p.x+(q.x-p.x)*fraction+g.x*Math.cos(yaw),1.62+.012*Math.sin(g.s*.43)+g.impact*.12*Math.sin(51*t),p.z+(q.z-p.z)*fraction+g.x*Math.sin(yaw))
 cam.rotation.set(0,-yaw-g.path*.74-g.slip*.76,g.roll,'YXZ')

 const {position,uv}=road.geometry.attributes
 for(let i=0;i<=145;i++){
  const at=Math.max(0,s+i-2),r=track[at]
  for(const {side,plants,rail} of banks){
   const exposed=at%155>75&&r.k*side<0
   for(const [m,edge,far,bottom,top] of [[plants,4.87,8.2,-.045,exposed?.34:1.55],[rail,5.18,5.18,r.k*side<0?.46:-.46,r.k*side<0?.78:-.14]]){
    const a=m.geometry.attributes
    a.position.setXYZ(2*i,r.x+side*edge*Math.cos(r.a),bottom,r.z+side*edge*Math.sin(r.a))
    a.position.setXYZ(2*i+1,r.x+side*far*Math.cos(r.a),top,r.z+side*far*Math.sin(r.a))
    a.uv.setXY(2*i,at/9,0);a.uv.setXY(2*i+1,at/9,1)
   }
  }
  for(let n=0;n<2;n++){
   const side=n?6.25:-6.25
   position.setXYZ(i*2+n,r.x+side*Math.cos(r.a),0,r.z+side*Math.sin(r.a))
   uv.setXY(i*2+n,n,at/19)
  }
 }
 position.needsUpdate=uv.needsUpdate=true
 for(const {plants,rail} of banks)for(const m of [plants,rail]){
  const a=m.geometry.attributes
  a.position.needsUpdate=a.uv.needsUpdate=true
 }
 const base=Math.floor(g.s/5)
 for(let i=0;i<woods.length;i++){
  const id=base+Math.floor(i/2),sign=i%2?1:-1
  const at=id*5+(i%2)*2
  const m=woods[(id*2+i%2)%woods.length],r=track[at]
  const w=12+4*Math.sin(id*7.4+sign)
  // Gaps in the canopy expose the distant ridges on the outside of mountain bends.
  m.visible=!(id%31>15&&sign*r.k<0)&&at>g.s-1
  if(!m.visible)continue
  m.scale.set(-sign*w,w*.88,1)
  place(m,r,sign*(5.3+w*.28),w*.395)
  m.material.opacity=clamp((119-at+g.s)/43,0,1)
 }
 markers.forEach(([sign,post],i)=>{
  const at=(Math.floor(g.s/6)+i)*6,r=track[at],dir=Math.sign(r.k)
  sign.visible=post.visible=!!dir&&at>g.s+4.5
  if(!dir)return
  sign.scale.set(dir*1.03,1.03,1);post.scale.set(.09,1.25,1)
  place(sign,r,-dir*5.04,1.69);place(post,r,-dir*5.04,.6)
 })
 renderHazard(g)
 renderer.render(scene,cam)
}
