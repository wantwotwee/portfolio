import * as T from './three.js'
import {center,course,launch,stroke,tick,clamp,markers,readyAt,catchAt} from './river.mjs'
import {environment,landmarks,V} from './art.js'
import {riverSurface} from './water.js'
import {sampan} from './boat.js'
import {haunting,advance} from './haunt.mjs'
import {mist,revenant} from './spirit.js'
import {swarm} from './bats.js'
import {sequence} from './film.js'
let film,batLit=false,splash,riverGain
let h=haunting(),onEyes=false
const $=s=>document.querySelector(s),view=$('#view'),menu=$('section'),go=$('#go')
const mobile=matchMedia('(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion: reduce)').matches
let b=launch(),mode='menu',torch=true,sound=true,audio,noise,clock=0,last=0,request=null,timed=false
const keys=new Set(),aim={x:.25,y:-.05},target={...aim}
const controls=mobile?'Hold Row to paddle. Hold Left or Right to steer. Drag across the river to aim your torch.':'W to row ahead · A / D to steer · S to brake\nMove the mouse to aim · F for torch · Esc to pause'
$('#how').textContent=controls+'\nRow between the six pairs of amber lights.'
function wash(volume,duration,freq,delay=0){
 if(!audio||!sound)return
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),gain=audio.createGain()
 src.buffer=noise
 f.type='bandpass';f.Q.value=.65
 const t=audio.currentTime+delay
 f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(freq*.26,t+duration)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+duration*.15);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 src.connect(f).connect(gain).connect(audio.destination);src.start(t);src.stop(t+duration)
}
function listen(){
 if(!sound||!window.AudioContext)return
 if(audio){audio.resume();return}
 audio=new AudioContext()
 noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
 const data=noise.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 riverGain=audio.createGain()
 riverGain.gain.value=.56
 riverGain.connect(audio.destination)
 const decode=async url=>audio.decodeAudioData(await (await fetch(url)).arrayBuffer())
 decode('river.mp3').then(buffer=>{
  const river=audio.createBufferSource()
  river.buffer=buffer;river.loop=true
  river.connect(riverGain);river.start()
 }).catch(console.warn)
 decode('paddle.mp3').then(buffer=>splash=buffer).catch(console.warn)
}
function paddle(){
 if(!audio||!sound)return
 if(!splash)return wash(.21,.78,1400)
 const src=audio.createBufferSource(),pan=audio.createStereoPanner(),gain=audio.createGain()
 src.buffer=splash
 src.playbackRate.value=.8+.14*Math.random()
 pan.pan.value=b.side*.64
 gain.gain.value=.56*b.power
 src.connect(pan).connect(gain).connect(audio.destination);src.start()
}
function cutscene(kind){
 reset();mode='film';film=sequence(kind);$('#hud').hidden=true
}
function skip(){
 if(mode!=='film')return
 $('#film').hidden=true;mode='rowing'
 if(film.kind==='intro')$('#hud').hidden=false
 else pause(true)
 film=null
}
$('#skip').onclick=skip
function knock(){
 for(let i=0;i<3;i++)wash(.85,.24,350,.25+.48*i)
}
$('#sound').onclick=()=>{sound=!sound;$('#sound').textContent=sound?'Sound on':'Sound off';if(sound)listen();else audio?.suspend()}
function reset(){
 keys.clear();request=null
 document.querySelectorAll('.active').forEach(o=>o.classList.remove('active'))
}
function start(fresh,intro=false){
 if(fresh){b=launch();h=haunting();onEyes=false;if(!torch)toggle();$("#distance").textContent=course+" m to bridge";target.x=.25;target.y=-.05}
 reset();listen();mode='rowing';menu.hidden=true;$('#hud').hidden=false
 if(intro)cutscene('intro')
 last=performance.now()
}
function pause(done=false){
 if(mode!=='rowing')return
 reset();audio?.suspend()
 mode=done?'finish':'pause';menu.hidden=false;$('#hud').hidden=true
 $('#tag').textContent=done?'Field notes 03  /  Complete':'Sungei Api Api  /  Paused'
 $('#copy').textContent=done?'You made it back to the bridge. All three samples are intact.':Math.floor(course-b.d)+' metres to the bridge. The river is waiting.'
 $('#how').textContent=done?b.cleared+' of 6 gates · '+b.strokes+' strokes · '+b.time.toFixed(1)+' seconds · '+h.repelled+' flocks repelled':controls
 if(done&&h.stage==='sink'){
  $('#tag').textContent='Field notes 03  /  Lost in the river'
  $('#copy').textContent='Hantu Air pulled you under, '+Math.ceil(course-b.d)+' metres from the bridge. Paddle away from her grip twice to break free.'
 }
 go.textContent=done?'Row again':'Resume';$('#again').hidden=done
}
go.onclick=()=>start(mode!=='pause',mode==='menu');$('#again').onclick=()=>start(true)
$('#pause').onclick=()=>pause()
function toggle(){torch=!torch;$('#lamp').textContent=torch?'Torch on':'Torch off';$('#aim').hidden=!torch}
$('#lamp').onclick=toggle
const mapping={KeyA:-1,KeyD:1,KeyW:0,ArrowUp:0,ArrowLeft:-1,ArrowRight:1,KeyS:2,ArrowDown:2}
function press(k){keys.add(k);if(mapping[k]!==2){request=mapping[k];timed=b.phase>=readyAt&&(b.phase<1||b.rest<.18)&&b.strokes>0}}
window.addEventListener('keydown',e=>{
 if(mode==='film'&&['Escape','Space','Enter'].includes(e.code)){e.preventDefault();skip();return}
 if(mode!=='rowing'||e.repeat)return
 if(e.code==='Escape')pause()
 if(e.code==='KeyF')toggle()
 if(e.code in mapping){e.preventDefault();press(e.code)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
for(const [id,key] of Object.entries({left:'KeyA',right:'KeyD',ahead:'KeyW',stop:'KeyS'})){
 const el=$('#'+id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(key);el.classList.add('active')}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>{keys.delete(key);el.classList.remove('active')}
}
window.addEventListener('blur',()=>pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
view.onpointermove=view.onpointerdown=e=>{
 if(mode!=='rowing')return
 target.x=clamp(e.clientX/innerWidth*2-1,-.98,.98)
 target.y=clamp(1-2*e.clientY/innerHeight,-.98,.98)
}
function warning(){
 const box=$('#warning'),left=h.side>0
 const key=mobile?(left?'Left':'Right'):(left?'A':'D')
 const msg={
  dive:torch?'Shine the torch on the bats':(mobile?'Switch your torch on':'Press F to light your torch'),
  strike:'The bats knocked you off pace!',
  scatter:'The flock scatters',
  wake:'Something stirs to your '+(left?'right':'left')+'…',
  stare:torch?'Hold the beam on her eyes':(mobile?'Switch your torch on':'Press F to light your torch'),
  grab:'Hold '+key+' to escape · '+h.pulls+'/2',
  sink:'Beneath the water…'
 }[h.stage]
 box.hidden=!msg
 if(msg&&box.firstChild.textContent!==msg)box.firstChild.textContent=msg
 box.lastChild.style.width=(h.stage==='dive'?Math.min(100,h.light*100/.54):h.stage==='stare'?Math.min(100,h.light*100/1.12):h.stage==='grab'?100*(1-h.time/(6.4-h.index*.42)):0)+'%'
}
function cue(){
 if(h.stage==='quiet')return
 if(h.stage==='dive'){
  for(let i=0;i<9;i++)wash(.09,.17,2200+i*130,i*.145)
  return
 }
 if(h.stage==='strike'){b.v*=.18;b.roll+=h.side*.16}
 if(h.stage==='scatter'){wash(.28,.62,3700);return}
 wash(.51,1.4,h.stage==='grab'?1800:630)
 if(!audio||!sound)return
 const t=audio.currentTime,release=h.stage==='release'
 for(const freq of (h.stage==='wake'?[173,176]:[66,68,133])){
  const tone=audio.createOscillator(),gain=audio.createGain()
  tone.frequency.setValueAtTime(freq,t)
  tone.frequency.exponentialRampToValueAtTime(freq*(release?2.4:.48),t+1.9)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.069,t+.18);gain.gain.exponentialRampToValueAtTime(.0001,t+2)
  tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+2)
 }
}
function move(dt){
 const held=[...keys].map(k=>mapping[k])
 const brake=held.includes(2)
 if(brake)request=null
 const side=request??held.find(n=>Math.abs(n)===1)??held[0]
 const grabbing=h.stage==='grab',blocked=['stare','sink'].includes(h.stage)
 if(!brake&&!blocked&&(!grabbing||side!==0)&&side!==undefined&&stroke(b,side,request!==null&&timed)){
  request=null
 }
 const bump=b.bump
 const before=b.phase,stage=h.stage
 tick(b,dt,brake||blocked)
 if(grabbing)b.v*=Math.exp(-dt*1.6)
 const catchWater=!brake&&before<catchAt&&b.phase>=catchAt
 const pull=catchWater?b.steer:null
 if(catchWater)paddle()
 advance(h,b.d,dt,onEyes,pull,batLit)
 if(stage!==h.stage){request=null;cue()}
 if(h.stage==='sink'&&h.time>1.3)cutscene('lost')
 if(b.bump>bump)wash(.5,.5,225)
 if(b.done)cutscene('safe')
}
async function run(){
 const renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.043,290),boat=new T.Group()
 const lamp=new T.SpotLight(0xe4faff,0,29,.255,.68,1.52)
 scene.background=new T.Color(0x336586)
 scene.fog=new T.FogExp2(0x255578,.026)
 const moon=new T.DirectionalLight(0xbadfff,2.15)
 moon.position.set(3,7,-6)
 scene.add(moon,new T.HemisphereLight(0xafdfff,0x436081,1.22),boat,lamp,lamp.target)
 const forest=await environment(scene)
 landmarks(scene)
 const portrait=await new T.TextureLoader().loadAsync('hantu.webp')
 portrait.colorSpace=T.SRGBColorSpace
 const water=riverSurface(scene,renderer,cam,boat,lamp,mobile,portrait)
 const claw=revenant(boat),fog=mist(scene),ghost=V()
 const bats=swarm(scene)
 const animate=sampan(scene,boat,lamp)
 function resize(){
  const w=innerWidth,h=innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((mobile?850000:1850000)/(w*h))))
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?91:62
  cam.updateProjectionMatrix();water.resize()
 }
 resize();window.addEventListener('resize',resize)
 const point=V()
 function frame(now){
  const dt=Math.min(.1,Math.max(0,(now-last)*.001));last=now
  requestAnimationFrame(frame)
  if(mode==='pause'||mode==='finish')return
  clock+=dt
  if(mode==='rowing'){
   for(let rem=dt;rem>0&&mode==='rowing';rem-=1/90)move(Math.min(rem,1/90))
   warning()
   $('#zone').textContent=b.d<55?'Api Api bend':b.d<145?'Mangrove channel':'The crossing'
   $('#distance').textContent=Math.ceil(course-b.d)+' m to bridge'
   $('#track i').style.transform='scaleX('+b.d/course+')'
   $('#count').textContent=b.cleared+' / '+markers.length+' gates'
  }
  if(riverGain)riverGain.gain.setTargetAtTime(.54+.10*b.v-.22*h.near,audio.currentTime,.28)
  const {look,grip,side}=h,sink=h.stage==='sink'?Math.min(1,h.time*.7):0
  const bob=Math.sin(clock*1.86),roll=-side*grip*(.14+.025*Math.sin(12*clock))+b.roll+.014*Math.sin(clock*1.26)
  boat.position.set(center(b.d)+b.x,.023*bob+b.heave,-b.d)
  boat.rotation.set(.011*Math.sin(clock*1.52),-b.yaw,roll,'YXZ')
  cam.position.set(boat.position.x,1.11+(still?0:boat.position.y*.69),-b.d)
  const setback=cam.aspect<1 ? .57 : 0
  if(setback)cam.position.addScaledVector(V(-Math.sin(b.yaw),.09,Math.cos(b.yaw)),setback*(1-look))
  cam.position.addScaledVector(V(Math.cos(b.yaw)*side,.04,Math.sin(b.yaw)*side),(.51+.24*sink)*look)
  cam.position.y-=sink*.53
  cam.rotation.set(-.116-.74*look-.23*grip+(still?0:.006*bob)+sink*.22,
   -b.yaw-side*( .945*look+.30*grip),still?0:roll*.55-side*sink*.36,'YXZ')
  ghost.set(side*(1.48+.09*Math.sin(clock*1.5)-sink*.60),-.18+.026*bob,-.55+.12*Math.cos(clock*1.7)+sink*.19)
  ghost.applyAxisAngle(V(0,1,0),-b.yaw).add(boat.position)
  cam.updateMatrixWorld()
  for(const k of ['x','y'])aim[k]+=(target[k]-aim[k])*(1-Math.exp(-dt*14))
  point.set(aim.x,aim.y,.5).unproject(cam).sub(cam.position).normalize()
  const reach=point.y<-.04?clamp(-cam.position.y/point.y,3.4,18):14
  const eyes=ghost.clone().sub(cam.position)
  const right=V().crossVectors(eyes,V(0,1,0)).normalize()
  eyes.addScaledVector(V().crossVectors(right,eyes).normalize(),.076)
  onEyes=torch&&point.dot(eyes.normalize())>.991
  batLit=bats(h,cam,point,clock)&&torch
  point.multiplyScalar(reach*(1-look)+1.6*look).add(cam.position)
  $('#aim').style.left=50*(aim.x+1)+'%';$('#aim').style.top=50*(1-aim.y)+'%'
  lamp.intensity=torch?175:0
  scene.userData.z=-b.d
  forest(clock);fog(b.d,clock,h.near);claw(h,clock)
  animate(b,clock,point,water,setback,look,!!film)
  lamp.position.lerp(cam.position,h.stage==='dive'?1:look)
  if(h.stage==='dive'){
   lamp.target.position.copy(point)
   lamp.intensity=torch?Math.min(175,15+180*(1-h.time/h.window)):0
  }
  lamp.intensity*=1-.96*look
  if(h.stage==='wake'&&Math.floor(h.time*3)!==Math.floor((h.time-dt)*3)){
   water.splash(boat.localToWorld(V(side*1.66,0,-4.8+h.time*2)),clock)
  }
  let surface=h
  if(film){
   if(film.step(dt,cam,boat,lamp,still,knock)){skip();return}
   if(film.kind==='intro'&&film.shot===2)surface={look:1,light:0}
   if(film.kind==='lost'&&film.shot===1)surface={look:0,light:0}
   if(film.kind==='safe'&&film.shot===1){
    ghost.set(center(course),-.22,-course-6.56)
    surface={look:clamp(-cam.rotation.x-.33,0,1),light:.45}
   }
  }
  water.draw(clock,b,ghost,surface)
 }
 frame(performance.now());go.disabled=false;go.textContent='Begin survey'
}
run().catch(e=>{console.error(e);go.textContent='River unavailable';$('#how').textContent='Check WebGL 2 support and reload the page.'})
