import {type Pen,fill,stroke,linear} from "./rig"
export function plume(p:Pen,x:number,y:number,ex:number,ey:number,w:number,colors:readonly string[],detail=true){
 const dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy)||1,nx=-dy/len*w,ny=dx/len*w
 const d=`M${x} ${y} C${x+dx*.22+nx} ${y+dy*.22+ny} ${x+dx*.67+nx*.67} ${y+dy*.67+ny*.67} ${ex} ${ey} C${x+dx*.73-nx*.55} ${y+dy*.73-ny*.55} ${x+dx*.24-nx} ${y+dy*.24-ny} ${x} ${y}Z`
 fill(p,d,linear(p,x,y,ex,ey,...colors))
 if(detail)stroke(p,`M${x+dx*.17} ${y+dy*.17} Q${x+dx*.55+nx*.18} ${y+dy*.55+ny*.18} ${ex} ${ey}`,"#fff6e566",.75)
}
