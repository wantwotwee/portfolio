import test from 'node:test'
import assert from 'node:assert/strict'
import {create,dt,fire,reload,enemy,bell,tick,turn,eye,head} from './combat.mjs'
const step=(g,t,input={})=>{for(let i=0;i<Math.round(t/dt);i++)tick(g,input)}
const setup=()=>{const g=create(()=>.5);g.next=Infinity;return g}
test('walking and sprint respect speed, strafe and carts',()=>{
 const a=setup(),b=setup(),c=setup()
 step(a,1,{forward:1});step(b,1,{forward:1,right:1});step(c,1,{forward:1,run:true})
 assert.ok(a.z>3.5&&c.z>a.z)
 assert.ok(Math.abs(Math.hypot(b.x,b.z)-a.z)<.001)
 a.x=a.props[0].x;step(a,1,{forward:1});assert.ok(a.z<5.6)
})
test('first attack follows empty opening, hit travels and seals only once',()=>{
 const g=create(()=>.5);step(g,.4,{forward:1});assert.equal(g.enemies.length,0)
 step(g,.32,{forward:1});assert.equal(g.enemies.length,1)
 assert.ok(fire(g));assert.ok(!fire(g));step(g,.1);assert.equal(g.kills,0)
 step(g,.2);assert.equal(g.kills,1);assert.equal(g.hits,1)
})
test('hop changes head height, body strike staggers, high aim banishes',()=>{
 const g=setup(),e=enemy(g,0,8)
 step(g,.81)
 assert.ok(head(e)>2)
 g.pitch=0;fire(g);step(g,.18)
 assert.ok(e.stun>0&&e.hp===1)
 step(g,.32);g.pitch=Math.atan((head(e)-eye)/e.z);fire(g);step(g,.2)
 assert.equal(g.kills,1)
})
test('a cart shields a low body hit',()=>{
 const g=setup();g.x=g.props[0].x;enemy(g,g.x,9);g.pitch=-.11;fire(g);step(g,.25)
 assert.equal(g.hits,0);assert.equal(g.shots.length,0)
})
test('turn, rear target, freeze and finite reload',()=>{
 const g=setup(),e=enemy(g,0,-7);bell(g);turn(g);step(g,.25)
 assert.ok(Math.abs(Math.abs(g.yaw)-Math.PI)<.01)
 assert.equal(g.charge,0);assert.equal(e.wait,.55)
 fire(g);step(g,.2);assert.equal(g.charge,1)
 reload(g);assert.ok(!fire(g));step(g,1.22);assert.equal(g.ammo,10)
 step(g,3.3,{fire:true});assert.equal(g.ammo,0);assert.ok(g.reload>0)
})
test('contact ends the run, further input cannot change distance',()=>{
 const g=setup();enemy(g,0,3);step(g,4);assert.equal(g.result,'Caught')
 step(g,2,{forward:1});assert.equal(g.peak,0)
})
test('three seals break the gate guardian and allow escape',()=>{
 const g=setup();g.z=480;step(g,.05);bell(g)
 const e=g.enemies[0];assert.equal(e.hp,3)
 g.pitch=Math.atan((head(e)-eye)/15)
 for(let i=0;i<3;i++){fire(g);step(g,.4);assert.equal(e.hp,2-i)}
 assert.ok(g.cleared);step(g,6,{forward:1});assert.equal(g.result,'Escaped')
})
test('landing compresses the legs, bell holds the pose, then the next hop lifts off',()=>{
 const g=setup(),e=enemy(g,0,9),standing=head(e)
 step(g,1.15)
 assert.equal(e.y,0)
 const compressed=head(e)
 assert.ok(compressed<standing-.06)
 bell(g);step(g,.5)
 assert.equal(head(e),compressed)
 g.bell=0;step(g,.5)
 assert.ok(e.y>0&&head(e)>standing)
})
test('a flank approach turns the body over time and keeps its heading when frozen',()=>{
 const g=setup(),e=enemy(g,0,5)
 g.x=3;step(g,dt)
 assert.ok(e.facing>0&&e.facing<.1)
 step(g,.3);assert.ok(Math.abs(e.facing-Math.atan2(3,5))<.001)
 bell(g);g.x=-3;const yaw=e.facing;step(g,.2)
 assert.equal(e.facing,yaw)
})
test('each district has its own obstacles, a clear centre lane and solid cover',()=>{
 const types=new Set()
 for(const prop of create(()=>.5).props){
  assert.ok(Math.abs(prop.x)>prop.w/2+.32)
  if(types.has(prop.type))continue
  types.add(prop.type)
  const g=setup()
  g.props=[prop];g.x=prop.x;g.z=prop.z-3
  g.pitch=Math.atan((prop.h*.6-eye)/3)
  fire(g);step(g,.1)
  assert.equal(g.shots.length,0,prop.type)
  step(g,1,{forward:1})
  assert.ok(g.z<=prop.z-prop.d/2-.279,prop.type)
 }
 assert.equal(types.size,7)
})
