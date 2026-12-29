const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const scope={matchMedia:()=>({matches:false}),window:{addEventListener(){}}}
for(const file of ['game.js','approach.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),scope)
const isGhost=vm.runInNewContext("isSpirit",scope)
for(let i=0;i<1000;i++){
 const deck=scope.night()
 assert.equal(deck.length,30)
 assert.equal(new Set(deck).size,30)
 assert.equal(deck.filter(isGhost).length,10)
 for(const [stage,start,end,seconds] of [[0,0,8,6],[1,8,18,4.5],[2,18,30,3.5]]){
  const ghosts=deck.slice(start,end).filter(isGhost).length
  assert(ghosts>=2&&ghosts<=5)
  const plan=scope.journey(stage)
  assert.equal(plan.limit,seconds)
  const at=p=>scope.position(plan,p*seconds)
  assert.equal(at(.38).clear,0)
  assert(at(.8).clear>.8&&at(.8).mist<.2)
  assert.equal(at(1).clear,1)
  let last=at(0)
  for(let n=1;n<=20;n++){
   const next=at(n/20)
   assert(next.height>last.height&&next.ground>last.ground&&next.clear>=last.clear)
   last=next
  }
 }
}
console.log('Passed 1,000 nights and three approach speeds')
vm.runInNewContext(fs.readFileSync('rush.js','utf8'),scope)
const cycle=vm.runInNewContext('hold+recovery',scope)
for(let i=0;i<1000;i++){
 const deck=scope.night(),street=scope.schedule(deck)
 assert.deepEqual(street.map(v=>v.id),deck)
 street.forEach((v,j)=>{
  assert(Math.abs(v.at-v.start-v.walk.limit)<.001)
  if(j)assert(v.at-street[j-1].at>cycle+.3)
  if(j>=2)assert(v.start>=street[j-2].at)
 })
}
console.log('Passed 1,000 continuous schedules with room to re-close')
// Exercise the actual close action with a distant target and a second visitor.
vm.runInNewContext(`
const mockFrame={animate:()=>({finished:Promise.resolve()}),remove(){}}
document={body:{classList:{add(){}}},getElementById:()=>({})}
stats=slam=note=lightning=()=>{}
button={}
function attempt(id,time){
 street=[{id,frame:mockFrame,at:6,walk:{}},{id:0,start:2,at:8,walk:{}}]
 phase='guess';nowAt=time;readyAt=score=round=errors=0;lives=3;streak=2
 shut();shut()
 return [round,score,streak,lives,errors]
}
`,scope)
for(const time of [0,2.5,5.99]){
 assert.deepEqual([...scope.attempt(4,time)],[1,150,3,3,0])
 assert.deepEqual([...scope.attempt(0,time)],[1,-50,0,3,1])
}
console.log('Passed early, middle and last-second closes with duplicate input')
