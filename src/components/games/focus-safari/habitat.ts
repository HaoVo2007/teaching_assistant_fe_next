// One coordinate model shared by the visible watering hole and navigation.
export const HORIZON=118
export const LAKE={x:777,y:339,scaleX:.72,scaleY:.78,rx:118.08,ry:42.12}
export const BANK={left:643,right:907,top:294,bottom:389}
export const inLake=(x:number,y:number)=>((x-LAKE.x)/LAKE.rx)**2+((y-LAKE.y)/LAKE.ry)**2<1
export const inBank=(x:number,y:number)=>x>BANK.left&&x<BANK.right&&y>BANK.top&&y<BANK.bottom
export const rocks=[{x:30,y:342,s:.47},{x:181,y:427,s:.55},{x:596,y:391,s:.46},{x:940,y:439,s:.50},{x:340,y:267,s:.32},{x:614,y:263,s:.27},{x:926,y:486,s:.45}]
