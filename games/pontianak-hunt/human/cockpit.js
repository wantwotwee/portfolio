import {clamp,duration} from './physics.js'
const canvas=document.querySelector('#cab'),c=canvas.getContext('2d')
const [dash,wheel,mirror,hills,pursuer,attack]=await Promise.all(['dash.webp','wheel.webp','../night.webp','hills.webp','pursuer.webp','attack.webp'].map(async src=>{
 const im=new Image();im.src=src;await im.decode();return im
}))
const bg=document.querySelector('#sky')
bg.src=hills.src
let w,h,unit,tall
const rain=Array.from({length:100},()=>[Math.random(),Math.random(),Math.random()])
export function sizeCab(){
 const ratio=Math.min(devicePixelRatio,1.6)
 w=innerWidth;h=innerHeight;unit=Math.min(h,w);tall=w<h
 canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0)
}
sizeCab()
function box(x,y,a,b,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
}
function line(x,y,a,b,width,col){
 c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function instrument(x,y,r,speed){
 c.save();c.translate(x,y);c.scale(r/60,r/60)
 c.fillStyle='#121519';c.beginPath();c.arc(0,0,59,0,Math.PI*2);c.fill()
 c.lineWidth=1;c.strokeStyle='#c3914c';c.stroke()
 c.font='10px system-ui';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle='#ffd576'
 for(let i=0;i<=16;i++){
  const a=2.48+i*.28
  line(54*Math.cos(a),54*Math.sin(a),49*Math.cos(a),49*Math.sin(a),1.5,'#ffbc49')
  if(!(i%2))c.fillText(i*10,39*Math.cos(a),39*Math.sin(a))
 }
 const angle=2.48+speed*.028
 line(0,0,51*Math.cos(angle),51*Math.sin(angle),2,'#ff8132')
 c.font='bold 20px system-ui';c.fillText(Math.round(speed),0,13)
 c.font='9px system-ui';c.fillText('km/h',0,27)
 c.restore()
}
function rearView(g,t){
 const width=Math.min(w*.39,h*.46),height=width*.31
 c.save();c.translate(w*.045,h*.076)
 box(width*.45,-h*.13,width*.11,h*.14,3,'#101317')
 box(-1,-1,width+2,height+2,height*.21,'#53626c')
 box(0,0,width,height,height*.2,'#090e14')
 c.save();c.beginPath();c.roundRect(5,5,width-10,height-10,height*.16);c.clip()
 c.drawImage(mirror,-width*.2+g.path*width*.42,-height*.68,width*1.4,height*2.45)
 c.fillStyle='#00091c61';c.fillRect(0,0,width,height)
 if(!g.attack&&!g.taken){
  const size=height*(.16+2.65*g.threat**3)
  const x=width*(.5+.13*Math.sin(t*1.3))
  c.globalAlpha=clamp((g.threat-.17)*2.2,0,1)
  c.drawImage(pursuer,x-size*.325,height*.43+Math.sin(t*4)*2-size*.15,size*.65,size)
  c.globalAlpha=1
 }
 for(const x of [.08,.4,.72])box(x*width,height*.69,width*.19,height*.52,6,'#07121c')
 c.restore()
 c.translate(width*.52,height)
 c.rotate(.26*g.steer+g.slip*1.8+.07*Math.sin(t*3))
 const d=width*.095
 line(0,0,0,d*2.8,2,'#ab933f')
 c.translate(0,d*3.05);c.rotate(.76)
 for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
  const a=d*.47
  const weave=c.createLinearGradient(i*a,j*a,(i+1)*a,(j+1)*a)
  weave.addColorStop(0,'#c1ae40');weave.addColorStop(.45,(i+j)%2?'#999932':'#626b17');weave.addColorStop(1,'#232e03')
  box(i*a,j*a,a,a,2,weave)
  line(i*a,j*a,i*a+a,j*a,.7,'#d7c267')
 }
 line(d*.89,d*.88,d*1.95,d*1.38,d*.28,'#8d8521')
 line(d*.9,d*.8,d*1.45,d*2.4,d*.23,'#a49626')
 c.restore()
}
export function cockpit(g,t){
 c.clearRect(0,0,w,h)
 bg.style.transform='translateX('+(-g.slip*18-g.path*12)+'%)'
 for(const [x,y,r] of rain){
  const px=x*w,py=((y+t*(.55+r))%1)*h
  line(px,py,px-2-g.slip*30,py+8*r,.65,'#bbddff4d')
 }
 if(g.attack||g.caught){
  const amount=g.caught?1:clamp((3.25-g.attack)/.83,0,1)
  const size=Math.min(w*.91,h*.84)*(g.caught?1.5:1)
  const center=g.caught?w*.5:w*(tall?.72:.78)
  c.drawImage(attack,center-size*.5,(-.73*(1-amount)**2)*size+h*.02+Math.sin(t*5)*4,size,size*.703)
 }
 if(g.threat>.57||g.taken){
  const edge=c.createRadialGradient(w*.5,h*.48,unit*.15,w*.5,h*.48,Math.max(w,h)*.6)
  edge.addColorStop(0,'#46000000')
  edge.addColorStop(1,'rgba(134,8,22,'+(g.taken?.8:(g.threat-.57)*1.34)+')')
  c.fillStyle=edge;c.fillRect(0,0,w,h)
 }
 if(g.flash){
  c.fillStyle='rgba(255,248,209,'+g.flash**2*2+')';c.fillRect(0,0,w,h)
 }
 const width=Math.max(w*1.105,h*1.41),height=h*(tall?.65:.55)
 const center=tall?w*.5:w*.594
 const left=center-width*.63,top=h-height
 const jolt=g.impact*Math.sin(t*61)*7
 c.save();c.translate(0,jolt)
 box(-5,-5,w+10,h*.044,5,'#100f10')
 for(const s of [-1,1]){
  const edge=s===1?w:0
  line(edge+s*w*.035,h*.03,edge-s*w*.029,h*.73,w*.055,'#17191e')
  line(edge+s*w*.012,h*.03,edge-s*w*.052,h*.73,w*.008,'#34424b')
 }
 c.drawImage(dash,left,top,width,height)
 // Mask the painted dial before drawing the live instrument.
 c.fillStyle='#101216';c.beginPath()
 c.ellipse(center,top+height*.689,width*.081,height*.23,0,0,Math.PI*2);c.fill()
 instrument(center,top+height*.68,Math.min(height*.207,width*.073),g.speed*3.6)
 const clockX=left+width*.23,clockY=top+height*.67
 box(clockX-width*.05,clockY-height*.055,width*.10,height*.11,2,'#17120c')
 const time=180+Math.floor((duration-g.time)*180/duration)
 c.fillStyle='#ffd468';c.font='bold '+height*.071+'px monospace';c.textAlign='center';c.textBaseline='middle'
 c.fillText(String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0'),clockX,clockY)
 const diameter=Math.min(h*.84,w*1.18)
 c.translate(center,top+height*(tall?.44:.333)+diameter*.49)
 c.rotate(clamp(g.steer*.64-g.slip*4.55,-.73,.73))
 c.drawImage(wheel,-diameter/2,-diameter/2,diameter,diameter)
 c.restore()
 if(tall){
  const y=h*.8
  box(w/2-43,y-14,86,28,9,'#0a1019ed')
  c.fillStyle='#ffdb91';c.font='bold 15px monospace';c.textAlign='center'
  c.fillText(Math.round(g.speed*3.6)+' km/h',w/2,y+5)
 }
 rearView(g,t)
}
