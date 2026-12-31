// Each solid is shared by collision, vision rays, the map and the 3D room.
export function dressPlan(g,item){
 function block(kind,x,z,w,d){g.blocks.push({kind,x,z,w,d})}
 function wall(x,z,w,d){block('partition',x,z,w,d)}
 function boxes(x,z){block('cartons',x,z,.86,.82)}
 if(!g.level){
  // The kitchen passes through to a narrow veranda behind the sleeping room.
  wall(3.15,5,3.1,.19)
  wall(5.05,2.38,.18,1.56)
  wall(6.97,3.38,.2,3.56)
  wall(8.53,1.72,3.32,.24)
  wall(5.18,9.24,.2,3.78)
  wall(7.46,7.27,1.65,.22)
  block('cabinet',.34,8,.64,2)
  block('bed',9.44,9.94,2.18,1.18)
  block('cabinet',3.85,11.67,2.24,.6)
  block('screen',11.72,3.4,.48,2.3)
  item(10.28,7.12,50)
  item(7.14,10.36,75)
 }else if(g.level===1){
  // A spine of workstations opens onto a records annex through two doors.
  g.w+=5
  for(const x of [3.5,8.5,13.5]){
   wall(x,2.52,2.96,.18)
   wall(x===8.5?x+1.63:x-1.63,3.48,.18,2.05)
  }
  wall(3.48,7.56,3.23,.16)
  wall(8.5,7.56,3.23,.16)
  wall(13.02,7.25,2.8,.24)
  wall(11.74,8.9,.24,3.4)
  wall(16.98,1.97,.2,.86)
  wall(16.98,6,.2,3.92)
  wall(16.98,9.8,.2,1.44)
  block('shelf',19,3.2,1.35,3)
  block('cabinet',21.72,5.6,.54,4.1)
  block('desk',19,8.3,3,1.55)
  block('cabinet',8.5,11.72,3.4,.488)
  boxes(14.9,10.05);boxes(17.86,5.46);boxes(4.58,1.93);boxes(20.04,9.98)
  item(19.55,8.85,150,'gem',.91);item(20.65,2,100,'coins')
  item(18.05,6.62,75)
 }else{
  // Small shop corridors and a midway with two banks of arcade machines.
  for(const x of [3.5,8.5,13.5,18.5]){
   wall(x,2.25,3.08,.18)
   wall(x,15.38,3.07,.22)
  }
  for(const x of [8.5,13.5,18.5]){
   block('arcade',x,12.25,2.41,.72)
  }
  wall(14.98,3.63,.22,2.7)
  wall(17.04,3.32,.2,2.25)
  wall(14.86,8.3,.19,3.44)
  wall(17.14,8.63,.21,2.76)
  wall(9.95,13.42,.19,3.08)
  block('cabinet',21.72,8.55,.54,3.14)
  block('cabinet',.28,3.7,.54,2.82)
  boxes(19.9,5.02);boxes(12.23,4.9)
  item(14.2,7.32,75);item(20.27,9.91,100,'coins')
 }
}
