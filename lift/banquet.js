import * as C from './cannon.js'

// Table coordinates are relative to the New Year room.
export function banquet({T,p,world,vec,group,box,orb,rod,place,shadow,light}){
 const wine='#951632',gold='#e0a03a',cream='#fff6da',oak='#632717'
 const items=[]
 function solid(x,y,z,w,h,d){
  world.addBody(new C.Body({position:vec(x,y,z),shape:new C.Box(vec(w/2,h/2,d/2))}))
 }
 function item(x,y,z,shape,mass,radius,kind){
  const body=new C.Body({mass,shape,position:vec(x,y,z),linearDamping:.22,angularDamping:.54})
  world.addBody(body)
  const node=group(p,x,y,z)
  items.push({body,node,radius,kind,home:body.position.clone()})
  return node
 }
 const brick=(x,y,z)=>new C.Box(vec(x/2,y/2,z/2))
 shadow(p,0,.85,5.1,3.4,.028)
 light(p,0xfff5e2,1.8,0,2.48,.48,3.8)
 for(const k of [-1,1])for(const j of [-1,1]){
  const x=k*1.59,z=.85+j*.714
  rod(p,oak,x,.44,z,.088,.88)
  for(const h of [.09,.17,.69])rod(p,gold,x,h,z,.102,.041)
  solid(x,.44,z,.17,.88,.17)
 }
 solid(0,.825,.85,3.64,.15,1.86)
 box(p,oak,0,.78,.85,3.61,.17,1.84)
 box(p,gold,0,.845,.85,3.659,.033,1.877)
 box(p,cream,0,.876,.85,3.66,.044,1.88)
 box(p,wine,0,.9,.85,1.31,.007,1.904)
 for(const k of [-1,1]){
  box(p,gold,k*.61,.906,.85,.025,.008,1.9)
  box(p,wine,0,.66,.85+k*.956,1.31,.49,.014)
  box(p,gold,0,.448,.85+k*.956,1.31,.035,.021)
  for(let i=-8;i<=8;i++)rod(p,gold,i*.074,.379,.85+k*.956,.011,.084)
 }
 function plate(x,z){
  const node=item(x,.942,z,new C.Cylinder(.357,.326,.064,16),.55,.356,'plate')
  rod(node,cream,0,0,0,.368,.057)
  rod(node,gold,0,.03,0,.36,.009)
  rod(node,'#fffefa',0,.035,0,.337,.009)
 }
 const layouts=[[.95,.5],[0,.44],[-.95,.5],[.52,1.295],[-.52,1.295]]
 for(const [x,z] of layouts)plate(x,z)
 // Whole fish with fins, gills and lemon slices.
 const fish=item(.95,1.075,.5,brick(.512,.16,.218),.22,.26,'fish')
 orb(fish,'#437280',0,0,0,.252,.092,.116)
 orb(fish,'#a9c0ad',0,-.004,-.048,.228,.077,.084)
 for(const k of [-1,1])orb(fish,'#265567',-.248,0,k*.06,.103,.035,.046).rotation.y=k*.64
 orb(fish,cream,.157,.063,-.064,.036,.021,.036)
 orb(fish,'#0b1420',.157,.08,-.064,.019,.011,.019)
 for(let i=-1;i<=1;i++)box(fish,'#f4d4a5',i*.074-.04,.071,-.024,.016,.034,.13).rotation.y=-.4
 for(const k of [-1,1]){
  const lemon=item(.95+k*.082,1.025,.697,brick(.14,.038,.14),.035,.087,'lemon')
  rod(lemon,'#ffb915',0,0,0,.078,.037)
  rod(lemon,'#fff28f',0,.02,0,.062,.006)
 }
 for(let i=0;i<3;i++){
  const a=i*2.094
  const mash=item(.147*Math.sin(a),1.102,.44+.147*Math.cos(a),new C.Sphere(.12),.096,.144,'potato')
  orb(mash,'#ffdf97',0,0,0,.148,.114,.145)
  for(let j=0;j<6;j++)orb(mash,'#ffebbc',.072*Math.cos(j),.043,.072*Math.sin(j),.077,.07,.079)
  box(mash,'#ffc227',0,.122,0,.079,.022,.071)
  for(let j=0;j<4;j++)box(mash,'#688229',Math.cos(j)*.077,.114,Math.sin(j)*.077,.016,.01,.026)
 }
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  const veg=item(-.95+.19*Math.cos(a),1.091,.5+.19*Math.sin(a),new C.Sphere(.093),.065,.108,'vegetable')
  if(i%2){
   rod(veg,'#95ba49',0,-.033,0,.042,.134)
   for(let j=0;j<5;j++)orb(veg,j%2?'#30823c':'#195e26',.054*Math.cos(j*1.26),.052,.054*Math.sin(j*1.26),.065,.074,.065)
  }else{
   orb(veg,'#e52914',0,0,0,.098,.087,.098)
   for(let j=0;j<3;j++)box(veg,'#266228',0,.087,0,.122,.016,.023).rotation.y=j*1.05
  }
 }
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const choc=item(.52+i*.143,1.038,1.295+j*.142,brick(.129,.091,.124),.042,.085,'chocolate')
  box(choc,'#482016',0,0,0,.129,.081,.124)
  box(choc,(i+j)%2?'#844322':'#602814',0,.047,0,.097,.022,.095)
  box(choc,'#cf8856',0,.06,0,.071,.006,.009).rotation.y=.61
 }
 for(let j=-1;j<=1;j++){
  const cheese=item(-.52+j*.156,1.084,1.295,brick(.14,.18,.296),.125,.161,'cheese')
  const wedge=new T.Shape()
  wedge.moveTo(-.07,-.15);wedge.lineTo(.07,-.15);wedge.lineTo(0,.15);wedge.closePath()
  const slice=place(cheese,new T.Mesh(new T.ExtrudeGeometry(wedge,{depth:.17,bevelEnabled:false}),new T.MeshStandardMaterial({color:'#ffb31b'})),0,.085,0)
  slice.rotation.x=Math.PI/2
  for(let k=0;k<3;k++)rod(cheese,'#cc6706',k===0?.024:-.009,.086,-.113+k*.071,.016,.003)
  orb(cheese,'#ce730e',0,0,-.15,.029,.03,.003)
 }
 const crystal=new T.MeshPhongMaterial({color:'#d6faff',transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide})
 for(const k of [-1,1]){
  const glass=item(k*1.505,1.189,.932,new C.Cylinder(.129,.122,.55,12),.158,.236,'glass')
  rod(glass,'#e1eded',0,-.266,0,.131,.021)
  rod(glass,'#cbdde2',0,-.136,0,.018,.254)
  orb(glass,crystal,0,.105,0,.149,.179,.149)
  orb(glass,wine,0,.062,0,.127,.115,.127)
  rod(glass,'#671329',0,.108,0,.128,.081)
  place(glass,new T.Mesh(new T.TorusGeometry(.123,.008,6,24),new T.MeshBasicMaterial({color:cream})),0,.234,0).rotation.x=Math.PI/2
 }
 return items
}
