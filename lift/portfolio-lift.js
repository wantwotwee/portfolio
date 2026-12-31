import {createParty} from './new-year-room.js?v=14'
import {sunset} from '../games/landscape.js'

const $=id=>document.getElementById(id)
const context=$('view').getContext('webgl2') || $('view').getContext('webgl')
export const ready=import(context?.texStorage2D?'./three.js':'./three-legacy.js').then(startLift)

function startLift(T){
const standaloneDinner=document.body.hasAttribute('data-dinner')
let dinner=standaloneDinner
const liftTitle=document.title
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.025,40)
const renderer=new T.WebGLRenderer({canvas:$('view'),context,antialias:false})
scene.background=new T.Color(0x151815)
const PI=Math.PI, R=Math.random
function place(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
const group=(...a)=>place(a[0],new T.Group(),...a.slice(1))
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,8),pipe=new T.CylinderGeometry(1,1,1,12)
const mats=new Map()
function mesh(p,geo,c,x,y,z,w,h,d){
 if(typeof c==='string'){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));c=mats.get(c)}
 let m=place(p,new T.Mesh(geo,c),x,y,z);m.scale.set(w,h,d);return m
}
const box=(p,...a)=>mesh(p,cube,...a),orb=(p,...a)=>mesh(p,ball,...a),rod=(p,c,x,y,z,r,h)=>mesh(p,pipe,c,x,y,z,r,h,r)
const glow=color=>new T.MeshBasicMaterial({color})
function light(p,c,n,x,y,z,d=6){return place(p,new T.PointLight(c,n,d,1.6),x,y,z)}
function texture(w,h,paint,noise=0,lit=true){
 let a=document.createElement('canvas');a.width=w;a.height=h
 let g=a.getContext('2d');paint(g,w,h)
 if(noise){let im=g.getImageData(0,0,w,h),b=im.data;for(let i=0;i<b.length;i+=4){let v=(R()-.5)*noise;for(let j=0;j<3;j++)b[i+j]+=v}g.putImageData(im,0,0)}
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter
 return lit?new T.MeshStandardMaterial({map,roughness:.76}):new T.MeshBasicMaterial({map})
}
function word(s,bg,fg,w=256,h=96,lit=true){return texture(w,h,(g,w,h)=>{
 g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 '+h*.86+'px monospace';g.fillText(s,w/2,h*.55,w*.91)
},lit?20:0,lit)}
const black='#141a19',steel='#66716c',rust='#773b24',cream='#ded5b9',red='#9e291b',orange=glow('#ff5818'),white=glow('#fff7d3')
function worn(color,type){return texture(384,512,(g,w,h)=>{
 function fill(c,...a){g.fillStyle=c;g.fillRect(...a)}
 fill(color,0,0,w,h)
 if(type==='wall'){fill('#3a625e',0,291,w,221);fill('#283b3a',0,284,w,7);fill('#ada88c',0,303,w,4)}
 for(let i=0;i<9000;i++){let x=R()*w,y=R()*h;fill(R()<.5?'#140b050a':'#fffce708',x,y,R()*12,R()*13)}
 for(let i=0;i<640;i++)fill(R()<.5?'#25130512':'#ffffea0b',R()*w,R()*h,1+R()*4,R()*120)
 for(let j=0;j<4;j++){g.save();g.translate(j%2?w:0,j>1?h:0);g.scale(j%2?-1:1,j>1?-1:1)
 for(let i=0;i<500;i++){let a=R()**4*36;fill('#1b100910',a,R()*h,R()*6,R()*55);fill('#1b100911',R()*w,a,R()*22,R()*9)}
 g.restore()}
 if(type==='wall'){for(let x of [23,361])for(let y of [30,240,480]){fill('#242a26',x,y,5,5);fill('#dad6bb',x,y+5,5,1)}}
 if(type==='door'){for(let y of [20,470])fill('#262a27',0,y,w,3);for(let x of [8,371])fill('#373831',x,0,4,h)}
},type==='wall'?48:32)}
const concrete=worn('#aaa994','wall'),iron=worn('#646861'),doorMat=worn('#84847b','door'),tile=texture(512,512,(g)=>{
 g.fillStyle='#252823';g.fillRect(0,0,512,512)
 for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){let v=75+R()*25;g.fillStyle='rgb('+v+','+(v+4)+','+v+')';g.fillRect(x,y,62,62);g.fillStyle='#aea892';g.fillRect(x,y,62,1)}
},42)
const danger=texture(512,32,g=>{g.fillStyle='#1e211c';g.fillRect(0,0,512,32);g.transform(1,0,-.65,1,0,0);g.fillStyle='#e4a631';for(let x=0;x<560;x+=54)g.fillRect(x,0,26,32)},65)
const lobby=group(scene),car=group(scene),doors=[]
place(scene,new T.HemisphereLight(0xc9dbff,0xc4ab91,1.04))
function frame(p,sign){
 for(let k of [-1,1]){
 box(p,black,k*1.24,1.38,0,.32,2.76,.38)
 box(p,iron,k*1.235,1.37,sign*.165,.245,2.74,.105)
 box(p,steel,k*1.35,1.37,sign*.23,.022,2.74,.025)
 box(p,black,k*1.145,1.37,sign*.22,.02,2.74,.02)
 }
 box(p,black,0,2.73,0,2.8,.23,.38);box(p,iron,0,2.73,.18*sign,2.71,.17,.09)
 box(p,danger,0,.013,.19*sign,2.24,.022,.14)
}
frame(car,1);frame(car,-1)
for(let k of [-1,1]){
 let d=group(car);doors.push(d)
 box(d,doorMat,0,1.32,0,1.116,2.64,.106)
 box(d,black,-k*.55,1.32,0,.016,2.64,.12)
 for(let i=0;i<6;i++)box(d,black,k*.29,2.33+i*.032,.055,.29,.014,.01)
 for(let i=0;i<3;i++)box(lobby,concrete,k*(2.39+i*2),1.9,0,1.996,3.8,.28)
 box(lobby,black,k*3.39,.07,.15,4,.14,.09)
 for(let i=0;i<3;i++){
 let x=k*(2.98+.16*i)
 rod(lobby,i===0?rust:steel,x,1.9,.28,.06,3.8)
 for(let y of [.2,1.22,3.05])rod(lobby,black,x,y,.28,.079,.075)
 }
 for(let i=0;i<2;i++)rod(lobby,black,k*(1.68+i*.06),2.71,.19,.018,2.2)
 box(lobby,iron,k*1.71,1.57,.21,.24,.36,.16)
 for(let i=0;i<2;i++)box(car,iron,k*1.58,1.54,-.86-1.7*i,.16,3.1,1.69)
 box(car,steel,k*1.39,1,-1.74,.09,.09,3.2)
}
box(lobby,concrete,0,3.35,0,2.79,1.1,.28)
box(lobby,tile,0,-.05,3.7,8,.1,7.4);box(lobby,iron,0,3.83,3,12,.1,6)
box(car,tile,0,-.05,-1.7,3.2,.1,3.4);box(car,iron,0,3.12,-1.7,3.2,.12,3.4)
box(car,iron,0,1.55,-3.48,3.2,3.1,.17)
box(car,white,0,3.03,-1.8,1.75,.08,.61);light(car,0xffebc4,5,0,2.76,-1.73)
box(car,black,0,1,-3.23,2.98,.09,.09)
box(car,iron,0,2.94,0,3,.25,.3)
const display=box(car,black,0,2.94,-.17,.63,.2,.06)
const call=rod(lobby,orange,1.71,1.57,.31,.081,.045);call.rotation.x=PI/2
box(lobby,word('▼','#260e04','#ff982c',64,64,false),1.71,1.57,.339,.106,.106,.01)
box(lobby,black,0,3.06,.17,.71,.32,.1)
const led=box(lobby,word('▲ 02','#160a04','#ff651f',128,48,false),0,3.06,.23,.62,.246,.01)
box(lobby,black,0,3.45,.26,1.97,.14,.3);box(lobby,white,0,3.408,.38,1.82,.081,.11)
light(lobby,0xffe6b1,6,0,3.31,.72)
light(lobby,0xff520b,1.25,1.71,1.58,.62,2.3)
light(lobby,0x91d8e8,3,-2,2.65,1.1)
const stencil=texture(220,210,(g,w,h)=>{
 g.fillStyle='#a09e8a';g.fillRect(0,0,w,h);g.fillStyle='#222721';g.font='900 156px sans-serif';g.fillText('04',2,147,210);g.font='bold 32px monospace';g.fillText('Э Т А Ж',38,190)
 for(let i=0;i<2300;i++){g.fillStyle='#9d998575';g.fillRect(R()*w,R()*h,2,2)}
},48)
box(lobby,stencil,-2.28,2.11,.143,1.02,.976,.005)
box(lobby,word('ЛИФТ','#232822','#eae4ce'),1.71,1.96,.24,.48,.16,.034)
box(lobby,texture(160,200,g=>{g.fillStyle='#c2b79b';g.fillRect(0,0,160,200);g.fillStyle='#972c14';g.fillRect(0,0,160,36);g.fillStyle='#ffdfa9';g.font='bold 22px sans-serif';g.fillText('ВНИМАНИЕ',12,25);g.fillStyle='#362f21';g.font='52px sans-serif';g.fillText('⚠',54,91);for(let i=0;i<10;i++)g.fillRect(13,101+8*i,80+R()*55,4)},35),2.42,1.88,.15,.52,.65,.025)
for(let i=0;i<2;i++){box(lobby,black,0,3.62-i*.06,.19,12,.035,.035)}
let quality=1
function resize(){
 let w=innerWidth,h=innerHeight,s=Math.min(1,830/w,660/h)
 renderer.setSize(w*s*quality,h*s*quality,false);camera.aspect=w/h;camera.fov=Math.min(100,Math.max(55,2*Math.atan(.485/camera.aspect)*180/PI));camera.updateProjectionMatrix()
}
resize();window.onresize=resize
function openDoors(t){doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.56+1.13*t))}
openDoors(0)
camera.position.set(0,1.62,4.28)
$('ride').hidden=false;document.querySelector('main').hidden=true
if(!standaloneDinner)renderer.render(scene,camera)
const rooms=[],animate=[]
const wood='#6f321b', gold='#de9b41',milk='#f8eee0',ink='#111619'
function room(wall,floor,tint){
 let p=group(scene);rooms.push(p);p.visible=false;p.position.z=2.85
 box(p,floor,0,-.055,-1.45,8,.1,2.9)
 box(p,wall,0,3.6,-1.45,8,.1,2.9)
 for(let k of [-1,1]){
  box(p,wall,k*3.92,1.8,-1.45,.1,3.8,3)
  box(p,concrete,k*2.65,1.8,-2.85,2.56,3.8,.25)
 }
 light(p,tint,2,0,3,-1)
 box(p,wall,0,1.8,4.84,8,3.8,.1)
 for(let k of [-1,1])box(p,wall,3.92*k,1.8,2.4,.1,3.8,4.8)
 box(p,floor,0,-.055,2.5,8,.1,5);box(p,wall,0,3.6,2.45,8,.1,5)
 light(p,tint,7,0,3,1.3);light(p,tint,5,1,2.9,4)
 return p
}
function desk(p,x,z,w,y,c){
 box(p,c,x,y,z,w,.09,.8)
 for(let k of [-1,1])box(p,c,x+k*(w/2-.09),y/2,z,.1,y,.74)
}
function link(p,c,a,b,r){let A=new T.Vector3(...a),B=new T.Vector3(...b),m=rod(p,c,...A.clone().lerp(B,.5).toArray(),r,A.distanceTo(B));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return m}
// Soft baked pools of shade keep the voxel objects grounded without mobile shadow maps.
const shade=texture(64,64,g=>{
 const grad=g.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#080508d7');grad.addColorStop(1,'#08050800')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
},0,false)
shade.transparent=true;shade.depthWrite=false
function shadow(p,x,z,w,d,y=.018){
 const m=place(p,new T.Mesh(new T.PlaneGeometry(w,d),shade),x,y,z);m.rotation.x=-PI/2;return m
}
function sign(p,mat,x,y,z,w,h){const m=box(p,mat,x,y,z,w,h,.018);m.rotation.y=PI;return m}
function parquet(base){
 return texture(512,384,(g,w,h)=>{
 g.fillStyle='#26140d';g.fillRect(0,0,w,h)
 for(let j=0;j<h;j+=32)for(let i=-128;i<w;i+=128){
 const x=i+(j%64?64:0)
 g.fillStyle=base;g.fillRect(x,j,127,31)
 g.fillStyle='rgba(35,8,2,'+(R()*.36)+')';g.fillRect(x,j,127,31)
 for(let k=0;k<48;k++){g.fillStyle=R()<.5?'#fff0c810':'#1a06091d';g.fillRect(x+R()*87,j+R()*31,R()*40,1)}
 g.fillStyle='#ffda963f';g.fillRect(x,j,127,1)
 }
 },19)
}
function weave(base,ink,trim){
 return texture(128,192,(g,w,h)=>{
 g.fillStyle=base;g.fillRect(0,0,w,h)
 for(let y=0;y<96;y++)for(let x=0;x<64;x++){
 let u=Math.abs(x%16-8),v=Math.abs(y%16-8),d=u+v
 if(d===8||d===6||d<3||u*v===8||x%16===0&&v<3){
 g.fillStyle=d===6||d===1?trim:ink;g.fillRect(x*2,y*2,2,2)
 }
 }
 },39)
}
// Batch the rigid scenery by material, leaving articulated character parts independent.
function batch(p){
 if(!renderer.capabilities.isWebGL2&&!context.getExtension("ANGLE_instanced_arrays"))return
 const sets=new Map()
 p.updateMatrixWorld(true)
 const inverse=p.matrixWorld.clone().invert()
 p.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.parent.userData.dynamic||m.userData.dynamic)return
  const id=m.geometry.uuid+m.material.uuid
  if(!sets.has(id))sets.set(id,[])
  sets.get(id).push(m)
 })
 for(const list of sets.values()){
  if(list.length<3)continue
  const item=list[0],mesh=new T.InstancedMesh(item.geometry,item.material,list.length)
  list.forEach((m,i)=>{mesh.setMatrixAt(i,inverse.clone().multiply(m.matrixWorld));m.removeFromParent()})
  p.add(mesh)
 }
}
const hand=group(lobby)
if(standaloneDinner){
 // Preserve the floor indices without building the five unused exhibitions.
 rooms.length=6
}else{
 buildExhibitions()
}
function buildExhibitions(){
const walnut=parquet('#85432b'),mahogany='#50251c',brass='#c28946',creamWeave=weave('#fff2cc','#b11d21','#33212a'),ruby=weave('#931822','#f4ba66','#311728'),navy=weave('#173143','#ebac5f','#b33333')
const mok=room(worn('#645036'),walnut,0xffbd79)
box(mok,ruby,0,.006,.51,2.65,.01,5.82)
for(let k of [-1,1]){
 box(mok,creamWeave,k*1.25,.014,.51,.13,.006,5.82)
 box(mok,walnut,k*3.8,.69,1,.1,1.38,7.52)
 box(mok,mahogany,k*3.66,1.4,1,.17,.08,7.52)
}
for(let j=0;j<6;j++)box(mok,mahogany,0,3.44,j*1.29-2.6,7.8,.2,.14)
const windowMat=texture(192,192,g=>{
 const grad=g.createLinearGradient(0,0,0,192)
 grad.addColorStop(0,'#ffd694');grad.addColorStop(.63,'#fff7c3');grad.addColorStop(1,'#dc7637')
 g.fillStyle=grad;g.fillRect(0,0,192,192)
 for(let i=0;i<22;i++){g.fillStyle='#91411532';g.fillRect(i*10,90+R()*80,15,102)}
},10,false)
box(mok,windowMat,0,2,4.65,2.54,2.74,.12)
for(let j=-2;j<=2;j++)box(mok,mahogany,j*.63,2,4.53,.073,2.77,.12)
for(let j=0;j<4;j++)box(mok,mahogany,0,.68+.89*j,4.53,2.66,.05,.12)
light(mok,0xff872a,5,0,2.47,4.21)
for(let k of [-1,1]){
 for(let j=0;j<5;j++)box(mok,j%2?'#781f21':'#9a2523',k*(1.04+.135*j),1.92,4.33+j%2*.079,.157,3.04,.14)
 box(mok,brass,k*1.32,1.36,4.22,.72,.081,.12)
 const rack=group(mok,k*2.66,0,3.74)
 rack.rotation.y=-k*.34
 box(rack,mahogany,0,1.57,.32,1.78,3.13,.18)
 for(let j of [-1,1])box(rack,wood,j*.86,1.58,0,.11,3.15,.64)
 for(let j of [0,.76,1.22,1.68,3.1])box(rack,wood,0,j,0,1.88,.084,.69)
 for(let j=0;j<2;j++)for(let l=0;l<2;l++)for(let i=0;i<3;i++)box(rack,[ruby,creamWeave,navy][(i+j+l)%3],(j-.5)*.79,.87+l*.45+i*.1,0,.7,.088,.59)
 const poster=texture(160,192,g=>{
 g.fillStyle=k<0?'#f2cf85':'#b82716';g.fillRect(0,0,160,192)
 g.fillStyle=k<0?'#cd3822':'#f3c46e';g.beginPath();g.arc(80,76,65,0,7);g.fill()
 g.fillStyle='#302325';g.font='bold 112px sans-serif';g.fillText(k<0?'★':'⚙',27,114,105);g.font='bold 30px sans-serif';g.fillText(k<0?'МОСКВА':'СССР',12,176,137)
 },37)
 sign(rack,poster,0,2.37,.2,1.12,1.29)
 shadow(mok,k*2.64,3.26,2.8,2)
 // Dresses hang from a high brass rail, with shaped sleeves and embroidered hems.
 let p=group(mok,k*1.46,0,2.11)
 p.rotation.y=k*.22
 const cloth=k>0?'#9e1f22':'#19334b',pattern=k>0?ruby:navy
 rod(p,brass,0,2.94,0,.021,.95)
 for(let j of [-1,1]){
 link(p,wood,[0,2.5,0],[j*.42,2.28,0],.036)
 link(p,creamWeave,[j*.315,2.22,0],[j*.552,1.62,0],.147)
 rod(p,pattern,j*.544,1.61,0,.149,.142)
 box(p,cloth,j*.19,2.12,-.188,.081,.42,.03)
 }
 box(p,creamWeave,0,2.05,0,.65,.57,.36)
 box(p,cloth,0,1.86,-.07,.68,.26,.33)
 for(let j=0;j<10;j++){
 let w=.617+j*.056
 box(p,j===8||j===1?pattern:cloth,0,1.667-j*.121,0,w,.125,.386+j*.021)
 box(p,j===2||j===7||j===9?pattern:cream,0,1.667-j*.121,-.211-j*.011,w*.52,.124,.02)
 if(j>2&&j<7)for(let a of [-1,0,1])box(p,a?red:cloth,a*.129,1.667-j*.121,-.228-j*.011,.062,.062,.012).rotation.z=.785
 }
 box(p,brass,0,1.738,-.033,.707,.082,.435)
 shadow(mok,k*1.46,2.11,2,1.34)
 // Stacked steamer trunks
 for(let j=0;j<2;j++){
 const trunk=group(mok,k*2.46,.26+j*.474,.95);trunk.rotation.y=j*.28
 box(trunk,j?'#6f3020':'#3d4538',0,0,0,1.1,.452,.698)
 for(let a of [-1,1])box(trunk,brass,a*.347,0,0,.068,.46,.707)
 box(trunk,black,0,0,-.36,.226,.066,.034)
 }
 shadow(mok,k*2.46,.91,2,1.5)
 rod(mok,black,k*.93,3.13,.44,.017,.68)
 rod(mok,brass,k*.93,2.79,.44,.197,.091)
 rod(mok,red,k*.93,2.68,.44,.293,.16)
 rod(mok,white,k*.93,2.595,.44,.258,.028)
 light(mok,0xff9d44,1.54,k*.93,2.476,.44,3.2)
}
shadow(mok,0,.88,3.44,1.93)
box(mok,walnut,0,.538,1,1.914,1.052,.85)
for(let i of [.14,.876,1.06])box(mok,brass,0,i,1,1.97,.029,.894)
box(mok,'#301817',0,1.11,1,2.03,.079,.964)
sign(mok,word('МОКОШЬ','#3b1a12','#ffc262',256,62),0,.512,.559,1.45,.336)
for(let i=-1;i<=1;i++){
 let x=i*.552;box(mok,black,x,1.267,1.207,.38,.23,.18);box(mok,steel,x,1.36,1.207,.38,.05,.18)
 box(mok,black,x,1.4,1.207,.15,.06,.14)
 for(let j=0;j<3;j++)rod(mok,[ink,steel,ink][j],x,1.267,1.087-.046*j,.105-.012*j,.06).rotation.x=PI/2
 orb(mok,'#355064',x,1.267,.944,.058,.058,.026)
}
for(let i=-2;i<=2;i++){
 let p=group(mok,i*.34,1.31,.714);p.rotation.x=.55
 box(p,i%2?wood:ink,0,0,0,.088,.33,.024)
 box(mok,mahogany,i*.34,1.162,.653,.164,.025,.163)
 for(let j=0;j<12;j++){
 const a=j*PI/6
 box(p,ink,.064*Math.sin(a),.064*Math.cos(a),-.062,.006,j%3?.009:.017,.005).rotation.z=-a
 }
 rod(p,gold,0,0,-.02,.095,.04).rotation.x=PI/2
 rod(p,cream,0,0,-.048,.078,.02).rotation.x=PI/2
 box(p,black,0,.029,-.065,.009,.058,.01)
 box(p,red,.021,0,-.065,.045,.009,.01).rotation.z=i
}
const motes=new T.BufferGeometry(),points=[]
for(let i=0;i<88;i++)points.push(R()*3-1.5,R()*2.38+.52,R()*3.21+.55)
motes.setAttribute('position',new T.Float32BufferAttribute(points,3))
const dust=place(mok,new T.Points(motes,new T.PointsMaterial({color:0xffda87,size:.018,transparent:true,opacity:.72})))
animate.push(t=>{dust.rotation.y=.08*Math.sin(.47*t);dust.position.y=.113*Math.cos(.64*t)})
const office=room('#667991',tile,0xafffda)
for(let i=-3;i<=3;i++){
 box(office,glow('#7c9dbb'),i,2.18,4.76,.94,1.98,.04)
 for(let j=0;j<8;j++)box(office,steel,i,3.14-j*.104,4.7,.98,.043,.09)
 box(office,white,i*1.4,3.48,2,.7,.08,2.3)
}
const green='#76de42'
function cat(x,z,n){
 let p=group(office,x,0,z)
 desk(p,0,0,1.22,1,cream)
 orb(p,'#394358',0,1.25,.32,.32,.48,.27)
 box(p,'#9f2843',0,1.34,.03,.08,.41,.03)
 let head=group(p,0,1.78,.22);orb(head,green,0,0,0,.372,.31,.29)
 for(let k of [-1,1]){
 let ear=place(head,new T.Mesh(new T.ConeGeometry(.142,.34,5),new T.MeshStandardMaterial({color:green})),k*.24,.261,0);ear.rotation.z=-k*.31
 orb(head,ink,k*.158,.03,-.246,.086,.112,.046).rotation.z=k*.42
 orb(head,white,k*.157,.066,-.294,.02,.024,.012)
 for(let j=0;j<2;j++)box(head,ink,k*.29,-.064-j*.04,-.19,.242,.013,.013).rotation.z=k*(.14-j*.28)
 let paw=orb(p,green,k*.141,1.13,-.09,.09,.069,.11)
 animate.push(t=>paw.position.y=1.14+.045*Math.sin(16*t+k+n))
 }
 orb(head,black,0,-.044,-.302,.04,.025,.019)
 rod(head,green,0,.4,0,.018,.28);orb(head,orange,0,.55,0,.047,.047,.047)
 animate.push(t=>{head.rotation.z=.11*Math.sin(3*t+n);head.rotation.y=.34*Math.sin(2*t+n)})
 box(p,black,0,1.06,-.096,.51,.025,.22)
 box(p,cream,.39,1.26,-.19,.423,.435,.384)
 for(let j=0;j<5;j++)box(p,steel,.39,1.28+j*.025,-.386,.28,.012,.014)
 rod(p,red,-.44,1.15,-.13,.078,.2)
}
for(let i=-2;i<=2;i++)cat(i*1.28,3.52,i)
cat(-.68,1.72,2);cat(.68,1.72,4)
const enamel='#d4edef',aqua='#268892',marine='#1e485c',scrub='#167586',skin='#df9160'
const tiles=texture(384,384,g=>{
 g.fillStyle='#688f99';g.fillRect(0,0,384,384)
 for(let i=0;i<384;i+=48)for(let j=0;j<384;j+=48){
 g.fillStyle=R()>.5?'#abcacf':'#a1c3c7';g.fillRect(i,j,47,47);g.fillStyle='#e6ffff';g.fillRect(i,j,46,1)
 }
},13)
const clinic=room(tiles,tiles,0xbdefff)
const cool=glow('#e1ffff'),ledBlue=glow('#52e5ee')
box(clinic,marine,0,1.8,4.69,3,3.56,.1)
box(clinic,'#2c717c',0,1.84,4.6,2.83,3.48,.1)
for(let k of [-1,1]){
 box(clinic,ledBlue,1.39*k,1.77,4.5,.032,3.54,.06)
 box(clinic,marine,3.82*k,1.38,1,.12,.33,7.48)
 box(clinic,ledBlue,3.75*k,1.58,1,.06,.04,7.48)
 box(clinic,ledBlue,k*1.56,.009,.24,.036,.012,6.12)
 for(let j=0;j<4;j++){
 box(clinic,marine,k*2.17,3.49,3.8-j*1.8,1.02,.09,1.49)
 box(clinic,cool,k*2.17,3.426,3.8-j*1.8,.91,.048,1.36)
 }
 for(let j=0;j<3;j++){
 let x=k*(1.94+j*.754)
 box(clinic,enamel,x,.54,4.08,.74,1,.78)
 box(clinic,marine,x,2.35,4.39,.747,1.25,.46)
 box(clinic,'#74a8b3',x,2.35,4.13,.66,1.15,.1)
 box(clinic,cool,x,1.72,4.15,.73,.046,.45)
 for(let l=0;l<3;l++){
 box(clinic,'#91bac4',x,.23+l*.314,3.67,.692,.292,.08)
 box(clinic,marine,x,.28+l*.314,3.61,.352,.036,.046)
 }
 for(let l=0;l<4;l++){
 let u=x-.21+l*.14
 rod(clinic,l%2?enamel:'#20688b',u,1.226,3.88,.056,.226)
 rod(clinic,l%2?red:cream,u,1.36,3.88,.043,.047)
 }
 }
 box(clinic,marine,k*2.67,1.067,4.06,2.37,.076,.88)
 light(clinic,0x5effff,2,k*2.53,1.59,3.59,2.67)
}
sign(clinic,word('EXPIRIUS','#163f4c','#e6ffff',256,52,false),0,2.53,4.5,1.74,.359)
for(let i=0;i<2;i++)box(clinic,cool,0,3.03,4.45,i?.411:.135,i?.135:.411,.06)
const pulse=texture(224,144,g=>{
 g.fillStyle='#061e29';g.fillRect(0,0,224,144)
 for(let j=0;j<3;j++){
 g.strokeStyle=['#3cff8a','#6adfff','#fbc862'][j];g.lineWidth=3;g.beginPath()
 for(let i=0;i<160;i++){
 let a=i%49;g.lineTo(i,27+44*j+(a===16?-21:a===18?11:a===13?-4:2*Math.sin(a*.2)))
 }
 g.stroke();g.fillStyle=g.strokeStyle;g.font='bold 26px monospace';g.fillText([72,99,16][j],179,36+44*j)
 }
},0,false)
function equipment(k){
 let p=group(clinic,k*2.12,0,1.32);p.rotation.y=k*.33
 shadow(p,0,0,1.68,1.26)
 box(p,marine,0,.2,0,1.03,.136,.67)
 for(let a of [-1,1]){
 rod(p,steel,a*.381,.658,0,.037,1)
 for(let b of [-1,1])rod(p,black,a*.39,.092,b*.25,.092,.068).rotation.z=PI/2
 }
 box(p,enamel,0,1.14,0,1.07,.087,.67)
 for(let j=0;j<3;j++){
 box(p,aqua,0,.392+.224*j,0,.84,.199,.607)
 box(p,enamel,0,.392+.224*j,-.328,.281,.041,.041)
 }
 if(k===1){
 rod(p,steel,0,1.56,.1,.04,.77)
 box(p,black,0,1.894,0,1.04,.761,.149)
 sign(p,pulse,0,1.894,-.084,.94,.63)
 const cursor=box(p,ledBlue,0,1.894,-.101,.012,.584,.012)
 cursor.userData.dynamic=true
 animate.push(t=>cursor.position.x=.43-(t%1.8)*.365)
 }else{
 rod(p,steel,.111,1.92,0,.027,1.59)
 box(p,steel,.111,2.689,0,.68,.043,.047)
 for(let a of [-1,1]){
 box(p,'#b2edec',.111+a*.21,2.373,0,.24,.403,.16)
 box(p,milk,.111+a*.21,2.43,-.081,.207,.162,.02)
 rod(p,enamel,.111+a*.21,1.69,0,.012,.96)
 }
 }
}
equipment(-1);equipment(1)
function staff(x,z,doc,c){
 const p=group(clinic,x,0,z),robe=doc?scrub:'#75cad4'
 p.rotation.y=x*.289
 const h=doc?1.917:1.674
 const head=group(p,0,h,0);head.userData.dynamic=true
 const face=texture(32,32,g=>{
 g.fillStyle=c;g.fillRect(0,0,32,32)
 function pixel(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 for(let x of [5,21]){
 pixel('#492f28',x,10,6,1)
 pixel('#492f28',x+1,9,4,1)
 pixel('#312b2e',x+1,14,4,2)
 if(doc){pixel('#312b2e',x+2,15,2,3);pixel('#fff',x+2,14,1,1)}
 else{pixel('#312b2e',x,15,1,2);pixel('#312b2e',x+5,15,1,2)}
 pixel('#cd685444',x,19,6,2)
 }
 pixel('#873e2d60',14,19,4,1)
 if(!doc){
 pixel('#793628',10,22,12,3);pixel('#793628',12,25,8,2);pixel('#fff5dd',11,22,10,2);pixel('#eb8571',14,25,4,1)
 for(let j=0;j<10;j++)pixel('#593d63',2+3*j,5-Math.floor(Math.abs(4.5-j)*.6),2,1)
 }
 },6)
 box(head,c,0,0,0,.613,.578,.494)
 box(head,c,0,.011,0,.567,.656,.467)
 sign(head,face,0,0,-.25,.613,.576)
 if(doc){
 box(head,aqua,0,.253,0,.701,.183,.58)
 box(head,'#389ca4',0,.363,0,.594,.081,.52)
 box(head,enamel,0,-.167,-.273,.573,.237,.054)
 for(let i=0;i<3;i++)box(head,'#a4cdda',0,-.111-i*.055,-.309,.486,.014,.01)
 }else{
 box(head,c,0,.336,0,.463,.053,.377)
 box(head,wood,0,.079,.191,.624,.372,.147)
 }
 box(p,robe,0,h-.733,0,.707,.795,.459)
 for(let k of [-1,1]){
 box(head,c,k*.326,-.021,0,.069,.157,.125)
 box(p,enamel,k*.078,h-.442,-.239,.056,.264,.031).rotation.z=-k*.66
 box(p,robe,k*.422,h-.617,0,.19,.441,.37)
 box(p,robe,k*.423,h-.796,-.209,.193,.212,.46)
 box(p,doc?enamel:c,k*.417,h-.788,-.477,.166,.163,.149)
 if(doc){
 box(p,marine,k*.183,.426,0,.299,.776,.378)
 box(p,enamel,k*.183,.097,-.081,.33,.155,.54)
 }else{
 box(p,marine,k*.183,.653,-.315,.34,.264,.766)
 box(p,marine,k*.183,.432,-.61,.34,.491,.256)
 box(p,ink,k*.183,.162,-.691,.35,.187,.481)
 }
 }
 if(doc){
 box(p,milk,.19,1.302,-.249,.18,.118,.028)
 box(p,aqua,.19,1.327,-.27,.15,.03,.015)
 shadow(p,0,0,1.66,1.08)
 }
 animate.push(t=>{head.rotation.z=.036*Math.sin(1.8*t+x);head.rotation.y=.083*Math.sin(1.31*t+x)})
}
shadow(clinic,0,1.097,2.46,2.29)
rod(clinic,marine,0,.078,1.35,.66,.12)
rod(clinic,steel,0,.304,1.35,.23,.421)
box(clinic,marine,0,.526,1.28,1.1,.183,1.125)
box(clinic,marine,0,1.29,1.926,1.1,1.51,.226)
box(clinic,enamel,0,1.747,1.79,.879,.427,.15)
staff(0,1.52,false,'#eda369')
for(let k of [-1,1]){
 staff(k*.982,2.06,true,k>0?'#ac6746':'#f6bd8c')
 box(clinic,marine,k*.485,.761,1.37,.123,.136,.801)
 link(clinic,steel,[k*.51,3.54,1.43],[k*1.16,3.066,1.24],.054)
 const lamp=group(clinic,k*1.138,2.871,1.16);lamp.rotation.x=.826;lamp.rotation.z=k*.23
 rod(lamp,enamel,0,0,0,.421,.146)
 rod(lamp,marine,0,-.082,0,.386,.034)
 for(let i=0;i<8;i++)rod(lamp,cool,.253*Math.cos(i*PI/4),-.112,.253*Math.sin(i*PI/4),.082,.031)
 rod(lamp,cool,0,-.115,0,.109,.032)
}
light(clinic,0xffeee2,2.3,0,2.51,.622,3.32)
batch(mok);batch(clinic)
const ground=room(concrete,tile,0xffd295)
box(ground,black,0,1.85,3.9,3.4,1.4,.18)
box(ground,word('WANTWOTWEE','#131916','#ff6626',480,86,false),0,1.98,3.796,3,.54,.02)
box(ground,word('PORTFOLIO   +   GUIDES','#131916','#fffddd',512,44,false),0,1.54,3.796,2.32,.2,.02)
for(let k of [-1,1]){
 box(ground,orange,k*1.84,1.77,3.8,.04,2.24,.08)
 box(ground,orange,k*.79,.007,2,.03,.014,4)
}
for(let j=0;j<3;j++)for(let k of [-1,1])box(ground,white,k*.14,.021,.88+j*.65,.356,.02,.072).rotation.y=k*.52
// Mezzanine lounge. Coordinates are local to the room, facing toward positive Z.
const games=room(worn('#35304a'),parquet('#70503d'),0x8c88ed)
const slate='#222330',graphite='#343543',plastic='#bab9b3',seam='#615f68',pine='#512b21'
const honey=glow('#ffb559'),ice=glow('#87d9ff')
const mat=texture(512,448,(g,w,h)=>{
 for(let i=0;i<6;i++){
  g.fillStyle=['#7e3740','#df8448','#efb872','#40273b','#da6741','#8d3643'][i%6]
  g.fillRect(i*8,i*8,w-16*i,h-16*i)
 }
 g.strokeStyle='#aa514843';g.lineWidth=4
 for(let i=-5;i<6;i++)for(let j=-5;j<6;j++){
  const x=256+i*46,y=224+j*44
  if(x<66||x>446||y<63||y>385)continue
  g.beginPath();g.moveTo(x-18,y);g.lineTo(x,y-17);g.lineTo(x+18,y);g.lineTo(x,y+17);g.closePath();g.stroke()
 }
 for(let i=0;i<48000;i++){
  g.fillStyle=i%2?'#ffffc723':'#32164130';g.fillRect(R()*w,R()*h,1,2+R()*5)
 }
},39)
box(games,mat,0,.034,.469,4.74,.076,4.38)
for(let i=-33;i<=33;i++)box(games,i%2?'#d39d68':'#ad6546',i*.07,.026,-1.74,.049,.03,.14+R()*.11)
for(const k of [-1,1]){
 box(games,pine,k*3.78,.51,1,.15,1.02,7.45)
 box(games,wood,k*3.7,1.07,1,.2,.075,7.45)
 box(games,wood,k*3.72,3.41,1,.25,.23,7.45)
}
// Wide midnight window with small apartment lights between slatted blinds.
const skyline=texture(432,160,(g,w,h)=>{
 const grad=g.createLinearGradient(0,0,0,h)
 grad.addColorStop(0,'#0a1638');grad.addColorStop(1,'#8979be')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 g.fillStyle='#f8eee0';for(let j=0;j<124;j++)g.fillRect(R()*w,R()*90,1,1)
 for(let j=0;j<24;j++){
  let y=45+R()*85
  g.fillStyle='#142041';g.fillRect(j*18,y,19,h)
  for(let l=0;l<16;l++)for(let x=0;x<3;x++)if(R()<.3){g.fillStyle=R()<.4?'#ffba69':'#7995ce';g.fillRect(j*18+2+x*5,y+4+l*6,3,3)}
 }
},6,false)
box(games,skyline,0,2.27,4.71,5.46,2.28,.03)
for(let j=-2;j<=2;j++)box(games,black,j*1.31,2.27,4.64,.08,2.32,.09)
for(let j=0;j<6;j++)box(games,slate,0,3.42-j*.117,4.55,5.46,.061,.13)
box(games,wood,0,1.13,4.51,5.68,.11,.43)
for(let i=-7;i<=7;i++){
 let y=3.27-.72*Math.cos(i*.285)
 if(i<7)link(games,ink,[i*.415,y,4.2],[(i+1)*.415,3.27-.72*Math.cos((i+1)*.285),4.2],.011)
 orb(games,i%3?honey:ice,i*.415,y-.056,4.2,.044,.066,.044)
}
const boxes=['#ef7340','#55598c','#cd4b3d','#9edede','#ddd6b8','#222133']
function disks(p,x,y,z,count){
 for(let j=0;j<count;j++){
  const pos=x+j*.08,h=.399+.048*Math.sin(j*3.3)
  box(p,boxes[j%6],pos,y+h/2,z,.074,h,.328)
  box(p,ink,pos,y+.077,z-.167,.062,.019,.009)
  box(p,milk,pos,y+h-.042,z-.167,.056,.03,.009)
 }
}
for(const k of [-1,1]){
 const shelf=group(games,k*2.852,0,3.78)
 shelf.rotation.y=k*.289
 box(shelf,mahogany,0,1.55,.294,1.46,3.1,.143)
 for(let i of [-1,1])box(shelf,wood,i*.705,1.55,0,.088,3.1,.702)
 for(let j=0;j<6;j++){
  box(shelf,walnut,0,.14+j*.581,0,1.46,.082,.71)
  if(j%2===0)disks(shelf,-.577,.184+j*.581,0,j===2?10:15)
  else{
   box(shelf,slate,0,.396+j*.581,0,1.15,.423,.53)
   box(shelf,brass,0,.411+j*.581,-.274,.336,.091,.017)
  }
 }
 shadow(games,k*2.8,3.25,2.3,1.47)
 const speaker=group(games,k*1.565,0,3.15)
 box(speaker,pine,0,.896,0,.626,1.79,.703)
 box(speaker,slate,0,.9,-.356,.561,1.708,.038)
 for(let y of [.431,1.04,1.518])for(let j=0;j<3;j++){
  rod(speaker,[seam,ink,graphite][j],0,y,-.4-j*.023,(y>1.4?.119:.24)*[1,.89,.4][j],.044).rotation.x=PI/2
 }
 shadow(games,k*1.58,3,1,.97)
}
// Gently curved glass on a chunky 4:3 tube television.
shadow(games,0,2.98,3.4,1.5)
box(games,walnut,0,.353,3.32,2.46,.605,1.06)
box(games,ink,0,.359,2.774,2.226,.448,.043)
disks(games,-1.006,.147,2.73,7);disks(games,.614,.147,2.73,6)
box(games,graphite,0,.307,2.69,1.027,.259,.36)
box(games,black,0,.341,2.49,.58,.055,.02)
for(let j=0;j<4;j++)box(games,j?steel:orange,.31+j*.048,.265,2.49,.029,.028,.019)
box(games,wood,0,.69,3.28,2.553,.102,1.227)
box(games,ink,0,.796,3.33,1.88,.158,.931)
box(games,slate,0,1.624,3.395,2.24,1.59,1.077)
box(games,graphite,0,1.623,2.834,2.336,1.578,.279)
box(games,ink,0,1.675,2.68,1.943,1.379,.04)
for(let k of [-1,1])for(let i=0;i<29;i++)box(games,black,k*1.06,1.087+i*.04,2.688,.117,.017,.017)
for(let j=0;j<5;j++)box(games,j===4?honey:seam,.62+j*.079,.913,2.686,.049,.037,.023)
sign(games,word('STEREO','#292a36','#9298a7',96,22),0,.907,2.678,.3,.064)
const crt=texture(256,192,g=>{
 sunset(g)
 g.fillStyle='#0b1039';g.fillRect(62,133,132,24)
 g.fillStyle='#fff7df';g.textAlign='center';g.font='bold 17px monospace';g.fillText('PRESS START',128,151)
 g.fillStyle='#0c093a42';for(let y=0;y<192;y+=2)g.fillRect(0,y,256,1)
},10,false)
const glass=new T.PlaneGeometry(1.827,1.286,24,18),vertices=glass.attributes.position
for(let i=0;i<vertices.count;i++){
 const x=vertices.getX(i),y=vertices.getY(i)
 vertices.setXYZ(i,x*(1-.075*y*y),y*(1-.042*x*x),.116*(1-x*x)*(1-2.34*y*y))
}
place(games,new T.Mesh(glass,crt),0,1.675,2.646).rotation.y=PI
const tube=light(games,0xb199ff,2,0,1.54,2.23,3.68)
animate.push(t=>{
 if(!games.visible)return
 const level=.94+.036*Math.sin(t*42)+.021*Math.cos(t*25)
 crt.color.setRGB(level,level,level);tube.intensity=level*2.1
})
// Warm reading lamp and upholstered floor cushions.
rod(games,brass,2.32,1.09,2.33,.032,2.17)
rod(games,black,2.32,.049,2.33,.29,.079)
place(games,new T.Mesh(new T.CylinderGeometry(.29,.476,.61,14),honey),2.32,2.23,2.33)
rod(games,white,2.32,1.92,2.33,.439,.015)
light(games,0xff762c,5.34,2.32,1.829,2.17,4.89)
light(games,0x4a8cff,4.1,-2.38,2.29,2.33,4.67)
for(let k of [-1,1]){
 const c=group(games,2.12*k,0,.652+k*.312)
 c.rotation.y=k*.41
 const fabric=k<0?'#30606f':'#b85428'
 shadow(c,0,0,2.1,1.79,.084)
 orb(c,fabric,0,.339,0,.776,.341,.778)
 orb(c,fabric,.248*k,.558,-.236,.57,.58,.559)
 orb(c,k<0?'#f19b55':'#edd395',.041*k,.647,.011,.438,.167,.433).rotation.z=k*1.013
}
// The grey disc console, its flip lid, ports, and two wired pads.
function wire(points,r=.015){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 place(games,new T.Mesh(new T.TubeGeometry(curve,36,r,6,false),mats.get(ink)))
}
wire([[.217,.17,2.078],[.623,.116,2.28],[1.25,.096,2.381],[1.324,.088,2.685],[1.193,.772,3.14],[.97,1.051,3.421]])
shadow(games,0,1.741,1.68,1.198,.081)
box(games,seam,0,.142,1.74,1.082,.116,.782)
box(games,plastic,0,.213,1.74,1.126,.119,.817)
rod(games,seam,0,.281,1.74,.338,.021)
rod(games,'#d0cfc7',0,.296,1.74,.323,.031)
for(let i=0;i<3;i++)box(games,[red,'#d59f23',aqua][i],-.032+i*.032,.314,1.74,.028,.007,.09-i*.021)
for(let k of [-1,1]){
 rod(games,'#8c8c88',k*.43,.279,1.466,.071,.021)
 rod(games,plastic,k*.43,.293,1.466,.057,.015)
 for(let i=0;i<12;i++)box(games,seam,k*.47,.274,1.652+i*.032,.126,.005,.009)
 box(games,seam,k*.209,.207,1.327,.359,.091,.021)
 box(games,ink,k*.209,.223,1.313,.291,.017,.014)
 box(games,black,k*.209,.164,1.284,.149,.063,.087)
 wire([[k*.209,.167,1.25],[k*.244,.101,1.036],[k*.493,.101,.917],[k*.913,.102,1.194],[k*.997,.102,.72],[k*.679,.127,.474],[k*.624,.157,.259]])
 const pad=group(games,k*.588,.164,.14);pad.rotation.y=k*.28
 shadow(pad,0,0,.949,.645,-.077)
 box(pad,plastic,0,0,0,.413,.099,.186)
 for(let a of [-1,1]){
  rod(pad,plastic,a*.205,0,0,.134,.123)
  orb(pad,plastic,a*.262,-.018,-.114,.091,.068,.175).rotation.y=-a*.371
  box(pad,slate,a*.046,.054,0,.054,.014,.021)
 }
 for(let j=0;j<2;j++)box(pad,slate,.204,.071,0,j?.167:.055,.021,j?.055:.167)
 for(let j=0;j<4;j++){
  const x=-.204+.071*Math.cos(j*PI/2),z=.071*Math.sin(j*PI/2)
  rod(pad,black,x,.069,z,.03,.025)
  rod(pad,['#ef77a2','#71d6af','#ef5252','#6fa2ed'][j],x,.084,z,.018,.006)
 }
}
box(games,glow('#60f669'),.435,.278,1.366,.059,.014,.018)
light(games,0xffcfad,1.26,0,1.35,-.48,3.21)
batch(games)

link(hand,'#283139',[.55,-.69,1],[.085,-.126,.35],.102)
orb(hand,skin,.063,-.096,.288,.086,.064,.143)
link(hand,skin,[.012,-.051,.215],[0,0,0],.022)
orb(hand,skin,0,0,0,.022,.022,.025)
for(let j=0;j<3;j++){
 let x=.055+j*.041
 link(hand,skin,[x,-.066,.22],[x,-.075,.13+j*.018],.022)
 link(hand,skin,[x,-.075,.13+j*.018],[x,-.139,.155+j*.018],.02)
}
link(hand,skin,[.014,-.112,.282],[-.051,-.115,.185],.033)
}
hand.visible=false
let audio,volume,on=true
function sound(){
 if(audio){if(audio.state==='suspended')audio.resume().catch(()=>{});return}
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return
 try{audio=new AC()}catch{return}
 volume=audio.createGain();volume.connect(audio.destination);volume.gain.value=on?.32:0
 tone(54,9999,.055,54,'triangle')
}
function tone(f,d,v=.22,end=f,type='sine'){
 if(!volume)return
 let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(g).connect(volume);a.start();a.stop(t+d)
}
$('sound').onclick=()=>{sound();if(!volume)return;on=!on;volume.gain.value=on?.32:0;$('sound').setAttribute('aria-pressed',on);$('sound').lastChild.textContent=on?'Sound on':'Muted';tone(640,.24)}
const partyRooms=new Map()
let party
const names=['Mokosh Threads','Unemployed Kittens','Expirius Hair Transplant','Wantwotwee','Games room','Happy New Year Room']
// Keep room IDs and existing bookmarks stable independently of lift order.
const descent=[0,1,2,4,3,5]
const hashes=['#floor-3','#floor-2','#floor-1','#floor-0','#floor-b1','#new-year']
const urls=[...document.querySelectorAll('.card')].map(a=>a.href)
let mode='start',floor=0,yaw=0,pitch=0,drag=null,active=null,run=0,stride=0,prev=0
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash.startsWith('#floor-')
$('quiet').hidden=!reduced
const keys=new Set(),buttons=[...document.querySelectorAll('[data-key]')]
const touchControls=matchMedia('(pointer:coarse)')
const stick=$('stick')
let stickId=null,stickX=0,stickY=0
function centerStick(){
 stickId=null
 stickX=stickY=0
 stick.firstElementChild.style.transform=''
 stick.classList.remove('held')
}
function steer(e){
 if(e.pointerId!==stickId)return
 const rect=stick.getBoundingClientRect(),radius=rect.width*.32
 const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 const distance=Math.hypot(x,y),length=Math.max(distance,1)
 const speed=T.MathUtils.clamp((distance/radius-.1)/.9,0,1)
 stickX=x/length*speed
 stickY=-y/length*speed
 const scale=Math.min(1,radius/length)
 stick.firstElementChild.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
}
stick.onpointerdown=e=>{
 if(mode!=='floor'||stickId!==null)return
 e.preventDefault()
 stickId=e.pointerId
 stick.setPointerCapture(stickId)
 stick.classList.add('held')
 steer(e)
}
stick.onpointermove=steer
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(e.pointerId===stickId)centerStick()
}
stick.oncontextmenu=e=>e.preventDefault()
touchControls.onchange=release
function highlight(){
 for(const b of buttons)b.classList.toggle('pressed',keys.has(b.dataset.key))
}
function release(){keys.clear();centerStick();highlight()}
const startZ=-2.35,exitZ=2.25
function move(dt){
 const side=stickX+Number(keys.has('d'))-Number(keys.has('a')),forward=stickY+Number(keys.has('w'))-Number(keys.has('s'))
 if(!side&&!forward)return
 const pos=camera.position,step=dt*1.52/Math.max(1,Math.hypot(side,forward))
 const dx=step*(forward*Math.sin(yaw)-side*Math.cos(yaw))
 const dz=step*(forward*Math.cos(yaw)+side*Math.sin(yaw))
 const limit=z=>Math.abs(z)<.52?.89:z<0?1.18:2.55
 pos.x=T.MathUtils.clamp(pos.x+dx,-limit(pos.z),limit(pos.z))
 if(Math.abs(pos.x)<=limit(pos.z+dz))pos.z=Math.max(-3,pos.z+dz)
 else if(forward&&!side)pos.x-=Math.sign(pos.x)*step
 if(!reduced){stride+=dt*10;pos.y=(dinner?1.78:1.59)+.018*Math.sin(stride)}
 if(floor===5){
  party.constrain(pos)
 }else if(floor===4){
  pos.z=Math.min(pos.z,3.18)
  const approach=T.MathUtils.smoothstep(pos.z,-.65,3.18)
  pos.x=T.MathUtils.clamp(pos.x,-2.55+approach*1.43,2.55-approach*1.43)
  if(pos.z>=3.18){
   if(Math.abs(pos.x)<.86)leave()
   else if(forward>0&&!side)pos.x-=Math.sign(pos.x)*step
  }
 }else if(pos.z>=exitZ)leave()
}
camera.rotation.order='YXZ'
function tween(ms,fn){return new Promise(resolve=>{active={ms,start:performance.now(),fn,resolve}})}
function render(t){
 requestAnimationFrame(render)
 let dt=Math.min(.1,(t-prev)/1000);prev=t
 if(mode==='portfolio'||mode==='redirect'||document.hidden||$('question').open)return
 if(active){
 let a=active,q=Math.min(1,Math.max(0,(t-a.start)/a.ms))
 a.fn(q*q*(3-2*q))
 if(q>=1){active=null;a.resolve()}
 }
 if(mode==='floor'){
 move(dt)
 const lean=floor===4?T.MathUtils.smoothstep(camera.position.z,-.65,3.18):0
 camera.rotation.set(pitch-.38*lean-(dinner?0:floor===5?.105*T.MathUtils.smoothstep(camera.position.z,0,2):0),PI+yaw,0)
 $('caption').style.opacity=String(1-T.MathUtils.smoothstep(camera.position.z,-1.48,.18)*(floor===4?1:0))
 if(floor===5)party.update(dt,reduced)
 if(!reduced&&!dinner)animate.forEach(fn=>fn(t/1000))
 }
 if(t-lastDraw<(mode==='start'?500:32))return
 if(mode==='ride'||mode==='floor'){
  slowFrames=t-lastDraw>78?slowFrames+1:0
  if(slowFrames>11&&quality>.7){quality-=.16;resize();slowFrames=0}
 }
 lastDraw=t;renderer.render(scene,camera);party?.draw()
}
let lastDraw=-1000,slowFrames=0
setInterval(()=>{
 if(!audio||!on||document.hidden||mode!=='floor')return
 if(floor===0)tone(1700,.059,.09,660)
 if(floor===1)tone(390+R()*140,.083,.137,82,'triangle')
 if(floor===2)tone(980,.18,.11)
 if(floor===3)tone(220,.94,.05,330)
},980)
function select(n){
 const roomIndex=dinner?6:n
 if(n===5){
  if(!partyRooms.has(roomIndex))partyRooms.set(roomIndex,createParty({T,room,box,rod,orb,group,place,light,texture,sign,shadow,batch,glow,camera,renderer,tone,sound,$,dinner,release}))
  party=partyRooms.get(roomIndex)
 }
 $('pad').classList.toggle('analog',n===5)
 floor=n;rooms.forEach((r,i)=>r.visible=roomIndex===i);lobby.visible=false
 display.material=word(n===5?'B':n===4?'M':n===3?'G':'▼ 0'+(3-n),'#0f0804','#ff691c',128,42,false)
 display.rotation.y=PI
}
function stop(){party?.hide();run++;active=null;release();hand.visible=false;drag=null;$('quiet').hidden=true;$('skip').hidden=$('choices').hidden=$('enter').hidden=$('status').hidden=true}
function arrive(n){
 if(n<0){history.replaceState(null,'',location.pathname);location.reload();return}
 stop();select(n);highlight();openDoors(1);stride=pitch=yaw=0;mode='floor'
 camera.position.set(0,1.59,-2.35);camera.rotation.set(0,PI,0)
 if(dinner){
  camera.position.set(0,1.78,.64);pitch=-.195
  $('choices').hidden=false
  return
 }
 $('num').textContent=n===5?'Basement':n===4?'Mezzanine · M':n===3?'Ground floor':'Floor 0'+(3-n)
 $('name').textContent=names[n]
 const next=descent[descent.indexOf(n)+1]
 $('down').hidden=next===undefined
 $('down').textContent=next===5?'↓ For Nastya':next===4?'↓ Games room':next===3?'↓ Portfolio':'↓ Next floor'
 $('choices').hidden=false
 $('hint').textContent=n===5?(touchControls.matches?'Drag joystick to walk · Swipe to aim':'Walk in to box · Drag to aim'):n===4?'Walk to the console · Drag to look':n===3?'Hold ↑ for portfolio · Drag to look':'Hold ↑ to visit · Drag to look'
 history.replaceState(null,'',hashes[n]);tone(880,1.4)
}
async function ride(n){
 sound();stop();mode='ride';floor=n
 if(reduced)return arrive(n)
 const token=run
 $('skip').hidden=false
 if(lobby.visible){
 hand.visible=true
 await tween(1120,q=>{
 camera.position.set(1.41*q,1.62,4.28-3.07*q)
 camera.rotation.y=-.303*q
 hand.position.set(1.71+.38*(1-q),1.57-.89*(1-q),.367+.56*(1-q))
 })
 tone(428,.24);call.material=white;await tween(320,()=>{})
 await tween(1250,q=>{
 camera.position.set(1.41*(1-q),1.62,1.21+1.46*q)
 camera.rotation.y=-.303*(1-q)
 hand.position.set(1.71+.32*q,1.57-q,.367+.38*q)
 })
 hand.visible=false
 for(let i of [3,4]){led.material=word('▲ 0'+i,'#160a04','#ff651f',128,48,false);tone(90,.3);await tween(370,()=>{})}
 tone(784,1.3);tone(140,1.2,.25,44,'triangle')
 await tween(1030,openDoors)
 let step=-1
 await tween(2140,q=>{
 camera.position.set(0,1.62+.029*Math.sin(q*PI*8),2.67-5.02*q)
 if(Math.floor(q*5)!==step){step=Math.floor(q*5);tone(104,.24,.42,36)}
 })
 await tween(1450,q=>camera.rotation.y=PI*q)
 }else{
 let y=yaw,p=pitch,z=camera.position.z,x=camera.position.x
 await tween(440+Math.abs(z-startZ)*240,q=>{camera.position.x=x*(1-q);camera.rotation.set(p*(1-q),PI+y*(1-q),0);camera.position.z=z+(-2.35-z)*q})
 }
 tone(133,1.33,.29,43,'triangle');await tween(944,q=>openDoors(1-q))
 if(n<0)return arrive(n)
 select(n);tone(55,1.53,.45,89,'triangle')
 await tween(1250,q=>camera.position.y=1.59+.03*Math.sin(2*PI*q))
 tone(660,.78);tone(146,1.15,.24,40,'triangle');await tween(990,openDoors)
 if(run===token)arrive(n)
}
function portfolio(){
 stop();mode='portfolio';$('ride').hidden=true;document.querySelector('main').hidden=false
 if(volume)volume.gain.value=0
 scrollTo(0,0)
}
async function leave(){
 if(mode!=='floor')return
 sound();stop();mode='walk'
 if(floor===4){
  if(!reduced){
   const x=camera.position.x,y=camera.position.y,angle=camera.rotation.x
   await tween(1250,q=>{
    camera.position.set(x*(1-q),y+(.96-y)*q,3.18+.19*q)
    camera.rotation.set(angle+(.105-angle)*q,PI+yaw*(1-q),0)
   })
  }
  tone(440,.24);tone(660,.44)
  if(!reduced)await tween(460,()=>{})
  location.assign('games/')
  return
 }
 let z=camera.position.z,y=yaw,p=pitch
 if(!reduced){tone(97,.32,.4,42);await tween(1080,q=>{camera.position.z=z+.39*q;camera.rotation.set(p*(1-q),PI+y*(1-q),0)})}
 if(floor===3){location.hash='projects';portfolio();return}
 mode='redirect';$('status').textContent='Taking you to '+new URL(urls[floor]).hostname+'…';$('status').hidden=false
 const token=run;setTimeout(()=>{if(token===run)location.assign(urls[floor])},1250)
}
$('enter').onclick=()=>{reduced=false;ride(0)}
$('quiet').onclick=()=>ride(0)
$('skip').onclick=()=>arrive(floor)
$('up').onclick=()=>ride(descent[descent.indexOf(floor)-1]??-1)
$('down').onclick=()=>ride(descent[descent.indexOf(floor)+1])
$('view').onpointerdown=e=>{
 if(mode==='floor'){drag=[e.clientX,e.clientY,yaw,pitch];e.target.setPointerCapture(e.pointerId)}
}
$('view').onpointermove=e=>{
 if(!drag)return
 yaw=(drag[2]+(e.clientX-drag[0])*.006)%(2*PI)
 pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.005,-1.33,1.33)
}
$('view').onpointerup=e=>{
 if(party?.active&&drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)party.tap(e.clientX,e.clientY)
}
$('view').onlostpointercapture=()=>drag=null
const arrows={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
const asKey=e=>arrows[e.key]||e.key.toLowerCase()
// Reuse the current WebGL context when switching rooms, including Back/Forward.
$('dine').onclick=()=>{
 $('question').close()
 history.pushState(null,'','/dinner/')
 route()
}
$('return-lift').onclick=()=>{
 if(standaloneDinner)return location.assign('/#new-year')
 if(dinner)return history.back()
 arrive(5)
}
onkeydown=e=>{
 if($('question').open)return
 if(party?.active&&!e.repeat){
  if(e.code==='KeyJ'||e.code==='KeyK')party.punch(e.code==='KeyJ'?0:1)
  if(dinner&&e.code==='KeyR')party.reset()
  if(e.code==='Escape')$('return-lift').click()
 }
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(mode==='start'&&e.key==='Enter'&&!e.target.closest('button,a'))$('enter').click()
 if(mode==='floor'&&['w','a','s','d'].includes(asKey(e))){
  e.preventDefault();keys.add(asKey(e));highlight()
 }
}
onkeyup=e=>{keys.delete(asKey(e));highlight()}
for(const button of buttons){
 const key=button.dataset.key
 button.onpointerdown=e=>{
  if(mode!=='floor')return
  e.preventDefault();button.setPointerCapture(e.pointerId);keys.add(key);highlight()
 }
 button.onlostpointercapture=button.onpointerup=button.onpointercancel=()=>{keys.delete(key);highlight()}
 button.oncontextmenu=e=>e.preventDefault()
 button.onclick=e=>{
  if(mode!=='floor')return
  if(!e.detail){
   keys.add(key);highlight();setTimeout(()=>{keys.delete(key);highlight()},240)
  }
 }
}
onblur=release
document.addEventListener('visibilitychange',release)
function route(){
 dinner=standaloneDinner||location.pathname==='/dinner/'
 document.body.toggleAttribute('data-dinner',dinner)
 document.title=dinner?'Wantwotwee — New Year Dinner':liftTitle
 $('view').setAttribute('aria-label',dinner?'Interactive New Year dinner table':'First-person industrial lift')
 $('reset-party').hidden=!dinner
 $('hits').hidden=dinner
 $('party').firstElementChild.textContent=dinner?'Press J or K to grab':'Press J and K to punch'
 $('party').lastElementChild.textContent=dinner?'Tap to Grab':'Tap to Punch'
 $('ride').hidden=false;document.querySelector('main').hidden=true
 if(dinner)arrive(5)
 else if(hashes.includes(location.hash))arrive(hashes.indexOf(location.hash))
 else if(location.hash){portfolio();if(location.hash!=='#projects')document.getElementById(location.hash.slice(1))?.scrollIntoView()}
 else if(mode!=='start')location.reload()
 if(volume&&mode!=='portfolio')volume.gain.value=on?.32:0
}
onpopstate=()=>{if(!standaloneDinner&&dinner!==(location.pathname==="/dinner/"))route()}
onhashchange=route;onpageshow=e=>{if(e.persisted){$('question').close();route()}};route();requestAnimationFrame(render)
}
