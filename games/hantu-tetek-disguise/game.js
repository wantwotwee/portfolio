// Each visitor makes one approach per night.
const humans=[0,1,2,3,...Array.from({length:16},(_,i)=>8+i),...Array.from({length:12},(_,i)=>32+i),48,49,50,51,52,53,54,55]
const spirits=[4,6,24,25,26,27,28,29,30,31,56,57,58,59]
const isSpirit=id=>spirits.includes(id)
function shuffle(cards){
 const deck=cards.slice()
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return deck
}
const waves=[
 {people:10,ghosts:2,from:2.85,to:1.55},
 {people:13,ghosts:5,from:1.34,to:.79},
 {people:17,ghosts:7,from:.73,to:.45}
]
function night(){
 const people=shuffle(humans),ghosts=shuffle(spirits)
 return waves.flatMap(w=>shuffle([...people.splice(0,w.people),...ghosts.splice(0,w.ghosts)]))
}
const $=id=>document.getElementById(id)
let audio,sound=true,round,lives,saved,deck,phase,last
const lamp='<svg viewBox="0 0 28 46" aria-hidden="true"><path fill="#e4ae53" d="M9 2h10l-1 7q0 5 6 14t-7 13l1 4q16 5-4 5t-4-5l1-4Q-2 32 4 23T10 9Z"/><path fill="#40210b" d="M11 4h6q-2 8 4 18t-7 12Q1 32 7 22t4-18"/><path fill="#fff1a4" d="M14 33Q5 30 14 15Q23 30 14 33"/></svg>'
function stats(){
 $('clock').textContent=['8:00 PM','10:00 PM','Midnight'][street[Math.min(round,street.length-1)].walk.stage]
 $('count').textContent='Arrivals '+String(round).padStart(2,'0')+' / '+street.length
 $('score').textContent='Saved '+saved+' / '+humans.length
 $('lives').innerHTML=lamp.repeat(lives)+lamp.replace('<svg','<svg class="dim"').repeat(3-lives)
 $('lives').ariaLabel=lives+' lamps left'
 $('scene').style.filter='brightness('+(1-.12*(3-lives))+')'
}
function say(who,line,title=''){
 $('speaker').textContent=who;$('line').textContent=line;$('title').textContent=title
}
function actions(...options){
 $('actions').replaceChildren()
 for(const [text,fn,style] of options){
  const b=document.createElement('button');b.textContent=text;b.className=style||''
  b.onclick=fn;b.disabled=!fn;$('actions').append(b)
 }
}
function sprite(id,n){
 const el=$(id)
 el.dataset.sheet=Math.floor(n/8)
 el.style.backgroundPosition=(n%4)*100/3+'% '+(n>=32?50*Math.floor(n%16/4):n%8>=4?100:0)+'%'
}
function menu(){
 phase='menu';document.body.className='menu';$('time').hidden=true
 beginWalk(24,0);approach(plan.limit*.7)
 say('A kampung gathering','Save as many villagers as you can. Watch the gold ring and shut the door only on ghosts. Each mistake costs a lamp. Lose all three and the night ends.','Hantu Tetek Disguise')
 actions(['Begin the night',start,'yes'])
}
function start(){
 const first=phase==="menu"
 beginAudio()
 round=saved=0;lives=3;deck=night()
 if(first)prologue()
 else visit()
}
function finish(){
 mix(.08);phase='end';$('walker').style.visibility='hidden';document.body.className=lives?'menu sunrise':'menu haunted';$('sound').hidden=false
 const ending=!lives?['The Last Invitation','The final lamp dies. Tomorrow your shadow will be the one at the door.']:lives<3?['Safe at Dawn','You kept the last light burning until sunrise.']:['The Village Hero','Every neighbour made it home. All three lamps are still burning.']
 say(saved+' of '+humans.length+' villagers saved',ending[1],ending[0]);actions(['Play again',start,'yes'])
}
function clock(now){
 if(phase==="intro")filmFrame(now)
 if(phase==="finale")endingFrame(now)
 if(phase==='guess'||phase==='ending'){
  if(!document.hidden)advance(Math.max(0,Math.min(.08,(now-last)/1000)))
  last=now
 }
 requestAnimationFrame(clock)
}
// Filter the mist from the painted sheet once so the painted fog does not travel with the visitor.
async function prepareCast(){
 const preview=$('person')
 sprite('person',24)
 const img=new Image()
 img.src=getComputedStyle(preview).backgroundImage.slice(5,-2)
 await img.decode()
 const sheet=document.createElement('canvas')
 sheet.width=img.width;sheet.height=img.height
 const ctx=sheet.getContext('2d')
 ctx.drawImage(img,0,0)
 const pixels=ctx.getImageData(0,0,img.width,img.height)
 for(let i=3;i<pixels.data.length;i+=4){
  pixels.data[i]=(pixels.data[i]-237)*30
 }
 ctx.putImageData(pixels,0,0)
 sheets[3]=sheet
 const blob=await new Promise(resolve=>sheet.toBlob(resolve))
 document.documentElement.style.setProperty('--veil','url('+URL.createObjectURL(blob)+')')
 await Promise.all([0,8,16,32,48,'outside','gate'].map(async id=>{
  const node=id==='gate'?$('gate').firstElementChild:id==='outside'?$('outside'):document.createElement('div')
  if(typeof id==='number'){
   node.className='sprite';node.id='probe'+id;node.hidden=true;document.body.append(node);sprite(node.id,id)
  }
  const image=new Image()
  image.src=getComputedStyle(node).backgroundImage.slice(5,-2)
  if(typeof id==='number')node.remove()
  await image.decode()
  if(typeof id==='number')sheets[id/8]=image
  if(id===32||id===48)sheets[id/8+1]=image
 }))
 menu();requestAnimationFrame(clock)
}
window.addEventListener("DOMContentLoaded",()=>prepareCast().catch(()=>say('Unable to load visitors','Please reload the game.')))
