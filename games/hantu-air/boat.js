import {grip,jacket} from './hands.js'
import {catchAt,releaseAt,clamp} from './river.mjs'
import * as T from './three.js'
import {V,add,box,ball,group,rod,curve,wood,oak,batch,mat,basic,glow} from './art.js'
const black=mat(0x181f23),brass=mat(0x9a632b),yellow=mat(0xdf9817),blue=mat(0x0e6677)
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const beamGeo=new T.CylinderGeometry(.036,1.68,8,32,1,true)
beamGeo.translate(0,-4,0).rotateX(-Math.PI/2)
export function sampan(scene,boat,light){
 const frame=group(boat)
 for(let j=0;j<17;j++){
  const z=.85-j*.188
  box(frame,wood,0,.145,z,1.23*(1-(z/2.56)**2),.07,.184)
 }
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const pts=[]
   for(let j=0;j<=13;j++){
    const z=.85-j*.257
    pts.push(V(s*(.57+i*.035)*(1-(z/2.5)**2),.13+i*.092+.1*(z/2.5)**2,z))
   }
   for(let j=0;j<13;j++){
    const a=pts[j],b=pts[j+1],mid=a.clone().lerp(b,.5)
    const plank=box(frame,i===3?blue:wood,mid.x,mid.y,mid.z,.062,.113,a.distanceTo(b)+.02)
    plank.lookAt(b)
   }
   if(i===4){
    curve(frame,oak,pts,.045,38)
    for(let j=1;j<13;j+=2){
     const a=pts[j]
     ball(frame,brass,a.x,a.y+.044,a.z,.011)
     rod(frame,wood,V(a.x*.79,.16,a.z),V(a.x*.95,a.y,a.z),.038)
    }
   }
  }
 }
 rod(frame,wood,V(0,.16,-2.42),V(0,.72,-2.42),.079)
 for(let i=0;i<6;i++)add(frame,new T.TorusGeometry(.092,.014,6,16),matRope,0,.52+i*.024,-2.42).rotation.x=Math.PI/2
 curve(frame,matRope,[V(0,.61,-2.42),V(-.05,.37,-2.21),V(-.24,.22,-1.68),V(-.14,.2,-1.32)],.016)
 // Hard case with recessed lid, rubber seal, ribs and catches.
 const c=group(boat,.108,.195,-1.17)
 box(c,yellow,0,.119,0,.566,.217,.425)
 box(c,black,0,.222,0,.579,.02,.441)
 box(c,yellow,0,.266,0,.584,.077,.446)
 box(c,mat(0xbc7a15),0,.305,0,.495,.009,.357)
 for(const s of [-1,1]){
  box(c,black,s*.17,.208,.226,.075,.138,.037)
  box(c,brass,s*.17,.227,.249,.05,.064,.012)
  for(let j=0;j<2;j++)box(c,yellow,s*(.216-j*.044),.312,0,.018,.014,.415)
 }
 box(c,mat(0xf1dfb9),.02,.312,.03,.175,.007,.099)

 for(let j=0;j<3;j++)box(c,black,.02,.316,.013+j*.016,.116-j*.016,.003,.004).rotation.y=-.11
 const lamp=group(boat,-.307,.205,-1.29)
 const glass=basic(0xffde85)
 for(const [y,r,h,m] of [[0,.105,.056,black],[.052,.092,.053,brass],[.178,.076,.2,glass],[.293,.095,.04,brass],[.332,.072,.055,black],[.363,.045,.016,brass]]){
  rod(lamp,m,V(0,y,0),V(0,y+h,0),r, r*.98,20)
 }
 for(let j=0;j<10;j++){
  const x=.083*Math.cos(j*.628),z=.083*Math.sin(j*.628)
  rod(lamp,black,V(x,.081,z),V(x,.31,z),.004)
 }
 curve(lamp,black,[V(-.09,.31,0),V(-.07,.43,0),V(0,.47,0),V(.07,.43,0),V(.09,.31,0)],.006)
 const flame=new T.PointLight(0xff9335,1,2.35)
 flame.position.set(0,.22,.13);lamp.add(flame)
 glow(lamp,0,.195,.095,.88,0xff991a,.62)
 batch(lamp);batch(c);batch(frame)
 const oars=[]
 for(const side of [-1,1]){
  const arm=group(boat)
  // Local X follows each shaft, with the hand as its pivot.
  const shaft=group(arm)
  rod(shaft,oak,V(-.12,0,0),V(1,0,0),.027,.022)
  ball(shaft,wood,1.04,0,0,.36,.114,.043).rotation.x=.7
  shaft.scale.x=side
  grip(shaft)
  const forearm=group(arm)
  jacket(forearm,yellow)
  if(side<0){
   rod(forearm,black,V(0,0,.04),V(0,0,.082),.044,.046,24)
   rod(forearm,black,V(0,.033,.061),V(0,.059,.061),.036,.036,24)
   rod(forearm,mat(0x142637),V(0,.059,.061),V(0,.061,.061),.031,.031,20)
   const dial=basic(0x97d4d6)
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(forearm,dial,.026*Math.sin(a),.062,.061+.026*Math.cos(a),.0014,.001,.004).rotation.y=a
   }
   box(forearm,dial,0,.062,.052,.002,.002,.021)
   box(forearm,dial,.006,.062,.064,.014,.002,.002).rotation.y=-.5
  }
  batch(forearm);batch(shaft)
  oars.push({arm,shaft,forearm,side})
 }
 const torch=group(boat,.42,.641,-1.035)
 rod(torch,black,V(0,0,0),V(0,0,.25),.034)
 rod(torch,brass,V(0,0,.235),V(0,0,.287),.047,.047)
 rod(torch,black,V(0,0,.28),V(0,0,.312),.052,.052)
 rod(torch,black,V(0,-.25,.08),V(0,0,.08),.017)
 batch(torch)
 const cone=add(scene,beamGeo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.54,.8,1.,.065*pow(v.y,2.));}'
 }))
 let lastStroke=0
 const drops=new Float32Array(3*38)
 const velocities=Array.from({length:38},()=>V())
 const spray=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(drops,3)),
  new T.PointsMaterial({color:0xc9edff,transparent:true,opacity:.7,size:.012,depthWrite:false}))
 spray.frustumCulled=false
 scene.add(spray)
 let start=-1
 const origin=V()
 return (b,t,point,water,setback,look,cinematic,swing,gripAmount)=>{
  flame.intensity=.81+.026*Math.sin(11*t)
  for(const {arm,shaft,forearm,side} of oars){
   const striking=swing&&swing.side===side
   arm.visible=!cinematic&&(striking||Math.max(look,gripAmount)<.38)
   if(striking){
    // Rotate the actual oar about the wrist, bringing the blade down onto
    // the projected target, then lift back out of the player's sight line.
    const contact=ease(swing.age/.135)-ease((swing.age-.16)/.28)
    const tip=swing.target.clone()
    const hand=swing.face?V(side*.94,.84,.25):V(side*.31,.97,-.31)
    hand.y+=.13*(1-contact)
    tip.y+=.86*(1-contact)
    tip.z+=.23*(1-contact)
    const axis=tip.sub(hand)
    arm.position.copy(hand)
    shaft.quaternion.setFromUnitVectors(V(side,0,0),axis.normalize())
    forearm.position.copy(V(-.026,.013,.086).multiply(shaft.scale).applyQuaternion(shaft.quaternion))
    forearm.lookAt(boat.localToWorld(swing.face?V(side*.62,.6,.75):V(side*.41,.64,.34)))
    continue
   }
   const active=side===b.side
   const f=active?b.phase:0
   const reach=ease(f/catchAt),pull=ease((f-catchAt)/(releaseAt-catchAt))
   // The handle passes the seated eye before the blade lifts. The portrait
   // camera sits farther aft, so extend the hidden part of the follow-through.
   const lift=ease((f-releaseAt)/.15),reset=ease((f-.69)/.31)
   const dip=reach-lift,back=pull-reset
   const finish=ease((pull-.55)/.45)*(1-ease(reset/.64))
   const sweep=-.136*reach+1.02*back+.136*reset+setback*finish
   const effort=active?b.drive:0
   arm.position.set(side*(.416+.039*dip+.068*back),.816-.092*dip-.018*effort+.047*(lift-reset),-.664+sweep)
   arm.position.z+=look*1.6
   shaft.rotation.order='YXZ'
   shaft.rotation.y=side*(.72+.30*reach-1.38*back-.30*reset)
   shaft.rotation.z=side*(.11-.79*dip+.045*(lift-reset))
   forearm.position.copy(V(-.026,.013,.086).multiply(shaft.scale).applyQuaternion(shaft.quaternion))
   forearm.lookAt(boat.localToWorld(V(side*(.492+.16*back),.50,.04+back*(.53+setback))))
   if(active&&b.phase>=catchAt&&b.phase<releaseAt&&lastStroke!==b.strokes){
    lastStroke=b.strokes
    origin.copy(shaft.localToWorld(V(1.18,0,0)))
    water.splash(origin,t)
    start=t
    for(const v of velocities)v.set((Math.random()-.55*side)*1.15,1.2+Math.random()*1.72,Math.random()*1.65-1.15)
   }
  }
  const age=t-start
  spray.visible=age<.64
  if(spray.visible){
   for(let i=0;i<velocities.length;i++){
    const v=velocities[i]
    drops[i*3]=origin.x+v.x*age
    drops[i*3+1]=age*(v.y-age*4.9)
    drops[i*3+2]=origin.z+v.z*age
   }
   spray.geometry.attributes.position.needsUpdate=true
  }
  light.position.copy(boat.localToWorld(V(.21,.79,-2.6)))
  light.target.position.copy(point)
  torch.lookAt(point)
  cone.visible=!cinematic&&light.intensity>0&&look<.05
  cone.position.copy(torch.localToWorld(V(0,0,.31)))
  cone.lookAt(point)
 }
}
const matRope=mat(0xbaa075)
