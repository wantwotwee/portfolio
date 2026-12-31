import * as T from './three.js'
import {group,ball,curve,rod,V,mat,batch} from './art.js'
import {center} from './river.mjs'

export function revenant(boat){
 const mount=group(boat),hand=group(mount)
 const skin=mat(0x779285,{specular:0x88a8a1,shininess:48}),vein=mat(0x263a36),nail=mat(0x171a20)
 const wrist=V(.32,-.018,0)
 rod(hand,skin,V(.79,-.82,0),wrist,.131,.081)
 ball(hand,skin,.215,.023,0,.171,.074,.107).rotation.z=-.36
 for(let i=0;i<5;i++){
  const z=(i-2)*.055,x=[.12,.01,-.022,0,.043][i],y=i===0?-.025:.015*Math.sin(i)
  const a=V(.185,.055,z*.77),b=V(x+.03,.133+y,z),c=V(x-.081,.096+y,z*1.17),d=V(x-.123,.008+y,z*1.22)
  rod(hand,skin,a,b,.037,.026);rod(hand,skin,b,c,.026,.02);rod(hand,skin,c,d,.021,.016)
  ball(hand,skin,...b.toArray(),.029);ball(hand,skin,...c.toArray(),.023)
  rod(hand,nail,d,V(x-.114,-.069+y,z*1.24),.017,.001)
  curve(hand,vein,[V(.46,-.10,z*.6),V(.293,.065,z*.37),V(.19,.096,z*.69),b],.003)
 }
 for(let i=0;i<16;i++){
  const z=.1*Math.sin(i*2.4)
  curve(hand,nail,[V(.32,.048,z*.56),V(.49,-.096,z),V(.69,-.3,z*2),V(.91+i*.03,-.48+.085*Math.sin(i),z*4),V(1.65,-.68,z*6)],.004+i*.0008)
 }
 batch(hand)
 return (h,t)=>{
  mount.visible=h.grip>.01
  mount.scale.x=h.side
  mount.position.set(h.side*(.48+.56*(1-h.grip)),.582-.99*(1-h.grip)+.009*Math.sin(17*t),-1.31)
  hand.position.y=h.stage==='grab'&&h.hits?-.09*Math.sin(Math.PI*Math.min(1,Math.max(0,(h.time-h.lastHit-.11)/.27))):0
  hand.rotation.x=.052*Math.sin(13*t)
 }
}

export function mist(scene){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const ctx=c.getContext('2d')
 ctx.scale(1,.32)
 for(let i=0;i<150;i++){
  const x=80+352*Math.random(),y=130+140*Math.random(),r=36+91*Math.random()
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#d3edf93b');g.addColorStop(1,'#9aceeb00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 const map=new T.CanvasTexture(c)
 const banks=Array.from({length:15},(_,i)=>{
  const o=new T.Sprite(new T.SpriteMaterial({map,color:0x94bccc,transparent:true,depthWrite:false}))
  scene.add(o);o.scale.set(17+i%4*3,1.6+i%3*.63,1)
  return o
 })
 return (d,t,danger)=>{
  banks.forEach((o,i)=>{
   const z=i*5+Math.ceil((d-i*5)/75)*75,dist=z-d
   o.position.set(center(z)+5*Math.sin(i*4.7+t*.092),.48+.19*Math.sin(t*.38+i),-z)
   o.material.opacity=(.075+.104*danger)*Math.min(1,dist/6,(75-dist)/14)
  })
  scene.fog.density=.026+danger*.016
 }
}
