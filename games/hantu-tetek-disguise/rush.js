// All times use the game clock so leaving the tab pauses the whole street.
const hold=.9,recovery=.42
let street,nowAt,closedUntil,readyAt,endAt,button,buttonText
function schedule(deck){
 const queue=[]
 let start=0
 for(let i=0;i<deck.length;){
  const stage=i<8?0:i<18?1:2
  const end=[8,18,30][stage]
  const pair=i+1<end&&Math.random()<[.45,.62,.78][stage]
  const lane=Math.random()<.5?-1:1
  const first=start+stageSeconds[stage]
  const gap=1.65+Math.random()*.45
  for(let j=0;j<(pair?2:1);j++){
   const walk=journey(stage)
   queue.push({id:deck[i++],walk,start:start+j*gap,at:first+j*gap,lane:pair?(j?-lane:lane):0})
  }
  // A new pair needs both lanes. Never schedule three people on the path.
  start=pair?first+.52:first-.7-Math.random()*.55
  if(i===end)start=first+(pair?gap:0)-.65
 }
 return queue
}
function spawn(v){
 const frame=document.createElement('div'),actor=document.createElement('div')
 frame.className='traveller'
 actor.className='sprite'
 actor.style.scale=(v.lane?v.lane>0:Math.random()<.5)?'-1 1':'1 1'
 frame.append(actor)
 $('path').prepend(frame)
 v.frame=frame
 v.walk.rig=rig(v.id,actor)
}
function visit(){
 document.body.className='playing'
 $('walker').style.visibility='hidden'
 $('path').replaceChildren()
 street=schedule(deck)
 nowAt=closedUntil=readyAt=0
 phase='guess'
 last=performance.now()
 stats();say('','')
 silenceEffects();mix(.105)
 buttonText=matchMedia('(pointer:coarse)').matches?'Close the door':'Close the door  ·  Space'
 actions([buttonText,shut,'no'])
 button=$('actions').firstChild
 button.onpointerdown=e=>{
  if(e.button===0){e.preventDefault();shut()}
 }
 // A pointer held through a full door cycle must not trigger a second slam.
 button.onclick=e=>{if(!e.detail)shut()}
 $('time').hidden=false
 advance(0)
}
function shut(){
 if(phase!=='guess'||nowAt<readyAt)return
 const target=street[round]
 if(!target.frame)return
 const ghost=isSpirit(target.id)
 if(ghost){
  document.body.classList.add('banishing')
  lightning(target.frame)
 }
 document.body.classList.add('shut')
 closedUntil=nowAt+hold
 readyAt=closedUntil+recovery
 button.disabled=true
 button.textContent=ghost?'Ghost banished':'Villager turned away  ·  −50'
 slam(ghost && !reduced.matches ? .38 : 0)
 cross(target,true)
 // Bring an empty stretch of road forward without moving anyone already visible.
 const next=street[round]
 if(next&&next.start>nowAt){
  const idle=Math.max(0,next.start-closedUntil)
  for(let i=round;i<street.length;i++){
   street[i].start-=idle
   street[i].at-=idle
  }
 }
}
function scratch(lane){
 $('claws').style.left=50+lane*8+'%'
 document.body.classList.add('strike')
 note(116,32,.36,.46)
 rustle(.16,.6,0,680)
 for(const t of [.16,.31,.47]){
  rustle(.34,.31,t,4200)
  note(1130,280,.24,.034,t)
 }
}
function cross(v,blocked=false){
 const ghost=isSpirit(v.id)
 const correct=ghost===blocked
 streak=correct?streak+1:0
 score+=correct?(ghost?150:100)*(streak>=5?2:1):ghost?0:-50
 if(!correct){errors++;if(ghost)lives--}
 if(blocked){
  if(!ghost){
   note(294,147,.48,.095)
   v.frame.animate([{opacity:1},{opacity:0}],{delay:230,duration:130,fill:'forwards'}).finished.then(()=>v.frame.remove())
  }
 }else{
  const exit=v.lane|| (Math.random()<.5?-1:1)
  v.frame.animate([{opacity:1},{opacity:0,transform:reduced.matches?'none':'translate('+exit*48+'%,23%) scale(1.42)'}],
    {duration:510,fill:'forwards'}).finished.then(()=>v.frame.remove())
  if(ghost){
   reveal(true,true)
   $('vignette').animate([{backgroundColor:'#b41b1b99'},{backgroundColor:'transparent'}],650)
  }else note(659,655,.38,.036)
 }
 v.walk.rig=null
 round++
 stats()
 if(round===8||round===18)mix(round===8?.17:.23)
 if(!lives||round===street.length){
  phase='ending';endAt=Math.max(nowAt+.85,readyAt)
  actions();$('time').hidden=true;$('seconds').textContent=''
 }
}
function advance(dt){
 nowAt+=dt
 if(nowAt>=closedUntil&&document.body.classList.contains('shut')){
  document.body.classList.remove('shut','banishing')
  button.textContent='Opening…'
 }
 if(phase==='ending'){
  if(nowAt>=endAt){$('path').replaceChildren();epilogue()}
  return
 }
 const next=street[round]
 for(let i=round;i<street.length&&street[i].start<=nowAt;i++){
  const v=street[i]
  if(!v.frame)spawn(v)
  approach(nowAt-v.start,v.walk,v.frame,v.lane,i===round)
 }
 if(nowAt>=next.at)cross(next)
 if(phase!=='guess')return
 const front=street[round]
 if(nowAt>=readyAt){
  button.disabled=!front.frame
  if(button.textContent!==buttonText)button.textContent=buttonText
 }
 const left=front.at-nowAt
 const urgent=left<=1
 $('seconds').textContent='Next arrival  ·  '+(Math.ceil(left*10)/10).toFixed(1)+' s'
 $('seconds').classList.toggle('urgent',urgent)
 $('time').classList.toggle('urgent',urgent)
 $('time').firstChild.style.transform='scaleX('+Math.min(1,left/street[round].walk.limit)+')'
}

