// The model faces local +Z. Shared rigid meshes keep the animation independent of game physics.
import {dashDuration} from './model.mjs?v=5'
import * as T from './three.js'
const PI=Math.PI
import {joint,loft,sweep,wrap,fabric} from './rig.js'
const skin=0x899246,olive=0x636c38,ink=0x291c22,red=0x661719,gold=0xc78630
function paint(width,height,draw){
 const c=document.createElement('canvas');c.width=width;c.height=height
 const a=c.getContext('2d')
 a.lineJoin='round';a.lineCap='round';draw(a)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function fill(a,d,color){a.fillStyle=color;a.fill(new Path2D(d))}
function band(a,y,height,n){
 a.save();a.translate(0,y);a.scale(512/n,height)
 a.fillStyle='#f6b240';a.fillRect(0,0,n,1)
 a.fillStyle='#893124';a.fillRect(0,.13,n,.74)
 for(let i=0;i<n;i++){
  fill(a,'M0 .5 L.5 .02 L1 .5 L.5 .98Z','#ffc652')
  fill(a,'M.28 .5 L.5 .25 L.72 .5 L.5 .75Z','#a24022')
  a.translate(1,0)
 }
 a.restore()
}
function silkPaint(a){
 a.fillStyle='#eb9623';a.fillRect(0,0,512,256)
 for(let j=0;j<8;j++)band(a,j*32,30,24)
}
const unit=new T.SphereGeometry(1,12,9)
function build(){
 const root=new T.Group(),body=joint(root),head=joint(body,0,1.34,.235)
 const materials=new Map(),rig=[]
 const mapFace=wrap(2,7,.39,.12,.96),cloth=wrap(5,5,.42,0,1),silk=paint(512,256,silkPaint)
 function part(parent,geometry,color,x=0,y=0,z=0){
  if(!materials.has(color)){
   const props=color.isTexture?{map:color}:{color}
   materials.set(color,new T.MeshLambertMaterial({...props,emissive:color===mapFace?0x98ac75:color.isTexture?0x795540:0x0f0906,emissiveMap:color.isTexture?color:null,side:T.DoubleSide}))
  }
  const m=new T.Mesh(geometry,materials.get(color))
  m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
 }
 function ball(parent,color,x,y,z,w,h,d){
  const b=part(parent,unit,color,x,y,z);b.scale.set(w,h,d);return b
 }
 function shape(parent,color,coords,n){return part(parent,sweep(coords,n),color)}
 const skull=loft([[.5,0,0],[.474,.18,.18],[.40,.314,.32],[.27,.387,.39],[.155,.413,.424],[.094,.413,.445],[.034,.398,.414],[-.041,.408,.421],[-.127,.346,.389,.017],[-.21,.29,.337,.054],[-.279,.246,.311,.067],[-.348,.158,.227,.129],[-.393,.081,.126,.193],[-.402,0,0,.201]],48)
 // Recess the sockets, project the cheekbones and the bridge of the nose.
 const pos=skull.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
  if(z<.15)continue
  const bell=(cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2))
  pos.setZ(i,z+.062*bell(0,-.112,.073,.115)-.043*bell(.196,.031,.095,.048)+.03*bell(.23,-.044,.09,.05))
 }
 skull.computeVertexNormals()
 part(head,skull,mapFace)
 head.scale.set(.88,.91,.9)
 for(const k of [-1,1]){
  const ear=joint(head)
  ear.scale.set(.91*k,1,.91)
  shape(ear,skin,[[.36,-.091,0,.09,.134],[.442,-.071,0,.091,.148],[.538,-.023,-.028,.067,.137],[.614,.058,-.058,.044,.086],[.735,.157,-.118,.002,.002]],12)
  shape(ear,0x764933,[[.422,-.09,.083,.002,.01],[.474,-.065,.08,.019,.085],[.555,-.004,.034,.015,.077],[.662,.107,-.061,.001,.002]])
  shape(ear,0x998249,[[.428,-.137,.097,.011],[.48,-.082,.098,.021],[.552,-.028,.056,.006]])
 }
 part(body,loft([[1.32,.116,.116,.187],[1.15,.128,.132,.132],[1.01,.16,.14,.104]]),fabric[7])
 part(body,loft([[1.14,.13,.14,.114],[1.062,.255,.17,.084],[.95,.237,.175,.058],[.81,.186,.142,.017],[.72,.19,.133,.013],[.59,.234,.169],[.518,.25,.19],[.51,.001,.001]]),cloth)
 part(body,loft([[.76,.2,.155,.019],[.72,.207,.16,.01],[.665,.224,.167,.002]]),silk)
 ball(body,gold,.093,.71,.155,.055,.054,.052)
 const sash=joint(body,.096,.699,.169)
 part(sash,loft([[0,.06,.025],[-.2,.078,.031,.056],[-.36,.08,.019,.088]],8),silk)
 const pouch=joint(body,-.194,.808,-.155)
 shape(body,0x693122,[[.22,1.044,-.024,.041],[.125,1.009,-.129,.041],[-.125,.884,-.163,.043],[-.29,.78,-.159,.044]])
 part(pouch,loft([[.054,.114,.099],[0,.083,.077],[-.116,.17,.156],[-.24,.19,.18],[-.31,.14,.137],[-.36,0,0]]),fabric[8])
 ball(pouch,gold,0,-.01,0,.107,.036,.108)
 ball(pouch,gold,0,-.191,-.178,.055,.058,.016)
 ball(pouch,0x7c3b25,0,-.191,-.193,.024,.025,.006)
 for(const side of [-1,1]){
  shape(pouch,0xe3a347,[[0,0,-.083,.012],[.07*side,.04,-.111,.014],[.104*side,-.015,-.121,.014],[0,-.01,-.113,.011],[.047*side,-.087,-.154,.007]])
 }
 for(const k of [-1,1]){
  const thigh=joint(root,k*.123,.568,-.035),shin=joint(thigh,0,-.28),foot=joint(shin,0,-.31)
  thigh.scale.set(.72,1,.78)
  part(thigh,loft([[.056,.075,.116],[0,.165,.165],[-.172,.179,.17],[-.26,.136,.134],[-.3,.103,.103]]),ink)
  ball(shin,olive,0,-.135,0,.079,.193,.081)
  ball(shin,0x37273b,0,0,0,.129,.102,.128)
  ball(foot,skin,0,0,.05,.109,.078,.172)
  for(let j=0;j<4;j++)ball(foot,skin,(j-1.5)*k*.054,-.027,.199-j*.014,.036,.044,.061)
  const arm=joint(body,k*.229,1.014,.066),elbow=joint(arm,0,-.352),hand=joint(elbow,0,-.36)
  arm.scale.set(.69,1,.76)
  part(arm,loft([[.052,.037,.04],[.02,.127,.13],[-.115,.15,.147],[-.2,.154,.154],[-.208,.08,.08]]),red)
  part(arm,loft([[-.141,.155,.15],[-.198,.158,.158]]),silk)
  ball(arm,olive,0,-.237,0,.084,.133,.084)
  ball(elbow,fabric[7],0,-.147,0,.076,.234,.079)
  ball(hand,skin,0,-.023,0,.089,.1,.052)
  const fingers=joint(hand,0,-.076,0)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.05
   shape(fingers,skin,[[x,0,0,.024],[x*1.32,-.074,0,.021],[x*1.43,-.129+Math.abs(x)*.33,-.016,.016],[x*1.38,-.222+Math.abs(x)*.33,.036,.002]],6)
  }
  ball(hand,skin,-k*.085,-.055,.024,.029,.061,.034).rotation.z=-k*.36
  rig.push({k,arm,elbow,hand,fingers,thigh,shin,foot})
 }
 // Batch solid components on each joint, leaving the moving joints independent.
 const solid=new T.MeshLambertMaterial({vertexColors:true,emissive:0x0f0906,side:T.DoubleSide})
 root.traverse(node=>{
  const pieces=node.children.filter(o=>o.isMesh&&!o.material.map)
  if(pieces.length<2)return
  const verts=[],colors=[],normals=[],indices=[]
  for(const m of pieces){
   m.updateMatrix()
   const geo=m.geometry.clone().applyMatrix4(m.matrix)
   const offset=verts.length/3
   verts.push(...geo.attributes.position.array)
   normals.push(...geo.attributes.normal.array)
   for(const i of geo.index.array)indices.push(i+offset)
   for(let i=0;i<geo.attributes.position.count;i++)colors.push(...m.material.color.toArray())
   node.remove(m)
  }
  const merged=new T.BufferGeometry()
  for(const [attr,data] of [['position',verts],['normal',normals],['color',colors]])
   merged.setAttribute(attr,new T.BufferAttribute(new Float32Array(data),3))
  merged.setIndex(indices)
  const m=new T.Mesh(merged,solid);m.castShadow=true;node.add(m)
 })
 return {root,body,head,sash,pouch,rig}
}
// One Toyol per game. Reuse its geometry and painted materials across restarts.
let model
// Soft motes stay in world space as the Toyol slides away from the launch point.
function dustCloud(){
 const map=paint(64,64,c=>{
  const ramp=c.createRadialGradient(32,32,0,32,32,32)
  ramp.addColorStop(0,'#fff5dc');ramp.addColorStop(.46,'#e5c8a494');ramp.addColorStop(1,'#b8a48400')
  c.fillStyle=ramp;c.fillRect(0,0,64,64)
 })
 const cloud=new T.Group(),plane=new T.PlaneGeometry()
 for(let i=0;i<13;i++){
  const puff=new T.Mesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  puff.rotation.x=-Math.atan2(28,24)
  cloud.add(puff)
 }
 return cloud
}
function drift(cloud,d,age,p){
 cloud.visible=age<.56
 if(!cloud.visible)return
 const distance=Math.min(1.35,Math.hypot(p.x-d.x,p.z-d.z))
 cloud.children.forEach((puff,i)=>{
  const u=(age-i*.009)/.45
  puff.visible=u>0&&u<1
  if(!puff.visible)return
  const along=distance*i/14-u*.36,side=Math.sin(i*4)*(.1+.42*u)
  puff.position.set(d.x+along*d.dx+side*d.dz,.07+u*(.12+.06*(i%4)),d.z+along*d.dz-side*d.dx)
  puff.scale.setScalar((.22+.49*u)*(i%4===0?.42:1))
  puff.material.opacity=.75*(1-u)**2
 })
}
export function toyol(scene){
 model??=build()
 const {root,body,head,sash,pouch,rig}=model
 root.scale.setScalar(.51) // Crown just below the tabby’s ear tips.
 const cloud=model.cloud??=dustCloud()
 scene.add(root,cloud)
 let prevX,prevZ,last=0,phase=0,stride=0,slide=0,yaw=0,look=0,full=0
 const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function pose(g){
  const {player:p,time:t,dash:d}=g
  const dt=Math.min(.1,Math.max(0,t-last))
  last=t
  const smooth=1-Math.exp(-dt*15)
  const distance=Math.hypot(p.x-(prevX??p.x),p.z-(prevZ??p.z))
  prevX=p.x;prevZ=p.z
  const age=d?t-d.start:Infinity
  drift(cloud,d,age,p)
  const moving=age<dashDuration&&!d.stopped
  slide+=((moving?1:0)-slide)*(1-Math.exp(-dt*(moving?45:21)))
  stride+=(Math.min(1,distance/Math.max(.001,dt*1.8))-stride)*smooth
  if(moving)stride=0
  else phase+=distance*PI/.46
  yaw=moving?p.a:yaw+angle(p.a-yaw)*(1-Math.exp(-dt*23))
  root.rotation.y=yaw
  root.position.set(p.x,0,p.z)
  let glance=0,nearest=3.1
  if(!moving)for(const n of g.guards){
   const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz)
   if(d<nearest){nearest=d;glance=Math.max(-1.32,Math.min(1.32,angle(Math.atan2(dx,dz)-yaw)))*(g.seen?1:.82)}
  }
  look+=(glance-look)*(1-Math.exp(-dt*7))
  const sway=stride*Math.sin(phase),breath=Math.sin(t*3.4)
  body.position.y=.013*breath-.036*stride*Math.cos(phase*2)-.245*slide
  body.rotation.z=.038*sway-.14*slide
  body.rotation.x=.054+.067*stride+.32*slide
  head.rotation.order='YXZ'
  head.rotation.x=-.66-.038*breath+.063*stride
  head.rotation.y=look*(1-slide)+.075*Math.sin(1.87*t)
  head.rotation.z=-.112+.075*Math.sin(t*1.8)-.045*sway
  sash.rotation.z=-.23+.26*sway-.7*slide
  full+=(Math.min(1,g.money/g.target)-full)*smooth
  pouch.scale.setScalar(.82+.68*full)
  pouch.rotation.x=.21+.21*sway
  pouch.rotation.z=-.28+.14*sway
  for(const {k,arm,elbow,hand,fingers,thigh,shin,foot} of rig){
   // Solve knee and ankle for a planted toe on the support half of the gait.
   const step=phase+(k<0?PI:0)
   const lift=stride*Math.max(0,Math.cos(step))
   const travel=Math.asin(Math.sin(step))*2/PI
   const y=.473-.123*lift+body.position.y,z=.026+.31*travel*stride+slide*(k>0?.44:-.21)
   const bend=Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-.28**2-.31**2)/(2*.28*.31))))
   const hip=-Math.atan2(z,y)-Math.atan2(.31*Math.sin(bend),.28+.31*Math.cos(bend))
   thigh.position.y=.568+body.position.y
   thigh.rotation.set(hip,0,k*.14,'ZXY')
   shin.rotation.x=bend
   foot.rotation.set(-hip-bend+.27*lift,k*.15,-k*.14)
   arm.rotation.set(-.01+k*.48*sway+.95*slide,0,k*(.39+.38*slide),'ZXY')
   elbow.rotation.x=-.53+.19*k*sway+.24*slide
   hand.rotation.x=.21+.09*breath
   fingers.rotation.x=.11+.18*Math.sin(t*5+k)+.35*slide
  }
 }
 return {root,pose}
}
