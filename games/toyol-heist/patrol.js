import * as T from './three.js'
import {joint,loft,sweep,wrap,fabric} from './rig.js'

const uniform=wrap(3,6,.398,0,1),face=wrap(0,'#ad6946',.408,.12,.98)
const tabby=wrap(1,4,.425,.056,.98)
const orb=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,14)
const navy=fabric[6],fur=fabric[4],charcoal=0x151720,brass=0xd5aa5c,skin=0xb87754,ivory=0xf8ead3
const materials=new Map()
function part(p,geo,key,x=0,y=0,z=0){
 if(!materials.has(key)){
  const options=key.isTexture?{map:key,emissiveMap:key,emissive:key===face||key===tabby?0x928570:0x555461}:{color:key}
  materials.set(key,new T.MeshLambertMaterial({...options,side:T.DoubleSide}))
 }
 const m=new T.Mesh(geo,materials.get(key))
 m.position.set(x,y,z);p.add(m);m.castShadow=true
 return m
}
function shape(p,geo,k,x,y,z,a,b,c){
 const m=part(p,geo,k,x,y,z);m.scale.set(a,b,c);return m
}
const ell=(p,k,...v)=>shape(p,orb,k,...v),box=(p,k,...v)=>shape(p,cube,k,...v)
function guard(root,glow){
 const body=joint(root),head=joint(body,0,1.942,.059),limbs=[]
 head.scale.setScalar(.88)
 const belt=0x231e1c
 part(body,loft([[1.71,.118,.11,.036],[1.63,.333,.172],[1.5,.351,.211],[1.31,.313,.204],[1.1,.262,.189],[1.029,.283,.204],[.984,.254,.165]],24),uniform)
 part(body,loft([[1.788,.118,.122,.05],[1.59,.134,.114,.047]]),skin)
 part(body,loft([[1.05,.273,.208],[.94,.278,.21],[.81,.196,.16],[.79,0,0]]),navy)
 part(body,loft([[1.057,.29,.219],[.973,.292,.218]]),belt)
 box(body,0x99928a,0,1.014,.221,.129,.075,.025)
 box(body,belt,0,1.014,.239,.095,.047,.016)
 const skull=loft([[.273,0,0],[.24,.137,.158],[.179,.174,.191],[.075,.182,.206],[.017,.178,.198],[-.05,.17,.212,.006],[-.13,.143,.176,.031],[-.191,.115,.15,.047],[-.23,.051,.082,.111],[-.235,0,0,.106]],40)
 const v=skull.attributes.position
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i)
  if(v.getZ(i)>.14)v.setZ(i,v.getZ(i)+.042*Math.exp(-((x/.042)**2+((y+.04)/.068)**2)))
 }
 skull.computeVertexNormals()
 part(head,skull,face)
 ell(head,0x211815,0,.077,-.085,.189,.169,.154)
 part(head,loft([[.314,0,0],[.293,.123,.145],[.244,.188,.213],[.149,.209,.239],[.124,.205,.232]],24),navy)
 ell(head,navy,0,.149,.22,.19,.018,.116).rotation.x=-.11
 box(head,brass,0,.207,.231,.075,.075,.012).rotation.z=.785
 box(head,0x2c3447,0,.207,.239,.052,.052,.012).rotation.z=.785
 for(const s of [-1,1]){
  ell(head,skin,s*.173,-.042,0,.032,.068,.039)
  box(body,belt,s*.276,1.001,-.052,.102,.179,.126)
  box(body,charcoal,s*.247,1.628,0,.15,.039,.232).rotation.z=-s*.25
  for(const f of [.212,.261])box(body,0xc5c8bc,s*f,1.654,0,.022,.012,.205).rotation.z=-s*.25
  const upper=joint(body,s*.347,1.56,0),elbow=joint(upper,0,-.396),hand=joint(elbow,0,-.334)
  part(upper,loft([[.084,0,0],[.055,.092,.105],[-.074,.117,.142],[-.253,.106,.123],[-.295,.109,.127],[-.303,.094,.11]]),navy)
  ell(upper,skin,0,-.334,0,.079,.111,.088)
  part(elbow,loft([[.064,.052,.062],[-.024,.09,.084],[-.101,.082,.083],[-.29,.052,.057],[-.352,.048,.053]]),skin)
  ell(hand,skin,0,-.061,0,.055,.084,.071)
  for(let j=0;j<4;j++){
   const length=.146+.017*Math.sin(j)
   part(hand,sweep([[0,-.087,.042-j*.027,.019],[.003,-length,.046-j*.028,.016],[-.021*s,-length-.027,.047-j*.029,.011]],6),skin)
  }
  ell(hand,skin,-s*.044,-.051,.042,.025,.058,.035)
  if(s===1){
   shape(elbow,tube,belt,0,-.282,0,.065,.059,.068)
   ell(elbow,0x7a7971,.064,-.282,0,.017,.043,.044)
  }
  const hip=joint(root,s*.149,.912),shin=joint(hip,0,-.423),foot=joint(shin,0,-.391)
  part(hip,loft([[.081,.098,.13],[.008,.146,.184],[-.197,.144,.148],[-.356,.117,.118],[-.424,.122,.121],[-.477,.093,.105]]),navy)
  box(hip,navy,s*.123,-.22,0,.041,.172,.201)
  part(shin,loft([[.05,.103,.104],[0,.116,.119],[-.13,.105,.113,-.02],[-.292,.084,.091],[-.315,.102,.102],[-.375,.087,.095]]),navy)
  ell(foot,belt,0,-.009,.062,.113,.095,.196)
  ell(foot,charcoal,0,-.072,.059,.118,.035,.203)
  for(let j=0;j<3;j++)box(foot,0x65534a,0,.067-j*.012,.09+.028*j,.117,.009,.014)
  limbs.push({s,upper,elbow,hand,hip,shin,foot})
 }
 // The flashlight shares the hand transform and is also the origin of the sight beam.
 const torch=joint(limbs[0].hand,0,-.057,.02)
 torch.rotation.x=1.57
 shape(torch,tube,charcoal,0,0,0,.056,.324,.056)
 shape(torch,tube,0x484953,0,.15,0,.084,.102,.084)
 const lens=shape(torch,tube,ivory,0,.21,0,.071,.014,.071)
 lens.material=new T.MeshBasicMaterial({color:0xffefbf})
 glow(torch,0,.218,0,.55,0xffca72)
 return {root,lens,animate(t,phase,motion,scan,turn){
  const sway=Math.sin(phase)*motion
  body.position.y=-.032*motion*Math.cos(phase*2)+.006*Math.sin(t*3)
  body.rotation.y=-sway*.082+turn*.33
  body.rotation.z=.026*sway
  head.rotation.set(-.326+.035*Math.sin(t*2.5),scan+turn*.55,-.024*sway,'YXZ')
  for(const {s,upper,elbow,hand,hip,shin,foot} of limbs){
   const step=phase+(s<0?Math.PI:0)
   const lift=Math.max(0,Math.cos(step))*motion
   const bend=.15+.83*lift
   hip.position.y=.912+body.position.y
   hip.rotation.x=-Math.asin(Math.sin(step))*.24*motion-bend*.52
   shin.rotation.x=bend
   foot.rotation.x=-hip.rotation.x-bend+.35*lift
   upper.rotation.set(s===1?.45*sway:-.105+.057*sway,0,s*.14)
   elbow.rotation.x=s===1?-.24-.14*sway:-1.16-.04*sway
   hand.rotation.set(s===1?.05:1.60,s===1?0:scan*.38,0,'YXZ')
  }
 }}
}
function cat(root){
 const body=joint(root),head=joint(body,0,.623,.469),ears=[],legs=[],tail=[]
 const back=joint(body,0,.467,0)
 back.rotation.x=Math.PI/2
 part(back,loft([[.47,.08,.134,.01],[.35,.179,.219],[.21,.191,.25],[.04,.18,.205],[-.12,.158,.177,-.014],[-.28,.199,.227],[-.41,.157,.19],[-.49,0,0]],24),fur)
 ell(body,ivory,0,.461,.326,.133,.213,.144)
 part(head,loft([[.224,0,0],[.194,.136,.131],[.122,.208,.196],[.058,.226,.217],[-.011,.246,.218,.011],[-.073,.223,.21,.042],[-.125,.174,.172,.071],[-.179,.105,.104,.093],[-.19,0,0,.1]],32),tabby)
 for(const s of [-1,1]){
  const ear=joint(head,s*.144,.115,-.018)
  part(ear,loft([[.209,.006,.008],[.123,.051,.031],[.036,.093,.06],[-.041,.096,.063]],10),fur)
  part(ear,loft([[.163,.003,.003,.022],[.032,.064,.018,.048],[.009,.047,.012,.05]],8),0xbd7961)
  ears.push({ear,s})
  for(let i=-1;i<=1;i++)part(head,sweep([[s*.061,-.086,.22,.003],[s*.177,-.07+i*.024,.252,.0025],[s*.33,-.086+i*.048,.265,.0006]],5),ivory)
  for(const front of [false,true]){
   const hip=joint(body,s*.107,.445,front?.272:-.303)
   const knee=joint(hip,0,-.207),paw=joint(knee,0,-.191)
   ell(hip,fur,0,-.05,0,front?.079:.096,.178,front?.092:.129)
   part(knee,loft([[.088,.064,.069],[.008,.058,.062],[-.047,.046,.051],[-.152,.039,.043]]),fur)
   ell(paw,ivory,0,.033,.004,.045,.083,.051)
   ell(paw,ivory,0,-.012,.037,.059,.043,.093)
   legs.push({hip,knee,paw,s,front})
  }
 }
 let node=joint(body,0,.554,-.404)
 for(let j=0;j<9;j++){
  const r=.061-j*.0023
  part(node,loft([[.13,r*.86,r*.86],[.07,r,r],[0,r,r],[-.01,r*.98,r*.98]],12),j>6?ivory:j%2?0xa5572c:fur)
  if(j===8)ell(node,ivory,0,.122,0,r*.9,r,r*.9)
  tail.push(node);node=joint(node,0,.112,0)
 }
 return {root,animate(t,phase,motion,scan,turn){
  body.position.y=.012*Math.sin(t*4)+.013*Math.cos(phase*2)*motion
  back.rotation.y=.066*Math.sin(phase)*motion
  head.rotation.set(-.325+.076*Math.sin(phase*2)*motion+.155*(1-motion),scan+turn*.52,.06*Math.sin(t*2),'YXZ')
  for(const {s,ear} of ears){
   const flick=Math.max(0,Math.sin(3.4*t+s*1.6))**28
   ear.rotation.set(-.15-.38*flick,s*(scan*.62+.56*flick),-s*(.34+.26*flick))
  }
  tail.forEach((part,i)=>{
   part.rotation.x=i===0?-.91:i<4?.26:i<6?-.078:.38
   part.rotation.z=(i===0?.42:.066)*Math.sin(3*t-i*.44)+(i>5?.36:.032)
  })
  for(const {hip,knee,paw,s,front} of legs){
   const step=phase+(s<0?Math.PI:0)+(front?2.46:0)
   const lift=Math.max(0,Math.cos(step))*motion
   const bend=(front?-1:1)*(.25+lift*.94)
   hip.rotation.x=-Math.asin(Math.sin(step))*.32*motion-bend*.49
   knee.rotation.x=bend
   paw.rotation.x=-hip.rotation.x-bend
  }
 }}
}
// Keep independent skeletons, but reuse them between locations and retries.
const pools=[[],[]]
export function patrol(scene,n,i,glow,shadow){
 const pool=pools[Number(n.cat)]
 if(!pool[i]){
  const root=joint(scene)
  shadow(root,n.cat?.77:.87)
  pool[i]=n.cat?cat(root):guard(root,glow)
 }
 const rig=pool[i],{root}=rig
 scene.add(root)
 let last=0,phase=i,prevX=n.x,prevZ=n.z,motion=0,facing=n.a
 return {lens:rig.lens,pose(time){
  const dt=Math.min(.12,Math.max(0,time-last)),distance=Math.hypot(n.x-prevX,n.z-prevZ)
  prevX=n.x;prevZ=n.z;last=time
  phase+=distance*Math.PI/(n.cat?.403:.621)
  motion+=((n.walk?1:0)-motion)*(1-Math.exp(-dt*16))
  const delta=Math.atan2(Math.sin(n.a-facing),Math.cos(n.a-facing))
  facing+=delta*(1-Math.exp(-dt*18))
  root.position.set(n.x,0,n.z)
  root.rotation.y=rig.lens?n.a:facing
  const scan=Math.sin(time*(n.cat?2.45:1.94)+i*3.62)*(n.walk?.19:.46)
  rig.animate(time+i,phase,motion,scan,Math.max(-1,Math.min(1,rig.lens?-delta:delta)))
 }}
}
