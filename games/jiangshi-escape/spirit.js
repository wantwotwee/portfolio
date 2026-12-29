import * as T from './three.js'
import {height,crouch,clamp} from './combat.mjs'

const {sin,cos,PI}=Math
// Build a closed cross section for each level of the garment or body.
// Rows run top to bottom: height, half-width, depth, source texture row, forward offset.
function loft(rows,cx,width,shape,n=32){
 const geo=new T.PlaneGeometry(1,1,n,rows.length-1)
 const {position,uv}=geo.attributes
 for(let j=0;j<rows.length;j++){
  const [y,w,d,v,z=0]=rows[j]
  for(let i=0;i<=n;i++){
   const a=(i/n*2-1)*PI,k=j*(n+1)+i
   const p={x:w*sin(a),y,z:z+d*cos(a),u:cx+width*sin(a),v}
   shape?.(p,a,j)
   position.setXYZ(k,p.x,p.y,p.z)
   uv.setXY(k,p.u/360,1-p.v/817)
  }
 }
 geo.computeVertexNormals()
 return geo
}
function oval(x,y,z,w,h,d,u,v,du,dv){
 const rows=Array.from({length:11},(_,i)=>{
  const a=i*PI/10
  return [y+h*cos(a),w*sin(a),d*sin(a),v-dv*cos(a),z]
 })
 return loft(rows,u,du,null,16).translate(x,0,0)
}
const join=(...parts)=>T.mergeGeometries(parts)
function sculpt(){
 const folds=(p,a,j)=>{
  const ripple=(.003+.0015*j)*(sin(13*a)+.4*sin(21*a))
  p.x+=sin(a)*ripple;p.z+=cos(a)*ripple
  if(cos(a)<0){p.u=180+37*sin(3*a);p.v=405+j*17}
 }
 const robe=loft([[1.61,.075,.079,153],[1.55,.218,.127,171],[1.43,.224,.153,222],
  [1.27,.191,.151,290],[1.13,.177,.134,350],[.97,.203,.161,422],[.76,.237,.187,504],
  [.53,.28,.204,596],[.455,.302,.211,634],[.397,.3,.213,655],[.393,.286,.203,649]],
  180,100,(p,a,j)=>{
   p.u=180+sin(a)*[30,53,51,51,48,60,74,88,90,91,90][j]
   if(j>5)p.y+=.012*cos(a*7)
   folds(p,a,j)
  },64)
 const body=join(robe,
  loft([[.57,.236,.18,513],[.28,.258,.186,686],[.244,.245,.17,700],[.244,0,0,701]],180,78,folds,48),
  loft([[1.696,.061,.064,146],[1.602,.084,.08,155],[1.55,.094,.083,179]],180,29))
 const skull=loft([[.155,0,0,65],[.135,.084,.082,65],[.082,.104,.105,71],
  [.042,.101,.109,86],[.021,.098,.103,94],[-.006,.105,.112,105],
  [-.03,.092,.109,115],[-.062,.084,.109,128],[-.096,.075,.107,143],
  [-.118,.055,.094,151],[-.123,0,0,152,.06]],180,38,(p,a,j)=>{
   if(cos(a)<0){p.u=176+30*sin(a);p.v=45+6*cos(4*a);return}
   const bump=(x,w)=>Math.exp(-(((Math.abs(p.x)-x)/w)**2))
   p.z+=cos(a)*([0,0,0,.014,-.016,.01,0,-.012,0,.002,0][j]*bump(.042,.025)
    +[0,0,0,.006,.015,.035,.017,0,0,0,0][j]*bump(0,.015))
   if(j>=7)p.u=180+sin(a)*[31,30,23,16][j-7]
  },56)
 const hat=loft([[.231,0,0,26],[.217,.097,.106,26],[.185,.166,.17,45],[.173,.17,.174,51],
  [.168,.169,.171,52],[.097,.119,.123,58],[.087,.115,.12,59],[.084,0,0,47]],178,53)
 const head=join(skull,hat,oval(0,.239,0,.021,.021,.021,177,14,6,6),
  ...[-1,1].map(s=>oval(.1*s,-.003,0,.02,.038,.022,180+s*44,110,3,9)))
 // Sleeves hang below the outstretched forearms. Map the broad sides to
 // brocade and reserve the embroidered border for the lip of the cuff.
 const sleeve=loft([
  [.076,0,0,360],[.048,.083,.084,380],[0,.107,.113,402],
  [-.085,.105,.124,438,-.012],[-.143,.116,.142,465,-.021],
  [-.18,.107,.14,486,-.027],[-.235,.113,.151,507,-.032],
  [-.31,.104,.157,537,-.044],[-.37,.116,.163,563,-.05],
  [-.44,.12,.178,590,-.068],[-.49,.116,.183,624,-.073],
  [-.52,.119,.186,637,-.076],[-.54,.115,.185,655,-.076],
  [-.54,.103,.174,657,-.076],[-.535,.101,.17,45,-.076],
  [-.42,.077,.138,30,-.066],[-.4,0,0,32,-.067]],
  180,46,(p,a,j)=>{
   if(j>=14){p.u=176+31*sin(a);return}
   p.u=180+43*sin(2*a)
   p.x+=.006*sin(9*a)
   if(j<10)p.v+=8*cos(4*a)
  }).rotateX(-PI/2)
 const fingers=[]
 for(let i=0;i<5;i++){
  const x=(i-1.7)*.03,u=[76,91,106,121,131][i],l=[.078,.106,.117,.098,.065][i]
  fingers.push(loft([[0,.016,.02,225],[-l*.36,.015,.019,239,.013],
   [-l*.74,.012,.015,257,.01],[-l,.008,.011,271,-.004],[-l-.019,0,0,274,-.014]],
   u,4,null,12).translate(x,-.041,i===4?-.046:.035))
 }
 const hand=join(oval(0,0,-.09,.048,.042,.114,103,213,12,10),oval(0,0,0,.069,.059,.084,103,218,22,19),...fingers)
 const shin=loft([[.47,.077,.069,680],[.24,.068,.067,710],[.22,.048,.046,727],
  [.06,.043,.049,764]],155,14)
 const shoe=join(oval(0,.052,.065,.061,.052,.132,154,789,17,17),
  oval(0,.023,.069,.063,.022,.135,156,803,15,4))
 const beard=join(...[-1,0,1].map(s=>loft([
  [-.092,.019,.026,149,.087],[-.145,.025,.034,163,.095],
  [-.204,.017,.022,183,.112],[-.266+.041*Math.abs(s),0,0,201,.114]],
  182+s*10,7,(p,a,j)=>{p.x+=s*(.032-.006*j);p.z+=.004*sin(7*a)})))
 return {body,head,sleeve,hand,shin,shoe,beard}
}

