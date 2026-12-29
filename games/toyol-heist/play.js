import {create,levels,tick,score} from './model.mjs'
import {intro,skipIntro} from './story.js'
import {view} from './scene.js?v=2'
const $=s=>document.querySelector(s),keys=new Set(),touch=matchMedia('(pointer:coarse)').matches
let g,scene,index=0,state='menu',stick,holding=false,last=0,toast='',until=0,audio,sound=true
const record=i=>'toyol.best.'+i
function best(i){try{return Number(localStorage.getItem(record(i)))||0}catch{return 0}}
function tone(freq,end,len=.14){
 if(!sound||!audio)return
 const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.07,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+len)
 o.connect(gain).connect(audio.destination);o.start();o.stop(t+len)
}
function reset(){keys.clear();holding=false;stick=null;$('#pad').hidden=true}
function panel(mode){
 reset();state=mode
 $('#play').hidden=true;$('#overlay').hidden=false;if(mode!=='menu'||$('#overlay').classList.contains('summary'))$('#overlay').scrollTop=0
 const menu=mode==='menu',paused=mode==='paused',won=g?.result==='Heist complete'
 $('#levels').hidden=!menu;$('#back').hidden=menu
 $('#overlay').classList.toggle('summary',!menu)
 $('#tag').textContent=menu?'A Day in the Life of a Supernatural Spirit':g.name
 $('h1').innerHTML=menu?'Toyol <em>Heist</em>':paused?'On <em>pause</em>':won?'Heist <em>complete</em>':g.result
 $('#desc').textContent=menu?'Collect valuables for your owner. Stay out of sight and hide behind furniture until the alert fades.':
  '$'+g.money+' of $'+g.target+' stolen in '+g.time.toFixed(1)+'s · '+g.pockets+(g.pockets===1?' pocket picked':' pockets picked')
 $('#help').textContent=menu?(touch?'Drag to move.':'Move with WASD or the arrow keys.')+' Walk close to loot to grab it.\nHold '+(touch?'Pickpocket':'E')+' behind a person for $350. Watch for sudden turns!'+(best(index)?'\nBest score · '+best(index):''):
  won&&!paused?score(g)+' points · Best '+best(index)+'\nEach second left earns 20 bonus points.':
  'Pink cones belong to cats. Gold cones belong to people. Red means you’re in sight!'
 $('#go').textContent=menu?'Start heist':paused?'Resume':won&&index<2?'Next location':'Try again'
}
levels.forEach((l,i)=>{
 const b=document.createElement('button')
 const image=new Image()
 image.src=['kampung.webp','office.webp','mall.webp'][i];image.alt=''
 b.append(image)
 b.insertAdjacentHTML('beforeend','<b>0'+(i+1)+'</b><span>'+l.name+'</span><small>$'+l.target+' &nbsp; · &nbsp; '+l.limit+'s</small>')
 b.onclick=()=>select(i);$('#levels').append(b)
})
function select(i){
 index=i
 Array.from($('#levels').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 panel('menu')
}
function start(){
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 if(!scene){
  try{scene=view($('#room'))}catch(e){$('#help').textContent='This game needs WebGL 2. Please enable hardware acceleration or try another browser.';console.error(e);return}
  scene.loop(frame)
 }
 const resume=state==='paused'
 if(!resume){
  if(state==='result'&&g.result==='Heist complete'&&index<2)index++
  g=create(index);scene.build(g);toast='';until=0
  $('#place').textContent='0'+(index+1)+' / '+g.name
 }
 document.activeElement?.blur();reset()
 $('#overlay').hidden=true
 if(!resume){
  state='intro'
  intro(index,g,tone,begin)
 }else begin()
}
function begin(){
 reset()
 $('#play').hidden=false;state='playing'
 scene.draw();last=performance.now();hud();tone(220,460)
}
function pause(){if(state==='playing')panel('paused')}
$('#go').onclick=start;$('#pause').onclick=pause;$('#back').onclick=()=>select(index)
$('#sound').onclick=e=>{sound=!sound;e.target.textContent=sound?'Sound on':'Sound off'}
window.onresize=()=>{if(g){scene.resize();scene.draw()}}
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.onkeydown=e=>{
 if(state==='intro'){
  if(['Escape','Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)skipIntro()}
  return
 }
 if(e.code==='Escape'&&!e.repeat){if(state==='paused')start();else pause()}
 if(state!=='playing')return
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
const steal=$('#steal'),pad=$('#pad')
steal.onpointerdown=e=>{steal.setPointerCapture(e.pointerId);holding=true}
steal.onlostpointercapture=()=>holding=false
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
 $('#notice').textContent=g.seen?'In sight! Find cover':g.time<until?toast:g.mark?'Hold '+(touch?'Pickpocket':'E')+' · $350':''
 $('#tip').textContent=touch?'Drag to move': 'WASD / Arrows to move'
 steal.textContent=touch?'Pickpocket':'Hold E · Pickpocket'
 steal.classList.toggle('ready',!!g.mark)
 steal.style.setProperty('--progress',g.steal/.42*100+'%')
}
const axis=(a,b)=>Number(keys.has(a)||keys.has(b))
function frame(now){
 if(state!=='playing')return
 let dt=Math.max(0,(now-last)/1000);last=now
 const x=stick?.dx??axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft')
 const z=stick?.dz??axis('KeyS','ArrowDown')-axis('KeyW','ArrowUp')
 const seen=g.seen
 if(dt>1){pause();return}
 while(dt>0){
  const step=Math.min(1/60,dt);tick(g,step,x,z,holding||keys.has('KeyE'));dt-=step
 }
 if(!seen&&g.seen)tone(420,170,.27)
 for(const n of g.events){tone(670,1340);toast='+ $'+n;until=g.time+.92}
 g.events.length=0
 scene.draw();hud()
 if(g.result){
  if(g.result==='Heist complete'){
   try{localStorage.setItem(record(index),Math.max(score(g),best(index)))}catch{}
   tone(390,1300,.52)
  }else tone(310,55,.55)
  panel('result')
 }
}
select(0)
