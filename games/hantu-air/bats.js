import * as T from './three.js'
import {group,ball,mat,rod,V,add,basic} from './art.js'
import {clamp} from './river.mjs'

export function swarm(scene){
 const flock=group(scene)
 const fur=mat(0x291b20),skin=mat(0x492333,{side:T.DoubleSide}),eyes=basic(0xffae55)
 const bats=Array.from({length:5},()=>{
  const bat=group(flock)
  ball(bat,fur,0,0,0,.046,.058,.108)
  ball(bat,fur,0,.03,.082,.05,.048,.048)
  const wings=[]
  for(const s of [-1,1]){
   rod(bat,fur,V(s*.031,.054,.085),V(s*.058,.144,.06),.026,.002)
   ball(bat,eyes,s*.023,.042,.123,.006)
   const wing=group(bat)
   wing.scale.x=s
   const elbow=V(.21,.075,.048)
   const rim=[V(0,0,.06),V(.34,.052,.038),V(.54,-.043,-.03),V(.43,-.042,-.037),V(.35,-.075,-.098),V(.28,-.05,-.07),V(.21,-.088,-.142),V(.115,-.054,-.097),V(.033,-.084,-.155),V(0,0,-.06)]
   const geo=new T.BufferGeometry().setFromPoints([elbow,...rim])
   geo.setIndex(rim.slice(1).flatMap((_,i)=>[0,i+1,i+2]))
   geo.computeVertexNormals();add(wing,geo,skin)
   for(const i of [0,2,4,6,8])rod(wing,fur,elbow,rim[i],i===0?.015:.007,.002)
   wings.push([wing,s])
  }
  return {bat,wings}
 })
 const dir=V()
 return (h,cam,ray,t)=>{
  flock.visible=['dive','scatter','strike'].includes(h.stage)
  if(!flock.visible)return false
  const exit=h.stage!=='dive',u=exit?h.depart:clamp(h.time/h.window,0,1)
  const distance=9-7.85*u*u
  let hit=false
  bats.forEach(({bat,wings},i)=>{
   const k=i%2?1:-1,n=Math.ceil(i/2)
   const x=h.side*(.26+.12*Math.sin(6*u))+.16*k*n
   const y=1.26-.94*Math.min(1,u*2.2)+.069*Math.cos(8*u+i)+.048*n
   bat.position.set(x,y,.5).unproject(cam).sub(cam.position).normalize()
   if(!exit&&ray.dot(bat.position)>.984)hit=true
   bat.position.multiplyScalar(distance+.31*n).add(cam.position)
   if(exit){
    bat.position.x+=k*h.time*(3+n)
    bat.position.y+=h.time*(h.stage==='scatter'?8:2)
    bat.position.z+=h.time*5
   }
   bat.quaternion.copy(cam.quaternion)
   bat.rotateZ(.24*Math.sin(4*t+i))
   bat.rotateX(-.36)
   for(const [wing,s] of wings)wing.rotation.z=s*(.19+.94*Math.sin(t*33+i*2))
  })
  return hit
 }
}
