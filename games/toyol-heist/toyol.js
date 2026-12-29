// The model faces local +Z. Shared rigid meshes keep the animation independent of game physics.
import * as T from './three.js'
const PI=Math.PI, tau=PI*2
const skin=0xa7d051,olive=0x7fa74a,ink=0x21182b,red=0xb72e2a,gold=0xffb737
function paint(width,height,draw){
 const c=document.createElement('canvas');c.width=width;c.height=height
 const a=c.getContext('2d')
 a.lineJoin='round';a.lineCap='round';draw(a)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function oval(a,x,y,w,h,color){
 a.fillStyle=color;a.beginPath();a.ellipse(x,y,w,h,0,0,tau);a.fill()
}
function fill(a,d,color){a.fillStyle=color;a.fill(new Path2D(d))}
function wash(a,x,y,w,h,color){
 a.save();a.translate(x,y);a.scale(w,h)
 const g=a.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 a.fillStyle=g;a.fillRect(-1,-1,2,2);a.restore()
}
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
function facePaint(a){
 // Cylindrical UVs put the seam at the nape.
 const base=a.createLinearGradient(0,0,0,512)
 for(const [t,c] of [[0,'#9ebd51'],[.36,'#a9d860'],[.59,'#a0c14e'],[.75,'#c6d471'],[1,'#708b36']])base.addColorStop(t,c)
 a.fillStyle=base;a.fillRect(0,0,1024,512)
 wash(a,487,116,112,110,'#414f2699')
 a.translate(512,39)
 for(const k of [-1,1]){
  a.save();a.scale(k*1.17,1.32);a.translate(-1,-68)
  wash(a,80,292,78,54,'#c5683777')
  wash(a,74,241,79,65,'#383218ea')
  a.translate(0,k>0?-5:3)
  fill(a,'M19 261 Q50 204 119 219 Q96 311 19 261','#584122')
  fill(a,'M18 254 Q49 200 120 218 Q92 294 18 254','#211421')
  a.save()
  const eye=new Path2D('M25 252 Q56 216 111 222 Q89 280 25 252')
  a.clip(eye);a.fillStyle='#fff5bb';a.fillRect(0,196,140,95)
  oval(a,60,239,30,34,'#4a2312')
  oval(a,60,239,26,30,'#ffa007')
  oval(a,59,233,13,23,'#221627')
  oval(a,48,232,7,7,'#fffef2')
  oval(a,73,252,4,5,'#fff284')
  a.restore()
  fill(a,'M12 225 Q32 229 66 193 Q104 151 128 180 Q104 168 76 205 Q30 249 12 225','#242122')
  fill(a,'M45 280 Q78 292 107 262 Q82 299 45 280','#ced970')
  for(const [x,y] of [[83,296],[99,290],[95,302]])oval(a,x,y,2,2,'#926e35')
  a.restore()
 }
 wash(a,0,303,28,10,'#5c4623af')
 a.translate(0,9);a.scale(1.1,1)
 fill(a,'M-68 305 Q-8 336 70 297 Q2 397 -68 305','#371421')
 fill(a,'M-33 339 Q0 325 30 337 Q2 356 -33 339','#ae4143')
 for(const k of [-1,1]){
  a.save();a.scale(k,1)
  fill(a,'M20 320 L42 315 L30 346Z','#fff8ce')
  a.restore()
 }
}
function clothPaint(a){
 a.fillStyle='#ae2228';a.fillRect(0,0,512,256)
 for(let j=0;j<256;j+=14)for(let i=j%28;i<512;i+=28){
  a.save();a.translate(i,j);fill(a,'M-7 0 L0 -6 L7 0 L0 6Z','#d846352b');a.restore()
 }
 for(let i=0;i<14;i++)wash(a,i*40,222,18,106,'#5e071863')
 band(a,226,24,36)
 for(const k of [-1,1]){
  a.save();a.translate(256+k*69,-18);a.rotate(k*.57+PI/2)
  a.beginPath();a.rect(0,0,k===1?112:228,22);a.clip()
  band(a,0,21,30);a.restore()
 }
}
function silkPaint(a){
 a.fillStyle='#eb9623';a.fillRect(0,0,512,256)
 for(let j=0;j<8;j++)band(a,j*32,30,24)
}
// Horizontal sculpting rings in descending order [height, half width, half depth, forward offset].
function loft(rows,n=16){
 const positions=[],uv=[],indices=[]
 const height=rows[0][0]-rows.at(-1)[0]
 rows.forEach(([y,w,d,z=0],j)=>{
  for(let i=0;i<=n;i++){
   const angle=tau*(i/n-.5),k=j*(n+1)+i
   positions.push(w*Math.sin(angle),y,z+d*Math.cos(angle))
   uv.push(i/n,(y-rows.at(-1)[0])/height)
   if(j&&i)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3))
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
 geo.setIndex(indices);geo.computeVertexNormals()
 // Smooth the duplicated UV seam.
 const normals=geo.attributes.normal
 for(let j=0;j<rows.length;j++){
  const k=j*(n+1)
  const m=new T.Vector3().fromBufferAttribute(normals,k).add(new T.Vector3().fromBufferAttribute(normals,k+n)).normalize()
  for(const i of [k,k+n])normals.setXYZ(i,m.x,m.y,m.z)
 }
 return geo
}
// Swept contours form curved locks, brows, tapered fingers and the turned-up ears.
function sweep(points,n=8){
 const v=[],faces=[]
 const coords=points.map(p=>new T.Vector3(...p.slice(0,3)))
 let normal=new T.Vector3(0,0,1)
 points.forEach((p,j)=>{
  const tangent=coords[Math.min(j+1,points.length-1)].clone().sub(coords[Math.max(j-1,0)]).normalize()
  if(Math.abs(tangent.dot(normal))>.98)normal.set(1,0,0)
  const side=new T.Vector3().crossVectors(tangent,normal).normalize()
  normal.crossVectors(side,tangent).normalize()
  for(let i=0;i<n;i++){
   const a=tau*i/n
   v.push(...coords[j].clone().addScaledVector(normal,Math.cos(a)*p[3]).addScaledVector(side,Math.sin(a)*(p[4]??p[3])).toArray())
   if(j){
    const u=j*n+i,t=j*n+(i+1)%n
    faces.push(u-n,t-n,u,t-n,t,u)
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3))
 geo.setIndex(faces);geo.computeVertexNormals()
 return geo
}
const unit=new T.SphereGeometry(1,12,9)
function joint(parent,x=0,y=0,z=0){
 const part=new T.Group();part.position.set(x,y,z);parent.add(part);return part
}
function build(){
 const root=new T.Group(),body=joint(root),head=joint(body,0,1.39,.16)
 const materials=new Map(),rig=[]
 const mapFace=paint(1024,512,facePaint),cloth=paint(512,256,clothPaint),silk=paint(512,256,silkPaint)
 function part(parent,geometry,color,x=0,y=0,z=0){
  if(!materials.has(color)){
   const props=color.isTexture?{map:color}:{color}
   materials.set(color,new T.MeshLambertMaterial({...props,emissive:color===mapFace?0x878065:color.isTexture?0x915f4c:0x0f0906,emissiveMap:color.isTexture?color:null,side:T.DoubleSide}))
  }
  const m=new T.Mesh(geometry,materials.get(color))
  m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
 }
 function ball(parent,color,x,y,z,w,h,d){
  const b=part(parent,unit,color,x,y,z);b.scale.set(w,h,d);return b
 }
 function shape(parent,color,coords,n){return part(parent,sweep(coords,n),color)}
 part(head,loft([[.48,0,0],[.455,.17,.17],[.38,.32,.31],[.26,.423,.397],[.12,.473,.441],[.02,.47,.44],[-.08,.434,.417,.012],[-.17,.398,.39,.024],[-.26,.314,.32,.077],[-.335,.221,.237,.115],[-.39,.111,.12,.174],[-.402,0,0,.19]],40),mapFace)
 ball(head,0xc5d972,0,-.092,.424,.056,.033,.035)
 for(const k of [-1,1]){
  const ear=joint(head)
  ear.scale.x=k
  shape(ear,skin,[[.36,-.091,0,.09,.134],[.442,-.071,0,.091,.148],[.538,-.023,-.028,.067,.137],[.614,.058,-.058,.044,.086],[.735,.157,-.118,.002,.002]],12)
  shape(ear,0xa77138,[[.422,-.09,.083,.002,.01],[.474,-.065,.08,.019,.085],[.555,-.004,.034,.015,.077],[.662,.107,-.061,.001,.002]])
  shape(ear,0xe3d879,[[.428,-.137,.097,.011],[.48,-.082,.098,.021],[.552,-.028,.056,.006]])
 }
 const lock=[[-.035,.405,-.16,.045],[-.025,.5,-.035,.102],[.052,.531,.12,.115],[.083,.477,.237,.101],[.064,.411,.332,.094],[-.015,.356,.397,.079],[-.06,.285,.429,.061],[-.032,.216,.463,.044],[.038,.199,.464,.03],[.075,.235,.44,.009],[.065,.259,.424,.001]]
 shape(head,0x20142a,lock,12)
 shape(head,0x745969,lock.map(([x,y,z,r],i)=>[x-r*.48,y+r*.94*Math.max(0,1-i/5),z+r*.93*Math.min(1,i/4),r*.112]))
 part(body,loft([[1.12,.13,.14,.114],[1.025,.299,.212,.09],[.88,.293,.23,.05],[.72,.287,.227,.013],[.59,.342,.258],[.518,.371,.285],[.51,.001,.001]]),cloth)
 part(body,loft([[.79,.307,.248,.022],[.72,.313,.25,.01],[.665,.333,.254,.002]]),silk)
 ball(body,gold,.147,.71,.23,.084,.076,.076)
 const sash=joint(body,.155,.699,.257)
 part(sash,loft([[0,.06,.025],[-.2,.078,.031,.056],[-.36,.08,.019,.088]],8),silk)
 const pouch=joint(body,-.268,.808,-.214)
 shape(body,0x693122,[[.22,1.044,-.024,.041],[.125,1.009,-.129,.041],[-.125,.884,-.163,.043],[-.29,.78,-.159,.044]])
 part(pouch,loft([[.054,.114,.099],[0,.083,.077],[-.116,.17,.156],[-.24,.19,.18],[-.31,.14,.137],[-.36,0,0]]),0x874127)
 ball(pouch,gold,0,-.01,0,.107,.036,.108)
 ball(pouch,gold,0,-.191,-.178,.055,.058,.016)
 ball(pouch,0x7c3b25,0,-.191,-.193,.024,.025,.006)
 for(const side of [-1,1]){
  shape(pouch,0xe3a347,[[0,0,-.083,.012],[.07*side,.04,-.111,.014],[.104*side,-.015,-.121,.014],[0,-.01,-.113,.011],[.047*side,-.087,-.154,.007]])
 }
 for(const k of [-1,1]){
  const thigh=joint(root,k*.174,.568,-.035),shin=joint(thigh,0,-.28),foot=joint(shin,0,-.31)
  part(thigh,loft([[.056,.075,.116],[0,.165,.165],[-.172,.179,.17],[-.26,.136,.134],[-.3,.103,.103]]),ink)
  ball(shin,olive,0,-.135,0,.079,.193,.081)
  ball(shin,0x37273b,0,0,0,.129,.102,.128)
  ball(foot,skin,0,0,.05,.109,.078,.172)
  for(let j=0;j<4;j++)ball(foot,skin,(j-1.5)*k*.054,-.027,.199-j*.014,.036,.044,.061)
  const arm=joint(body,k*.266,.985,.056),elbow=joint(arm,0,-.318),hand=joint(elbow,0,-.293)
  part(arm,loft([[.052,.037,.04],[.02,.127,.13],[-.115,.15,.147],[-.2,.154,.154],[-.208,.08,.08]]),red)
  part(arm,loft([[-.141,.155,.15],[-.198,.158,.158]]),silk)
  ball(arm,olive,0,-.237,0,.084,.133,.084)
  ball(elbow,skin,0,-.123,0,.076,.185,.079)
  ball(hand,skin,0,-.023,0,.089,.1,.052)
  const fingers=joint(hand,0,-.076,0)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.043
   shape(fingers,skin,[[x,0,0,.024],[x*1.32,-.074,0,.021],[x*1.43,-.129+Math.abs(x)*.33,-.016,.016],[x*1.38,-.171+Math.abs(x)*.33,-.039,.002]],6)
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
export function toyol(scene){
 model??=build()
 const {root,body,head,sash,pouch,rig}=model
 scene.add(root)
 let prevX,prevZ,last=0,phase=0,stride=0,reach=0,yaw=0,look=0,full=0
 const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function pose(g){
  const {player:p,time:t,mark}=g
  const dt=Math.min(.1,Math.max(0,t-last))
  last=t
  const smooth=1-Math.exp(-dt*15)
  const distance=Math.hypot(p.x-(prevX??p.x),p.z-(prevZ??p.z))
  prevX=p.x;prevZ=p.z
  stride+=(Math.min(1,distance/Math.max(.001,dt*1.8))-stride)*smooth
  phase+=distance*PI/.62
  const steal=!!(mark&&g.steal)
  const facing=steal?Math.atan2(mark.x-p.x,mark.z-p.z):p.a
  yaw+=angle(facing-yaw)*(1-Math.exp(-dt*23))
  root.rotation.y=yaw
  root.position.set(p.x,0,p.z)
  reach+=((steal?1:0)-reach)*smooth
  let glance=0,nearest=3.1
  if(!mark)for(const n of g.guards){
   const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz)
   if(d<nearest){nearest=d;glance=Math.max(-1.32,Math.min(1.32,angle(Math.atan2(dx,dz)-yaw)))*(g.seen?1:.82)}
  }
  look+=(glance-look)*(1-Math.exp(-dt*7))
  const sway=stride*Math.sin(phase),breath=Math.sin(t*3.4)
  body.position.y=.013*breath-.036*stride*Math.cos(phase*2)-.05*reach
  body.rotation.z=.038*sway
  body.rotation.x=.067*stride+.12*reach
  head.rotation.order='YXZ'
  head.rotation.x=-.60-.038*breath+.063*stride
  head.rotation.y=look+.075*Math.sin(1.87*t)
  head.rotation.z=-.078-.045*sway
  sash.rotation.z=-.23+.26*sway
  full+=(Math.min(1,g.money/g.target)-full)*smooth
  pouch.scale.setScalar(.82+.68*full)
  pouch.rotation.x=.21+.21*sway
  pouch.rotation.z=-.28+.14*sway
  for(const {k,arm,elbow,hand,fingers,thigh,shin,foot} of rig){
   // Solve knee and ankle for a planted toe on the support half of the gait.
   const step=phase+(k<0?PI:0)
   const lift=stride*Math.max(0,Math.cos(step))
   const travel=Math.asin(Math.sin(step))*2/PI
   const y=.473-.123*lift+body.position.y,z=.026+.31*travel*stride
   const bend=Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-.28**2-.31**2)/(2*.28*.31))))
   const hip=-Math.atan2(z,y)-Math.atan2(.31*Math.sin(bend),.28+.31*Math.cos(bend))
   thigh.position.y=.568+body.position.y
   thigh.rotation.set(hip,0,k*.14,'ZXY')
   shin.rotation.x=bend
   foot.rotation.set(-hip-bend+.27*lift,k*.15,-k*.14)
   const grab=k>0?reach:0
   arm.rotation.set(-.01+k*.48*sway-grab*1.22,0,k*(.61-.49*grab),'ZXY')
   elbow.rotation.x=-1.70+.14*k*sway+grab*1.12
   hand.rotation.x=.29+.09*breath
   fingers.rotation.x=.57+.22*Math.sin(t*5+k)+grab*Math.min(1,g.steal*3)
  }
 }
 return {root,pose}
}
