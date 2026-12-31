export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const course=210
export const center=d=>6*Math.sin(d*.045)-3*Math.sin(d*.083)
export const width=d=>1.55*(8.4+1.7*Math.cos(d*.088)+Math.cos(d*.16))
export const markers=[[26,3],[57,-3.5],[93,3.3],[122,-3],[153,4],[184,-3.8]]
export const catchAt=.21,releaseAt=.64,readyAt=.81
export function launch(){
 return {d:0,x:0,v:0,lateral:0,yaw:0,roll:0,heave:0,side:0,phase:1,time:0,strokes:0,cleared:0,bump:0,done:false,
  duration:1.26,rest:0,fatigue:0,power:1,drive:0}
}
export function stroke(b,side,timed=false,strength=1){
 if(b.done||b.phase<1||Math.abs(side)!==1)return false
 b.side=side
 b.steer=side
 b.phase=0;b.rest=0;b.strokes++
 b.duration=1.26+.18*b.fatigue
 b.power=strength*(timed?1.18:1)*(1-.17*b.fatigue)
 return true
}
export function tick(b,dt,brake){
 if(b.done)return
 b.time+=dt
 if(b.phase===1)b.rest+=dt
 b.phase=Math.min(1,b.phase+dt/b.duration)
 // Resist the blade only between immersion and lift-out. Resting restores strength.
 const pull=b.phase>=releaseAt?0:Math.sin(Math.PI*clamp((b.phase-catchAt)/(releaseAt-catchAt),0,1))
 b.drive=brake?0:pull*b.power
 b.fatigue=clamp(b.fatigue+dt*(brake||b.phase===1?-.38:pull*.22),0,1)
 b.v+=dt*(b.drive*2.85-b.v*(.16+.051*b.v+(brake?2.5:0)))
 b.lateral+=dt*((b.steer||0)*b.drive*5.6-b.lateral*(brake?4:1.18))
 const prev=b.d
 b.d=Math.min(course,b.d+dt*b.v)
 b.x+=dt*b.lateral
 const limit=width(b.d)-2
 b.bump=Math.max(0,b.bump-dt)
 if(Math.abs(b.x)>limit){
  b.x=Math.sign(b.x)*limit;b.lateral=-Math.sign(b.x)*1.2
  if(!b.bump){b.v*=.65;b.bump=.6}
 }
 const yaw=Math.atan((center(b.d+6)-center(b.d))/6)+b.lateral*.127
 b.yaw+=(yaw-b.yaw)*(1-Math.exp(-dt*3))
 b.roll+=(-b.side*b.drive*.046-b.lateral*.015-b.roll)*(1-Math.exp(-dt*6))
 b.heave+=(b.drive*.035-b.heave)*(1-Math.exp(-dt*7))
 for(const [d,x] of markers)if(b.d>=d&&prev<d&&Math.abs(b.x-x)<=2.2)b.cleared++
 b.done=b.d>=course
}
