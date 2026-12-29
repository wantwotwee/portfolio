import * as T from './three.js'

// One atlas, cropped a few pixels inside each seam. Small power-of-two
// textures keep the fabric and wood grain readable at gameplay scale.
const image=new Image()
image.src='surfaces.webp'
await image.decode()
const cuts=[0,245,496,768]
export const tiles=Array.from({length:9},(_,i)=>{
 const y=Math.floor(i/3),c=document.createElement('canvas')
 c.width=c.height=128
 c.getContext('2d').drawImage(image,i%3*256+3,cuts[y]+3,250,cuts[y+1]-cuts[y]-6,0,0,128,128)
 return c
})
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
   a.drawImage(tiles[0],x,row*3,6,3)
  rect(0,0,g.w,g.h,'#25193266')
  for(const b of g.blocks)if(b.kind!=='shelf'){
   a.drawImage(tiles[1],b.x-2,b.z-1.7,4,3.4)
   for(const k of [-1,1])for(let j=0;j<48;j++)
    rect(b.x+2*k,b.z-1.65+j*.07,.1*k,.025,'#d9ac72')
  }
 }else{
  const tile=l===1?2:1
  for(let x=0;x<g.w;x+=tile)for(let z=0;z<g.h;z+=tile){
   const border=x===0||x===g.w-1||z===0||z===g.h-1
   a.drawImage(tiles[l===1?3:border?6:7],x,z,tile-.018,tile-.018)
   if(l===2&&!border)rect(x,z,1,1,(x+z)%2?'#1a143a83':'#1018369c')
  }
  if(l===1)rect(0,0,g.w,g.h,'#2839536a')
  else for(const x of [1,g.w-1])rect(x,1,.04,g.h-2,'#edbf98')
 }
 // Warm pools and cool moonlight are baked once, away from the frame loop.
 for(const b of g.blocks){
  const {x,z,w,d}=b
  a.shadowColor='#0e071f';a.shadowBlur=26;a.shadowOffsetY=5
  rect(x-w/2,z-d/2,w,d,'#201634');a.shadowBlur=0;a.shadowOffsetY=0
  if(b.kind==='shop')glow(x,z+.9,2.35,'#ff4fa95c')
  if(b.kind==='fountain')glow(x,z,3.6,'#0cfaffaa')
  if(b.kind==='desk')glow(x-.6,z+.45,1.95,'#39c3ff68')
 }
 for(let x=1;x<g.w;x+=5){
  glow(x,0,4,l?'#46def9aa':'#48adff91')
  if(x+2<g.w)glow(x+2.5,.3,3.7,l===2?'#f653b6a9':'#ffaa499e')
  if(!l){
   a.save();a.translate(x,0);a.transform(1,0,.38,1,0,0)
   for(const k of [-1,1])for(let i=0;i<3;i++)rect(k*.84,.32+i*.94,-k*.78,.83,'#a5eaff24')
   a.restore()
  }
 }
 for(let z=1;z<g.h;z+=5)for(const x of [0,g.w])glow(x,z,3.5,l===2?'#be67fb80':'#327be76a')
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
