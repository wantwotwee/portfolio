// The CRT and game library share a 256 × 192 pixel sunset.
export function sunset(g){
 let seed=937
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function rect(color,...bounds){g.fillStyle=color;g.fillRect(...bounds)}
 const sky=g.createLinearGradient(0,0,0,125)
 ;['#16174e','#564bbe','#da65ac','#ff9155'].forEach((c,i)=>sky.addColorStop(i/3,c))
 rect(sky,0,0,256,192)
 for(let i=0;i<108;i++)rect('#ffdcca',rand()*256|0,rand()*72|0,1,1)
 for(let y=-36;y<=36;y++){
  let r=Math.round(Math.sqrt(36*36-y*y))
  if(y<4||y%6>1)rect(y<0?'#ffe496':'#ffaf61',128-r,80+y,2*r,1)
 }
 for(let j=0;j<3;j++)for(let x=0;x<256;x++){
  let y=106+j*13-Math.abs(x-128)*.33+9*Math.sin(x*.085+j*4)+4*Math.sin(x*.24)+rand()*2
  rect(['#95447f','#512f83','#211954'][j],x,y|0,1,100)
 }
 rect('#262369',0,121,256,71)
 for(let i=0;i<470;i++){
  let y=rand()*71,x=rand()*256
  rect(Math.abs(x-128)<12+y*.63?rand()<.53?'#ff9678':'#de6195':'#5751ab',x|0,121+(y|0),2+(rand()*12|0),1)
 }
 for(let k of [-1,1])for(let j=0;j<23;j++){
  let x=128+k*(70+j*2.8),y=149+j*.97,h=15+rand()*j*4
  rect('#100f30',x|0,y|0,4,60)
  for(let t=0;t<h;t+=2){let r=1+t*.18*(.6+rand()*.4);rect('#100f30',x-r|0,y-h+t|0,2*r|0,3)}
 }
}