// Place the strike in scene coordinates so it follows either lane at any depth.
function lightning(frame){
 const scene=$('scene').getBoundingClientRect(),box=frame.getBoundingClientRect()
 const x=(box.left+box.width/2-scene.left)/scene.width*1600
 const y=(box.top+box.height*.36-scene.top)/scene.height*900
 const fx=document.createElement('div')
 fx.className='lightning'
 fx.style.setProperty('--x',x/16+'%')
 fx.style.setProperty('--y',y/9+'%')
 if(!reduced.matches){
  const points=Array.from({length:14},(_,i)=>[x+(Math.random()-.5)*65+(13-i)*7,48+(y-48)*i/13])
  points[13]=[x,y]
  let d='M'+points.join(' L')
  for(const i of [3,6,9]){
   const [a,b]=points[i],side=i===6?1:-1
   d+=' M'+a+' '+b+' l'+side*46+' 22 '+(-side*12)+' 12 '+side*42+' 38'
  }
  fx.innerHTML='<svg viewBox="0 0 1600 900"><path d="'+d+'"/></svg>'
  for(let i=0;i<24;i++){
   const ember=document.createElement('i')
   fx.append(ember)
   const angle=i*Math.PI/12,radius=(.12+Math.random()*.47)*box.height
   ember.animate([{opacity:1},{opacity:0,transform:'translate('+Math.cos(angle)*radius+'px,'+(Math.sin(angle)-.4)*radius+'px) scale(.2)'}],{duration:320+Math.random()*200,fill:'forwards'})
  }
 }
 $('path').append(fx)
 fx.animate([{opacity:1},{opacity:0}],{duration:540,easing:'ease-in',fill:'forwards'}).finished.then(()=>fx.remove())
 frame.animate([{filter:'brightness(1)'},{filter:'brightness(5) sepia(1)',opacity:1,offset:.24},{opacity:0,filter:'brightness(2) blur(9px)'}],{duration:340,fill:'forwards'}).finished.then(()=>frame.remove())
 rustle(.19,.48,0,5100)
 note(124,32,.87,.34,.08)
 rustle(.88,.38,.08,360)
}
