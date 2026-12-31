import assert from 'node:assert/strict'
import {advance,haunting,strike,clue} from './haunt.mjs'
for(const hz of [30,60,90]){
 const h=haunting()
 function wait(t){for(let i=0;i<t*hz;i++)advance(h,210,1/hz,true)}
 for(let i=0;i<5;i++){
  wait(1.9)
  assert.equal(h.stage,i%2?'grab':'stare')
  strike(h,false)
  assert.equal(h.stage,i%2?'grab':'stare','ignore camera transition')
  assert.equal(clue(h,true),'')
  wait(.22)
  const part=i%2?"hand":"face"
  assert.equal(clue(h,true),'Tap the '+part+'! · 0/10')
  assert.equal(clue(h,false),'Click or scroll on the '+part+'! · 0/10')
  for(let j=0;j<10;j++){
   strike(h,true)
   assert.equal(h.hits,j+1)
   assert.equal(clue(h,true),j===9?'':'Tap the '+part+'! · '+(j+1)+'/10')
   wait(.32)
  }
  assert.equal(h.stage,'release')
  wait(1.7)
  assert.equal(h.index,i+1)
 }
 for(const index of [0,1]){
  Object.assign(h,haunting(),{index})
  wait(3)
  const before=h.time
  strike(h,false)
  assert.equal(h.hits,0)
  for(let j=0;j<9;j++)strike(h,true)
  strike(h,false)
  assert.equal(h.hits,8)
  assert.equal(h.time,before)
  strike(h,true);strike(h,true)
  wait(.35)
  assert.equal(h.stage,'release')
  Object.assign(h,haunting(),{index})
  wait(10)
  assert.equal(h.stage,'sink','torch cannot save an idle player')
 }
 Object.assign(h,haunting())
 for(const [i,d] of [32,69,108,149,191].entries()){
  h.index=i+1
  advance(h,d,1/hz)
  assert.equal(h.stage,'dive')
  const defend=i%2===0
  for(let n=0;n<hz*5&&h.stage==='dive';n++)advance(h,d,1/hz,defend)
  assert.equal(h.stage,defend?'scatter':'strike')
  for(let n=0;n<hz*1.4;n++)advance(h,d,1/hz)
  assert.equal(h.stage,'quiet')
 }
 assert.equal(h.repelled,3)
}
