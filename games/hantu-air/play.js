import * as T from './three.js'
import {center,course,launch,stroke,tick,clamp,milestones,readyAt,catchAt} from './river.mjs?v=3'
import {environment,landmarks,V} from './art.js?v=3'
import {riverSurface} from './water.js'
import {sampan} from './boat.js?v=2'
import {haunting,advance,attacking,ready,strike,clue,requiredHits,deadline} from './haunt.mjs?v=3'
import {mist,revenant} from './spirit.js?v=2'
import {swarm} from './bats.js'
import {sequence} from './film.js'
let film,batLit=false,splash,riverGain
let announced=0,noticeTime=0
let h=haunting(),swing=null,hitTest=null
const $=s=>document.querySelector(s),view=$('#view'),menu=$('section'),go=$('#go')
const mobile=matchMedia('(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion: reduce)').matches
let b=launch(),mode='menu',torch=true,sound=true,audio,noise,clock=0,last=0,request=null,brakeTime=0
const keys=new Set(),aim={x:.25,y:-.05},target={...aim}
const rowingTip='Pull the arms back to move the boat forward.'
const controls=mobile?rowingTip+' Swipe down along either arm. Hold Brake to slow down. Drag over the river to aim the torch.':'Hold A / D or ← / → to row. Alternate to go straight.\nHold S or ↓ to brake.\nMouse to aim · F for torch · Esc to pause'
$('#how').textContent=controls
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
 keys.clear();touches.clear();wheelTravel=0;request=null;brakeTime=0
 document.querySelectorAll('.active').forEach(o=>o.classList.remove('active'))
}
function start(fresh,intro=false){
 if(fresh){announced=noticeTime=0;$('#milestone').hidden=true;$('#warning').hidden=true;b=launch();h=haunting();swing=null;hitTest=null;batLit=false;if(!torch)toggle();$("#distance").textContent=course+" m to bridge";target.x=.25;target.y=-.05}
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
 $('#how').textContent=done?Math.floor(b.d)+' m rowed · '+b.strokes+' strokes · '+b.time.toFixed(1)+' seconds · '+h.repelled+' flocks repelled':controls
 if(done&&h.stage==='sink'){
  $('#tag').textContent='Field notes 03  /  Lost in the river'
  $('#copy').textContent='Hantu Air pulled you under, '+Math.ceil(course-b.d)+' metres from the bridge. ' + (mobile?'Tap':'Click or scroll on')+' her face or hand '+requiredHits+' times. Each miss costs one hit. Beat the timer.'
 }
 go.textContent=done?'Row again':'Resume';$('#again').hidden=done
}
go.onclick=()=>start(mode!=='pause',mode==='menu');$('#again').onclick=()=>start(true)
$('#pause').onclick=()=>pause()
function toggle(){torch=!torch;$('#lamp').textContent=torch?'Torch on':'Torch off';$('#aim').hidden=!torch}
$('#lamp').onclick=toggle
const mapping={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2}
const touches=new Map()
function queue(side,strength=1){
 if(attacking(h)||h.stage==='sink')return
 const timed=b.phase>=readyAt&&(b.phase<1||b.rest<.18)&&b.strokes>0
 request={side,strength,timed,swipe:strength!==1}
}
window.addEventListener('keydown',e=>{
 if(mode==='film'&&['Escape','Space','Enter'].includes(e.code)){e.preventDefault();skip();return}
 if(mode!=='rowing'||e.repeat)return
 if(e.code==='Escape')pause()
 if(e.code==='KeyF')toggle()
 if(e.code in mapping){
  e.preventDefault()
  keys.add(e.code)
  if(mapping[e.code]===2){brakeTime=.34;request=null}
  else queue(mapping[e.code])
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
const stop=$('#stop')
stop.onpointerdown=e=>{
 stop.setPointerCapture(e.pointerId);keys.add('brake');brakeTime=.34;request=null;stop.classList.add('active')
}
stop.onlostpointercapture=stop.onpointerup=stop.onpointercancel=()=>{
 keys.delete('brake');stop.classList.remove('active')
}
window.addEventListener('blur',()=>pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function aimAt(e){
 target.x=clamp(e.clientX/innerWidth*2-1,-.98,.98)
 target.y=clamp(1-2*e.clientY/innerHeight,-.98,.98)
}
function attack(e){
 if(!ready(h)||!hitTest)return
 const hit=hitTest(e.clientX,e.clientY,e.pointerType==='touch')
 strike(h,hit)
 if(!hit){wash(.23,.16,310);return}
 if(!swing||swing.impact)swing={start:clock,side:h.side,face:h.stage==='stare',impact:false}
 wash(.28,.16,1200)
}
// Wheel notches and smooth trackpads send different units. Accumulate small
// pixel deltas and never award more than one strike for a single event.
let wheelTravel=0,lastWheel=-Infinity
view.addEventListener('wheel',e=>{
 if(mode!=='rowing'||!ready(h)||e.ctrlKey||!e.deltaY)return
 e.preventDefault()
 if(e.timeStamp-lastWheel>200)wheelTravel=0
 lastWheel=e.timeStamp
 wheelTravel+=e.deltaMode?48:Math.abs(e.deltaY)
 if(wheelTravel<48)return
 wheelTravel=0
 attack(e)
},{passive:false})
view.onpointerdown=e=>{
 if(mode!=='rowing'||e.button!==0)return
 if(e.pointerType==='mouse'){
  if(attacking(h))attack(e)
  else aimAt(e)
  return
 }
 view.setPointerCapture(e.pointerId)
 const x=e.clientX/innerWidth,y=e.clientY/innerHeight
 // Reserve the lower outer lanes for pulling an oar. A drag starting
 // over open water keeps control of the beam, even across a sleeve.
 const arm=y>.43&&Math.abs(x-.5)>.085
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,arm,side:x<.5?-1:1,
  tap:ready(h),stage:h.stage,drag:false})
}
view.onpointermove=e=>{
 if(mode!=='rowing'||attacking(h))return
 if(e.pointerType==='mouse'){aimAt(e);return}
 const t=touches.get(e.pointerId)
 if(!t||t.tap)return
 const dx=e.clientX-t.x,dy=e.clientY-t.y
 if(!t.drag&&Math.hypot(dx,dy)>9)t.drag=t.arm&&dy>Math.abs(dx)*.65?'row':'aim'
 if(t.drag==='aim')aimAt(e)
 if(t.drag==='row'&&!t.stroke&&dy>clamp(innerHeight*.067,24,46)){
  queue(t.side,.78);t.stroke=request
 }
 if(t.stroke){
  const power=clamp(.68+dy/(innerHeight*.46),.78,1.14)
  if(request===t.stroke)t.stroke.strength=power
  else if(b.strokes===t.stroke.number&&b.phase<.6)b.power=t.stroke.base*power
 }
}
view.onpointerup=e=>{
 const t=touches.get(e.pointerId)
 touches.delete(e.pointerId)
 if(!t||mode!=='rowing')return
 if(t.tap&&h.stage===t.stage&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<22)attack(e)
 else if(!t.tap&&!t.drag&&!attacking(h))aimAt(e)
}
view.onpointercancel=e=>touches.delete(e.pointerId)
view.oncontextmenu=e=>e.preventDefault()
function warning(){
 const box=$('#warning')
 const msg=attacking(h)?clue(h,mobile):{
  dive:torch?'Shine the torch on the bats':(mobile?'Switch your torch on':'Press F to light your torch'),
  strike:'The bats knocked you off pace!',
  scatter:'The flock scatters',
  wake:'Eh... what is that?',
  sink:'Beneath the water…'
 }[h.stage]??(mobile&&h.stage==='quiet'&&b.strokes<2?rowingTip:'')
 box.hidden=!msg
 box.classList.toggle('clue',attacking(h)||msg===rowingTip)
 box.classList.toggle('miss',attacking(h)&&h.time-h.lastMiss<.32&&h.lastMiss>=h.lastHit)
 $('#aim').hidden=!torch||attacking(h)
 if(msg&&box.firstChild.textContent!==msg)box.firstChild.textContent=msg
 const progress=attacking(h)?1-h.time/deadline(h):h.stage==='dive'?h.light/.54:0
 box.lastChild.hidden=progress<=0
 box.lastChild.style.width=clamp(progress*100,0,100)+'%'
}
function reward(dt){
 const panel=$('#milestone')
 // Save reactions earned during a scare until the river is quiet.
 if(h.stage!=='quiet'||mode!=='rowing'){panel.hidden=true;return}
 if(announced<b.milestone){
  announced=b.milestone
  const [distance,line]=milestones[announced-1]
  panel.firstElementChild.textContent=distance+' m reached'
  panel.lastElementChild.textContent='“'+line+'”'
  noticeTime=3.2
 }
 panel.hidden=noticeTime<=0
 noticeTime=Math.max(0,noticeTime-dt)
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
 const brake=brakeTime>0||keys.has('ArrowDown')||keys.has('KeyS')||keys.has('brake')
 const blocked=attacking(h)||h.stage==='sink'
 brakeTime=Math.max(0,brakeTime-dt)
 if(blocked||brake)request=null
 else if(!request&&b.phase===1){
  // The latest held direction wins until released. Do not rely on OS key repeat.
  let held
  for(const key of keys)held=mapping[key]
  if(held)request={side:held,strength:1,timed:false}
 }
 const side=request?.side
 if(!brake&&side&&stroke(b,side,request.timed,request.strength)){
  // A swipe has already reached forward before the downward pull begins.
  if(request.swipe)b.phase=catchAt*.72
  request.number=b.strokes;request.base=b.power/request.strength;request=null
 }
 const bump=b.bump,before=b.phase,stage=h.stage
 tick(b,dt,brake||blocked)
 if(!brake&&!blocked&&before<catchAt&&b.phase>=catchAt)paddle()
 advance(h,b.d,dt,batLit)
 if(stage!==h.stage){
  if(attacking(h)){request=null;touches.clear();b.phase=1;b.side=0}
  cue()
 }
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
   warning();reward(dt)
   $('#zone').textContent=b.d<55?'Api Api bend':b.d<145?'Mangrove channel':'The crossing'
   $('#distance').textContent=Math.ceil(course-b.d)+' m to bridge'
   $('#track i').style.transform='scaleX('+b.d/course+')'
   $('#count').textContent=Math.floor(b.d)+' m rowed'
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
  // Test the same submerged plane as the water shader. The hand follows
  // the gunwale, so project the palm and fingers after the boat rolls.
  hitTest=null
  if(ready(h)){
   const project=p=>{
    p.project(cam)
    return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2}
   }
   const scale=innerHeight*cam.projectionMatrix.elements[5]/2
   const face=h.stage==='stare'
   const spots=face?[ghost.clone()]:[.42,.55,.68,.80].map(x=>
    boat.localToWorld(V(side*(x+.56*(1-grip)),.64-.99*(1-grip),-1.31)))
   const discs=spots.map(p=>({r:scale*(face?.289:.145)/p.distanceTo(cam.position),...project(p)}))
   hitTest=(x,y,touch)=>discs.some(d=>Math.hypot(x-d.x,y-d.y)<=Math.max(touch?29:15,d.r+(touch?13:5)))
  }
  batLit=bats(h,cam,point,clock)&&torch
  point.multiplyScalar(reach*(1-look)+1.6*look).add(cam.position)
  $('#aim').style.left=50*(aim.x+1)+'%';$('#aim').style.top=50*(1-aim.y)+'%'
  lamp.intensity=torch?175:0
  scene.userData.z=-b.d
  forest(clock);fog(b.d,clock,h.near);claw(h,clock)
  if(swing&&clock-swing.start>.44)swing=null
  if(swing){
   swing.age=clock-swing.start
   swing.target=swing.face?boat.worldToLocal(ghost.clone()):V(side*.61,.68,-1.31)
   if(swing.face)swing.target.y=.012
   if(!swing.impact&&swing.age>=.13){
    swing.impact=true
    wash(.92,.22,420);wash(.48,.37,2900)
    water.splash(boat.localToWorld(swing.target.clone()),clock)
   }
  }
  animate(b,clock,point,water,setback,look,!!film,swing,grip)
  lamp.position.lerp(cam.position,h.stage==='dive'?1:look)
  if(h.stage==='dive'){
   lamp.target.position.copy(point)
   lamp.intensity=torch?Math.min(175,15+180*(1-h.time/h.window)):0
  }
  lamp.intensity*=1-.96*look
  if(swing&&swing.face)lamp.intensity=0
  if(h.stage==='wake'&&Math.floor(h.time*3)!==Math.floor((h.time-dt)*3)){
   water.splash(boat.localToWorld(V(side*1.66,0,-4.8+h.time*2)),clock)
  }
  const recoil=swing?.impact?Math.sin(Math.PI*clamp((swing.age-.13)/.31,0,1)):0
  let surface=attacking(h)?{look:look*(1-.37*recoil),light:recoil}:h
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
