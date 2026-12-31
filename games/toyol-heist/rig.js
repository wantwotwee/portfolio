import * as T from './three.js'
const tau=Math.PI*2
// Horizontal sculpting rings in descending order [height, half width, half depth, forward offset].
export function loft(rows,n=16){
 const positions=[],uv=[],indices=[]
 const height=rows[0][0]-rows.at(-1)[0]
 rows.forEach(([y,w,d,z=0],j)=>{
  for(let i=0;i<=n;i++){
   const angle=tau*(i/n-.5),k=j*(n+1)+i
   positions.push(w*Math.sin(angle),y,z+d*Math.cos(angle))
   uv.push(i/n,(y-rows.at(-1)[0])/height)
   if(j&&i)indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3))
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
 geo.setIndex(indices);geo.computeVertexNormals()
 // Smooth the duplicated UV seam.
 const normals=geo.attributes.normal
 for(let j=0;j<rows.length;j++){
  const k=j*(n+1)
  const m=new T.Vector3().fromBufferAttribute(normals,k).add(new T.Vector3().fromBufferAttribute(normals,k+n)).normalize()
  for(const i of [k,k+n])normals.setXYZ(i,m.x,m.y,m.z)
 }
 return geo
}
// Swept contours form curved locks, brows, tapered fingers and the turned-up ears.
export function sweep(points,n=8){
 const v=[],faces=[]
 const coords=points.map(p=>new T.Vector3(...p.slice(0,3)))
 let normal=new T.Vector3(0,0,1)
 points.forEach((p,j)=>{
  const tangent=coords[Math.min(j+1,points.length-1)].clone().sub(coords[Math.max(j-1,0)]).normalize()
  if(Math.abs(tangent.dot(normal))>.98)normal.set(1,0,0)
  const side=new T.Vector3().crossVectors(tangent,normal).normalize()
  normal.crossVectors(side,tangent).normalize()
  for(let i=0;i<n;i++){
   const a=tau*i/n
   v.push(...coords[j].clone().addScaledVector(normal,Math.cos(a)*p[3]).addScaledVector(side,Math.sin(a)*(p[4]??p[3])).toArray())
   if(j){
    const u=j*n+i,t=j*n+(i+1)%n
    faces.push(u-n,t-n,u,t-n,t,u)
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3))
 geo.setIndex(faces);geo.computeVertexNormals()
 return geo
}

export function joint(parent,x=0,y=0,z=0){
 const part=new T.Group();part.position.set(x,y,z);parent.add(part);return part
}
const source=new Image()
source.src='cast.webp'
await source.decode()
function texture(canvas){
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
const panels=Array.from({length:9},(_,i)=>{
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 canvas.getContext('2d').drawImage(source,i%3*384+4,Math.floor(i/3)*384+4,376,376,0,0,384,384)
 return canvas
})
export const fabric=panels.map(texture)
// Centre the front on +Z. Fade the edges of the portrait into the side material.
export function wrap(front,back,width,top,bottom){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=1024;canvas.height=512
 if(typeof back==='string'){g.fillStyle=back;g.fillRect(0,0,1024,512)}
 else for(let x=0;x<1024;x+=512)g.drawImage(panels[back],x,0,512,512)
 const patch=document.createElement('canvas')
 patch.width=patch.height=384
 const c=patch.getContext('2d')
 c.drawImage(panels[front],0,0)
 c.globalCompositeOperation='destination-in'
 for(const axis of [0,1]){
  const grad=c.createLinearGradient(0,0,axis?0:384,axis?384:0)
  const fade=axis?.075:.115
  for(const [v,color] of [[0,'transparent'],[fade,'black'],[1-fade,'black'],[1,'transparent']])grad.addColorStop(v,color)
  c.fillStyle=grad;c.fillRect(0,0,384,384)
 }
 g.drawImage(patch,512*(1-width),512*top,width*1024,(bottom-top)*512)
 return texture(canvas)
}