// Shared geometry, separate poses and burn thresholds for each active enemy.
export function spirits(tex){
 const geo=sculpt()
 return ()=>{
  const root=new T.Group(),pelvis=new T.Group()
  root.add(pelvis)
  const burn={value:-100}
  const mat=new T.MeshLambertMaterial({map:tex.walker,emissiveMap:tex.walker,emissive:0x959599,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
   shader.uniforms.burnLine=burn
   shader.vertexShader='varying vec3 vWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vWorld=(modelMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader='varying vec3 vWorld; uniform float burnLine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(burnLine>-50.){
     vec3 cell=floor(vWorld*50.);
     float grain=fract(sin(dot(cell,vec3(12.9898,78.233,15.12)))*43758.5453);
     float edge=burnLine-vWorld.y+.23*grain+.055*sin(vWorld.x*30.);
     if(edge<0.) discard;
     outgoingLight=mix(vec3(2.,.46,.035),outgoingLight,smoothstep(.01,.19,edge));
    }
    #include <opaque_fragment>
   `)
  }
  function part(parent,geometry,x=0,y=0,z=0){
   const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m
  }
  const robe=part(pelvis,geo.body)
  const head=part(pelvis,geo.head,0,1.704,.016)
  const beard=part(head,geo.beard)
  const limbs=[-1,1].map(s=>{
   const arm=part(pelvis,geo.sleeve,s*.205,1.454)
   const hand=part(arm,geo.hand,0,0,.58)
   hand.scale.set(-s*.89,.94,1)
   const shoe=part(root,geo.shoe,s*.065)
   const shin=part(root,geo.shin,s*.065)
   return {s,arm,hand,shoe,shin}
  })
  const maps=[tex.walker,tex.hungry,tex.elder]
  function pose(e,frozen){
   const scale=height(e)/1.96,bend=crouch(e),rise=sin(PI*e.air)
   const velocity=e.air?1-2*e.air:0
   const recoil=e.stun>0?Math.sin(Math.min(1,e.stun/.74)*PI):0
   root.position.set(e.x,e.y,-e.z);root.rotation.y=e.facing;root.scale.setScalar(scale)
   pelvis.position.y=-bend
   beard.visible=e.kind===2
   mat.map=mat.emissiveMap=maps[e.kind]
   mat.color.set(e.dead?0xff6826:e.stun>0?0xffd697:frozen?0x75dfff:0xffffff)
   burn.value=e.dead?e.y+height(e)*(e.dead/.73*1.23-.19):-100
   head.rotation.set(.06+rise*.085+bend*1.1-recoil*.43,0,.035+recoil*.15)
   robe.rotation.x=.047*rise-.021*velocity*rise
   robe.position.z=-robe.rotation.x*1.52
   for(const {s,arm,hand,shoe,shin} of limbs){
    arm.rotation.set(.09+.14*velocity*rise-.065*rise-bend*.7-recoil*.53,-s*.011,s*.025)
    hand.rotation.x=.08+.48*velocity*rise-bend*2.3
    shin.rotation.x=3.4*bend-.16*rise
    shoe.rotation.x=.32*rise+.24*velocity*rise
    shoe.position.y=shoe.rotation.x*.13
    shin.position.y=shoe.position.y
   }
  }
  return {root,head,pose}
 }
}
