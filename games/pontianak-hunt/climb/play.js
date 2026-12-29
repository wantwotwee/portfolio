import {W,H,clamp,wrap,dt,create,step,target,hunt,meters,score,frenzy,center} from './climb.mjs'
const $=s=>document.querySelector(s), canvas=$('canvas'), ctx=canvas.getContext('2d')
canvas.width=W*2;canvas.height=H*2;ctx.scale(2,2)
const art={}
await Promise.all(['jungle','blood','branches','poses','autos','bridge'].map(async name=>{
 const img=new Image()
 img.src=name+'.webp'
 await img.decode()
 art[name]=img
}))
let g=create(),state='ready',best={souls:0,score:0,height:0},touch=matchMedia('(pointer:coarse)').matches
const key='wantwotwee.vertical.v1',keys=new Set()
try{Object.assign(best,JSON.parse(localStorage.getItem(key)))}catch{}
const gold='#ffda91',white='#fffae9'
let sound=true,audio,laugh=new Audio('../laugh.mp3'),drag=null,elapsed=0,last=0
function tone(f,end,duration,volume){
 if(!sound||!audio)return
 const osc=audio.createOscillator(),amp=audio.createGain(),t=audio.currentTime
 osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(volume,t+.025);amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(amp).connect(audio.destination);osc.start();osc.stop(t+duration)
}
function effects(){
 for(const e of g.events){
  if(e==='laugh'&&sound){laugh.volume=.42;laugh.currentTime=0;laugh.play().catch(()=>{})}
  if(e==='jump')tone(240,490,.21,.03)
  if(e==='flower')tone(760,1520,.6,.05)
  if(e==='bats')tone(1500,410,.32,.03)
  if(e==='fall'||e==='swoop')tone(295,48,.63,.1)
 }
 g.events.length=0
}
function label(str,x,y,size,color=white,style='',align='center'){
 ctx.save();ctx.font=style+' '+size+'px Georgia';ctx.textAlign=align
 ctx.shadowColor='#000';ctx.shadowBlur=9;ctx.fillStyle=color
 ctx.lineWidth=3;ctx.strokeStyle='#020911af';ctx.strokeText(str,x,y);ctx.fillText(str,x,y);ctx.restore()
}
function halo(x,y,r,color){
 const grad=ctx.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
 ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
}
const sy=y=>H+g.camera-y
const auto=[[128,94,588,261],[64,437,710,265],[47,767,742,302],[27,1144,780,287]]
function road(b,y){
 ctx.drawImage(art.bridge,0,y-51,W,150)
 const c=b.car
 if(c.age<0)return
 ctx.save();ctx.translate(c.x,y+1);ctx.scale(c.dir,1)
 halo(c.width*.48,-21,48,'#ffe099b0')
 halo(-c.width*.49,-22,27,'#ff431796')
 ctx.drawImage(art.autos,...auto[c.model],-c.width/2,-c.height,c.width,c.height)
 ctx.restore()
}
function branch(b,y){
 if(b.broken)return
 if(b.car)return road(b,y)
 const k=b.kind,bloom=k==='flowers'||k==='gold'||g.power==='Bloom'
 ctx.save()
 if(b.side>0){ctx.translate(W,0);ctx.scale(-1,1)}
 const [s,h]=bloom?[120,118]:k==='rot'?[238,103]:[0,120]
 if(bloom)halo(b.width*.68,y,67,k==='gold'?'#ffba00ef':'#ffdf8599')
 if(k==='leaf'){
  ctx.fillStyle='#59ad5e';ctx.beginPath();ctx.ellipse(b.width*.6,y+5,b.width*.42,12,-.05,0,Math.PI*2);ctx.fill()
 }
 ctx.drawImage(art.branches,0,s,1024,h,0,y-10,b.width/.917,46)
 if(k==='gold'||k==='leaf'||k==='sway'||k==='bats'){
  if(y>90)label(({gold:'✦',leaf:'↑',sway:'↔',bats:'🦇'})[k],k==='bats'?b.width*.53:b.width-35,y-6,23,k==='leaf'?'#bbff92':gold)
 }
 if(b.spark){halo(W-34,y,51,'#8befeeaa');label('ϟ',W-40,y+14,52,'#b7ffff')}
 ctx.restore()
 if(b.bonus&&y>115&&state!=='ready'){
  const x=center(b),v=y-35+5*Math.sin(g.time*4)
  halo(x,v,40,'#73faffac');label(b.bonus,x,v+6,18,'#d1ffff','italic')
 }
}
function ghost(){
 const y=sy(g.y),pose=g.dive?3:g.hold>0?2:g.vy>0?0:1
 const size=pose===3?150:124
 ctx.save();ctx.translate(g.x,y);ctx.scale(g.face,1)
 halo(0,-48,72,frenzy(g)?'#ffbd56a0':'#b5ffff44')
 ctx.drawImage(art.poses,pose%2*575,Math.floor(pose/2)*575,575,575,-size*(pose===3?.84:pose===0?.39:.56),-size*.92,size,size)
 ctx.restore()
}
function render(){
 const red=frenzy(g),t=g.time
 ctx.drawImage(art.jungle,0,-35+Math.min(35,g.peak*.018),W,835)
 if(red||meters(g)>450){
  ctx.globalAlpha=red?1:clamp((meters(g)-450)/550,0,.9)
  ctx.drawImage(art.blood,0,0,W,H);ctx.globalAlpha=1
 }
 for(let i=0;i<48;i++){
  const x=wrap(i*77+15*Math.sin(t+i)),y=(i*149+g.camera*.27+860-t*8)%860
  ctx.globalAlpha=.48+.35*Math.sin(i+t*2);ctx.fillStyle=gold;ctx.fillRect(x,y,2,2)
 }
 ctx.globalAlpha=1
 for(const b of g.branches){
  const y=sy(b.y)
  if(y>-110&&y<H+100)branch(b,y)
 }
 if(red||g.power==='Wings'||g.power==='Bloom'||g.vy>800){
  for(let i=1;i<=26;i++){
   ctx.globalAlpha=1-i/27
   ctx.fillStyle=i%3?gold:white
   ctx.fillRect(g.x+Math.sin(i*43+t*6)*i*1.3,sy(g.y)+i*5,4,7)
  }
  ctx.globalAlpha=1
 }
 ghost()
 if(g.capture?.age<1){
  const {x,y,age}=g.capture
  ctx.globalAlpha=1-age
  ctx.save()
  ctx.translate(x,sy(y)-175*age)
  halo(0,0,62,'#bcffffee')
  ctx.rotate(.46*Math.sin(age*9))
  ctx.fillStyle='#efffff';ctx.beginPath();ctx.arc(0,-16,7,0,2*Math.PI);ctx.fill()
  ctx.strokeStyle='#ceffff';ctx.lineCap='round';ctx.lineWidth=5
  ctx.beginPath();ctx.moveTo(-16,-13);ctx.lineTo(0,-5);ctx.lineTo(15,-18)
  ctx.moveTo(0,-7);ctx.lineTo(0,12);ctx.lineTo(-7,25);ctx.moveTo(0,12);ctx.lineTo(9,23);ctx.stroke()
  ctx.restore();ctx.globalAlpha=1
 }
 if(g.bats>0)for(let i=0;i<7;i++)label('🦇',wrap(i*71+t*200),sy(g.y)-70+Math.sin(i+t*7)*53,29)
 if(g.flash>0){ctx.fillStyle='rgba(205,245,255,'+g.flash+')';ctx.fillRect(0,0,W,H)}
 if(state==='ready')return
 const shade=ctx.createLinearGradient(0,0,0,105)
 shade.addColorStop(0,'#000d');shade.addColorStop(1,'#0000');ctx.fillStyle=shade;ctx.fillRect(0,0,W,105)
 label(g.souls+(g.souls===1?'  soul':'  souls'),20,41,24,white,'','left')
 label(meters(g)+' m',225,42,30)
 label('×'+g.combo,388,41,26,gold,'italic','right')
 if(g.revive)label('♥',28,72,21,gold)
 if(red||g.power)label((red?'BLOOD MOON':g.power.toUpperCase())+'  '+Math.ceil(red&&g.power!=='Moon'?g.rage:Math.max(g.rage,g.timer))+'s',225,77,17,gold)
 const b=target(g)
 if(b){
  const x=225,y=221
  halo(b.car.x,sy(b.y)-b.car.height*.6,48,'#ffdb7a9a')
  ctx.beginPath();ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.arc(b.car.x,sy(b.y)-b.car.height*.56,32,Math.PI,Math.PI*2);ctx.stroke()
  ctx.fillStyle='#071319cd';ctx.beginPath();ctx.roundRect(x-135,y-30,270,46,23);ctx.fill()
  label(touch?'Tap to Hunt':'Press Space to Hunt',x,y,25,gold,'italic bold')
 }else if(g.ttl>0)label(g.toast,225,163,25,gold,'italic')
}
function menu(mode){
 state=mode;drag=null;keys.clear()
 $('#pause').hidden=mode!=='playing';$('section').hidden=mode==='playing'
 if(mode==='playing')return
 laugh.pause()
 const end=mode==='over',ready=mode==='ready'
 if(end){
  best.score=Math.max(best.score,score(g));best.height=Math.max(best.height,meters(g));best.souls=Math.max(best.souls,g.souls)
  try{localStorage.setItem(key,JSON.stringify(best))}catch{}
 }
 $('small').textContent=end?'The forest claims you':ready?'Vertical hunt':'Vertical hunt · Paused'
 $('h1').innerHTML=end?g.souls+' <em>'+(g.souls===1?'soul':'souls')+'</em>':'Pontianak <em>Fly</em>'
 $('#left').textContent=touch?'Drag to steer':'A / D  ·  ←  →'
 $('#right').textContent=touch?'Tap to hunt':'Space to hunt'
 $('p').textContent=end?meters(g)+' m climbed  ·  ×'+g.best+' best combo\n'+score(g).toLocaleString()+' points':
 (touch?'Drag sideways':'Use A / D or ← →')+' to steer. Jump automatically.\nLand on blossoms to leap higher.\n'+(touch?'Tap':'Press Space')+' above a car to steal a soul.'
 $('#record').textContent=best.score?'Best  ·  '+best.souls+(best.souls===1?' soul  ·  ':' souls  ·  ')+best.height+' m  ·  '+best.score.toLocaleString()+' pts':''
 $('#go').disabled=false;$('#go').textContent=end?'Hunt again':ready?'Begin hunt':'Resume'
 render()
}
function start(){
 if(state==='playing')return
 if(state==='over')g=create()
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 if(sound&&state==='ready'){laugh.muted=true;laugh.play().then(()=>{laugh.pause();laugh.muted=false}).catch(()=>{laugh.muted=false})}
 document.activeElement?.blur();menu('playing');elapsed=0;last=performance.now()
}
function pause(){if(state==='playing')menu('paused')}
$('#go').onclick=start
$('#sound').onclick=e=>{sound=!sound;e.target.textContent=sound?'Sound on':'Sound off'}
$('#pause').onclick=pause
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.onkeydown=e=>{
 const k=e.code
 if(e.target.closest('button,a')&&(k==='Enter'||k==='Space'))return
 if(k==='Escape'&&!e.repeat){if(state==='paused')start();else pause()}
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(state!=='playing'){
  if(!e.repeat&&(k==='Enter'||k==='Space'))start()
  return
 }
 keys.add(k)
 if(k==='Space'&&!e.repeat)hunt(g)
}
window.onkeyup=e=>keys.delete(e.code)
window.onpointerdown=e=>{
 if(state!=='playing'||e.target.closest('button'))return
 if(e.pointerType==='touch')touch=true
 if(drag){hunt(g);return}
 drag={id:e.pointerId,start:e.clientX,goal:g.x,x:g.x,moved:false}
}
window.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.start
 if(Math.abs(dx)>5)drag.moved=true
 drag.goal=clamp(drag.x+dx*W/canvas.clientWidth*1.45,4,W-4)
}
window.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 if(!drag.moved)hunt(g)
 drag=null
}
window.onpointercancel=()=>{drag=null}
function frame(now){
 if(state==='playing'){
  elapsed+=Math.min(.1,(now-last)/1000)
  while(elapsed>=dt){
   const dir=drag?.moved?clamp((drag.goal-g.x)/43,-1,1):
    Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
   step(g,dir);elapsed-=dt
  }
  effects()
  if(g.finished)menu('over')
  else render()
 }
 last=now;requestAnimationFrame(frame)
}
menu('ready');requestAnimationFrame(frame)
