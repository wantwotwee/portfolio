// Combine fixed meshes by material, so detailed sets don't cost one draw per prop.
import * as T from './three.js'
export function bake(root){
 root.updateMatrixWorld(true)
 const inverse=root.matrixWorld.clone().invert()
 const buckets=new Map(),built=[]
 root.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  const key=o.material
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(o)
 })
 for(const [mat,parts] of buckets){
  if(parts.length<2)continue
  const count=parts.reduce((sum,o)=>sum+(o.geometry.index?.count??o.geometry.attributes.position.count),0)
  const geo=new T.BufferGeometry()
  for(const [name,n] of [['position',3],['normal',3],['uv',2]])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(count*n),n))
  let off=0
  for(const o of parts){
   const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   src.applyMatrix4(o.matrixWorld).applyMatrix4(inverse)
   for(const k of ['position','normal','uv'])geo.attributes[k].array.set(src.attributes[k].array,off*src.attributes[k].itemSize)
   off+=src.attributes.position.count;src.dispose();o.removeFromParent()
  }
  const out=new T.Mesh(geo,mat)
  out.castShadow=parts.some(o=>o.castShadow);out.receiveShadow=parts.some(o=>o.receiveShadow)
  root.add(out);built.push(geo)
 }
 return ()=>built.forEach(geo=>geo.dispose())
}
export function furnishings(api){
 const {box,ball,cyl,mesh,group,glow}=api
 const brass=0xc39855,walnut=0x604835,iron=0x474e56,paper=0xede4cc,board=0x918a7d,card=0xb59470
 const shade=new T.CylinderGeometry(.31,.5,1,16)
 const roof=new T.CylinderGeometry(.12,1.53,.61,24)
 const bulb=0xffd586
 function decorate(p,b,l){
  const {kind,w,d}=b
  const wide=w>d
  if(['partition','cabinet','screen'].includes(kind)){
   if(!wide)p.rotation.y=Math.PI/2
   const len=Math.max(w,d),depth=Math.min(w,d),height=kind==='partition'?(l===1?1.22:1.06):.91
   const trim=l?iron:walnut
   box(p,0,height/2,0,len,height,depth,l?board:walnut)
   if(kind==='partition'){
    for(const s of [-1,1])box(p,s*(len/2-.046),height*.51,0,.092,height*1.05,depth+.067,trim)
    if(!l)for(let x=.16;x<len-.05;x+=.16)box(p,x-len*.5,.57,depth*.5,.031,.98,.042,0x9d7546)
    if(l===1)for(const x of [-.24,.15])box(p,x,.88,depth/2+.009,.21,.24,.013,x<0?paper:0xdda958).rotation.z=x
    box(p,0,.085,0,len,.17,depth+.038,trim)
   }else{
    const n=Math.ceil(len/.78)
    for(let i=0;i<n;i++){
     const x=len*((i+.5)/n-.5)
     for(const s of [-1,1])for(const y of [.27,.66]){
      box(p,x,y,s*depth*.5,len/n-.032,.36,.043,l?0x81888a:walnut)
      box(p,x,y+.08,s*(depth*.5+.036),.22,.037,.05,brass)
     }
    }
   }
   box(p,0,height+.03,0,len+.022,.066,depth+.065,trim)
   if(kind==='screen'){
    box(p,0,1.36,0,1.6,.88,.16,iron)
    box(p,0,1.36,-.086,1.48,.76,.02,0x142e38,true)
   }
  }else if(kind==='cartons'){
   box(p,0,.34,0,.85,.68,.81,card)
   box(p,0,.94,-.07,.71,.52,.61,card).rotation.y=.19
   box(p,-.09,.43,.413,.31,.19,.012,paper)
   for(let i=0;i<12;i++)box(p,-.19+i*.016,.44,.423,.004+i%4*.002,.087,.006,iron)
  }else if(kind==='bed'){
   box(p,0,.24,0,w,.42,d,walnut)
   box(p,0,.53,0,w,.21,d,paper)
   box(p,-.23,.67,0,w*.76,.1,d+.03,0x27ad99)
   for(const x of [.37,.45])box(p,x,.724,0,.022,.01,d,brass)
   ball(p,.73,.72,0,.59,.25,.86,paper)
  }else if(kind==='arcade'){
   for(let i=-1;i<=1;i++){
    const x=i*.78,color=[0xff445b,0x42ccfd,0xffc452][i+1]
    box(p,x,.77,0,.74,1.54,.72,iron)
    box(p,x,1.15,.368,.59,.46,.034,0x15334b,true)
    for(let j=0;j<9;j++)box(p,x+(j%3-1)*.116,1.14+Math.floor(j/3)*.09,.39,.064,.05,.01,color,true)
    box(p,x,1.49,.38,.65,.12,.04,color,true)
    box(p,x,.84,.44,.69,.09,.26,0x171821)
    ball(p,x-.16,.939,.465,.076,.12,.076,color,true)
   }
  }else if(kind==='shelf'){
   for(let j=0;j<4;j++){
    const z=(j-1.5)*.72
    for(const k of [-1,1])box(p,k*.68,.53,z,.034,.95,.68,walnut)
    box(p,0,.54,z,.68,.94,.05,walnut)
   }
  }else if(kind==='desk'){
   box(p,-1.15,.43,0,.49,.78,1.25,iron)
   for(const y of [.31,.63])box(p,-1.15,y,.65,.25,.035,.043,brass)
   for(let i=0;i<4;i++)box(p,.93,.934+i*.04,-.35,.53,.034,.46,i%2?paper:0x324661).rotation.y=.08*i
   cyl(p,.12,1.01,-.39,.17,.22,.17,paper)
   cyl(p,.12,1.125,-.39,.14,.012,.14,walnut)
   box(p,-.56,.54,.67,.62,.12,.46,0x26354a)
   box(p,-.56,.88,.775,.61,.68,.1,0x26354a).rotation.x=.12
   cyl(p,-.56,.28,.67,.1,.56,.1,iron)
  }else if(kind==='table'){
   cyl(p,-.6,.95,.4,.28,.08,.28,brass)
   cyl(p,-.6,1.2,.4,.055,.53,.055,brass)
   mesh(p,shade,-.6,1.51,.4,1,.36,1,bulb,true)
   cyl(p,-.6,1.696,.4,.308,.018,.308,brass)
   cyl(p,-.6,1.707,.4,.26,.019,.26,0xfff2ba,true)
   cyl(p,-.6,1.34,.4,.51,.028,.51,brass)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    const rib=box(p,-.6+.2*Math.sin(a),1.51,.4+.2*Math.cos(a),.012,.36,.012,brass)
    rib.rotation.set(-.25*Math.cos(a),0,.25*Math.sin(a))
   }
   glow(p,-.6,1.58,.4,1.36,0xffcb65)
  }else if(kind==='shop'){
   for(const s of [-1,1])cyl(p,1.36*s,1.29,-.72,.075,1.65,.075,brass)
   for(let i=-5;i<=5;i++){
    const x=i*.26
    box(p,x,2,-.56,.26,.125,.75,i%2?0x9b2632:paper).rotation.x=.21
    ball(p,x,1.88,-.18,.08,.08,.08,bulb,true)
   }
  }
 }
 function carousel(scene,b){
  const p=group(scene,b.x,0,b.z)
  for(const [y,r,h,col] of [[.14,3,.28,walnut],[.31,2.97,.09,brass],[.38,2.8,.08,0x80202a],[1.08,.57,1.45,brass],[1.83,3,.2,0x912b33],[2.44,.16,.5,brass]])cyl(p,0,y,0,r,h,r,col)
  mesh(p,roof,0,2.19,0,1,1,1,paper)
  // Alternating fabric panels on the sloping canopy.
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   const stripe=group(p);stripe.rotation.y=a
   const cloth=box(stripe,0,2.228,.8,.235,.035,1.5,0x982534)
   cloth.rotation.x=.41
  }
  ball(p,0,2.78,0,.26,.26,.26,bulb,true)
  for(let i=0;i<36;i++){
   const pole=group(p);pole.rotation.y=i*Math.PI/18
   ball(pole,0,1.82,1.505,.081,.081,.081,bulb,true)
   if(i%6)continue
   cyl(pole,0,1.1,1.06,.052,1.42,.052,brass)
   ball(pole,0,.92,1.06,.64,.32,.24,paper)
   ball(pole,.23,1.1,1.06,.19,.43,.18,paper).rotation.z=-.42
   ball(pole,.35,1.26,1.06,.31,.16,.15,paper)
   box(pole,0,1.05,1.06,.26,.095,.265,0x9c2930)
   for(const k of [-1,1])cyl(pole,.2*k,.74,1.06,.082,.36,.08,paper).rotation.z=.37*k
   glow(pole,0,1.8,1.5,.7,0xffab3b)
  }
  return p
 }
 return {decorate,carousel}
}
