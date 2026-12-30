import assert from 'node:assert/strict'
import {advance,haunting} from './haunt.mjs'
for(const hz of [30,60,90]){
 const h=haunting()
 function wait(t,lit=false){for(let i=0;i<t*hz;i++)advance(h,210,1/hz,lit,null)}
 for(let i=0;i<5;i++){
  wait(2)
  if(i%2){
   assert.equal(h.stage,'grab')
   advance(h,210,.01,false,h.side)
   assert.equal(h.pulls,0)
   for(let j=0;j<2;j++)advance(h,210,.01,false,-h.side)
   assert.equal(h.stage,'release')
   wait(1.8)
  }else{
   assert.equal(h.stage,'stare')
   wait(2,true)
   assert.equal(h.stage,'release')
   wait(1.7)
  }
  assert.equal(h.index,i+1)
 }
 wait(10)
 assert.equal(h.stage,'quiet')
 Object.assign(h,haunting())
 wait(9)
 assert.equal(h.stage,'grab')
 wait(7)
 assert.equal(h.stage,'sink')
}
console.log('Encounter sequence, torch, counterstrokes and capsize passed')
for(const hz of [30,60,90]){
 const h=haunting()
 for(const [i,d] of [32,69,108,149,191].entries()){
  h.index=i+1
  advance(h,d,1/hz,false,null)
  assert.equal(h.stage,'dive')
  const defend=i%2===0
  for(let n=0;n<hz*5&&h.stage==='dive';n++)advance(h,d,1/hz,false,null,defend)
  assert.equal(h.stage,defend?'scatter':'strike')
  for(let n=0;n<hz*1.4;n++)advance(h,d,1/hz,false,null)
  assert.equal(h.stage,'quiet')
 }
 assert.equal(h.repelled,3)
}
console.log('All five bat flights, hits and misses passed')
