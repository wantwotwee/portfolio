import * as T from './three.js'

// One atlas, cropped a few pixels inside each seam. Small power-of-two
// textures keep the fabric and wood grain readable at gameplay scale.
const image=new Image()
image.src='surfaces.webp'
const sheet=new Image()
sheet.src='materials.webp'
await Promise.all([image.decode(),sheet.decode()])
const cuts=[0,245,496,768]
export const tiles=Array.from({length:9},(_,i)=>{
 const y=Math.floor(i/3),c=document.createElement('canvas')
 c.width=c.height=128
 c.getContext('2d').drawImage(image,i%3*256+3,cuts[y]+3,250,cuts[y+1]-cuts[y]-6,0,0,128,128)
 return c
})
for(let i=0;i<9;i++){
 const c=document.createElement('canvas')
 c.width=c.height=320
 c.getContext('2d').drawImage(sheet,i%3*384+5,Math.floor(i/3)*384+5,374,374,0,0,320,320)
 tiles.push(c)
}
export const maps=tiles.map(c=>{
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace
 return texture
})
export function ground(g){
 const c=document.createElement('canvas'),s=64,l=g.level
 c.width=g.w*s;c.height=g.h*s
 const a=c.getContext('2d')
 a.scale(s,s)
 function rect(x,z,w,h,color){a.fillStyle=color;a.fillRect(x,z,w,h)}
 function glow(x,z,r,col){
  const grad=a.createRadialGradient(x,z,0,x,z,r)
  grad.addColorStop(0,col);grad.addColorStop(1,'transparent');rect(x-r,z-r,r*2,r*2,grad)
 }
 rect(0,0,g.w,g.h,'#211930')
 if(!l){
  for(let row=0;row<g.h/3;row++)for(let x=-(row%3)*2;x<g.w;x+=6)
   a.drawImage(tiles[9],x,row*3,6,3)
  rect(0,0,g.w,g.h,'#25193266')
  for(const b of g.blocks)if(['sofa','table'].includes(b.kind)){
   a.drawImage(tiles[1],b.x-2,b.z-1.7,4,3.4)
   for(const k of [-1,1])for(let j=0;j<48;j++)
    rect(b.x+2*k,b.z-1.65+j*.07,.1*k,.025,'#d9ac72')
  }
 }else{
  const tile=l===1?1.25:1
  for(let x=0;x<g.w;x+=tile)for(let z=0;z<g.h;z+=tile){
   const border=x===0||x===g.w-1||z===0||z===g.h-1
   a.save()
   a.translate(x+tile/2,z+tile/2)
   if((x+z)/tile%2)a.rotate(Math.PI/2)
   a.drawImage(tiles[l===1?11:border?6:12],-tile/2,-tile/2,tile-.012,tile-.012)
   a.restore()
   if(l===2&&!border)rect(x,z,1,1,(x+z)%2?'#43324258':'#14253664')
  }
  if(l===1)rect(0,0,g.w,g.h,'#35465439')
  else for(const x of [1,g.w-1])rect(x,1,.04,g.h-2,'#edbf98')
 }
 if(l===2){
  // Burgundy carpet running through the midway, with worn brass piping.
  rect(0,5.26,g.w,1.48,'#691e2bea')
  for(const z of [5.32,6.64])rect(0,z,g.w,.036,'#ce9a59')
 }
 rect(0,0,g.w,g.h,['#11152154','#06131f36','#05081b94'][l])
 for(let x=1;x<g.w;x+=5){
  glow(x,.55,4.8,'#69bdff8a')
  if(x+2<g.w)glow(x+2.5,.38,3.5,l===1?'#e8faff88':'#ffa34899')
  a.save();a.translate(x,0);a.transform(1,0,.39,1,0,0)
  for(const k of [-1,1])for(let i=0;i<(l===1?13:3);i++)
   rect(k*.86,.15+i*(l===1?.21:.88),-k*.8,l===1?.14:.78,'#d7f9ff39')
  a.restore()
 }
 for(let z=1;z<g.h;z+=5)for(const x of [0,g.w])glow(x,z,3.25,l===1?'#94b7d988':'#ff9d4677')
 for(const b of g.blocks){
  const {x,z,w,d}=b
  if(b.kind==='shop')glow(x,z+.9,2.2,'#ff9c4277')
  if(b.kind==='carousel')glow(x,z,4.2,'#ffad37ff')
  if(b.kind==='arcade')glow(x,z+.65,1.85,'#75d6ff8a')
  if(b.kind==='desk')glow(x,z,3.45,'#c2e5ff85')
  if(b.kind==='table')glow(x-.9,z,2.84,'#ffba5597')
 }
 if(l===1){
  for(const {kind,x,z} of g.blocks)if(kind==='desk'){
   a.save();a.translate(x,z)
   a.strokeStyle='#070b0f';a.lineWidth=.026
   a.beginPath();a.moveTo(-.46,0);a.bezierCurveTo(-1.4,2.4,-2.5,1,-1.46,-.12);a.stroke()
   a.beginPath();a.moveTo(-.84,.42);a.bezierCurveTo(-1.25,1.33,-2.27,1.15,-1.47,.11);a.stroke()
   for(let j=0;j<3;j++){
    a.save();a.translate(1.3+.24*Math.sin(x+j),1.12+j*.08)
    a.rotate(1.45*Math.cos(z+j+x))
    rect(-.16,-.22,.32,.44,j===0?'#a69b73':'#b4bdc1')
    for(let k=0;k<6;k++)rect(-.12,-.15+k*.028,.18,.01,'#434955')
    a.restore()
   }
   a.restore()
  }
 }
 // Bake two scales of contact occlusion, including the length of each wall.
 for(const {x,z,w,d} of g.blocks){
  for(const blur of [38,10]){
   a.shadowColor='#070e19ed';a.shadowBlur=blur;a.shadowOffsetY=5
   rect(x-w/2,z-d/2,w,d,'#10151e')
  }
  a.shadowBlur=0;a.shadowOffsetY=0
 }
 for(let i=0;i<28;i++){
  a.strokeStyle='#02091a0c';a.lineWidth=.055
  a.strokeRect(i*.027,i*.027,g.w-i*.054,g.h-i*.054)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// A small world-space light map gives walls, props and moving uniforms the
// same pools of lamplight, without a separate GPU light per fixture.
export function irradiance(g){
 const c=document.createElement('canvas'),a=c.getContext('2d')
 c.width=g.w*24;c.height=g.h*24
 a.scale(24,24)
 a.fillStyle=['#495663','#455460','#414561'][g.level]
 a.fillRect(0,0,g.w,g.h)
 a.globalCompositeOperation='lighter'
 function pool(x,z,r,rgb){
  const grad=a.createRadialGradient(x,z,0,x,z,r)
  grad.addColorStop(0,rgb);grad.addColorStop(1,'transparent')
  a.fillStyle=grad;a.fillRect(x-r,z-r,r*2,r*2)
 }
 for(let x=1;x<g.w;x+=5){
  pool(x,.4,4,'#7097bd')
  pool(x+2.5,.4,2.5,g.level===1?'#77a5ac':'#ff9445')
 }
 for(const {kind,x,z} of g.blocks){
  if(kind==='table')pool(x-.6,z+.4,3.8,'#ff9c42')
  if(kind==='desk')pool(x-.45,z,3.6,'#a4c4d6')
  if(kind==='arcade')pool(x,z+.52,2.8,'#588ad3')
  if(kind==='shop')pool(x,z,2.7,'#f39a62')
  if(kind==='carousel')pool(x,z,5.6,'#ffc563')
  if(kind==='sofa')pool(x,z,3.3,'#6586a3')
 }
 for(let z=1;z<g.h;z+=5)for(const x of [0,g.w])pool(x,z,3.1,g.level?'#6f9fbe':'#ffb560')
 const tex=new T.CanvasTexture(c)
 tex.flipY=false
 return tex
}
