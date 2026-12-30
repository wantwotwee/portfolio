import * as T from './three.js'
import {V,add,ball,mat,rod} from './art.js'

// Small-scale skin colour variation and a separate height field for wet highlights.
let seed=5623
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function surface(height){
 const c=document.createElement('canvas')
 c.width=c.height=512
 const g=c.getContext('2d')
 g.fillStyle=height?'#808080':'#d9885e';g.fillRect(0,0,512,512)
 for(let i=0;i<270;i++){
  const x=random()*512,y=random()*512,r=random()*54+4
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,height?'#77777788':random()<.5?'#6d231939':'#ffba8044')
  grad.addColorStop(1,'transparent')
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<18000;i++){
  g.fillStyle=random()<.5?'#ffffff24':'#2f130f30'
  g.fillRect(random()*512,random()*512,1.5,1.5)
 }
 for(const at of [.29,.55,.735]){
  for(let i=0;i<34;i++){
   const x=random()*512,y=at*512+random()*9
   g.lineWidth=random()*1.8;g.strokeStyle=height?'#30303099':'#612b1d55'
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y+3,x+random()*42,y+1);g.stroke()
  }
 }
 const tex=new T.CanvasTexture(c)
 if(!height)tex.colorSpace=T.SRGBColorSpace
 return tex
}
const skin=mat(0xffffff,{map:surface(false),bumpMap:surface(true),bumpScale:.0017,emissive:0x30140a,shininess:28,specular:0x684b3c})
const nail=mat(0xdd9a80,{shininess:45})
const wet=mat(0xc38a67,{specular:0xefedec,shininess:62})
const cuff=mat(0x095576,{specular:0x335570,bumpMap:skin.bumpMap,bumpScale:.0014})

// Ring centres and radii in millimetres. Rotating the cross sections curls
// each finger around the handle while retaining the thickness of its joints.
function loft(parent,rings,material=skin,palm=false){
 const vertices=[],uv=[],idx=[],sides=32
 for(let i=0;i<rings.length;i++){
  const [x,y,z,w,h,angle=0]=rings[i],a=angle*Math.PI/180
  for(let j=0;j<=sides;j++){
   const f=j/sides,t=f*2*Math.PI
   const X=Math.cos(t),Y=Math.sin(t)
   const ridge=palm?Math.pow(Math.max(Y,0),2)*Math.sin(Math.PI*i/(rings.length-1))*2.15*Math.cos(X*12.5):0
   const r=h*Y+ridge
   vertices.push((x+w*X)*.001,(y+r*Math.cos(a))*.001,(z+r*Math.sin(a))*.001)
   uv.push(f,i/(rings.length-1))
   if(i&&j<sides){
    const k=(i-1)*(sides+1)+j,m=k+sides+1
    idx.push(k,m,k+1,k+1,m,m+1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 add(parent,geo,material)
}
export function grip(shaft){
 loft(shaft,[
  [-27,12,115,12,12],[-27,12,107,31,29],[-26,13,94,37,34],[-23,14,80,39,34],[-18,14,68,43,33],
  [-12,17,54,49,32],[-7,20,41,53,31],[-3,27,32,54,26],[0,34,21,53,20],
  [0,38,10,52,14],[0,39,1,50,12],[0,37,-6,47,10],[0,36,-10,42,4]
 ],skin,true)
 for(let j=0;j<4;j++){
  const x=-38+j*25.2,k=[1,1.04,.96,.84][j],w=k*12.7
  const L=[0,1.7,0,-3][j]
  loft(shaft,[
   [x,38,15,w,13],[x,41+L,7,w,15],[x,41+L,0,w,16],[x,39,-10,w*.98,14,-15],
   [x,34,-20,w*.92,13,-30],[x,28,-29,w,13,-48],[x,19,-35,w,12,-64],
   [x,9,-37,w*.91,11,-79],[x,0,-38,w*.88,11,-90],[x,-9,-37,w*.92,11,-102],
   [x,-18*k,-33,w*.84,10,-120],[x,-26*k,-26,w*.82,9,-134],
   [x,-32*k,-18,w*.78,9,-154],[x,-34*k,-10,w*.6,7,-170],[x,-35*k,-5,1,1,-180]
  ])
  ball(shaft,nail,x*.001,-.037*k,-.022,.007*k,.003,.009).rotation.x=.65
  for(let n=0;n<3;n++)ball(shaft,wet,x*.001+(random()-.5)*.011,.056+L*.001,random()*.008,.0009+random()*.0011)
 }
 // Opposing thumb crosses below the shaft and rests on the curled index finger.
 loft(shaft,[[-40,10,66,19,17],[-49,10,49,24,23],[-56,4,31,20,23,-15],
  [-61,-6,17,19,20,-40],[-62,-16,6,17,18,-54],[-59,-29,-5,15,16,-59],
  [-54,-36,-16,14,15,-66],[-46,-37,-25,14,14,-72],[-38,-36,-30,11,11,-75],[-32,-35,-32,1,1,-75]])
 ball(shaft,nail,-.054,-.041,-.033,.008,.011,.003).rotation.y=.58
 for(let j=0;j<13;j++){
  const z=.026+random()*.05,x=(random()-.5)*.043
  ball(shaft,wet,x-z*.32,.054-z*.14-x*x*6,z,.001+random()*.0013)
 }
}
export function jacket(arm,trim){
 ball(arm,skin,0,0,.009,.036,.034,.042)
 rod(arm,skin,V(0,0,.008),V(0,0,.109),.034,.041,24)
 const rings=[]
 for(let i=0;i<=48;i++){
  const f=i/48,r=56+40*f+Math.sin(i*1.75)*3+Math.cos(i*.74)*2
  rings.push([0,0,810-715*f,r,r*.96])
 }
 loft(arm,rings,cuff)
 for(const [z,r,h,m] of [[.092,.056,.011,cuff],[.103,.057,.007,trim],[.11,.058,.013,cuff]]){
  rod(arm,m,V(0,0,z),V(0,0,z+h),r,r,28)
 }
}
