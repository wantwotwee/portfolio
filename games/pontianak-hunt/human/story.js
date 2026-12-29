import {clamp} from './physics.js'
import {render} from './forest.js'
import {cockpit} from './cockpit.js'

const [station,car,seats,mirror]=await Promise.all(['station.webp','family.webp','empty.webp','reveal.webp'].map(async src=>{
 const im=new Image();im.src=src;await im.decode();return im
}))
const screen=document.querySelector('#film'),canvas=document.querySelector('#story')
const c=canvas.getContext('2d'),caption=document.querySelector('#caption'),stamp=document.querySelector('#stamp')
let w,h
const smooth=(a,b,v)=>{
 const u=clamp((v-a)/(b-a),0,1)
 return u*u*(3-2*u)
}
export const ending=count=>count===6?'safe':count?'partial':'alone'
export const titles={safe:'All six home',partial:'Empty seats',alone:'Alone'}
export const lengths={intro:10,safe:8,partial:8,alone:7.5}
function picture(img,x=.5,y=.5,zoom=1,focus=.5){
 const scale=Math.max(w/img.width,h/img.height)*zoom
 const width=img.width*scale,height=img.height*scale
 c.drawImage(img,clamp(w*.5-width*x,w-width,0),clamp(h*focus-height*y,h-height,0),width,height)
}
function shade(alpha,color='#01060c'){
 c.globalAlpha=clamp(alpha,0,1);c.fillStyle=color;c.fillRect(0,0,w,h);c.globalAlpha=1
}
function frangipani(x,y,r,angle,land=0){
 c.save();c.translate(x,y);c.scale(1,1-.49*land);c.rotate(angle)
 c.shadowColor='#30170877';c.shadowBlur=r*.18
 for(let i=0;i<5;i++){
  const g=c.createLinearGradient(0,0,0,-r)
  g.addColorStop(0,'#ee8f0a');g.addColorStop(.34,'#ffe594');g.addColorStop(.66,'#fffef7');g.addColorStop(1,'#d8dce3')
  c.fillStyle=g;c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-r*.7,-r*.69,-r*.1,-r*1.24,r*.23,-r*.84)
  c.bezierCurveTo(r*.49,-r*.46,r*.05,-r*.18,0,0);c.fill()
  c.rotate(Math.PI*.4)
 }
 c.restore()
}
function motes(t){
 for(let i=0;i<36;i++){
  c.fillStyle='rgba(255,235,181,'+(.24+.19*Math.sin(t*1.6+i))+')'
  c.beginPath();c.arc(w*((i*.623+t*.011)%1),h*(1-(i*.147+t*.032)%1),.7+i%3*.5,0,Math.PI*2);c.fill()
 }
}
function arrival(t,all){
 const move=1-(1-clamp(t/3.7,0,1))**2
 const focus=all?smooth(3.6,6.8,t):0
 const size=Math.min(w*.76,h*.84)*(1.34-.34*move)
 const x=w*.5-(1-move)*w*.87,y=h*.73+(1-move)*h*.23
 const top=y-size*.335
 c.save()
 const zoom=1+focus*2.4
 c.translate(w*.5,h*.5+(top-h*.5)*focus+focus*(h*.44-top))
 c.scale(zoom,zoom)
 c.translate(-w*.5,-(h*.5+(top-h*.5)*focus))
 picture(station,.5,.5,1.04)
 c.fillStyle='#00091699';c.beginPath();c.ellipse(x,y+size*.25,size*.49,size*.08,-.06,0,Math.PI*2);c.fill()
 c.drawImage(car,x-size*.5,top,size,size*2/3)
 if(all){
  const drop=clamp((t-4.35)/1.95,0,1)
  const drift=Math.sin(drop*8)*(1-drop)
  const land=smooth(.8,1,drop)
  frangipani(x+size*(.015+.12*drift),top+size*.052-(1-drop)*h*.38,size*.035,drop*3,land)
 }
 c.restore()
}
function cockpitShot(g,t,opening){
 const roll=opening?smooth(.4,8,t):1-smooth(0,2.8,t)
 const state={...g,speed:opening?14*roll:g.speed*roll,threat:0,attack:0,taken:0,caught:false,
  s:opening?32*roll:g.s+g.speed*(t-t*t/6),x:opening?-1.35:g.x,impact:0,flash:0,
  steer:.045*Math.sin(t*1.3),roll:0,slip:0,path:0}
 render(state,t);cockpit(state,t)
}
export function filmFrame(kind,t,g){
 if(w!==innerWidth||h!==innerHeight){
  w=innerWidth;h=innerHeight
  const ratio=Math.min(devicePixelRatio,1.5)
  canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0)
 }
 c.clearRect(0,0,w,h)
 const intro=kind==='intro',all=kind==='safe'
 let line='',label=''
 if(intro){
  cockpitShot(g,t,true)
  label='03:00  /  Karak, Malaysia'
  if(t<3.2)line='Six passengers. One last stretch of road.'
  else if(t<6.5)line='“Eh… can you smell frangipani?”'
  else line='Keep them safe until dawn.'
  if(t>3&&t<6.6){
   const v=(t-3)/3.6
   frangipani(w*(.68+.13*Math.sin(v*5)),h*(v*1.18-.09),Math.min(w,h)*.044,v*5)
  }
  shade(.58*(1-smooth(.3,1.8,t)))
 }else if(kind==='alone'){
  label='Driver alone'
  if(t<3){
   cockpitShot(g,t,false)
   shade(smooth(.6,3,t)+.24*Math.max(0,Math.sin(27*t))*smooth(.8,1.7,t))
   line='The engine cuts out.'
  }else{
   const push=smooth(3,5.8,t)+.37*smooth(5.85,6.24,t)
   picture(mirror,.343,.254,1.12+push*.8,.42)
   shade(1-smooth(3.1,5.35,t))
   line=t<5.6?'You check the mirror.':''
   if(t>6.26)shade(1)
  }
 }else{
  label='06:00  /  Daybreak'
  if(all||t<3.95)arrival(t,all)
  else picture(seats,.5,.74,1+.2*smooth(4,8,t),.52)
  motes(t)
  if(all)line=t<3.8?'All six passengers made it to dawn.':'On the roof, a single frangipani.'
  else{
   const missing=6-g.passengers
   line=t<3.95?(g.passengers===1?'Only one passenger made it.':g.passengers+' passengers made it to dawn.'):
    (missing===1?'One seat is empty.':'You count '+['','','two','three','four','five'][missing]+' empty seats.')
   if(t>6.35)line='The radio starts to laugh.'
   shade(1-smooth(0,.46,Math.abs(t-3.95)))
  }
 }
 if(caption.textContent!==line)caption.textContent=line
 if(stamp.textContent!==label)stamp.textContent=label
 const fade=Math.max(1-smooth(0,.46,t),smooth(lengths[kind]-.65,lengths[kind],t))
 shade(fade)
 caption.style.opacity=stamp.style.opacity=String(1-fade)
}
export function displayFilm(kind){
 screen.hidden=!kind
 screen.dataset.scene=kind||''
}
