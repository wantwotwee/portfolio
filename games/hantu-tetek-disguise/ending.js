const filmLength=6.4
function epilogue(){
 phase='finale'
 elapsed=0;chapter=0;frameTime=performance.now()
 document.body.className='intro finale latched'
 $('scene').style.filter=''
 $('film').hidden=false
 $('heading').textContent=lives?'First light':'The last lamp'
 $('caption').textContent=lives?'The footsteps stop. Somewhere beyond the palms, a bird begins to sing.':'The last flame gutters out. Something scratches at the door.'
 $('flames').innerHTML=lamp.repeat(lives||1)
 silenceEffects();mix(lives?.025:.35)
 slam()
 endingFrame(frameTime)
}
function endingFrame(now){
 if(!document.hidden)elapsed+=Math.min(.12,Math.max(0,(now-frameTime)/1000))
 frameTime=now
 if(elapsed>=filmLength){endFilm();return}
 if(elapsed>.85&&chapter===0){
  chapter++
  if(lives){
   document.body.classList.add('sunrise')
   for(const t of [.1,1.1,2.6]){
    note(1590,2430,.15,.027,t);note(2370,1640,.26,.022,t+.16)
   }
  }else{
   $('flames').firstElementChild.classList.add('dim')
   scratch(0)
   note(90,28,1.6,.29)
  }
 }
 if(elapsed>2.65&&chapter===1){
  chapter++
  document.body.classList.remove('latched','strike')
  if(lives){
   for(const [i,f] of [330,494,659,830,988].entries())note(f,f,2,.067,i*.24)
   $('caption').textContent='Morning light spills into the house. The Hantu Tetek has fled.'
  }else{
   document.body.classList.add('haunted')
   cue('haunt',.62);rustle(.64,.34);note(180,33,1.1,.36)
   $('caption').textContent='The latch gives way. This time, she needs no invitation.'
  }
 }
 $('story').style.opacity=smooth(Math.min(elapsed,Math.abs(elapsed-2.65),filmLength-elapsed)*2.6)
 $('film').style.setProperty('--fade',0)
 $('elapsed').style.transform='scaleX('+elapsed/filmLength+')'
}
function endFilm(){
 $('film').hidden=true
 $('flames').replaceChildren()
 silenceEffects()
 finish()
}
