import * as T from './three.js'
const $=id=>document.getElementById(id), scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.025,40)
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false})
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
function resize(){
 let w=innerWidth,h=innerHeight,s=Math.min(1,830/w,660/h)
 renderer.setSize(w*s,h*s,false);camera.aspect=w/h;camera.fov=Math.min(100,Math.max(55,2*Math.atan(.485/camera.aspect)*180/PI));camera.updateProjectionMatrix()
}
resize();window.onresize=resize
function openDoors(t){doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.56+1.13*t))}
openDoors(0)
camera.position.set(0,1.62,4.28)
$('ride').hidden=false;document.querySelector('main').hidden=true
renderer.render(scene,camera)
const rooms=[],animate=[]
const wood='#6f321b', gold='#de9b41',milk='#f8eee0',ink='#111619'
function room(wall,floor,tint){
 let p=group(scene);rooms.push(p);p.visible=false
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
const mok=room(worn('#995035'),wood,0xffba65)
const embroidery=texture(144,240,(g,w,h)=>{
 g.fillStyle='#e2c79a';g.fillRect(0,0,w,h)
 for(let i=0;i<24;i++)for(let j=0;j<40;j++){
 let d=Math.abs(i%8-4)+Math.abs(j%8-4)
 if(d===3||d===1||d===6){g.fillStyle=d===6?'#201e18':'#a12011';g.fillRect(i*6,j*6,6,6)}
 }
},36)
box(mok,embroidery,0,.005,2.3,2.25,.01,3.5)
for(let k of [-1,1]){
 let p=group(mok,k*1.18,0,2.51)
 rod(p,wood,0,1,0,.055,2);orb(p,wood,0,2.06,0,.14,.19,.13)
 let skirt=place(p,new T.Mesh(new T.CylinderGeometry(.21,.45,1,12),new T.MeshStandardMaterial({color:k===1?red:'#243951'})),0,.87,0)
 box(p,milk,0,1.61,0,.49,.59,.3);box(p,embroidery,0,1.62,-.16,.19,.58,.02)
 rod(p,red,0,1.34,0,.3,.12)
 for(let j of [-1,1]){
 let sleeve=rod(p,cream,.34*j,1.59,0,.127,.68);sleeve.rotation.z=j*.34
 rod(p,embroidery,j*.44,1.29,0,.13,.19)
 }
 rod(p,embroidery,0,.48,0,.44,.18)
}
for(let i=-2;i<=2;i++){
 let poster=texture(200,292,g=>{
 g.fillStyle=i%2?'#e3c081':'#aa2017';g.fillRect(0,0,200,292)
 g.fillStyle=i%2?'#ba301b':'#e7c992';g.beginPath();g.arc(98,114,81,0,7);g.fill()
 g.fillStyle='#2a2520';g.font='140px sans-serif';g.fillText(i%2?'★':'⚙',36,162,130);g.font='bold 50px sans-serif';g.fillText(i%2?'МИР':'СССР',16,259,168)
 },44)
 box(mok,poster,i*1.07,2.15,4.76,.94,1.47,.035)
}
desk(mok,0,1.52,1.55,1.04,wood)
for(let i=-1;i<=1;i++){
 let x=i*.45;box(mok,black,x,1.24,1.65,.38,.23,.18);box(mok,steel,x,1.36,1.65,.38,.05,.18)
 box(mok,black,x,1.4,1.65,.15,.06,.14)
 for(let j=0;j<3;j++)rod(mok,[ink,steel,ink][j],x,1.24,1.53-.046*j,.105-.012*j,.06).rotation.x=PI/2
 orb(mok,'#355064',x,1.24,1.39,.058,.058,.026)
}
for(let i=-2;i<=2;i++){
 let p=group(mok,i*.28,1.147,1.2);p.rotation.x=.55
 box(p,i%2?wood:ink,0,0,0,.088,.33,.024)
 rod(p,gold,0,0,-.02,.095,.04).rotation.x=PI/2
 rod(p,cream,0,0,-.048,.078,.02).rotation.x=PI/2
 box(p,black,0,.029,-.065,.009,.058,.01)
 box(p,red,.021,0,-.065,.045,.009,.01).rotation.z=i
}
for(let k of [-1,1]){rod(mok,black,k*.79,3.09,2,.015,1);rod(mok,red,k*.79,2.64,2,.25,.2);orb(mok,white,k*.79,2.54,2,.14,.1,.14)}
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
const clinic=room('#89bcbf',tile,0xe7faff),scrub='#168492',skin='#d68a60'
box(clinic,word('+','#f4f2e6','#d02828',100,100),0,2.32,4.74,.88,.88,.04)
function person(x,y,z,doc,c){
 let p=group(clinic,x,y,z)
 orb(p,doc?scrub:'#aecae0',0,-.69,0,.428,.55,.31)
 if(doc){rod(p,scrub,0,-1.11,0,.35,.79);for(let i of [-1,1])rod(p,'#235960',i*.17,-1.63,0,.133,.85)}
 let head=group(p);orb(head,c,0,0,0,.289,.357,.29)
 for(let k of [-1,1]){
 orb(head,c,.282*k,-.012,0,.047,.086,.043)
 orb(head,ink,k*.109,.007,-.271,.024,.032,.017)
 box(head,wood,k*.114,.076,-.262,.091,.018,.013).rotation.z=k*.18
 link(p,doc?scrub:'#aecae0',[k*.29,-.48,0],[k*.443,-.79,-.22],.107)
 if(doc){link(p,scrub,[k*.443,-.79,-.22],[k*.31,-.53,-.43],.093);orb(p,milk,k*.31,-.53,-.43,.089,.125,.09)}
 }
 if(doc){orb(head,scrub,0,.228,0,.324,.179,.318);box(head,milk,0,-.133,-.253,.417,.204,.094)}
 else{
 orb(head,c,0,-.064,-.29,.048,.057,.056)
 for(let i=-5;i<=5;i++){let a=i*.043;box(head,'#542148',a,.143+a*a*1.2,-Math.sqrt(Math.max(.005,.074-a*a-a*a*.36)),.028,.017,.022)
 box(head,milk,i*.021,-.177+i*i*.0018,-.257,.023,.038,.02)}
 }
 animate.push(t=>head.rotation.z=.057*Math.sin(2*t+x))
}
box(clinic,'#314853',0,1.07,1.98,.96,1.77,.33)
box(clinic,'#314853',0,.536,1.45,1,.19,.99)
rod(clinic,steel,0,.225,1.42,.129,.45)
rod(clinic,black,0,.04,1.42,.49,.07)
for(let k of [-1,1]){
 link(clinic,'#627890',[k*.16,.696,1.56],[k*.18,.668,.996],.149)
 link(clinic,'#627890',[k*.18,.668,.996],[k*.18,.17,.88],.127)
 orb(clinic,black,k*.18,.118,.823,.14,.106,.198)
 box(clinic,'#314853',k*.472,.803,1.407,.115,.092,.73)
 orb(clinic,skin,k*.436,.87,1.253,.093,.07,.136)
}
person(0,1.62,1.58,false,skin)
for(let k of [-1,1]){person(k*.906,1.85,2.14,true,k===1?'#874934':skin);person(k*.55,2.044,3.27,true,skin)
 rod(clinic,steel,k*.79,3.02,1.9,.036,.99)
 let lamp=group(clinic,k*.79,2.656,1.9);lamp.rotation.x=.92
 rod(lamp,steel,0,0,0,.365,.126)
 for(let i=0;i<7;i++)orb(lamp,white,.23*Math.cos(i*.9),-.071,.23*Math.sin(i*.9),.082,.029,.082)
}
const ground=room(concrete,tile,0xffd295)
box(ground,black,0,1.85,3.9,3.4,1.4,.18)
box(ground,word('WANTWOTWEE','#131916','#ff6626',480,86,false),0,1.98,3.796,3,.54,.02)
box(ground,word('PORTFOLIO   +   GUIDES','#131916','#fffddd',512,44,false),0,1.54,3.796,2.32,.2,.02)
for(let k of [-1,1]){
 box(ground,orange,k*1.84,1.77,3.8,.04,2.24,.08)
 box(ground,orange,k*.79,.007,2,.03,.014,4)
}
for(let j=0;j<3;j++)for(let k of [-1,1])box(ground,white,k*.14,.021,.88+j*.65,.356,.02,.072).rotation.y=k*.52
const hand=group(lobby)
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
hand.visible=false
let audio,volume,on=true
function sound(){
 if(!window.AudioContext||audio)return
 audio=new AudioContext();volume=audio.createGain();volume.connect(audio.destination);volume.gain.value=on?.32:0
 tone(54,9999,.055,54,'triangle')
}
function tone(f,d,v=.22,end=f,type='sine'){
 if(!audio)return
 let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(g).connect(volume);a.start();a.stop(t+d)
}
$('sound').onclick=()=>{sound();on=!on;volume.gain.value=on?.32:0;$('sound').setAttribute('aria-pressed',on);$('sound').lastChild.textContent=on?'Sound on':'Muted';tone(640,.24)}
const names=['Mokosh Threads','Unemployed Kittens','Expirius Hair Transplant','Wantwotwee']
const urls=[...document.querySelectorAll('.card')].map(a=>a.href)
let mode='start',floor=0,yaw=0,pitch=0,drag=null,active=null,run=0,progress=0,held=false,prev=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
camera.rotation.order='YXZ'
function tween(ms,fn){return new Promise(resolve=>{active={ms,start:performance.now(),fn,resolve}})}
function render(t){
 requestAnimationFrame(render)
 let dt=Math.min(.1,(t-prev)/1000);prev=t
 if(mode==='portfolio'||mode==='redirect'||document.hidden)return
 if(active){
 let a=active,q=Math.min(1,Math.max(0,(t-a.start)/a.ms))
 a.fn(q*q*(3-2*q))
 if(q>=1){active=null;a.resolve()}
 }
 if(mode==='floor'){
 if(held){yaw*=Math.exp(-dt*6);pitch*=Math.exp(-dt*6);progress+=dt*.97;if(progress>=1){leave();return}}
 camera.position.z=-2.35+progress*2.32
 camera.rotation.set(pitch,PI+yaw,0)
 if(!reduced)animate.forEach(fn=>fn(t/1000))
 }
 if(t-lastDraw<(mode==='start'?500:32))return
 lastDraw=t;renderer.render(scene,camera)
}
let lastDraw=-1000
setInterval(()=>{
 if(!audio||!on||document.hidden||mode!=='floor')return
 if(floor===0)tone(1700,.059,.09,660)
 if(floor===1)tone(390+R()*140,.083,.137,82,'triangle')
 if(floor===2)tone(980,.18,.11)
 if(floor===3)tone(220,.94,.05,330)
},980)
function select(n){
 floor=n;rooms.forEach((r,i)=>r.visible=n===i);lobby.visible=false
 display.material=word(n===3?'G':'▼ 0'+(3-n),'#0f0804','#ff691c',128,42,false)
 display.rotation.y=PI
}
function stop(){run++;active=null;held=false;hand.visible=false;drag=null;$('skip').hidden=$('choices').hidden=$('enter').hidden=$('status').hidden=true}
function arrive(n){
 stop();select(n);openDoors(1);progress=pitch=yaw=0;mode='floor'
 camera.position.set(0,1.59,-2.35);camera.rotation.set(0,PI,0)
 $('num').textContent=n===3?'Ground floor':'Floor 0'+(3-n)
 $('name').textContent=names[n];$('down').hidden=n===3;$('choices').hidden=false
 $('walk').textContent=n===3?'↑ Exit to portfolio':'↑ Walk out'
 history.replaceState(null,'','#floor-'+(3-n));tone(880,1.4)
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
 let y=yaw,p=pitch,z=camera.position.z
 await tween(440,q=>{camera.rotation.set(p*(1-q),PI+y*(1-q),0);camera.position.z=z+(-2.35-z)*q})
 }
 tone(133,1.33,.29,43,'triangle');await tween(944,q=>openDoors(1-q))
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
 sound();stop();mode='walk';let z=camera.position.z,y=yaw,p=pitch
 if(!reduced){tone(97,.32,.4,42);await tween(1080,q=>{camera.position.z=z+(.71-z)*q;camera.rotation.set(p*(1-q),PI+y*(1-q),0)})}
 if(floor===3){location.hash='projects';portfolio();return}
 mode='redirect';$('status').textContent='Taking you to '+new URL(urls[floor]).hostname+'…';$('status').hidden=false
 const token=run;setTimeout(()=>{if(token===run)location.assign(urls[floor])},1250)
}
$('enter').onclick=()=>ride(0)
$('skip').onclick=()=>arrive(floor)
$('walk').onclick=leave
$('down').onclick=()=>ride(floor+1)
$('view').onpointerdown=e=>{
 if(mode==='floor'){drag=[e.clientX,e.clientY,yaw,pitch];e.target.setPointerCapture(e.pointerId)}
}
$('view').onpointermove=e=>{
 if(!drag)return
 yaw=(drag[2]+(e.clientX-drag[0])*.006)%(2*PI)
 pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.005,-1.33,1.33)
}
$('view').onlostpointercapture=()=>drag=null
onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('button:focus-visible,a:focus-visible')&&e.key==='Enter')return
 if(mode==='start'&&e.key==='Enter')ride(0)
 else if(mode==='floor'){
 if(['ArrowUp','w','W'].includes(e.key))held=true
 if(e.key==='ArrowDown'&&floor<3)ride(floor+1)
 if(e.key==='ArrowLeft')yaw+=.1
 if(e.key==='ArrowRight')yaw-=.1
 if(e.key==='Enter')leave()
 }
}
onkeyup=e=>{if(['ArrowUp','w','W'].includes(e.key))held=false}
const stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);held=true;stick.classList.add('pushed')}
stick.onlostpointercapture=()=>{held=false;stick.classList.remove('pushed')}
onblur=()=>held=false
function route(){
 $('ride').hidden=false;document.querySelector('main').hidden=true
 if(/^#floor-[0-3]$/.test(location.hash))arrive(3-Number(location.hash.at(-1)))
 else if(location.hash){portfolio();if(location.hash!=='#projects')document.getElementById(location.hash.slice(1))?.scrollIntoView()}
 else if(mode!=='start')location.reload()
 if(volume&&mode!=='portfolio')volume.gain.value=on?.32:0
}
onhashchange=route;onpageshow=e=>{if(e.persisted)route()};route();requestAnimationFrame(render)
