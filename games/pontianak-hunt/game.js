import {draw,loop} from './scene.js'
const $=id=>document.getElementById(id)
const keys=new Set(),touch=matchMedia('(pointer:coarse)').matches
const action=touch?'Tap the Screen to Hunt':'Press Space to Hunt'
const boostAction=touch?'Tap for a boost!':'Press Space for a boost!'
const glide=touch?'Swipe to glide · Tap to boost or hunt':'WASD or arrows to glide · Space to boost or hunt'
$('guide').textContent=glide
let mode='intro',last=0,t=0,drag,context,notice='',ttl=0,best=0
try{best=Number(localStorage.pontianakBest)||0}catch{}
const laughData=fetch('laugh.mp3').then(r=>r.arrayBuffer()).catch(()=>null)
let laughBuffer
function playLaugh(){
 if(!laughBuffer)return
 const source=context.createBufferSource()
 source.buffer=laughBuffer
 source.connect(context.destination)
 source.start()
}
function chime(hz,end,duration=.34){
 if(!context)return
 const osc=context.createOscillator(),gain=context.createGain(),now=context.currentTime
 osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(end,now+duration)
 gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
 osc.connect(gain).connect(context.destination);osc.start();osc.stop(now+duration)
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
function gate(z,first=false){
 const side=first?1:Math.random()<.5?1:-1
 return {z,side,tip:first?.72:side*(Math.random()*3-1.9),height:first?3.5:2+Math.random()*3,bloom:first?3.5:2.2+Math.random()*2.5}
}
function fresh(){
 return {x:0,y:3.5,vx:0,vy:0,tx:0,ty:3.5,travel:0,left:120,lives:3,score:0,gap:15,carGap:15,speed:7,launch:null,late:null,boost:0,hit:0,grab:0,window:0,gates:[gate(31,true),gate(54),gate(77),gate(100)]}
}
let g=fresh()
function message(text,time=1.1){notice=text;ttl=time}
function overlay(next,title,desc){
 $('switchRole').hidden=next==='pause'
 mode=next;keys.clear();drag=null
 $('menu').hidden=false;$('hud').hidden=true
 $('title').textContent=title;$('desc').textContent=desc
 $('resume').textContent=mode==='pause'?'Resume flight':'Fly again'
 $('eyebrow').textContent='Pontianak Hunt · Best '+best+'/6'
}
function pause(){
 if(mode==='play')overlay('pause','Paused','Chase the car until the bar fills, then hunt. Line up with the flowers and time your boost when the hint appears.')
}
let reel=0
const lines={
 opening:['In Malay folklore, the Pontianak is a spirit who returns for revenge.','Tonight, six passengers cross her forest.','Hunt them all before dawn.'],
 victory:['Six passengers. Six souls.','At last, her revenge is complete.'],
 retreat:['The hunt is over for tonight.','She retreats into the trees. Tomorrow night, she hunts again.']
}
function cinema(name){
 mode=name;reel=0;keys.clear();drag=null
 $('chooser').hidden=$('menu').hidden=$('hud').hidden=true
 $('film').hidden=false
 $('caption').textContent=lines[name][0]
 chime(name==='victory'?220:110,55,2.6)
}
function finishFilm(){
 $('film').hidden=true
 if(mode==='opening'){
  mode='play';message('Follow the flowers',2);hud();$('hud').hidden=false
 }else{
  const won=g.score===6
  overlay('over',won?'Revenge':'Until tomorrow',g.score+' of 6 passengers taken. '+(won?'Her revenge is complete.':g.lives?'The car escaped at dawn.':'You lost your last life.'))
 }
}
function filmStep(dt){
 reel+=dt
 const opening=mode==='opening',index=opening?(reel<3?0:reel<5.8?1:2):+(reel>=2.35)
 const text=lines[mode][index]
 if($('caption').textContent!==text){
  $('caption').textContent=text
  chime(index===2?370:165,mode==='victory'?660:90,1.4)
 }
 if(reel>=(opening?8:6))finishFilm()
}
$('skip').onclick=finishFilm
function play(){
 if(mode==='play')return
 if(!context&&window.AudioContext){
  context=new AudioContext()
  laughData.then(data=>data&&context.decodeAudioData(data))
   .then(buffer=>{laughBuffer=buffer})
   .catch(()=>console.warn('Launch audio unavailable'))
 }
 context?.resume()
 if(mode==='pause'){
  mode='play';$('menu').hidden=true;$('hud').hidden=false
 }else{g=fresh();cinema('opening')}
}
$('start').disabled=false
$('start').onclick=$('resume').onclick=play;$('pause').onclick=pause
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
// Use time until contact, so later, faster branches offer the same reaction time.
const lead=.55,grace=.12
function aligned(b){
 return (g.x-b.tip)*b.side<-1.55&&Math.abs(g.y-b.bloom)<1.05
}
function readyBranch(){
 if(g.hit||g.grab||g.window||g.launch)return null
 if(g.late)return g.late
 const b=g.gates[0]
 return !b.armed&&aligned(b)&&(b.z-10)/g.speed<=lead?b:null
}
function launchFrom(b){
 g.late=null
 g.launch={...b,age:0,x:g.x,y:g.y}
 g.tx=g.x;g.ty=g.y
 g.boost=1.5;playLaugh();message('Flower boost')
}
function act(){
 if(mode!=='play')return
 if(g.window){
  g.launch=g.late=null;g.window=0;g.grab=1.65;chime(770,70,.85);message('',0)
  return
 }
 const b=readyBranch()
 if(!b)return
 if(b===g.late)launchFrom(b)
 else b.armed=true
}
addEventListener('keydown',e=>{
 if(e.repeat)return
 if(lines[mode]&&['Escape','Space','Enter'].includes(e.code)){e.preventDefault();finishFilm();return}
 if(e.code==='Escape'){if(mode==='pause')play();else pause();return}
 if(mode!=='play')return
 if(e.code==='Space'){e.preventDefault();act()}
 keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
const canvas=document.querySelector('canvas')
canvas.onpointerdown=e=>{
 if(mode!=='play'||drag)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,start:e.timeStamp}
}
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true;drag.x=e.clientX;drag.y=e.clientY
 g.tx=clamp(g.tx+dx*13/Math.min(innerWidth,innerHeight),-3.85,3.85)
 g.ty=clamp(g.ty-dy*9/innerHeight,1.7,5.4)
}
canvas.onpointerup=e=>{if(e.pointerId===drag?.id){if(!drag.moved&&e.timeStamp-drag.start<350)act();drag=null}}
canvas.onpointercancel=()=>drag=null
function step(dt){
 g.left=Math.max(0,g.left-dt)
 ttl-=dt
 g.hit=Math.max(0,g.hit-dt);g.boost=Math.max(0,g.boost-dt)
 const held=(a,b)=>+(keys.has(a)||keys.has(b))
 if(g.launch){
  g.launch.age+=dt
  if(g.launch.age>=1.15)g.launch=null
 }
 if(!g.hit&&!g.grab&&(!g.launch||g.launch.age>.38)){
  g.tx=clamp(g.tx+dt*6*(held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')),-3.85,3.85)
  g.ty=clamp(g.ty+dt*4*(held('ArrowUp','KeyW')-held('ArrowDown','KeyS')),1.7,5.4)
 }
 const ease=1-Math.exp(-10*dt)
 g.vx=clamp((g.tx-g.x)*ease/dt,-9,9);g.vy=clamp((g.ty-g.y)*ease/dt,-6,6)
 g.x+=g.vx*dt;g.y+=g.vy*dt
 // The score distance can change instantly. Ease the visible car and road independently.
 g.carGap+=(g.gap-g.carGap)*(1-Math.exp(-dt*3.4))
 const targetSpeed=g.hit?3:g.launch?.age<.38?1:7+3*(1-g.left/120)+(g.boost?5:0)
 g.speed+=(targetSpeed-g.speed)*(1-Math.exp(-dt*9))
 const distance=dt*g.speed
 g.travel+=distance
 for(const b of g.gates)b.z-=distance
 if(g.late){
  g.late.remaining-=dt
  if(g.late.remaining<=0)g.late=null
 }
 const b=g.gates[0]
 if(b.z<=10){
  if(!g.grab&&!g.hit){
   const lateral=(g.x-b.tip)*b.side
   if(lateral>-.27&&Math.abs(g.y-b.height)<.92){
    g.lives--;g.hit=1;g.window=g.boost=0;g.gap=Math.min(20,g.gap+5)
    chime(160,28);message('Branch strike · −1 life')
   }else if(aligned(b)&&!g.window){
    if(b.armed)launchFrom(b)
    else g.late={...b,remaining:grace}
   }
  }
  g.gates.shift();g.gates.push(gate(g.gates.at(-1).z+20+Math.random()*6))
 }
 if(g.grab){
  const prev=g.grab
  g.grab=Math.max(0,g.grab-dt)
  if(prev>.825&&g.grab<=.825){
   g.score++;best=Math.max(g.score,best)
   try{localStorage.pontianakBest=best}catch{}
   chime(450,1200);message('Passenger taken · +1')
  }
  if(!g.grab)g.gap=15
 }else if(g.window){
  g.window=Math.max(0,g.window-dt)
  if(!g.window){g.gap=6;message('Missed the car')}
 }else if(!g.hit){
  g.gap=Math.max(0,g.gap-dt*(g.launch?.age>=.38?1+3.4/.77:1))
  if(!g.gap&&!g.launch&&!g.late&&!g.gates[0].armed){g.window=3;chime(540,740)}
 }
 if(!g.lives||!g.left||(g.score===6&&!g.grab))
  cinema(g.score===6?'victory':'retreat')
}
function hud(){
 const s=Math.ceil(g.left)
 $('time').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
 $('health').textContent='♥'.repeat(g.lives)+'♡'.repeat(3-g.lives)
 $('count').lastElementChild.textContent=g.score+'/6'
 const branch=readyBranch(),prompt=$('hunt')
 const label=g.window?action:branch?boostAction:''
 $('signal').textContent=!label&&ttl>0?notice:''
 if(prompt.textContent!==label)prompt.textContent=label
 prompt.hidden=!label
 prompt.classList.toggle('boost',!!branch)
 if(g.window)prompt.style.setProperty('--time',g.window/3)
 $('meter').firstElementChild.style.width=Math.max(0,100-g.gap*100/15)+'%'
}
loop(now=>{
 const dt=Math.min(.5,(now-last)/1000)||.001;last=now
 if(mode==='intro')return
 if(mode==='play'){
  let remaining=dt
  while(remaining>0&&mode==='play'){
   const slice=Math.min(remaining,1/60)
   step(slice);remaining-=slice
  }
  hud()
 }
 else if(lines[mode])filmStep(dt)
 if(mode!=='pause')t+=dt
 draw(g,t,dt,mode,reel)
})
