import * as T from './three.js'
import {center,width,course,markers} from './river.mjs'
export const V=(...v)=>new T.Vector3(...v)
export const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
export const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
export const mat=(color,opts)=>new T.MeshPhongMaterial({color,shininess:24,specular:0x33343b,...opts})
export function add(p,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o
}
const boxGeo=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(1,16,12)
export function box(p,m,x,y,z,w,h,d){const o=add(p,boxGeo,m,x,y,z);o.scale.set(w,h,d);return o}
export function ball(p,m,x,y,z,w,h=w,d=w){const o=add(p,ballGeo,m,x,y,z);o.scale.set(w,h,d);return o}
export function rod(p,m,a,b,r,r2=r,N=10){
 const vec=b.clone().sub(a),o=add(p,new T.CylinderGeometry(r2,r,vec.length(),N),m)
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),vec.normalize());return o
}
export function curve(p,m,pts,r,n=12){
 return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,6,false),m)
}
let seed=309
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function texture(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const fibres=texture(512,(c,w)=>{
 c.fillStyle='#ac7851';c.fillRect(0,0,w,w)
 for(let i=0;i<2600;i++){
  c.strokeStyle=rand()<.58?'#240e0560':'#ffe2b535';c.lineWidth=rand()*2
  const x=rand()*w,y=rand()*w
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rand()*12,y+75,x,y+rand()*290);c.stroke()
 }
})
export const wood=mat(0x966846,{map:fibres,bumpMap:fibres,bumpScale:.022})
export const oak=mat(0xffdfad,{map:fibres,bumpMap:fibres,bumpScale:.015})
const halo=texture(128,c=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 for(const [p,col] of [[0,'#fff'],[.12,'#ffffffa0'],[.35,'#ffffff40'],[1,'#ffffff00']])grad.addColorStop(p,col)
 c.fillStyle=grad;c.fillRect(0,0,128,128)
})
export function glow(p,x,y,z,size,color=0xffad48,opacity=.7){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,depthWrite:false,opacity}))
 sprite.position.set(x,y,z);sprite.scale.setScalar(size);p.add(sprite);return sprite
}
// Combine fixed pieces of one material for each stretch of shoreline.
function batch(g){
 const groups=new Map()
 for(const o of [...g.children]){
  if(!o.isMesh)continue
  o.updateMatrix()
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(o.matrix)
  if(!groups.has(o.material))groups.set(o.material,[])
  groups.get(o.material).push(geo);g.remove(o)
 }
 for(const [m,geos] of groups){
  const out=new T.BufferGeometry()
  for(const attr of ['position','normal','uv']){
   const arr=geos.map(geo=>geo.attributes[attr].array)
   const data=new Float32Array(arr.reduce((n,a)=>n+a.length,0))
   let offset=0
   for(const a of arr){data.set(a,offset);offset+=a.length}
   out.setAttribute(attr,new T.BufferAttribute(data,attr==='uv'?2:3))
  }
  add(g,out,m)
 }
}
export {batch}
export async function environment(scene){
 const load=new T.TextureLoader()
 const [sky,tree]=await Promise.all(['sky.webp','tree.webp'].map(f=>load.loadAsync(f)))
 sky.colorSpace=tree.colorSpace=T.SRGBColorSpace
 const horizon=add(scene,new T.PlaneGeometry(345,148),basic(0xffffff,{map:sky,fog:false}),0,71,-155)
 const haze=texture(256,(c,w)=>{
  const sky=c.createLinearGradient(0,0,0,w)
  sky.addColorStop(0,'#25557800');sky.addColorStop(.77,'#255578f5');sky.addColorStop(1,'#285374')
  c.fillStyle=sky;c.fillRect(0,0,w,w)
 })
 const mist=add(scene,new T.PlaneGeometry(341,46),basic(0xffffff,{map:haze,transparent:true,fog:false}),0,17,-154)
 const leaf=mat(0xffffff,{map:tree,alphaTest:.46,side:T.DoubleSide,emissiveMap:tree,emissive:0xaaaaaa,specular:0x040506})
 const bank=mat(0x152829),bark=mat(0x907b6e,{map:fibres})
 const plane=new T.PlaneGeometry()
 const crown=new T.PlaneGeometry(1,1)
 const uv=crown.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY()*.39)
 const glints=[],sections=[]
 for(let k=-1;k<12;k++){
  const g=group(scene)
  for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    const d=k*21+j*4.2,w=width(d),a=center(d)+s*w,z=-d
    const h=7+rand()*6,x=a+s*(h*.31)
    ball(g,bank,x,-.96,z,4.3,1,4.2)
    for(let i=0;i<3;i++){
     const o=add(g,plane,leaf,x+i*s*2.75,h*.47+i-1.25,z+rand()*2)
     o.scale.set((i===1?-1:1)*h*(1.25+rand()*.24),h+i*2,1)
     o.rotation.y=s*(-.28-rand()*1.19)
     o.rotation.z=s*(.08+rand()*.32)
    }
    const base=V(a+s*1.2,2.25,z)
    const top=V(x,6.4,z+.5)
    rod(g,bark,base,top,.38,.14)
    for(let k=0;k<3;k++){
     const tip=top.clone().add(V((rand()-.5)*3.5,1.5+rand()*2,(rand()-.5)*2))
     rod(g,bark,top,tip,.15,.025)
    }
    for(let l=0;l<8;l++){
     const end=V(a+s*(rand()*3-1.25),-.19,z+(rand()-.5)*5)
     curve(g,bark,[base,base.clone().lerp(end,.5).add(V(-s*.46,.38,0)),end],.06+rand()*.11,6)
    }
    if(j===2||j===4){
     const end=V(a-s*(w-3.8),6+rand()*2,z-3)
     const limb=new T.CatmullRomCurve3([base,V(a,4.2,z),V(a-s*2,5.8,z-1),end])
     for(let k=0;k<10;k++){
      const f=k/10,pt=limb.getPoint(f),next=limb.getPoint(f+.1)
      rod(g,bark,pt,next,.27-.24*f,.25-.24*f)
      if(k>4){
       const tip=pt.clone().add(V(-s*rand()*1.75,rand()+.46,rand()*2-1))
       rod(g,bark,pt,tip,.08,.014)
       const foliage=add(g,crown,leaf,tip.x,tip.y+.09,tip.z)
       foliage.scale.set(3+rand()*3,1.65+rand(),1)
       foliage.rotation.order="YXZ"
       foliage.rotation.set(0,rand()-.5,(rand()-.5)*1.2)
      }
     }
     for(let l=0;l<5;l++){
      const pt=limb.getPoint(.35+rand()*.55),px=pt.x
      rod(g,bark,pt,V(px+.16,pt.y-1-rand()*1.85,pt.z),.017)
     }
    }
    for(let l=0;l<4;l++)glints.push(a-rand()*2*s,.23+rand()*1.9,z+rand()*3)
   }
  }
  batch(g);sections.push([g,k*21])
 }
 const flies=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(glints,3)),
  new T.PointsMaterial({size:.19,color:0xffdb6c,map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(flies)
 const amber=basic(0xffcb72),rope=mat(0xd8ac76),red=mat(0xdb4e18)
 const posts=group(scene)
 for(const [d,x] of markers){
  for(const s of [-1,1]){
   const a=x+center(d)+s*2.2
   rod(posts,wood,V(a,-.1,-d),V(a,.87,-d),.071)
   for(let l=0;l<3;l++)ball(posts,rope,a,.46+l*.055,-d,.084,.044,.084)
   ball(posts,red,a,.06,-d,.23,.17,.23)
   box(posts,amber,a,.78,-d,.15,.26,.15)
   box(posts,wood,a,.93,-d,.24,.055,.24)
   glow(scene,a,.78,-d+.11,2.25)
  }
 }
 const bridge=group(scene,center(course),0,-course-3)
 const steel=mat(0x405769)
 box(bridge,steel,0,2.6,0,46,.39,3)
 for(const y of [3,3.4,3.8])box(bridge,steel,0,y,1.5,46,.06,.06)
 for(let i=-22;i<=22;i++){
  box(bridge,steel,i,3.3,1.5,.052,1.1,.052)
  if(i%2===0){box(bridge,amber,i,3.3,1.55,.066,.72,.07);glow(bridge,i,3.3,1.65,1.7)}
  if(Math.abs(i)===6||Math.abs(i)===13||Math.abs(i)===20)box(bridge,steel,i,1,0,.56,3,2.3)
 }
 for(const i of [4,10])box(bridge,steel,i,4.2,1, .11,3,.11)
 for(const s of [-1,1])box(bridge,steel,7+s*1.9,5.54,0,4,.12,4).rotation.z=-s*.18
 batch(bridge);batch(posts)
 return t=>{
  for(const [g,d] of sections)g.visible=d+scene.userData.z>-32&&d+scene.userData.z<88
  mist.position.z=-154+scene.userData.z
  horizon.position.z=-155+scene.userData.z
  flies.position.set(.2*Math.sin(t),Math.sin(t*2)*.12,Math.sin(t*.6)*.3)
  flies.material.opacity=.8+.2*Math.sin(t*3)
 }
}

export function landmarks(scene){
 const net=mat(0xc3af88),float=mat(0xfe5d1c),house=mat(0x80919b)
 const dark=basic(0x0b2238),light=basic(0xffda86)
 for(const [d,s] of [[14,-1],[45,1],[83,-1],[134,1],[172,-1]]){
  const g=group(scene,center(d)+s*width(d),0,-d)
  const a=V(s*.9,1.55,-1),b=V(-s*3.7,.07,1.1)
  rod(g,oak,a,b,.235,.11,14)
  const top=k=>a.clone().lerp(b,.24+k*.71).add(V(0,.14,.12))
  const bottom=k=>top(k).add(V(-s*.23,-.65-.53*Math.sin(k*Math.PI),.52))
  for(let i=0;i<=23;i++){
   const k=i/23
   rod(g,net,top(k),bottom(k),.009,.009,4)
   if(i%5===0)ball(g,float,...top(k).toArray(),.088)
   if(i>0)for(let j=0;j<8;j++){
    const point=v=>top(v).lerp(bottom(v),j/8)
    rod(g,net,point(k-1/23),point(k),.009,.009,4)
   }
  }
  batch(g)
 }
 const flats=group(scene,center(course),0,-course-21)
 for(let i=-3;i<=3;i++){
  const h=9+rand()*7,x=i*7
  box(flats,house,x,h*.5,0,6.4,h,4)
  box(flats,house,x,h+.3,0,3.6,.65,2)
  for(let j=1;j<h-1;j+=1.07){
   box(flats,house,x,j-.34,2.01,6.45,.1,.22)
   for(let l=0;l<7;l++)box(flats,rand()<.23?light:dark,x-2.55+l*.84,j,2.025,.55,.44,.03)
  }
 }
 batch(flats)
}
