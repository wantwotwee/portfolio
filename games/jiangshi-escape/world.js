import {spirits} from './spirit.js'
import * as T from './three.js'
import {clamp,eye,length,district} from './combat.mjs'
const PI=Math.PI,plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
const textures={}
function canvasMap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function radial(color,falloff){
 return canvasMap(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,color);grad.addColorStop(.45,falloff);grad.addColorStop(1,'transparent')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
}
export async function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.045,160)
 scene.fog=new T.FogExp2(0x607e9e,.044)
 scene.background=scene.fog.color
 const loader=new T.TextureLoader()
 await Promise.all(['walker','hungry','elder','sky','doors','windows','stone','roof','right','moon'].map(async name=>{
  const map=await loader.loadAsync(name+'.webp');map.colorSpace=T.SRGBColorSpace
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  textures[name]=map
 }))
 const tex=textures
 tex.stone.wrapS=tex.stone.wrapT=tex.roof.wrapS=tex.roof.wrapT=T.RepeatWrapping
 tex.glow=radial('#ff9e58','#ff602834')
 tex.ash=radial('#fffbd1','#ffa217a0')
 tex.shade=radial('#000716','#00071799')
 tex.mist=radial('#a7c8e8b0','#adccee35')
 tex.seal=canvasMap(100,305,(a,w,h)=>{
  a.fillStyle='#f9b43c';a.fillRect(0,0,w,h)
  a.drawImage(tex.right.image,86,47,93,158,3,3,94,212)
  a.fillStyle='#95230d';a.font='bold 64px serif';a.fillText('敕',18,276)
  a.strokeStyle='#b63b14';a.lineWidth=4;a.strokeRect(5,5,90,295)
 })
 tex.silk=canvasMap(128,128,a=>{
  const grad=a.createLinearGradient(0,0,0,128)
  for(const [n,v] of [[0,'#7c130b'],[.28,'#ff5734'],[.63,'#ffaf51'],[1,'#961407']])grad.addColorStop(n,v)
  a.fillStyle=grad;a.fillRect(0,0,128,128)
  for(let j=0;j<128;j+=5){a.fillStyle='#70200d59';a.fillRect(0,j,128,1)}
  for(let j=0;j<128;j+=32){a.fillStyle='#5c150c66';a.fillRect(j,0,2,128)}
 })
 tex.pale=radial('#b0deff','#71b9ff36')
 // Weathered vermilion, metal studs and gold lettering for the temple approach.
 tex.lacquer=canvasMap(256,256,(c,w,h)=>{
  c.fillStyle='#ffede0';c.fillRect(0,0,w,h)
  for(let i=1;i<5200;i++){
   c.fillStyle=i%2?'#38151312':'#fff9d612'
   c.fillRect((i*13.23)%w,(i*i*1.71)%h,1+Math.sin(i),6+5*Math.cos(i))
  }
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#180916a4');grad.addColorStop(.36,'#220a1200');grad.addColorStop(1,'#170d21a2')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 })
 tex.plaque=canvasMap(512,224,(c,w,h)=>{
  c.fillStyle='#17212c';c.fillRect(0,0,w,h);c.strokeStyle='#c0904d'
  for(const d of [6,14])c.strokeRect(d,d,w-d*2,h-d*2)
  c.fillStyle='#ffda8e';c.textAlign='center';c.font='bold 126px serif'
  c.fillText('鎮邪門',256,158)
 })
 const mats=new Map()
 function mat(color,map,lit=false){
  const key=color+':'+map+':'+lit
  if(!mats.has(key)){
   const opts={color,map:tex[map]||null,side:T.DoubleSide}
   mats.set(key,lit?new T.MeshLambertMaterial(opts):new T.MeshBasicMaterial(opts))
  }
  return mats.get(key)
 }
 function place(parent,geo,m,x,y,z,w=1,h=1,d=1){
  const obj=new T.Mesh(geo,m);obj.position.set(x,y,-z);obj.scale.set(w,h,d);parent.add(obj);return obj
 }
 function box(parent,x,y,z,w,h,d,color,map){
  return place(parent,cube,mat(color,map,true),x,y,z,w,h,d)
 }
 function sprite(parent,map,x,y,z,w,h,opacity=1,add=false){
  const m=new T.SpriteMaterial({map:tex[map],transparent:true,depthWrite:false,opacity})
  if(add)m.blending=T.AdditiveBlending
  const s=new T.Sprite(m);s.position.set(x,y,-z);s.scale.set(w,h,1);parent.add(s);return s
 }
 const light=new T.DirectionalLight(0xb6d9ff,1.55);light.position.set(4,8,-5)
 scene.add(light,new T.HemisphereLight(0xc6dbff,0x977b91,1.32))
 // Direction-based sky with a fixed moon and a halo that fades into the street fog.
 const sky=new T.Mesh(new T.SphereGeometry(114,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{cloud:{value:tex.sky},luna:{value:tex.moon}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D cloud,luna; varying vec3 dir;
   void main(){
    vec3 v=normalize(dir);
    vec2 uv=vec2(atan(v.x,-v.z)/6.283185+.5,clamp(v.y*.94+.12,0.,1.));
    float r=distance(v,normalize(vec3(.127,.354,-1.)));
    vec3 fog=vec3(.117,.208,.343);
    vec3 col=mix(fog,texture2D(cloud,uv).rgb*1.52,smoothstep(.001,.29,v.y));
    col+=vec3(.25,.37,.59)*exp(-r*7.);
    vec2 lunar=(v.xy-normalize(vec3(.127,.354,-1.)).xy)*5.8+.5;
    col=mix(col,texture2D(luna,lunar).rgb,1.-smoothstep(.073,.079,r));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`}))
 scene.add(sky)
 const floor=new T.Mesh(plane,new T.ShaderMaterial({
  uniforms:{stone:{value:tex.stone},mistColor:{value:scene.fog.color}},
  vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
  fragmentShader:`uniform sampler2D stone; uniform vec3 mistColor; varying vec3 pos;
  void main(){
   vec2 uv=pos.xz/3.75;
   vec3 rock=texture2D(stone,uv).rgb;
   float ripple=texture2D(stone,uv*2.43).r;
   vec3 view=normalize(pos-cameraPosition);
   float range=length(pos-cameraPosition);
   float shine=pow(max(0.,dot(view,normalize(vec3(.127,-.354,-1.)))),32.);
   vec3 col=rock*vec3(.39,.46,.57)+shine*(rock.r+ripple*.38)*vec3(.48,.65,.86);
   float along=mod(pos.z+5.,10.)-5.;
   float side=abs(pos.x)-3.4;
   float reflected=exp(-side*side*2.-along*along*.14);
   float lantern=smoothstep(195.,205.,-pos.z)*(1.-smoothstep(295.,305.,-pos.z));
   float cold=smoothstep(295.,305.,-pos.z)*(1.-smoothstep(395.,405.,-pos.z));
   col+=mix(vec3(.95,.29,.06),vec3(.23,.46,.65),cold)*(rock.r+ripple*.48)*(reflected+lantern*.48*exp(-along*along*.22));
   col*=mix(vec3(1.),vec3(.72,1.09,1.16),cold);
   col*=1.-.75*smoothstep(3.35,5.,abs(pos.x));
   col=mix(col,mistColor,1.-exp(-.0025*range*range));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`}))
 floor.position.set(0,0,-250);floor.rotation.x=-PI/2;floor.scale.set(34,600,1);scene.add(floor)
 // Bake the static geometry of one street section into one draw per material.
 function batch(parent){
  const sets=new Map()
  for(const child of [...parent.children]){
   if(!child.isMesh)continue
   child.updateMatrix()
   if(!sets.has(child.material))sets.set(child.material,[])
   sets.get(child.material).push(child.geometry.clone().applyMatrix4(child.matrix))
   parent.remove(child)
  }
  for(const [material,geos] of sets)parent.add(new T.Mesh(T.mergeGeometries(geos),material))
 }
 const dark=0x352734,wood=0x653e2b,slate=0x384354
 const shell=new T.SphereGeometry(1,16,12)
 function lamp(p,x,y,z){
  place(p,shell,mat(0xffffff,'silk'),x,y,z,.28,.421,.28)
  box(p,x,y+.53,z,.035,.45,.035,dark)
  box(p,x,y-.57,z,.034,.36,.034,0x9f3521)
  for(const sign of [-1,1])box(p,x,y+sign*.38,z,.28,.08,.28,dark)
  sprite(p,'glow',x,y,z,2.24,2.24,.83,true)
 }
 const bronze=0xb68246,red=0xbc3223,granite=0xb6bec7
 const bulb=new T.SphereGeometry(1,12,9)
 const shapes=new Map()
 function round(p,x,y,z,top,base,h,color,sides=16,map=null){
  const key=[top,base,sides].join()
  if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(top,base,1,sides))
  return place(p,shapes.get(key),mat(color,map,true),x,y,z,1,h,1)
 }
 function beam(p,x,y,z,X,Y,Z,r,color){
  const m=box(p,(x+X)/2,(y+Y)/2,(z+Z)/2,r,Math.hypot(X-x,Y-y,Z-z),r,color)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(X-x,Y-y,z-Z).normalize())
 }
 function shrine(p,x,z){
  for(const [y,w,h] of [[.12,.98,.24],[.32,.72,.18],[.64,.41,.62],[.98,.82,.15]])
   box(p,x,y,z,w,h,w,granite,'stone')
  box(p,x,1.22,z,.46,.37,.46,0xffb161)
  for(const i of [-1,1])for(const j of [-1,1])box(p,x+i*.24,1.22,z+j*.24,.075,.44,.075,slate)
  round(p,x,1.52,z,.19,.72,.31,granite,4,'stone').rotation.y=PI/4
  round(p,x,1.72,z,.04,.13,.19,slate)
 }
 function market(p,k,index){
  const z=k*(index%2?2.4:-2.4)
  const dye=[0xcb7441,0x218286,0xb63329,0xdab26a][(index+(k+1))%4]
  for(let j=-4;j<=4;j++){
   const tone=j%2?dye:0xe3c68e
   box(p,k*3.85,3.05,z+j*.5,2.65,.055,.5,tone).rotation.z=k*.28
   box(p,k*2.59,2.53,z+j*.5,.04,.34,.5,tone)
  }
  for(const j of [-2.16,2.16]){
   box(p,k*4.64,1.62,z+j,.085,3,.085,wood)
   beam(p,k*4.67,2,z+j,k*2.72,2.7,z+j,.085,wood)
  }
  const x=k*4.5
  box(p,x,.57,z,.75,.82,3.8,0xbe884d,'doors')
  box(p,x,1,z,.91,.12,4,wood)
  for(let j=-2;j<=2;j++){
   place(p,bulb,mat(j%2?0x82422c:0xb38c61,null,true),x,1.3,z+j*.67,.28,.33,.28)
   round(p,x,1.62,z+j*.67,.16,.18,.11,dark)
  }
 }
 function canopy(p,index){
  const y=4.24+index%3*.31
  for(let i=-4;i<=4;i++){
   const drop=y+i*i*.055
   if(i<4)beam(p,i,drop,0,i+1,y+(i+1)**2*.055,0,.032,dark)
   if(i%2===0)lamp(p,i,drop-.57,0)
   else{
    box(p,i,drop-.48,0,.37,.95,.035,red)
    box(p,i,drop-.91,0,.38,.044,.04,bronze)
   }
  }
 }
 function tree(p,k,z,index){
  // Bare branches frame the road above the white funeral streamers.
  function fork(x,y,z,len,a,n){
   const X=x+len*Math.sin(a),Y=y+len*Math.cos(a),Z=z+.32*len*Math.cos(a*5+index)
   beam(p,x,y,z,X,Y,Z,.027*Math.pow(1.8,n),0x221b26)
   if(n>0)for(const s of [-1,1])fork(X,Y,Z,len*.76,a+s*(.46+.25*sinSeed(n,s)),n-1)
  }
  const sinSeed=(n,s)=>Math.sin(n*23+s*index)
  fork(k*5.64,0,z,2.58,-k*(.22+index%3*.09),4)
 }
 function outskirts(p,k,index,stage){
  const funeral=stage===3
  const wall=funeral?1.42:3.35
  box(p,k*5.45,wall/2,0,1,wall,10,funeral?0x9ba7ac:0x98372a,funeral?'stone':'lacquer')
  for(const s of [-1,1])box(p,k*5.45+s*.46,wall+.18,0,1.14,.12,10,0xb7c4cc,'roof').rotation.z=-s*.36
  if(funeral){
   tree(p,k,k*2,index)
   for(let i=-3;i<=3;i+=3){
    const h=1.6+Math.abs(Math.sin(index+i))*1.08
    box(p,k*6.8,h/2,i,.85,h,.75,granite,'stone')
    round(p,k*6.8,h,i,.12,.62,.42,slate,4)
   }
   const x=k*4.3,z=k*2.8
   box(p,x,2.28,z,.09,4.56,.09,dark)
   box(p,x-k*.48,4.39,z,1.15,.066,.06,dark)
   for(let j=0;j<5;j++){
    const h=1.7+.68*Math.sin(j*7+index)
    box(p,x-k*(.19+.18*j),4.38-h/2,z,.172,h,.026,0xd6e1dd).rotation.x=.085*Math.sin(j)
   }
   place(p,bulb,mat(0xe6f7ff),x,2.66,z,.29,.46,.29)
   for(const s of [-1,1])box(p,x,2.66+s*.427,z,.32,.09,.32,dark)
   sprite(p,'pale',x,2.66,z,2.6,2.6,.8,true)
  }else{
   box(p,k*4.93,.48,0,.36,.96,10,granite,'stone')
   box(p,k*4.93,1.02,0,.48,.12,10,slate)
   for(const z of [-2.5,2.5]){
    box(p,k*4.93,2.13,z+2.5,.1,1.86,2.23,bronze)
    box(p,k*4.84,2.13,z+2.5,.12,1.76,2.12,0xbf9d88,'windows')
    round(p,k*4.34,2.82,z,.25,.31,5.55,red,16,'lacquer')
    for(const y of [.44,.72,4.6,5.35])round(p,k*4.34,y,z,.36,.36,.14,bronze)
    box(p,k*4.34,.28,z,.84,.56,.84,granite,'stone')
    box(p,k*4.34,5.04,z,1.56,.48,1.14,red)
   }
   box(p,k*4.45,5.41,0,.44,.49,10,red)
   box(p,k*4.83,5.95,0,3.9,.23,10,0xcad7d8,'roof').rotation.z=k*.28
   lamp(p,k*3.82,3.42,k*2.56)
  }
 }
 function arch(p){
  for(const y of [4.68,5.23]){
   box(p,0,y,0,9.53,.38,.62,red)
   box(p,0,y-.17,0,9.6,.064,.69,bronze)
  }
  for(const s of [-1,1]){
   box(p,0,5.92,s*.85,11,.23,2.1,granite,'roof').rotation.x=s*.39
   beam(p,s*3.2,4.55,0,s*4.42,3.42,0,.24,red)
  }
  box(p,0,5,0,2.1,1,.82,bronze)
  box(p,0,5,0,1.98,.88,.85,dark)
  for(const s of [-1,1])place(p,plane,mat(0xffffff,'plaque'),0,5,s*.431,1.96,.85).rotation.y=s>0?PI:0
  lamp(p,0,4.12,0)
 }
 function section(index,stage){
  const p=new T.Group()
  if(stage===2)canopy(p,index)
  if(stage===4&&index%2===0)arch(p)
  for(const k of [-1,1]){
   box(p,k*5.1,.081,0,2.48,.16,10,0x6c7591,'stone')
   for(let j=-4;j<=4;j+=2)box(p,k*3.94,.128,j,.32,.124,1.974,0x98a1ac,'stone')
   if(stage>=3){outskirts(p,k,index,stage);continue}
   if(stage===1)market(p,k,index)
   const alley=(index+(k>0?1:0))%3===2
   for(let f=0;f<2;f++){
    const z=f*5-2.5,tall=5.91+(index+f+(k>0?1:0))%3*.44
    if(alley&&f===1){
     box(p,k*10.45,2.6,z,2,5.25,5,0x172334,'doors')
     box(p,k*7.1,.07,z,5,.12,5,0x546480,'stone')
     for(const side of [-1,1]){
      box(p,k*7.2,2.8,z+side*2.51,4.65,5.6,.17,0x94877a,'doors')
      box(p,k*4.9,2,z+side*2.34,.4,4,.4,wood)
     }
     box(p,k*5.4,4.2,z,.7,.72,5,wood)
     lamp(p,k*5.28,2.86,z+1.95)
     continue
    }
    box(p,k*6.7,3,z,3.4,6,5,0x463f43,'doors')
    for(let j=0;j<2;j++){
     const face=place(p,plane,mat(j?0x9095ac:0xe4e0d8,(index+j+f+(k>0?1:0))%4===1?'windows':'doors'),k*4.97,j?4.88:1.88,z,5,j?2.6:3.58)
     face.rotation.y=-k*PI/2
    }
    for(const y of [3.78,tall]){
     const eave=box(p,k*4.86,y,z,2.72,.17,5.18,0xb6cbea,'roof')
     eave.rotation.z=k*.31
     box(p,k*3.57,y-.39,z,.16,.15,5.18,slate)
     box(p,k*4.62,y-.48,z,.29,.2,5,wood)
     for(let q=-2.4;q<=2.4;q+=.48)box(p,k*4.29,y-.44,z+q,1.04,.081,.1,dark)
    }
    for(const a of [-1,1]){
     box(p,k*4.75,1.87,z+a*2.38,.22,3.55,.24,wood)
     box(p,k*4.75,.32,z+a*2.38,.37,.44,.37,slate)
    }
    box(p,k*4.65,.218,z,.68,.19,4.5,0x6c6a72,'stone')
   }
   if(stage!==2)lamp(p,k*3.96,2.62+.25*Math.sin(index*7+k),k*.83)
  }
  batch(p);return p
 }
 const chunks=[]
 const templates=new Map()
 for(let j=-5;j<=50;j++){
  const stage=district(10*j),variant=(j+6)%6,key=stage*6+variant
  if(!templates.has(key))templates.set(key,section(variant,stage))
  const p=templates.get(key).clone();p.position.z=-10*j
  for(const child of p.children)if(child.isSprite)child.material=child.material.clone()
  scene.add(p);chunks.push(p)
 }
 box(scene,0,2,-4,10,4.8,.5,0x9a919c,'doors')
 box(scene,0,4.4,-4,11,.27,1.6,0x859ab3,'roof')
 const gate=new T.Group()
 for(const s of [-1,1]){
  for(const x of [2.3,4.4])box(gate,s*x,2,500,.46,4.6,.55,0xa43121)
  lamp(gate,s*1.9,3.25,499.5)
  lamp(gate,s*3.45,3.25,499.5)
 }
 for(const y of [4.3,5.45]){
  box(gate,0,y,500,10,.52,1.6,0x9b3524)
  for(const k of [-1,1]){
   const roof=box(gate,0,y+.48,500+k*.94,11,.24,2.47,0x99b9d1,'roof');roof.rotation.x=k*.39
  }
 }
 box(gate,0,2,505,11,6,.16,0xffba59,'windows')
 sprite(gate,'glow',0,1.9,502,10,9,1,true);batch(gate);scene.add(gate)
 const barriers=new T.Group(),shadows=new T.Group();scene.add(barriers,shadows)
 const wheel=new T.TorusGeometry(.54,.066,7,22)
 function props(g){
  for(const m of barriers.children)m.geometry.dispose()
  barriers.clear();shadows.clear()
  for(const b of g.props){
   const {x,z,w,d,h}=b
   place(shadows,plane,shadowMat,x,.019,z,w*2.1,d*1.64).rotation.x=-PI/2
   const p=barriers
   if(b.type==='shrine'){shrine(p,x,z);continue}
   if(b.type==='jar'){
    round(p,x,.34,z,.52,.31,.68,0x874129)
    round(p,x,.845,z,.27,.52,.33,0xb36736)
    round(p,x,1.05,z,.29,.25,.13,wood)
    round(p,x,1.125,z,.32,.32,.05,red)
    for(const y of [.62,.69])round(p,x,y,z,.533,.533,.038,bronze)
    continue
   }
   if(b.type==='censer'){
    for(const i of [-1,1]){
     round(p,x+i*.38,.29,z,.095,.13,.5,bronze)
     box(p,x+i*.66,.92,z,.083,.4,.1,bronze)
     box(p,x+i*.56,.79,z,.24,.071,.1,bronze)
    }
    round(p,x,.55,z,.67,.41,.32,0x60817d)
    round(p,x,.804,z,.54,.67,.21,0x779286)
    round(p,x,.924,z,.62,.61,.06,bronze)
    round(p,x,.96,z,.53,.53,.031,dark)
    for(let i=-3;i<=3;i++){
     const X=x+i*.076
     box(p,X,1.11,z,.018,.3,.016,red)
     box(p,X,1.26,z,.03,.028,.026,0xff9434)
    }
    continue
   }
   if(b.type==='drum'){
    round(p,x,.36,z,.63,.48,.7,red,20,'lacquer')
    round(p,x,.99,z,.49,.63,.64,red,20,'lacquer')
    round(p,x,1.312,z,.48,.48,.026,0xf2c384)
    for(const y of [.13,1.21]){
     round(p,x,y,z,.54,.54,.112,dark)
     for(let i=0;i<16;i++)place(p,bulb,mat(bronze,null,true),x+.548*Math.cos(i*PI/8),y,z+.548*Math.sin(i*PI/8),.036,.036,.036)
    }
    continue
   }
   if(b.type==='coffin'){
    box(p,x,.37,z,w,.57,d,0x802520,'lacquer')
    for(const s of [-1,1]){
     for(const j of [-1,1])box(p,x+s*.51,.38,z+j*1.17,.064,.56,.072,dark)
     box(p,x,.38,z+s*.8,w+.04,.58,.058,bronze)
    }
    box(p,x,.11,z,w+.045,.13,d+.04,dark)
    box(p,x,.68,z,w+.05,.093,d+.04,bronze)
    for(const s of [-1,1]){
     box(p,x+s*.264,.8,z,.59,.13,d,0x8c2b20).rotation.z=-s*.3
     box(p,x,.4,z+s*d*.504,.16,.42,.028,0xffc658)
     for(let i=-1;i<=1;i++)box(p,x,.4+i*.081,z+s*d*.514,.1,.04,.025,red)
    }
    continue
   }
   if(b.type==='produce'){
    for(const i of [-1,1])for(const j of [-1,1])box(p,x+i*.61,.38,z+j*.91,.12,.76,.12,wood)
    box(p,x,.69,z,w,.16,d,wood)
    for(const i of [-1,1]){
     box(p,x+i*.68,.8,z,.06,.29,d,bronze)
     box(p,x,.8,z+i*1.02,w,.29,.06,bronze)
    }
    for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++)
     place(p,bulb,mat(j<0?0xeb792d:0x85a04b,null,true),x+i*.25,.89,z+j*.28,.134,.15,.134)
    continue
   }
   box(barriers,x,h*.56,z,w,h*.87,d,0xe1b17e,'doors')
   box(barriers,x,h,z,w+.05,.08,d+.05,wood)
   for(const side of [-1,1]){
    box(barriers,x+side*w*.41,h*.56,z,.11,h*.92,d+.05,wood)
    box(barriers,x,h*.6,z+side*d*.5,w+.02,.09,.07,wood)
   }
   for(const dir of [-1,1]){
    box(barriers,x,h*.88,z+dir*d*.43,w+.07,.091,.12,wood)
    place(barriers,wheel,mat(wood,null,true),x+dir*.79,.55,z).rotation.y=PI/2
    for(let i=0;i<6;i++)box(barriers,x+dir*.79,.55,z,.056,1.06,.05,wood).rotation.x=i*PI/6
    box(barriers,x+dir*.56,.48,z-1.75,.07,.075,2,wood).rotation.x=-.18
   }
  }
  batch(barriers)
 }
 const haze=Array.from({length:15},(_,i)=>sprite(scene,'mist',0,0,0,12,2.5,.27))
 const enemies=[],papers=[],sparks=[]
 const makeSpirit=spirits(tex)
 const shadowMat=new T.MeshBasicMaterial({map:tex.shade,transparent:true,depthWrite:false})
 const sealMat=mat(0xffe495,'seal')
 function spirit(){
  const shadow=place(scene,plane,shadowMat,0,0,0,1.46,1.1);shadow.rotation.x=-PI/2
  const m=makeSpirit()
  scene.add(m.root)
  m.shadow=shadow
  m.seal=place(m.head,plane,sealMat,0,.03,-.13,.063,.178)
  m.flame=sprite(m.head,'ash',0,.035,-.18,.67,.67,1,true)
  enemies.push(m);return m
 }
 function burn(event,t){
  for(let i=0;i<(event.type==='burn'?38:10);i++){
   const s=sparks.find(m=>!m.visible)??sprite(scene,'ash',0,0,0,.12,.12,1,true)
   if(!sparks.includes(s))sparks.push(s)
   s.visible=true;s.userData={...event,t,vx:Math.random()*2-1,vy:Math.random()*3-1,vz:Math.random()*2-1,life:.32+Math.random()*.68,sz:.045+Math.random()*.13}
  }
 }
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,1650/Math.max(innerWidth,innerHeight)))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.fov=clamp(76/Math.sqrt(camera.aspect),56,86)
  camera.updateProjectionMatrix()
 }
 resize()
 function draw(g){
  gate.visible=g.z>443
  const cold=clamp(Math.min(g.z-290,406-g.z)/14,0,1)
  scene.fog.density=.044+.009*cold
  scene.fog.color.setRGB(.117-.045*cold,.208+.023*cold,.343-.042*cold)
  const bob=Math.sin(g.travel*3.8)*.017
  camera.position.set(g.x,g.cameraY??eye+bob,-g.z);camera.rotation.set(g.pitch,-g.yaw,0,'YXZ')
  sky.position.copy(camera.position)
  for(const chunk of chunks){
   const distance=Math.abs(chunk.position.z+g.z)
   chunk.visible=distance<54
   if(chunk.visible)for(const m of chunk.children)if(m.isSprite)
    m.material.opacity=.84*clamp(1-distance/35,0,1)
  }
  for(let i=0;i<haze.length;i++){
   const z=(Math.floor(g.z/5)+i-7)*5
   const m=haze[(Math.floor(z/5)+150)%15]
   m.position.set(Math.sin(z*7+g.time*.2)*3,.42,-z)
   m.material.opacity=.42*clamp((Math.abs(g.z-z)-2)/7,0,1)
  }
  for(let i=0;i<Math.max(g.enemies.length,enemies.length);i++){
   const e=g.enemies[i],m=enemies[i]||spirit()
   m.root.visible=m.shadow.visible=!!e
   if(!e)continue
   m.pose(e,g.bell>0)
   m.shadow.position.set(e.x,.022,-e.z)
   m.shadow.scale.set(1.3+e.y,.98+e.y,1)
   const death=e.dead/.73
   m.seal.visible=death>.52||!e.dead&&e.kind===2&&e.hp<3
   m.flame.visible=death>.52||!e.dead&&e.stun>0&&e.kind===2&&e.hp<3
   m.flame.scale.setScalar(.44+Math.sin(g.time*31)*.12+death*.34)
  }
  for(let i=0;i<Math.max(g.shots.length,papers.length);i++){
   const s=g.shots[i]
   if(!papers[i]){
    const card=place(scene,plane,sealMat,0,0,0,.126,.38)
    papers.push({card,trail:Array.from({length:9},()=>sprite(scene,'ash',0,0,0,.09,.09,.81,true))})
   }
   const {card,trail}=papers[i];card.visible=!!s;trail.forEach(m=>m.visible=!!s)
   if(!s)continue
   card.rotation.set(-.3,-Math.atan2(s.dx,s.dz),Math.sin(s.age*24)*.42,'YXZ')
   for(let j=0;j<=trail.length;j++){
    const d=Math.max(.34,s.d-j*.21),f=Math.exp(-d*1.35)
    const m=j?trail[j-1]:card
    m.position.set(s.x+s.dx*d+.31*f*s.dz,eye+s.pitch*d-.2*f,-s.z-s.dz*d+.31*f*s.dx)
    if(j){
     m.visible=!s.casting||d>.65
     m.scale.setScalar(.162-j*.014)
    }
   }
  }
  for(const m of sparks){
   if(!m.visible)continue
   const p=m.userData,t=g.time-p.t
   if(t>p.life||t<0){m.visible=false;continue}
   m.position.set(p.x+p.vx*t,p.y+p.vy*t+.38*t*t,-p.z+p.vz*t)
   m.scale.setScalar(p.sz*(1-t/p.life))
  }
  renderer.render(scene,camera)
 }
 return {draw,resize,burn,props}
}
