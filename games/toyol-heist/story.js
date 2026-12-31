// A coin calls the Toyol. The last shot follows its shadow into each location.
const $=id=>document.getElementById(id)
const film=$('film'),canvas=$('story'),c=canvas.getContext('2d')
const summon=new Image()
summon.src='summon.webp'
const lines=[
 ['A coin rings in the dark. A Toyol answers.',
  'The little spirit steals for the owner who calls it.',
  'The house is asleep. The cat on the steps is not.'],
 ['A Toyol is a little spirit that steals for its owner.',
  'Tonight, the prize is the cash left behind at closing time.',
  'The last train has gone. Someone is still at work.'],
 ['One coin summons the Toyol, a spirit with nimble fingers.',
  'Its owner sends it to steal the jewels behind the glass.',
  'The shutters are down. The night patrol is out.']
]

const clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
let w,h,run,allowMotion=false
function glow(x,y,size,color){
 const grad=c.createRadialGradient(x,y,0,x,y,size)
 grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
 c.fillStyle=grad;c.fillRect(x-size,y-size,size*2,size*2)
}
function ellipse(x,y,rx,ry,color,rotation=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);c.fill()
}
function stroke(x,y,X,Y,width,color){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function coin(t){
 const r=Math.min(w,h)*.145
 const fall=ease(t/.8),turn=t*5.8
 c.save();c.translate(w*.5,h*(-.21+.64*fall)+Math.sin(t*4)*r*.08)
 glow(0,0,r*2.4,'#ffc56948')
 c.rotate(.25*Math.cos(t*2))
 const width=.045+.955*Math.abs(Math.cos(turn))
 ellipse(0,0,r*width+r*.05,r,'#704219')
 c.scale(width,1)
 const metal=c.createLinearGradient(-r,-r,r,r)
 ;['#6c3616','#ffc062','#95511a','#ffefac','#9b5423'].forEach((v,i)=>metal.addColorStop(i/4,v))
 ellipse(0,0,r,r,metal)
 for(const a of [.93,.81,.39]){c.beginPath();c.arc(0,0,r*a,0,Math.PI*2);c.lineWidth=r*.024;c.strokeStyle='#573219';c.stroke()}
 for(let j=0;j<16;j++){
  c.rotate(Math.PI/8)
  ellipse(0,-r*.60,r*.052,r*.17,'#643815',.42)
  ellipse(0,-r*.60,r*.032,r*.132,'#ffcf6c',.42)
 }
 ellipse(0,0,.31*r,.31*r,'#05121a')
 c.restore()
}
function atmosphere(t){
 for(let i=1;i<=64;i++){
  const v=t*(.022+i%4*.005)
  const x=w*((i*.618+v*.17)%1)+Math.sin(t+i)*7,y=h*(1-(i*.327+v)%1)
  const s=(.5+i%3*.45)*(.7+.3*Math.sin(t*3+i))
  ellipse(x,y,s,s,'#ffdc96ae')
 }
}
function picture(img,zoom,fx,fy){
 if(!img.naturalWidth)return null
 const scale=zoom*Math.max(w/img.naturalWidth,h/img.naturalHeight)
 const W=img.naturalWidth*scale,H=img.naturalHeight*scale
 const x=Math.max(w-W,Math.min(0,w*.5-fx*W)),y=Math.max(h-H,Math.min(0,h*.435-fy*H))
 c.drawImage(img,x,y,W,H)
 return (u,v)=>[x+W*u,y+H*v]
}
function destination(img,index,t){
 const point=picture(img,1.01+.031*t,.5,[.55,.48,.54][index])
 if(!point)return
 if(index===0){
  for(const u of [.382,.618])glow(...point(u,.467),w*.12,'#ffc26955')
  for(let j=1;j<25;j++){
   const x=w*(.5+.47*Math.sin(j*39+t*.47)),y=h*(.55+.19*Math.cos(t+j))
   glow(x,y,7,'#e6ff8899')
  }
 }else if(index===1){
  const limit=point(.5,.52)[1]
  c.save();c.beginPath();c.rect(0,0,w,Math.max(0,limit));c.clip()
  for(let j=1;j<130;j++){
   const x=(j*.827%1)*w,y=((j*.173+t*(.3+j%5*.12))%1)*h
   stroke(x,y,x-2,y+8+j%9,1,'#bceaff66')
  }
  c.restore()
 }else{
  for(let i=1;i<110;i++){
   const a=(i*.41+t*.99)%1,d=Math.sin(i*41)
   const [x,y]=point(.5+d*(.054+.05*a),.509+.058*a*a)
   ellipse(x,y,1,2,'#bdfaffbc')
  }
 }
}
// Articulated shadow with opposing arm and leg swings, bent knees and planted feet.
function dash(t){
 const phase=t*12.8,progress=clamp(t/2.3)
 const s=Math.min(h*.27,w*.38),ink='#02090e'
 c.save();c.translate(-s*.66+progress*(w+s*1.32),h*.738);c.scale(s,s)
 ellipse(0,0,.39,.035,'#01071188')
 c.lineCap='round'
 const bob=-Math.abs(Math.sin(phase))*.052
 for(const k of [1,-1]){
  const beat=phase+(k===1?0:Math.PI)
  const footX=.295*Math.cos(beat),footY=-.034-.165*Math.max(0,-Math.sin(beat))
  const kneeX=.098+.14*Math.cos(beat),kneeY=-.16+footY*.52+bob
  stroke(-.05,-.32+bob,kneeX,kneeY,.106,ink)
  stroke(kneeX,kneeY,footX,footY,.086,ink)
  ellipse(footX+.034,footY,.095,.04,ink)
  const swing=Math.cos(beat)*.21
  stroke(.04,-.54+bob,-.04-swing,-.36+bob,.075,ink)
  stroke(-.04-swing,-.36+bob,.125-swing,-.39+bob-swing*.45,.067,ink)
 }
 c.translate(0,bob)
 ellipse(0,-.436,.151,.235,ink,.46)
 ellipse(-.177,-.479,.143,.157,ink)
 ellipse(.14,-.726,.237,.226,ink)
 c.fillStyle=ink;c.beginPath();c.moveTo(.06,-.69);c.lineTo(-.245,-.888);c.lineTo(-.051,-.635);c.fill()
 stroke(.13,-.914,.175,-.995,.046,ink)
 stroke(.175,-.995,.22,-.99,.038,ink)
 ellipse(.312,-.716,.037,.017,'#ffcf6c',-.29)
 c.restore()
}
function paintIntro({t,index,location,reduced}){
 if(t<1.9||!summon.naturalWidth)coin(reduced?1.08:t)
 if(t<7.45){
  c.globalAlpha=reduced?1:ease((t-1.22)/.68)
  const point=picture(summon,reduced?1:1+Math.min(.35,w/h*.32)*ease((t-1.8)/5),.473,.401)
  if(point&&!reduced){
   glow(...point(.37,.404),h*.17,'#ffb34270')
   for(const [x,y] of [[.476,.379],[.551,.423]])glow(...point(x,y),h*.06,'rgba(255,154,19,'+(.19+.35*ease((t-3)/2))+')')
   glow(...point(.928,.529),h*(.24+.01*Math.sin(t*15)),'#ff982846')
  }
  c.globalAlpha=1
 }
 if(t>=6.45){
  c.globalAlpha=ease(t-6.45)
  destination(location,index,reduced?0:t-6.45)
  c.globalAlpha=1
  if(!reduced&&t>7.7){
   const edge=h*.738
   c.globalAlpha=ease((t-7.7)/.53)
   const ledge=c.createLinearGradient(0,edge,0,h)
   ledge.addColorStop(0,'#32505b');ledge.addColorStop(.012,'#0f1a20');ledge.addColorStop(.095,'#02090e');ledge.addColorStop(1,'#030910')
   c.fillStyle=ledge;c.fillRect(0,edge,w,h-edge)
   if(t>8.2)dash(t-8.2)
   c.globalAlpha=1
  }
 }
}
// The summoning coin returns to the table. The last job changes who holds it.
const treasure=new Image()
treasure.src='card.webp'
function epilogue(index,g){
 const won=g.result==='Heist complete',caught=g.result==='Spotted!'
 const escape=['A tiny shadow slips past the cat on the steps.','The lift doors close on an empty corridor.','The last guard turns. The display case is empty.']
 const alarm=['The cat hisses. A lamp flickers on.','A chair scrapes back. Someone saw you.','A torch catches you between the stalls.']
 const text=won?[escape[index],
  '$'+g.money+' for the owner. One coin for the Toyol.',
  ['The owner points to a lit window. Next stop, Office After Hours.','One last job. The jewels at Midnight Mall.','Tonight, the Toyol holds the coin. Who will answer its call?'][index]]:
  caught?[alarm[index],'The sack splits. Coins scatter across the floor.','The owner calls again. This time, nothing answers.']:
  ['Dawn creeps over '+g.name+'.','Still $'+(g.target-g.money)+' short. The summons fades.','The Toyol slips away to wait for nightfall.']
 const cues=won?[[.33,112,67,.14],[.58,125,71,.13],[.83,110,65,.13],[2.85,630,1090,.32],[3.55,1290,885,.42],[4.05,1520,980,.4],[5.6,330,659,1.3],[6.1,494,988,1.5]]:
  caught?[[.55,480,120,.62],[2.7,1200,600,.26],[3,1470,880,.31],[3.34,920,360,.54],[5.55,135,43,2.3]]:
  [[.4,340,160,1.4],[2.8,245,112,1.5],[5.55,165,69,2.4]]
 return {won,caught,text,cues,cuts:[0,2.6,5.35,8.8]}
}
function payout(t,won){
 const size=Math.min(w,h)
 glow(w*.5,h*.48,size*.55,won?'#a85a1a82':'#683e2f65')
 // Stagger the launch, spin and bounce of each coin.
 for(let i=0;i<13;i++){
  const u=t-i*.065
  if(u<0)continue
  const x=w*.5+size*Math.sin(i*7.3)*.44*Math.min(u,1.6)
  const floor=h*.65+size*.04*Math.sin(i*12)
  const fall=u<.88?.65*u*u-.19*u:.336+Math.abs(Math.sin((u-.88)*9))*(-.082)*Math.exp(-3*(u-.88))
  const y=floor+size*(fall-.336)
  const r=size*(.019+.007*(i%3))
  const tilt=.25+.74*Math.abs(Math.cos(u*10+i))*(1-ease((u-.8)/.65))
  ellipse(x,floor+r*.2,r*1.1,r*.21,'#000b')
  ellipse(x,y+r*.13,r,r*tilt,'#925021')
  ellipse(x,y,r,r*tilt,'#ffd57b')
  ellipse(x,y,r*.77,r*tilt*.77,'#b27632')
  ellipse(x,y,r*.27,r*tilt*.27,'#452716')
 }
}
function paintEnding(r){
 const {index,location,t,ending:e,reduced}=r
 if(t<2.6){
  destination(location,index,reduced?0:t)
  if(!e.won&&!e.caught)glow(w*.52,h*.35,w+h,'#ffc27680')
  if(!reduced){
   c.save()
   c.translate(w,0);c.scale(-1,1)
   c.fillStyle='#02090ef5';c.fillRect(0,h*.738,w,h*.262)
   dash(e.caught?Math.min(t,1.18):t)
   c.restore()
   if(e.caught){
    const x=w*(.85-.36*ease(t/1.1))
    glow(x,h*.58,Math.min(w,h)*.46,'#fff0a9c9')
   }
  }
 }else if(t<5.35){
  const u=t-2.6
  if(!reduced)payout(u,e.won)
  c.save()
  c.globalAlpha=e.won?1:1-.9*ease((u-1.2)/1.45)
  coin(reduced?1.08:u)
  c.restore()
 }else{
  const u=t-5.35,win=e.won&&treasure.naturalWidth
  const point=picture(win?treasure:summon,reduced?1:1+.13*ease(u/3.45),win ? .467 : .434,.39)
  if(point){
   if(win){
    glow(...point(.369,.38),h*.14,'#ffd66c80')
    if(!reduced)glow(...point(.369,.38),h*(.18+.06*Math.sin(u*4)),'#ffd37b70')
   }else{
    c.fillStyle='rgba(0,8,15,'+(.13+.82*ease((u-1)/2.4))+')';c.fillRect(0,0,w,h)
    glow(...point(.37,.404),h*.115,'#ffa13570')
   }
  }
 }
 const fade=Math.min(...e.cuts.map(cut=>Math.abs(cut-t)))
 c.fillStyle='rgba(3,11,18,'+(1-ease(fade/.28))+')';c.fillRect(0,0,w,h)
}
function paint(r){
 const {t,cuts,text,reduced}=r
 const dpr=Math.min(devicePixelRatio,1.5)
 w=innerWidth;h=innerHeight
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 c.setTransform(dpr,0,0,dpr,0,0)
 c.fillStyle='#030b12';c.fillRect(0,0,w,h)
 if(r.ending)paintEnding(r)
 else paintIntro(r)
 if(!reduced)atmosphere(t)
 const shade=c.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,'#000a14aa');shade.addColorStop(.24,'transparent');shade.addColorStop(.55,'transparent');shade.addColorStop(1,'#010710fc')
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 const part=t<cuts[1]?0:t<cuts[2]?1:2
 const caption=$('caption')
 if(caption.textContent!==text[part])caption.textContent=text[part]
 caption.style.opacity=clamp(Math.min(t-cuts[part],cuts[part+1]-t)*4)
 $('progress').style.width=(t-r.start)/(cuts[3]-r.start)*100+'%'
}
function animate(now){
 if(!run)return
 const r=run
 if(!document.hidden){
  const previous=r.t
  r.t+=Math.min(.1,Math.max(0,(now-r.last)/1000))
  if(r.t>=r.cuts[3]){skipStory();return}
  for(const [when,a,b,len] of r.cues??[[.8,1420,920,.55],[1.58,130,58,1.6],[3.8,92,46,2.2],[6.7,160,70,1.25],[8.55,130,80,.11],[8.8,140,70,.14],[9.05,120,60,.15],[9.3,120,60,.15],[9.55,120,60,.15],[9.8,120,60,.15]])
   if(previous<when&&r.t>=when)r.tone(a,b,len)
  paint(r)
 }
 r.last=now
 r.id=requestAnimationFrame(animate)
}
export function skipStory(){
 if(!run)return
 const r=run;run=null;cancelAnimationFrame(r.id)
 film.hidden=true;$('skip').blur();r.done()
}
export function story(index,g,tone,done){
 const ending=g.result?epilogue(index,g):null
 // A successful handoff leads directly to the next location, so skip the
 // repeated summoning sequence and open on the destination itself.
 const arrival=!ending&&index>0
 const start=arrival?7.1:0
 film.hidden=false
 $('stamp').textContent='0'+(index+1)+' / '+g.name
 run={index,tone,done,ending,text:ending?.text??lines[index],cuts:ending?.cuts??[0,3.65,7.1,11.6],
  cues:ending?.cues,location:document.querySelectorAll('#levels img')[index],start,t:start,last:performance.now(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
 if(allowMotion)run.reduced=false
 $('motion').hidden=!run.reduced
 $('motion').onclick=()=>{
  allowMotion=true
  cancelAnimationFrame(run.id)
  story(index,g,tone,done)
 }
 $('skip').onclick=skipStory
 paint(run)
 run.id=requestAnimationFrame(animate)
}
