import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,tick,pocket,sees,ray,score} from './model.mjs'
const game=(n=0)=>create(n,()=>.5)
function walk(g,n,x,z,hold=false){for(let i=0;i<n;i++)tick(g,1/60,x,z,hold)}
test('complete the house via floor loot and a timed rear approach',()=>{
 const g=game()
 walk(g,171,0,-1)
 walk(g,90,1,0,true)
 assert.equal(g.result,'Heist complete')
 assert.equal(g.pockets,1);assert.equal(g.money,550)
 assert.ok(score(g)>g.money)
 const points=score(g);walk(g,60,1,0,true);assert.equal(score(g),points)
})
test('walls and furniture block patrol sight even on axis-aligned rays',()=>{
 const g=game(),n=g.guards[0]
 n.x=3.5;n.z=2;n.a=0
 g.player.x=3.5;g.player.z=5
 assert.equal(sees(g,n),false)
 assert.ok(Math.abs(ray(g,n,0,1,5)-.7)<.001)
 n.x=g.player.x=1
 assert.ok(sees(g,n))
 assert.equal(ray(g,n,0,1,5),5)
})
test('a turn interrupts a lift and cats cannot be robbed',()=>{
 const g=game(),[n,c]=g.guards
 n.x=2;n.turn=.2;g.player.x=1;g.player.z=1
 assert.ok(pocket(g,n))
 walk(g,24,0,0,true)
 assert.equal(g.money,0);assert.equal(g.steal,0);assert.ok(g.alert>0)
 assert.equal(pocket(g,{...n,a:Math.PI/2,cat:c.cat}),false)
})
test('table loot can be reached without entering furniture',()=>{
 const g=game();g.player.x=4;walk(g,50,0,-1)
 assert.equal(g.money,150);assert.ok(g.player.z>9.55)
})
test('capture and time limit end a run',()=>{
 const g=game();g.player.x=3;g.player.z=1
 walk(g,65,0,0)
 assert.equal(g.result,'Spotted!')
 const h=game();h.time=h.limit-.01;walk(h,1,0,0)
 assert.equal(h.result,'Time’s up')
})
test('three distinct stages with unique starts, walkable routes and enough loot',()=>{
 for(let i=0;i<3;i++){
  const g=game(i)
  assert.equal(new Set(g.guards.map(n=>n.x+','+n.z)).size,g.guards.length)
  assert.ok(g.loot.reduce((v,o)=>v+o.value,0)>g.target)
  for(let k=0;k<900;k++){
   g.alert=0;tick(g,.05,0,0,false)
   for(const n of g.guards)assert.ok(!g.blocks.some(b=>Math.abs(n.x-b.x)<b.w/2+.38&&Math.abs(n.z-b.z)<b.d/2+.38))
  }
 }
})
test('both larger maps are beatable with movement and timed steals',()=>{
 for(const [level,route] of [[1,'rurrrrrruu.lulluuur'],[2,'uuurruurrululuururddr']]){
  const g=game(level)
  for(const cmd of route)walk(g,24,(cmd==='r')-(cmd==='l'),(cmd==='d')-(cmd==='u'),true)
  assert.equal(g.result,'Heist complete')
  assert.ok(g.money>=g.target)
 }
})
test('all valuables can be collected from the entrance without crossing cover',()=>{
 for(let i=0;i<3;i++){
  const g=game(i),q=[[1,g.h-1]],visited=new Set(),remaining=new Set(g.loot)
  for(let j=0;j<q.length;j++){
   const [x,z]=q[j],key=x+','+z
   if(visited.has(key)||x<.38||z<.38||x>g.w-.38||z>g.h-.38)continue
   visited.add(key)
   if(g.blocks.some(b=>Math.abs(b.x-x)<b.w/2+.29&&Math.abs(b.z-z)<b.d/2+.29))continue
   for(const o of remaining)if(Math.hypot(o.x-x,o.z-z)<=(o.height?.98:.73))remaining.delete(o)
   for(const d of [-.125,.125])q.push([x+d,z],[x,z+d])
  }
  assert.deepEqual([...remaining],[],g.name)
 }
})
