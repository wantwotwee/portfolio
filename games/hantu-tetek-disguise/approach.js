const stageSeconds=[3,2.25,1.75]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let plan
function smooth(x){
 x=Math.max(0,Math.min(1,x))
 return x*x*(3-2*x)
}
// Each layer of vapour passes in front of every visitor, regardless of identity.
function journey(stage){
 return {stage,limit:stageSeconds[stage],bend:Math.random()*2-1,seed:Math.random()*6,
  bank:.43+Math.random()*.18,foot:-1}
}
function position(plan,t){
 const p=Math.min(1,t/plan.limit)
 const depth=(.4*p+.6*p*p)
 const clear=smooth((p-.39-plan.stage*.016)/.47)
 const mist=Math.exp(-(((p-plan.bank)/.14)**2))
 return {p,depth,clear,mist,height:10+54*depth,ground:54+19*depth}
}
function beginWalk(id,stage){
 plan=journey(stage)
 sprite('person',id)
 plan.rig=rig(id)
 $('walker').style.visibility='visible'
 $('person').style.scale=Math.random()<.5?'1 1':'-1 1'
 approach(0)
}
function approach(t,walk=plan,frame=$('walker'),lane=0,front=true){
 const {p,depth,clear,mist,height,ground}=position(walk,t)
 const pace=2*(2.12+walk.stage*.13)
 const step=t*pace
 if(front&&phase==='guess'&&Math.floor(step)!==walk.foot){
  walk.foot=Math.floor(step)
  rustle(.18,.025+.12*depth,0,980)
  note(103,47,.16,.025+.105*depth)
 }
 const x=50+1.5*(1-p)+walk.bend*Math.sin(p*Math.PI)*1.25
 const coat=smooth((p-.15)/.45)

 frame.style.left=x+lane*(3+6*p)+'%'
 frame.style.bottom=100-ground+'%'
 frame.style.height=height+'%'
 frame.style.opacity=.85+.15*coat
 const actor=frame.firstElementChild
 const travel=Math.min(3.2,950*(.4+1.2*p)/(walk.limit*pace*height))
 drawStep(walk.rig,step,travel,reduced.matches)
 actor.style.filter='brightness('+(clear*.96)+') saturate('+clear+') blur('+(1-clear)*1.25+'px)'
 if(!front)return
 $('haze').style.opacity=.13+.28*(1-clear)+.44*mist
 $('fog').style.opacity=.14+.24*(1-clear)+.46*mist
 $('mist').style.opacity=.14+.42*(1-clear)+.3*mist
}
window.addEventListener('keydown',e=>{
 if(e.code!=='Space'||phase!=='guess'||document.activeElement===$('sound'))return
 e.preventDefault()
 if(!e.repeat)shut()
})
