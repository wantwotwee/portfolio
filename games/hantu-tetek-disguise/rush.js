// All times use the game clock so leaving the tab pauses the whole street.
const hold=.19,recovery=.12
let street,nowAt,closedUntil,readyAt,endAt,button,buttonText
function schedule(deck){
 const queue=[]
 let at=0
 const side=Math.random()<.5?-1:1
 for(const [stage,wave] of waves.entries()){
  const count=wave.people+wave.ghosts
  for(let j=0;j<count;j++){
   const walk=journey(stage)
   // Space arrivals, not spawns, so a faster wave never overtakes its predecessor.
   const gap=wave.from+(wave.to-wave.from)*j/(count-1)
   at+=queue.length?gap+Math.random()*.06:walk.limit
   const lane=stage===0&&j<3?0:side*(queue.length%2?1:-1)
   queue.push({id:deck[queue.length],walk,at,start:at-walk.limit,lane})
  }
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
 document.body.classList.toggle('banishing',ghost)
 document.body.classList.add('shut')
 closedUntil=nowAt+hold
 readyAt=closedUntil+recovery
 button.disabled=true
 slam()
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
function notifyResult(message){
 const label=$('result')
 label.textContent=message
 label.getAnimations().forEach(a=>a.cancel())
 label.animate([{opacity:1},{opacity:1,offset:.74},{opacity:0}],{duration:820,fill:'forwards'})
}
function cross(v,blocked=false){
 const ghost=isSpirit(v.id)
 if(ghost!==blocked){
  lives--
  notifyResult(ghost?'Ghost entered · Lamp lost':'Villager turned away · Lamp lost')
 }else if(ghost){
  notifyResult('Hantu Tetek banished')
  note(720,1240,.26,.08,.08)
 }else saved++
 const frame=v.frame
 frame.classList.remove('nearest')
 if(blocked){
  if(!ghost)note(294,147,.32,.095)
  frame.animate([{opacity:1},{opacity:0}],{delay:85,duration:55,fill:'forwards'}).finished.then(()=>frame.remove())
 }else{
  const exit=v.lane|| (Math.random()<.5?-1:1)
  frame.animate([{opacity:1},{opacity:0,transform:reduced.matches?'none':'translate('+exit*48+'%,23%) scale(1.42)'}],
    {duration:160,fill:'forwards'}).finished.then(()=>frame.remove())
  if(ghost){
   reveal(true,true)
   $('vignette').animate([{backgroundColor:'#b41b1b99'},{backgroundColor:'transparent'}],650)
  }else note(659,655,.38,.036)
 }
 v.frame=null;v.walk.rig=null
 round++
 stats()
 if(street[round]&&street[round].walk.stage!==v.walk.stage)mix(street[round].walk.stage===1 ? .17 : .23)
 if(!lives||round===street.length){
  phase='ending';endAt=Math.max(nowAt+.85,readyAt)
  actions();$('time').hidden=true;$('seconds').textContent=''
 }
}
function advance(dt){
 nowAt+=dt
 if(nowAt>=closedUntil&&document.body.classList.contains('shut')){
  document.body.classList.remove('shut','banishing')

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
 if(front.frame)front.frame.classList.add('nearest')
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
