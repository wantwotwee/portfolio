import {clamp,center,course} from './river.mjs'
const scenes={
 intro:[
  ['Sungei Api Api  ·  Pasir Ris','I came here for a school field survey. Just three wildlife samples before dark.'],
  ['Field notes  /  03','I sealed the last jar. Then something knocked on the bottom of my boat.'],
  ['Hantu Air','Grandma called her the spirit of the river. She pulls people under.'],
  ['The footbridge','I can still see the lights. I have to row.']
 ],
 safe:[
  ['Pasir Ris  ·  Footbridge','The lamps passed overhead. At last, the knocking stopped.'],
  ['Field notes  /  04','I looked down once more. She’d crossed with me.']
 ],
 lost:[
  ['Sungei Api Api','The gunwale slipped beneath the water. My torch went out.'],
  ['Recovered field notes','At dawn they found my sampan. Something was still knocking.']
 ]
}
export function sequence(kind){
 const beats=scenes[kind],duration=kind==='intro'?4:3.7
 let elapsed=0,last=-1
 const panel=document.querySelector('#film')
 panel.hidden=false
 return {kind,get shot(){return last},step(dt,cam,boat,lamp,still,knock){
  elapsed+=dt
  const beat=Math.floor(elapsed/duration),f=elapsed/duration-beat
  if(beat>=beats.length)return true
  if(beat!==last){
   last=beat
   panel.querySelector('small').textContent=beats[beat][0]
   panel.querySelector('p').textContent=beats[beat][1]
   if(kind==='intro'&&beat===1||kind==='lost'&&beat===1)knock()
  }
  const fade=clamp(Math.min(f,1-f)*8,0,1)
  panel.style.backgroundColor='rgba(0,7,14,'+(1-fade)+')'
  panel.querySelector('div').style.opacity=fade
  const u=still ? .5 : f*f*(3-2*f),p=boat.position
  if(kind==='intro'){
   if(beat===0){
    cam.position.set(p.x-1+u,3.6-2*u,p.z-3-u*3)
    cam.rotation.set(-.15+.17*u,.19-.25*u,0)
   }else if(beat===1){
    cam.position.set(p.x+.08,1.34-u*.32,p.z-.55)
    cam.rotation.set(-.91+.2*u,.17,0)
   }else if(beat===2){
    cam.position.set(p.x+.51,1.17-.22*u,p.z)
    cam.rotation.set(-.81,-.89-u*.22,0,'YXZ')
    lamp.position.copy(cam.position)
    lamp.target.position.set(p.x+1.45,0,p.z-.5)
    lamp.intensity=6
   }else cam.rotation.x=.22-.336*u
  }else if(kind==='safe'){
   // Cut to the open span, clear of the piers even after a finish near the bank.
   cam.position.set(center(course),1.18,p.z-(beat?5+u:4.9*u))
   cam.rotation.set(beat ? -.24-1.01*u : .18+.23*u,0,0)
   lamp.intensity=0
  }else{
   if(!beat){
    cam.position.y=.66-.48*u
    cam.rotation.z+=still?0:u*.34
    lamp.intensity*=1-u
   }else{
    cam.position.set(p.x,1.9+.9*u,p.z-3.3)
    cam.lookAt(p.x,.35,p.z-1)
    lamp.intensity=0
   }
  }
  cam.updateMatrixWorld()
  return false
 }}
}
