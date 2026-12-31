import assert from 'node:assert/strict'
import {launch,stroke,tick,course,milestones,width} from './river.mjs'
const a=launch()
assert(stroke(a,-1))
assert(!stroke(a,1))
for(let i=0;i<80;i++)tick(a,1/90,false)
assert(a.v>0&&a.x<0)
const v=a.v
for(let i=0;i<90;i++)tick(a,1/90,true)
assert(a.v<v*.15)
for(const hz of [30,60,90]){
 const b=launch()
 for(let i=0;i<140*hz&&!b.done;i++){
  const err=-b.x-b.lateral*.8
  stroke(b,err<0?-1:1)
  tick(b,1/hz,false)
  assert(Math.abs(b.x)<=width(b.d)-2)
 }
 console.log({hz,d:b.d,time:b.time,milestones:b.milestone})
 assert.equal(b.d,course)
 assert.equal(b.milestone,milestones.length)
}
for(const [i,[d]] of milestones.entries()){
 for(const x of [-6,0,6]){
  const b=Object.assign(launch(),{x,d:d-.01,v:2,milestone:i})
  tick(b,.02,false)
  tick(b,.02,false)
  assert.equal(b.milestone,i+1)
 }
}
const fresh=launch(),timed=launch()
for(const boat of [fresh,timed]){
 stroke(boat,1,boat===timed)
 for(let i=0;i<20;i++)tick(boat,.01,false)
 assert.equal(boat.d,0,'No thrust before the blade enters')
 for(let i=0;i<107;i++)tick(boat,.01,false)
 assert.equal(boat.phase,1)
}
assert(timed.v>fresh.v*1.1)
for(let i=0;i<2100;i++){stroke(fresh,-1);tick(fresh,.01,false)}
assert(fresh.duration>1.4&&fresh.power<.86)
for(let i=0;i<500;i++)tick(fresh,.01,false)
assert.equal(fresh.fatigue,0)
console.log('Delayed catch, timed pull, fatigue and rest passed')
