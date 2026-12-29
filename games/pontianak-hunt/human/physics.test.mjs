import assert from 'node:assert/strict'
import {create,turns,step,canFlash,headlights,obstacle} from './physics.js'
const dt=1/120
function run(entry,exit,gas=false){
 const car=create()
 while(car.time>0){
  const b=turns[car.turn]
  const sliding=car.s>=b.start-entry&&car.s<b.end-exit
  if(canFlash(car))headlights(car)
  step(car,{dir:sliding?b.dir:0,drift:sliding,gas},dt)
  assert.ok(Math.abs(car.x)<=4.81&&Number.isFinite(car.s))
  assert.ok(car.combo<=5)
 }
 return car
}
const clean=run(5,4)
assert.ok(clean.perfect>=10)
assert.equal(clean.passengers,6)
assert.ok(clean.score>run(16,15).score)
assert.equal(run(25,5).drifts,0)
assert.equal(run(2,37).drifts,0)
const fast=run(5,4,true)
assert.ok(fast.s>clean.s)
// Compare identical initial positions on the sharpest corner, independent of hazard delays.
function tightBend(gas){
 const g=create()
 g.turn=4;g.s=turns[4].start-3;g.hazard=4;g.speed=gas?29:22;g.x=0
 while(g.s<turns[4].end)step(g,{dir:turns[4].dir,gas,drift:true},dt)
 return g.x
}
assert.ok(tightBend(true)>tightBend(false))
const car=create()
for(let n=0;n<120;n++)step(car,{brake:true,dir:0},dt)
assert.ok(car.speed<10)
for(let n=0;n<600;n++)step(car,{dir:-1},dt)
assert.ok(car.off)
const idle=create()
assert.equal(idle.time,90)
for(let i=0;i<10800;i++)step(idle,{dir:0},dt)
assert.ok(idle.time<.0001)
assert.ok(idle.passengers<6)
const braking=create()
while(braking.time>0)step(braking,{dir:0,brake:true},dt)
assert.equal(braking.caught,true)
for(let i=0;i<3;i++){
 for(const hit of [true,false]){
  const g=create()
  g.hazard=i
  const o=obstacle(g)
  g.s=o.s-3.05;g.x=hit?o.x:-o.side*2
  if(i===0){g.crossing=2.5;g.x=hit?0:3}
  step(g,{dir:0},dt)
  assert.equal(g.hits,+hit)
  assert.equal(g.dodges,+!hit)
 }
}
const attack=create()
attack.threat=1
step(attack,{dir:0},dt)
headlights(attack)
assert.equal(attack.repels,0)
while(!canFlash(attack))step(attack,{dir:0},dt)
headlights(attack);headlights(attack)
assert.equal(attack.repels,1)
assert.equal(attack.passengers,6)
console.log('90-second chase, drift timing, traction, obstacles and attack checks passed')
