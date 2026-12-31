import {create,levels,tick,score,dash,dashCooldown} from './model.mjs?v=5'
import {story,skipStory} from './story.js?v=5'
import {view} from './scene.js?v=5'
const $=s=>document.querySelector(s),keys=new Set(),touch=matchMedia('(pointer:coarse)').matches
let total=0,g,scene,index=0,state='menu',stick,last=0,toast='',until=0,audio,sound=true
const record=i=>'toyol.best.'+i
function best(i){try{return Number(localStorage.getItem(record(i)))||0}catch{return 0}}
function tone(freq,end,len=.14){
 if(!sound||!audio)return
 const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.07,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+len)
 o.connect(gain).connect(audio.destination);o.start();o.stop(t+len)
}
function reset(){keys.clear();stick=null;$('#pad').hidden=true}
function panel(mode){
 reset();state=mode
 const menu=mode==='menu',paused=mode==='paused',won=g?.result==='Heist complete'
 $('#play').hidden=true;$('#overlay').hidden=false;$('#overlay').scrollTop=0
 $('#levels').hidden=!menu;$('#back').hidden=menu
 $('#overlay').classList.toggle('summary',!menu)
 $('#tag').textContent=menu?'A Day in the Life of a Supernatural Spirit':'Stage '+(index+1)+' / '+levels.length+' · '+g.name
 $('h1').innerHTML=menu?'Toyol <em>Heist</em>':paused?'On <em>pause</em>':won?'Heist <em>complete</em>':g.result
 $('#desc').textContent=menu?'Steal for your owner across three locations. Reach each target before time runs out and stay out of sight.':
  '$'+g.money+' of $'+g.target+' stolen in '+g.time.toFixed(1)+'s'
 $('#help').textContent=menu?(touch?'Drag to move.':'Move with WASD or arrow keys.')+' Walk over loot to collect it.\n'+(touch?'Tap Dash to slide forward.':'Press Space to dash.'):
  paused?'Avoid gold sight cones from people and pink ones from cats.':
  (won?'All three stages cleared':'Run ended at '+g.name)+' · '+total+' points\n'+(won?'Midnight Mall best · '+best(index):'A new run starts at Kampung House.')
 $('#go').textContent=menu?'Start heist':paused?'Resume':'Play again'
}
levels.forEach((level,i)=>{
 const stop=document.createElement('li')
 stop.innerHTML='<img alt="" src="'+['kampung.webp','office.webp','mall.webp'][i]+'"><span>'+level.name+'</span><small>$'+level.target+' · '+level.limit+'s</small>'
 $('#levels').append(stop)
})
function enterStage(){
 g=create(index);toast='';until=0
 $('#place').textContent='0'+(index+1)+' / '+g.name
 state='story'
 story(index,g,tone,()=>begin(true))
}
function finishStage(){
 const won=g.result==='Heist complete'
 if(won){
  const points=score(g)
  total+=points
  try{localStorage.setItem(record(index),Math.max(points,best(index)))}catch{}
  tone(390,1300,.52)
 }else tone(310,55,.55)
 reset();state='story';$('#play').hidden=true
 story(index,g,tone,()=>{
  if(won&&index+1<levels.length){
   index++
   enterStage()
  }else panel('result')
 })
}
function start(){
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 document.activeElement?.blur();reset()
 $('#overlay').hidden=true
 if(state==='paused')begin()
 else{index=0;total=0;enterStage()}
}
function begin(fresh=false){
 if(!scene){
  try{scene=view($('#room'))}catch(e){panel('menu');$('#help').textContent='This game needs WebGL 2. Please enable hardware acceleration or try another browser.';console.error(e);return}
  scene.loop(frame)
 }
 if(fresh)scene.build(g)
 else scene.resize()
 reset()
 $('#play').hidden=false;state='playing'
 scene.draw();last=0;hud();tone(220,460)
}
function pause(){if(state==='playing')panel('paused')}
$('#go').onclick=start;$('#pause').onclick=pause;$('#back').onclick=()=>panel('menu')
$('#sound').onclick=e=>{sound=!sound;e.target.textContent=sound?'Sound on':'Sound off'}
window.onresize=()=>{if(scene&&state==='playing'){scene.resize();scene.draw()}}
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.onkeydown=e=>{
 if(state==='story'){
  if(['Escape','Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)skipStory()}
  return
 }
 if(e.code==='Escape'&&!e.repeat){if(state==='paused')start();else pause()}
 if(state!=='playing')return
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 if(e.code==='Space'){if(!e.repeat)tryDash();return}
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
const button=$('#dash'),pad=$('#pad')
function tryDash(){
 if(state==='playing'&&dash(g,...direction()))tone(240,65,.15)
}
button.onpointerdown=e=>{e.preventDefault();tryDash()}
button.onclick=e=>{if(e.detail===0)tryDash()}
$('#play').onpointerdown=e=>{
 if(stick||e.target.closest('button'))return
 e.currentTarget.setPointerCapture(e.pointerId)
 stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0}
 pad.hidden=false;pad.style.left=stick.x-52+'px';pad.style.top=stick.y-52+'px';pad.firstChild.style.transform=''
}
$('#play').onpointermove=e=>{
 if(e.pointerId!==stick?.id)return
 const x=e.clientX-stick.x,y=e.clientY-stick.y,r=Math.max(34,Math.hypot(x,y))
 stick.dx=x/r;stick.dz=y/r
 pad.firstChild.style.transform='translate('+stick.dx*34+'px,'+stick.dz*34+'px)'
}
$('#play').onlostpointercapture=e=>{if(stick?.id===e.pointerId){pad.hidden=true;stick=null}}
function map(){
 const c=$('#map'),a=c.getContext('2d')
 if(!c.offsetWidth)return
 c.style.right=g.player.x>g.w*.5?'auto':'4%'
 c.style.left=g.player.x>g.w*.5?'4%':'auto'
 a.clearRect(0,0,c.width,c.height)
 const scale=Math.min(120/g.w,86/g.h)
 a.save();a.translate((128-g.w*scale)/2,(94-g.h*scale)/2);a.scale(scale,scale)
 a.fillStyle='#4b526a'
 for(const b of g.blocks)a.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 function dot(p,r,color){a.beginPath();a.fillStyle=color;a.arc(p.x,p.z,r,0,Math.PI*2);a.fill()}
 for(const o of g.loot)if(!o.taken)dot(o,.32,'#ffdb61')
 for(const n of g.guards)dot(n,.37,'#ff6c81')
 dot(g.player,.7,'#bcff66');a.restore()
}
function hud(){
 map()
 $('#play').classList.toggle('danger',!!g.seen)
 const t=Math.max(0,Math.ceil(g.limit-g.time))
 $('#clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 $('#clock').style.color=t<=10?'#ff826d':''
 $('#cash').textContent='$'+g.money+' / $'+g.target
 $('#alert div').style.width=g.alert*100+'%'
 $('#notice').textContent=g.seen?'In sight! Find cover':g.time<until?toast :''
 $('#tip').textContent=touch?'Drag to move':'WASD / Arrows to move'
 const progress=g.dash?Math.min(1,(g.time-g.dash.start)/dashCooldown):1
 button.textContent=touch?'Dash':'Space · Dash'
 button.classList.toggle('ready',progress===1)
 button.style.setProperty('--progress',progress*100+'%')
}
const axis=(a,b)=>Number(keys.has(a)||keys.has(b))
function direction(){
 return [stick?.dx??axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft'),
  stick?.dz??axis('KeyS','ArrowDown')-axis('KeyW','ArrowUp')]
}
function frame(now){
 if(state!=='playing')return
 const dt=last?Math.max(0,(now-last)/1000):0;last=now
 const [x,z]=direction()
 const seen=g.seen
 if(dt>1){pause();return}
 tick(g,dt,x,z)
 if(!seen&&g.seen)tone(420,170,.27)
 for(const n of g.events){tone(670,1340);toast='+ $'+n;until=g.time+.92}
 g.events.length=0
 scene.draw();hud()
 if(g.result==='Heist complete'){
  state='payout'
  const start=performance.now()
  function collect(now){
   scene.draw((now-start)/1000)
   if(now-start<510)requestAnimationFrame(collect)
   else finishStage()
  }
  requestAnimationFrame(collect)
 }else if(g.result)finishStage()
}
panel('menu')
$('#go').disabled=false
