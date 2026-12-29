const verses=[
 [0,'The gathering','Some villagers come alone. Others follow close behind. Leave the door open to welcome them.'],
 [4.8,'In the mist','If the nearest visitor is the Hantu Tetek, shut the door. Lightning will banish her at any distance.'],
 [10.2,'Three flames','Turn away a villager and lose 50 points and your streak. Let a ghost inside and lose a lamp.']
]
const duration=15.8
let elapsed,frameTime,chapter
function prologue(){
 phase='intro';elapsed=0;chapter=-1;frameTime=performance.now()
 document.body.className='intro'
 $('film').hidden=false
 $('scene').style.filter=''
 mix(.24)
 filmFrame(frameTime)
}
function filmFrame(now){
 if(!document.hidden)elapsed+=Math.min(.12,Math.max(0,(now-frameTime)/1000))
 frameTime=now
 if(elapsed>=duration){skip();return}
 const t=elapsed,i=t<4.8?0:t<10.2?1:2
 const [from,heading,caption]=verses[i],to=verses[i+1]?.[0]??duration
 if(chapter!==i){
  chapter=i
  $('heading').textContent=heading;$('caption').textContent=caption
  if(i<2)beginWalk(i?4:0,2)
  else{
   document.body.classList.add('latched');slam()
   $('flames').innerHTML=lamp.repeat(3)
   mix(.31)
  }
 }
 if(i<2)approach(plan.limit*Math.min(1,(t-from)/(to-from-.3)))
 if(i===1&&t>8.4&&!$('scene').dataset.haunt){
  $('scene').dataset.haunt='yes';cue('haunt',.36)
 }
 if(i===2){
  for(const [j,icon] of [...$('flames').children].entries()){
   if(t>11.8+j*1.38&&!icon.classList.contains('dim')){
    icon.classList.add('dim');rustle(.26,.085)
   }
  }
 }
 $('story').style.opacity=Math.min(1,(t-from)*3,(to-t)*3)
 $('film').style.setProperty('--fade',Math.max(0,1-Math.min(t-from,to-t)*3))
 $('elapsed').style.transform='scaleX('+t/duration+')'
}
function skip(){
 if(phase==='finale'){endFilm();return}
 if(phase!=='intro')return
 $('film').hidden=true;$('flames').replaceChildren()
 silenceEffects();visit()
}
$('skip').onclick=skip
window.addEventListener('keydown',e=>{
 if((phase==='intro'||phase==='finale')&&['Escape','Space','Enter'].includes(e.code)){
  e.preventDefault()
  if(!e.repeat)skip()
 }
})
