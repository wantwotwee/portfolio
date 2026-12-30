import {opening} from './story.js'
import {world} from './world.js?v=3'
import {create,dt,tick,clamp,angle,reload,turn,fire,bell,zones,district,capacity} from './combat.mjs'
const $=s=>document.querySelector(s),view=$('#view'),menu=$('section'),hud=$('#hud')
const keys=new Set()
let touch=matchMedia('(pointer:coarse)').matches,mode='menu',g,world3d,best=0,sound=true,ctx
let last=0,acc=0,move,look,trigger,gesture=0,until=0,notice='',hit=0,death=0
try{best=Number(localStorage.getItem('jiangshi.distance'))||0}catch{}
const slider=$('#lookSpeed'),speedKey='jiangshi.lookSpeed'
try{
 const saved=Number(localStorage.getItem(speedKey))
 if(saved>=25&&saved<=175)slider.value=saved
}catch{}
function updateSpeed(){
 const label=slider.value+'%'
 $('#sensitivity output').value=label
 slider.setAttribute('aria-valuetext',label)
}
updateSpeed()
slider.oninput=updateSpeed
slider.onchange=()=>{try{localStorage.setItem(speedKey,slider.value)}catch{}}
function controls(){
 hud.classList.toggle('touch',touch)
 $('#sensitivity').hidden=!touch
 $('#how').textContent=(touch?'Left thumb to move · Push fully to sprint\nRight stick to look · Tap Throw to cast':'W forward · S backward · A left · D right\nArrow keys to look around · Mouse to aim\nClick or Space to throw · Shift to sprint\nQ to turn · R to reload · E to ring the bell')+'\nAim at the forehead. Body hits only stagger.'
 $('#best').textContent=best?'Best distance · '+best+' m':''
}
controls()
function tone(f,end,duration,gain=.05,pan=0,type='sine'){
 if(!ctx||!sound)return
 const at=ctx.currentTime,o=ctx.createOscillator(),a=ctx.createGain(),s=ctx.createStereoPanner()
 s.pan.value=clamp(pan,-1,1);o.type=type
 o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+duration)
 a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(gain,at+.012);a.gain.exponentialRampToValueAtTime(.0001,at+duration)
 o.connect(a).connect(s).connect(ctx.destination);o.start();o.stop(at+duration)
}
function message(text,duration=.65){notice=text;until=g.time+duration}
function sounds(){
 for(const ev of g.events){
  const t=ev.type
  if(t==='step')tone(98,42,.12,.052)
  if(t==='throw'){gesture=g.time;tone(920,105,.19,.035,0,'triangle')}
  if(t==='hop'){
   const a=angle(Math.atan2(ev.x-g.x,ev.z-g.z)-g.yaw)
   const d=Math.hypot(g.x-ev.x,g.z-ev.z)
   tone(155,30,.28,.24/(1+d*.19),Math.sin(a),'triangle')
  }
  if(t==='burn'||t==='stun'||t==='seal'){
   world3d.burn(ev,g.time);hit=g.time+.19
   message(t==='burn'?'Banished':t==='seal'?'Seal struck':'Staggered')
   tone(t==='burn'?1250:260,85,.38,.081,0,'triangle')
   if(t==='burn')tone(690,660,.8,.05)
  }
  if(t==='bell'){until=0}
  if(t==='bell')for(const f of [418,838,1267,2095])tone(f,f*.998,2.5,.071)
  if(t==='reload'||t==='ready')tone(185,520,.19,.038,0,'triangle')
  if(t==='ancient')message('The Ancient · Three seals',2.1)
 }
 g.events.length=0
}
const pad=$('#aimStick'),knob=pad.querySelector('i')
let aiming=null
function centerAim(){
 aiming=null
 knob.style.transform=''
}
function resetInput(){
 centerAim()
 keys.clear();move=look=trigger=null;$('#stick').style.top=$('#stick').style.left=$('#stick i').style.transform=''
}
let intro
function finishIntro(){
 if(mode!=='intro')return
 intro=null
 $('#film').hidden=true
 start()
}
$('#skip').onclick=finishIntro
function start(resume=false){
 if(!world3d)return
 if(window.AudioContext){ctx??=new AudioContext();ctx.resume()}
 if(mode==='menu'){
  mode='intro';menu.hidden=true;resetInput()
  intro=opening(world3d,tone)
  return
 }
 if(!resume){
  g=create();world3d.props(g);gesture=-1;hit=until=death=0
  message(touch?'Left to move · Right to look':'WASD to walk · Arrow keys to look around',1.55)
 }
 document.activeElement?.blur();menu.hidden=true;hud.hidden=false
 mode='play';resetInput();acc=0;render();last=performance.now()
 if(!touch){
  const hint=()=>message('Drag to aim · Click to throw',2)
  if(!view.requestPointerLock)hint()
  else try{view.requestPointerLock()?.catch(hint)}catch{hint()}
 }
}
function stop(pause){
 if(mode!=='play')return
 mode=pause?'paused':'result';resetInput()
 if(document.pointerLockElement)document.exitPointerLock()
 hud.hidden=true;menu.hidden=false
 if(!pause){best=Math.max(best,Math.floor(g.peak));try{localStorage.setItem('jiangshi.distance',best)}catch{}}
 $('#tag').textContent='Jiangshi Escape · '+zones[district(g.peak)]
 $('h1').innerHTML=pause?'On <em>pause</em>':g.result==='Escaped'?'Temple<br><em>reached</em>':'You were<br><em>caught</em>'
 $('#goal').textContent=Math.floor(g.peak)+' m travelled · '+g.kills+' banished · '+Math.round(100*g.hits/Math.max(1,g.thrown))+'% accuracy'
 $('#go').textContent=pause?'Resume':'Try again';$('#again').hidden=!pause;controls()
}
$('#go').onclick=()=>start(mode==='paused')
$('#again').onclick=()=>start()
$('#pause').onclick=()=>stop(true)
$('#audio').onclick=e=>{sound=!sound;e.target.textContent=sound?'Sound on':'Sound off'}
window.onblur=()=>stop(true)
document.onvisibilitychange=()=>{if(document.hidden)stop(true)}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&mode==='play')stop(true)}
window.onkeydown=e=>{
 if(mode==='intro'){
  if(['Space','Escape','Enter'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat)finishIntro()
  }
  return
 }
 if(mode!=='play')return
 if(e.code==='Escape'){stop(true);return}
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='Space')fire(g)
 if(e.code==='KeyR')reload(g)
 if(e.code==='KeyQ')turn(g)
 if(e.code==='KeyE')bell(g)
}
window.onkeyup=e=>keys.delete(e.code)
function aim(dx,dy){g.yaw=angle(g.yaw+dx);g.pitch=clamp(g.pitch-dy,-.98,.98)}
// Apply the held deflection in the fixed-step loop, even when the thumb is still.
function deflect(e){
 if(aiming?.id!==e.pointerId)return
 const x=e.clientX-aiming.x,y=e.clientY-aiming.y
 const d=Math.hypot(x,y),radius=aiming.radius
 const travel=Math.min(1,radius/Math.max(1,d))
 knob.style.transform='translate('+x*travel+'px,'+y*travel+'px)'
 // A quadratic response keeps small corrections gentle near the centre.
 const speed=clamp((d/radius-.14)/.86,0,1)**2/Math.max(1,d)*slider.valueAsNumber/100
 aiming.yaw=x*speed*1.9
 aiming.pitch=-y*speed*.85
}
pad.onpointerdown=e=>{
 if(mode!=='play'||aiming)return
 pad.setPointerCapture(e.pointerId)
 const r=pad.getBoundingClientRect()
 aiming={id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2,radius:r.width*.3}
 deflect(e)
}
pad.onpointermove=deflect
pad.onlostpointercapture=e=>{if(aiming?.id===e.pointerId)centerAim()}
view.onpointerdown=e=>{
 if(mode!=='play')return
 if(!document.pointerLockElement)view.setPointerCapture(e.pointerId)
 if(e.pointerType==='mouse'){
  if(document.pointerLockElement){
   if(e.button===0){trigger=e.pointerId;fire(g)}
  }else look={id:e.pointerId,x:e.clientX,y:e.clientY,tap:e.button===0}
  return
 }
 if(!touch){touch=true;controls()}
 if(e.clientX<innerWidth*.42&&!move){
  const r=$('#stick').getBoundingClientRect()
  move={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0,r:r.width*.38}
  $('#stick').style.left=move.x-r.width/2+'px';$('#stick').style.top=move.y-r.height/2+'px'
 }else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY}
}
view.onpointermove=e=>{
 if(mode!=='play'||document.pointerLockElement)return
 if(move?.id===e.pointerId){
  const x=e.clientX-move.x,z=move.y-e.clientY,d=Math.hypot(x,z)
  const f=clamp((d/move.r-.12)/.88,0,1)/Math.max(1,d)
  move.dx=x*f;move.dz=z*f
  $('#stick i').style.transform='translate('+move.dx*move.r+'px,'+-move.dz*move.r+'px)'
 }else if(look?.id===e.pointerId){
  const speed=e.pointerType==='mouse'?.0035:2.85/Math.min(innerWidth,innerHeight)
  if(Math.hypot(e.clientX-look.x,e.clientY-look.y)>1)look.tap=false
  aim((e.clientX-look.x)*speed,(e.clientY-look.y)*speed*.65)
  look.x=e.clientX;look.y=e.clientY
 }
}
document.onmousemove=e=>{
 if(mode==='play'&&document.pointerLockElement===view)aim(e.movementX*.0021,e.movementY*.0021)
}
function release(e){
 if(e.pointerId===aiming?.id)centerAim()
 if(e.pointerId===move?.id){move=null;$('#stick').style.left=$('#stick').style.top=$('#stick i').style.transform=''}
 if(e.pointerId===look?.id){
  if(look.tap&&e.type==='pointerup'){
   fire(g)
   try{view.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
  look=null
 }
 if(e.pointerId===trigger)trigger=null
}
window.onpointerup=window.onpointercancel=release
$('#cast').onpointerdown=e=>{
 e.target.setPointerCapture(e.pointerId);trigger=e.pointerId
 if(!look&&!aiming)look={id:e.pointerId,x:e.clientX,y:e.clientY}
 fire(g,true)
}
$('#cast').onpointermove=view.onpointermove
$('#ring').onclick=()=>bell(g);$('#refill').onclick=()=>reload(g)
window.onresize=()=>{resetInput();world3d?.resize()}
function render(){
 world3d.draw(g)
 const age=g.time-gesture,swipe=Math.sin(Math.PI*clamp(age/.315,0,1)),down=Math.sin(Math.PI*g.reload/1.18)
 const x=Math.sin(g.travel*1.92)*9,y=Math.sin(g.travel*3.8)*6+Math.sin(g.time*2)*2
 $('#left').style.transform='translate('+x+'px,'+(y+down*87)+'px) rotate(-5deg)'
 $('#right').style.transform='translate('+(-x-22)+'px,'+(y+150*swipe+down*210)+'px) rotate(-10deg)'
 $('#release').style.transform='translate('+(-x-23*swipe)+'px,'+(y-34*swipe)+'px)'
 $('#right').hidden=age<.207;$('#release').hidden=age>=.207
 $('#sight').classList.toggle('strike',g.time<hit)
 const stage=district(g.z),entry=$('#entry')
 if(entry.dataset.stage!==String(stage)){
  entry.dataset.stage=stage
  $('#area').textContent=zones[stage]
  entry.textContent=zones[stage]
  entry.hidden=stage===0||g.z<g.peak-1
  if(!entry.hidden)entry.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.72},{opacity:0}],2200)
 }
 $('#metres').textContent=Math.max(0,Math.floor(g.z))+' / 500 m'
 $('#bar i').style.width=g.peak/5+'%'
 $('#wind i').style.width=g.stamina*100+'%'
 $('#ammo').innerHTML='<small>Talismans</small>'+g.ammo+' / '+capacity
 $('#charge').textContent='E · Bell '+g.charge+'/3'
 $('#ring').textContent=g.charge===3?'Bell':g.charge+'/3'
 $('#feedback').textContent=g.reload?'Reloading…':g.time<until?notice:g.bell?'Frozen · '+Math.ceil(g.bell)+'s':g.cleared?'Enter the temple':''
 let nearest=10,warn=''
 for(const e of g.enemies){
  const dx=e.x-g.x,dz=e.z-g.z,d=Math.hypot(dx,dz),a=angle(Math.atan2(dx,dz)-g.yaw)
  if(!e.dead&&d<nearest&&Math.abs(a)>(touch?.5:.88)){
   nearest=d;warn=Math.abs(a)>2.15?(touch?'Behind you':'Behind you · Q'):a<0?'‹ Left':'Right ›'
  }
 }
 $('#warning').textContent=warn
}
const key=k=>Number(keys.has(k))
function frame(now){
 requestAnimationFrame(frame)
 if(mode==='intro'){
  if(intro(now))finishIntro()
  return
 }
 if(mode!=='play')return
 acc+=clamp((now-last)/1000,0,.12);last=now
 const input={right:move?.dx??key('KeyD')-key('KeyA'),forward:move?.dz??key('KeyW')-key('KeyS'),
 yaw:aiming?.yaw??(key('ArrowRight')-key('ArrowLeft'))*1.82,pitch:aiming?.pitch??(key('ArrowUp')-key('ArrowDown'))*.58,
 run:key('ShiftLeft')||key('ShiftRight')||move?.dz>.94,fire:trigger!==null||key('Space'),touch}
 while(acc>=dt){tick(g,input);acc-=dt}
 sounds();render()
 if(g.result){
  if(!death){death=now;tone(g.killer?225:640,g.killer?32:1200,.64,.14)}
  if(now-death>420)stop(false)
 }
}
// The HTML starts the first downloads. decode() also catches failures that
// occurred before this module loaded, including invalid image responses.
async function loadHand(img){
 const url=new URL(img.src)
 for(const delay of [300,750,1500]){
  try{await img.decode();return}
  catch{
   await new Promise(resolve=>setTimeout(resolve,delay))
   url.searchParams.set('retry',Date.now())
   img.src=url.href
  }
 }
 await img.decode()
}
async function prepareHands(){
 const go=$('#go'),how=$('#how'),startGame=go.onclick
 const hands=[...document.querySelectorAll('#hands img')]
 while(true){
  const results=await Promise.allSettled(hands.map(loadHand))
  if(results.every(result=>result.status==='fulfilled'))break
  how.textContent='The hand images couldn’t load. Check your connection and try again.'
  go.textContent='Retry loading hands';go.disabled=false
  await new Promise(resolve=>{go.onclick=resolve})
  go.disabled=true;go.textContent='Loading…'
 }
 go.onclick=startGame
 controls()
}
try{
 await prepareHands()
 // Reuse the decoded hand for the thrown talisman instead of fetching it twice.
 world3d=await world(view,$('#right'))
 $('#go').disabled=false;$('#go').textContent='Enter the street'
 requestAnimationFrame(frame)
}catch(error){
 $('#how').textContent='Unable to load the street. Check that WebGL 2 is available and reload.'
 console.error(error)
}
