// Pivots in hundredths of each painted tile. Side views have separated legs.
// The last two values describe the painted stride and the centre of the feet.
const profiles={
  17:[49,54,23,48],18:[49,55,25,49],19:[48,56,23,50],
  21:[49,54,24,50],23:[48,54,22,49],33:[49,54,23,50],
  35:[48,56,22,50],36:[49,54,23,50],
  39:[49,53,22,50],42:[49,54,20,50]
}
const sheets=[]
const strideCanvas=document.createElement('canvas')
const size=480
strideCanvas.width=strideCanvas.height=size
function rig(id,actor=$('person')){
 const canvas=strideCanvas.cloneNode()
 const sheet=sheets[Math.floor(id/8)]
 const w=sheet.width/4,h=sheet.height/(id>=32?3:2)
 const tile=document.createElement('canvas')
 tile.width=tile.height=size
 tile.getContext('2d').drawImage(sheet,id%4*w+2,(id>=32?Math.floor((id-32)/4):Math.floor(id%8/4))*h+2,w-4,h-4,0,0,size,size)
 actor.replaceChildren(canvas)
 actor.style.backgroundImage='none'
 // Find the gap between shoes and trace it up to the crotch. This
 // keeps the inner edge of each trouser leg attached to the right foot.
 const profile=profiles[id]
 const pixels=tile.getContext('2d').getImageData(0,0,size,size).data
 const seams=[]
 let mid=Math.round((profile?profile[3]:50)*size/100)
 for(let row=Math.round(size*.89);row>size*.54;row--){
  const opaque=x=>pixels[4*(row*size+x)+3]>80
  let left=mid,right=mid
  while(left>0&&!opaque(left))left--
  while(right<size&&!opaque(right))right++
  if(left===0||right===size)continue
  if(left===right)break
  mid=Math.round((left+right)/2)
  seams[row]=mid
 }
 return {ctx:canvas.getContext("2d"),tile,id,profile,seams,mid}
}
function drawStep(rig,step,travel,quiet=false){
 const {tile,id,profile}=rig
 const [hip,start,span]=profile||[50,64,0,50]
 const angle=step*Math.PI
 const swing=Math.cos(angle),pass=Math.sin(angle),rise=Math.abs(pass)
 // Keep the footfall cycle in sync with the sound even with reduced motion.
 const lift=rise*(quiet ? .48 : 1.65)
 const sway=quiet ? 0 : pass*(profile ? .5 : 1.35)
 const ctx=rig.ctx
 ctx.setTransform(size/100,0,0,size/100,0,0)
 ctx.clearRect(0,0,100,100)
 ctx.translate(sway,-lift)
 // Draw the support leg behind the passing knee. Blend from the hip down
 // to a planted heel, with the free foot clearing the road at mid-stride.
 const unit=100/size
 if(!profile){
  // A continuous hem follows the alternating knees without a centre cut.
  const seam=Math.max(45,Math.min(55,rig.mid*unit))
  const bias=({0:2.7,8:2,9:1,10:-2,13:-2,15:-2}[id]||0)
  for(let col=0;col<size;col+=3){
   const x=col*unit
   const side=2*smooth((x-seam+5)/10)-1
   const dy=lift-travel-Math.abs(bias)*.55+side*(travel*swing+bias)-Math.max(0,-side*pass)*3.5
   ctx.setTransform(size/100,0,-sway/(100-start)/unit,(1+dy/(100-start))/unit,
    (sway+sway*start/(100-start))/unit,(-lift-dy*start/(100-start))/unit)
   ctx.drawImage(tile,col,start/unit,3,(100-start)/unit,x,start,4*unit,100-start)
  }
  ctx.setTransform(1/unit,0,0,1/unit,sway/unit,-lift/unit)
 }else for(const side of [-1,1]){
  const free=Math.max(0,-side*pass)
  const depth=side*swing
  const reach=side*(span*.69*swing-span)-free*2
  const footY=lift+(depth-1)*travel-free*4.8
  for(let row=Math.floor(start/unit);row<size;row+=3){
   const boundary=(rig.seams[row]??rig.mid)*unit
   const x=side<0?0:boundary,width=side<0?boundary:100-boundary
   const y=row*unit,f=Math.min(1,(y-start)/(96-start))
   const bend=Math.sin(f*Math.PI)
   const dx=reach*f+free*bend*4-sway*f
   const dy=footY*f+free*bend*.8
   ctx.drawImage(tile,x/unit,row,width/unit,3,x+dx,y+dy,width,4.7*unit)
  }
 }
 ctx.translate(hip,start)
 if(!quiet)ctx.rotate(pass*.019)
 ctx.drawImage(tile,0,0,size,(start+1)/unit,-hip,-start,100,start+1)
}
