import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,tick,dash,dashDistance,sees,ray,score} from './model.mjs'
const game=(n=0)=>create(n,()=>.5)
function walk(g,n,x,z){for(let i=0;i<n;i++)tick(g,1/60,x,z)}
test('dash locks heading, collects loot, recharges and reuses the last heading',()=>{
 for(const hz of [30,60,120]){
  const g=game()
  assert(dash(g,1,0))
  walk(g,8,-1,0)
  assert.equal(dash(g,-1,0),false)
  for(let i=0;i<hz;i++)tick(g,1/hz,0,0)
  assert.ok(Math.abs(g.player.x-1-dashDistance)<1e-6)
  assert.equal(g.money,50)
  tick(g,.5,0,0)
  assert(dash(g))
  tick(g,.26,0,0)
  assert.ok(g.player.x>4.5&&g.dash.stopped)
 }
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
test('dash stops at cover and guards and still raises suspicion',()=>{
 const g=game()
 g.player.x=3.5
 dash(g,0,-1);tick(g,.3,0,0)
 assert(g.dash.stopped&&g.player.z>=9.565)
 const h=game(),n=h.guards[0]
 n.x=2.6;n.z=11;n.a=-Math.PI/2;n.wait=1
 dash(h,1,0);tick(h,.3,0,0)
 assert(h.dash.stopped&&h.player.x<n.x-.46&&h.alert>0)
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
   g.alert=0;tick(g,.05,0,0)
   for(const n of g.guards)assert.ok(!g.blocks.some(b=>Math.abs(n.x-b.x)<b.w/2+.38&&Math.abs(n.z-b.z)<b.d/2+.38))
  }
 }
})
test('all stages can be cleared using dash and map loot alone',()=>{
 const routes=['RullUuuuUrrrR','RurrRrruUrrurUlllLlldr','rlUruuRurulUlurUdrdrRrdrruDuruRd']
 for(const [level,route] of routes.entries()){
  const g=game(level)
  for(const key of route){
   const cmd=key.toLowerCase(),x=(cmd==='r')-(cmd==='l'),z=(cmd==='d')-(cmd==='u')
   if(cmd!==key)assert(dash(g,x,z))
   walk(g,24,x,z)
  }
  assert.equal(g.result,'Heist complete')
  assert.equal(g.money,g.loot.filter(o=>o.taken).reduce((s,o)=>s+o.value,0))
  assert.ok(score(g)>g.money)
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
