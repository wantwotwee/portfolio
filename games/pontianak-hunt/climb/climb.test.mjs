import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,hunt,target,frenzy,score,dt} from './climb.mjs'
test('steer across the opening branches, hunt once, and launch off the roof',()=>{
 const g=create(()=>.5)
 for(let i=0;i<360;i++){
  const dest=g.peak<170?280:g.peak<300?155:215
  step(g,Math.max(-1,Math.min(1,(dest-g.x)/45)))
  if(target(g)&&Math.abs(target(g).car.x-g.x)<40)break
 }
 assert.equal(target(g)?.i,4)
 assert.ok(hunt(g));assert.ok(!hunt(g))
 for(let t=0;t<.35;t+=dt)step(g,0)
 assert.equal(g.souls,1);assert.ok(score(g)>=750);assert.ok(g.vy>1000)
 assert.equal(hunt(g),false)
})
test('a fresh twenty-landing streak activates frenzy',()=>{
 const g=create(()=>.5)
 for(let i=1;i<=20;i++){
  const b=g.branches.find(b=>b.i===i)
  Object.assign(g,{camera:b.y-350,x:b.side===1?414:36,y:b.y+.5,vy:-150,hold:0,power:'',timer:0})
  step(g,0)
  assert.equal(g.combo,i)
 }
 assert.ok(frenzy(g))
})
test('idle play ends, a stored revive works only once',()=>{
 const g=create()
 g.revive=true
 for(let i=0;i<12000&&!g.finished;i++)step(g,0)
 assert.ok(!g.revive);assert.ok(g.finished)
})
