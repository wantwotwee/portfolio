import {create,step,turns,obstacle,canFlash,headlights} from './physics.js'
import {render,resize} from './forest.js'
import {cockpit,sizeCab} from './cockpit.js'
import {filmFrame,displayFilm,ending,lengths,titles} from './story.js'
const $=id=>document.getElementById(id)
const keys=new Set(),fingers=new Map(),buttons=[...document.querySelectorAll('[data-key]')]
let g=create(),mode='menu',last=0,t=0,bank=0,best=0
try{best=Number(localStorage.pontianakChaseBest)||0}catch{}
const laugh=fetch('../laugh.mp3').then(r=>r.arrayBuffer()).catch(()=>null)
let sound,voice,warned=false,film='',elapsed=0
function cackle(rate=.88){
 if(!voice)return
 const source=sound.ctx.createBufferSource()
 source.buffer=voice;source.playbackRate.value=rate
 source.connect(sound.ctx.destination);source.start()
 sound.laugh=source
}
function audio(){
 if(!window.AudioContext)return
 if(!sound){
  const ctx=new AudioContext(),motor=ctx.createOscillator(),vol=ctx.createGain()
  motor.type='triangle';vol.gain.value=.055
  motor.connect(vol).connect(ctx.destination);motor.start()
  const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const road=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),noise=ctx.createGain()
  road.buffer=buffer;road.loop=true;filter.type='bandpass';filter.Q.value=2;noise.gain.value=.02
  road.connect(filter).connect(noise).connect(ctx.destination);road.start()
  sound={ctx,motor,filter,noise,vol}
  laugh.then(data=>data&&ctx.decodeAudioData(data)).then(buf=>voice=buf).catch(()=>{})
 }
 sound.ctx.resume()
}
function updateSound(){
 if(!sound)return
 const {ctx,motor,filter,noise}=sound
 if(!warned&&g.threat>=.76){cackle();warned=true}
 if(g.threat<.55)warned=false
 motor.frequency.setTargetAtTime(32+g.speed*2.3+Math.abs(g.slip)*95,ctx.currentTime,.08)
 filter.frequency.setTargetAtTime(g.taken||g.impact>0?125:g.off?290:g.slide?1540+Math.sin(t*9)*140:760,ctx.currentTime,.09)
 noise.gain.setTargetAtTime(g.taken||g.impact>0?.34:g.off?.17:g.slide?.085:.018,ctx.currentTime,.07)
}
function guide(){
 $('guide').textContent=getComputedStyle($('buttons')).display==='flex'?'Hold an arrow + Drift · Tap Flash when prompted':'A / D or ← / → steer · Space drift · W accelerate · S brake · F flash'
}
function show(next){
 mode=next;keys.clear();fingers.clear();buttons.forEach(b=>b.classList.remove('on'))
 $('menu').hidden=mode==='play';$('hud').hidden=mode!=='play'
 if(mode==='play'){audio();hud();draw();return}
 sound?.ctx.suspend()
 const paused=mode==='pause'
 if(!paused){
  best=Math.max(best,g.score)
  try{localStorage.pontianakChaseBest=best}catch{}
 }
 $('title').textContent=paused?'Paused':titles[ending(g.passengers)]
 $('tag').textContent='Human mode  /  Best '+best.toLocaleString()
 $('info').textContent=paused?'Steer and hold Drift into a bend. Release at the exit. Watch the mirror and flash when prompted.':(g.caught?'She took the driver. ':g.passengers+' of 6 passengers saved. ')+g.score.toLocaleString()+' points · '+g.drifts+' drifts · '+g.dodges+' dodges · '+g.repels+' attacks repelled.'
 $('start').textContent=paused?'Resume drive':'Drive again'
}
function beginFilm(kind){
 film=kind;elapsed=0;mode='film'
 keys.clear();fingers.clear()
 buttons.forEach(b=>b.classList.remove('on'))
 $('hud').hidden=$('menu').hidden=true
 displayFilm(kind)
 audio()
 if(sound){
  const {ctx,motor,noise,filter,vol}=sound
  sound.laugh?.stop()
  const now=ctx.currentTime
  for(const param of [motor.frequency,noise.gain,filter.frequency,vol.gain])param.cancelScheduledValues(now)
  noise.gain.setValueAtTime(.018,now);filter.frequency.setValueAtTime(620,now)
  motor.frequency.setValueAtTime(kind==='intro'?32:78,now)
  motor.frequency.linearRampToValueAtTime(kind==='intro'?68:22,now+2.8)
  vol.gain.setValueAtTime(.05,now)
  if(kind!=='intro'){
   vol.gain.linearRampToValueAtTime(0,now+2.85)
   noise.gain.linearRampToValueAtTime(.002,now+3)
  }
  if(kind==='partial'){
   noise.gain.setValueAtTime(.11,now+6.15)
   noise.gain.linearRampToValueAtTime(.005,now+6.75)
  }
 }
 filmFrame(kind,0,g)
}
function finishFilm(){
 if(mode!=='film')return
 const opening=film==='intro'
 if(sound){
  const {ctx,noise,vol,motor}=sound
  sound.laugh?.stop()
  for(const param of [noise.gain,vol.gain,motor.frequency])param.cancelScheduledValues(ctx.currentTime)
  vol.gain.value=.055;noise.gain.value=.018
 }
 displayFilm(null)
 film=''
 if(!opening){
  g.attack=0;g.taken=0
  draw()
 }
 show(opening?'play':'over')
}
$('skip').onclick=finishFilm
function start(){
 if(mode==='pause'){show('play');return}
 warned=false;g=create();t=bank=0
 beginFilm('intro')
}
$('start').disabled=false;$('start').textContent='Start drive   →'
$('start').onclick=start
function pause(){if(mode==='play')show('pause')}
$('pause').onclick=pause
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('keydown',e=>{
 if(mode==='film'&&['Escape','Space','Enter'].includes(e.code)){
  e.preventDefault();if(!e.repeat)finishFilm()
  return
 }
 if(e.code==='Escape'&&!e.repeat){if(mode==='pause')start();else pause();return}
 if(mode!=='play')return
 if(!e.repeat&&e.code==='KeyF')headlights(g)
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(!e.repeat)keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
$('flash').onclick=()=>{if(mode==='play')headlights(g)}
for(const b of buttons){
 b.onpointerdown=e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,b.dataset.key);b.classList.add('on')
 }
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(![...fingers.values()].includes(b.dataset.key))b.classList.remove('on')
 }
}
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
function hud(){
 const left=Math.ceil(g.time)
 set('clock',Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
 set('score',g.score.toLocaleString());set('combo',g.combo>1?'×'+g.combo:'')
 const b=turns[g.turn],enter=b.start-g.s,exit=b.end-g.s
 const arrow=b.dir>0?'→':'←'
 let cue=''
 if(g.slide){
  cue=exit>10?'Hold drift  '+arrow:'Release drift'
 }else if(g.used!==g.turn){
  if(enter<=13&&enter>=-b.length*.46)cue=arrow+'  Drift now'
  else if(enter>13&&enter<70)cue=arrow+'  '+(Math.ceil(enter/5)*5)+' m'+(b.strength*g.speed*g.speed>9?' · Slow down':'')
 }
 const o=obstacle(g)
 let danger=''
 if(o.d<62&&!(o.type==='deer'&&g.crossing>4.9)){
  danger=o.type==='deer'?'Mouse deer · Brake':(o.type==='log'?'Fallen tree':'Pothole')+' · Move '+(o.side===1?'left ←':'right →')
 }
 if(g.attack&&!canFlash(g))danger='She’s on the windscreen!'
 set('danger',danger)
 $('seats').hidden=!!g.attack
 set('seats',g.passengers?g.passengers+' / 6 aboard':'Driver alone')
 $('flash').hidden=!canFlash(g)
 set('flash',getComputedStyle($('buttons')).display==='flex'?'Tap to flash':'F · Flash headlights')
 if(g.attack||(danger&&!g.slide&&enter>13))cue=''
 set('cue',cue);$('cue').classList.toggle('hot',g.slide?exit<=10:enter<=13)
 set('result',g.ttl>0?g.message:'')
}
function draw(){render(g,t);cockpit(g,t)}
function frame(now){
 const dt=Math.min(.2,(now-last)/1000);last=now
 if(mode==='film'&&!document.hidden){
  const before=elapsed
  elapsed+=dt
  const cue={intro:5.65,partial:6.25,alone:4.8}[film]
  if(before<cue&&elapsed>=cue)cackle(film==='intro'?.78:film==='partial'?1.03:.89)
  filmFrame(film,elapsed,g)
  if(elapsed>=lengths[film])finishFilm()
 }else if(mode==='play'){
  const active=new Set([...keys,...fingers.values()])
  const input={dir:+(active.has('KeyD')||active.has('ArrowRight'))-+(active.has('KeyA')||active.has('ArrowLeft')),gas:active.has('KeyW')||active.has('ArrowUp'),brake:active.has('KeyS')||active.has('ArrowDown'),drift:active.has('Space')}
  bank+=dt
  while(bank>=1/120&&g.time>0){step(g,input,1/120);bank-=1/120;t+=1/120}
  draw();hud();updateSound()
  if(!g.time)beginFilm(ending(g.passengers))
 }
 requestAnimationFrame(frame)
}
addEventListener('resize',()=>{resize();sizeCab();guide();draw()})
guide();draw();requestAnimationFrame(frame)
