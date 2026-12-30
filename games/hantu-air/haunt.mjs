import {course} from './river.mjs'
const crossings=[12,48,85,129,171]
const flights=[32,69,108,149,191]
export function haunting(){
 return {flight:0,repelled:0,stage:'quiet',index:0,side:1,time:0,light:0,pulls:0,look:0,grip:0,near:0}
}
export function advance(h,d,dt,lit,pull,batLit=false){
 h.time+=dt
 function enter(stage){h.stage=stage;h.time=0}
 switch(h.stage){
 case 'quiet':
  if(d>=crossings[h.index]){
   h.side=Math.random()<.5?-1:1
   h.light=h.pulls=0
   enter('wake')
  }else if(d>=flights[h.flight]&&d<course){
   h.side=Math.random()<.5?-1:1
   h.window=4.7-h.flight*.32
   h.light=0
   enter('dive')
  }
  break
 case 'dive':
  h.light=Math.max(0,h.light+dt*(batLit?1:-.32))
  if(h.light>=.54||h.time>=h.window){
   h.depart=Math.min(1,h.time/h.window)
   if(h.light>=.54){h.repelled++;enter('scatter')}
   else enter('strike')
  }
  break
 case 'scatter':
 case 'strike':
  if(h.time>1.25){h.flight++;enter('quiet')}
  break
 case 'wake':
  if(h.time>1.6)enter(h.index%2?'grab':'stare')
  break
 case 'stare':
  if(h.time>1)h.light=Math.max(0,h.light+dt*(lit?1:-.64))
  if(h.light>=1.12)enter('release')
  else if(h.time>6.6-h.index*.45)enter('grab')
  break
 case 'grab':
  if(pull===-h.side)h.pulls++
  if(h.pulls===2)enter('release')
  else if(h.time>6.4-h.index*.42)enter('sink')
  break
 case 'release':
  if(h.time>1.7){h.index++;enter('quiet')}
 }
 const ease=(key,on,speed)=>h[key]+=(Number(on)-h[key])*(1-Math.exp(-dt*speed))
 ease('near',!['quiet','release'].includes(h.stage),1.65)
 ease('look',h.stage==='stare'||h.stage==='sink',3.4)
 ease('grip',h.stage==='grab',h.stage==='grab'?5:3)
}
