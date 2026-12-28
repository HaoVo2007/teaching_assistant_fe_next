// Soft silhouettes: foreground legs are part of the animal's continuous body path.
// The same articulated foot placement drives both silhouette and skin/fur shading.
import {type Pen,type AnimalPose,foot,fill,stroke,linear,radial,oval} from "./rig"
import {texture} from "./detail"

export type Palette={highlight:string;light:string;mid:string;shade:string;deep:string;edge:string;rim:string}
type LegProfile={upper:number;knee:number;ankle:number;paw:number;reach:number;lift:number;bend:number;toes:number;fur?:boolean;hoof?:boolean;hoofColor?:string;natural?:boolean}
export function softLeg(a:AnimalPose,x:number,y:number,phase:number,profile:LegProfile,far=false,ground=0,spread=0){
 const f=foot(a.gait,phase,profile.reach,profile.lift,a.motion)
 const {upper,knee,ankle,paw,bend}=profile,ex=x+f.x+(far?5:0)+spread,ey=ground+f.y-(far?4:0),len=ground-y
 const kx=x+bend+(f.x+spread)*.36,ky=y+len*.51+f.y*.45
 const start=`${x+upper} ${y}`,end=`${x-upper} ${y}`
 const curve=profile.natural?`C ${x+upper+1} ${y+len*.19} ${kx+knee+1} ${ky-7} ${kx+knee} ${ky}
 Q ${kx+knee-1} ${ky+len*.18} ${ex+ankle-1} ${ey-13}
 Q ${ex+ankle+1} ${ey-9} ${ex+paw} ${ey-7}
 Q ${ex+paw+2} ${ey-4} ${ex+paw} ${ey-1}
 Q ${ex+2} ${ey+1} ${ex-paw*.7} ${ey}
 Q ${ex-paw-1} ${ey-3} ${ex-ankle} ${ey-10}
 C ${ex-ankle-2} ${ey-23} ${kx-knee} ${ky+5} ${kx-knee} ${ky}
 C ${kx-knee-3} ${ky-len*.12} ${x-upper-2} ${y+len*.15} ${end}`:`C ${x+upper+3} ${y+len*.20} ${kx+knee+2} ${ky-4} ${kx+knee} ${ky}
 C ${kx+knee-1} ${ky+len*.18} ${ex+ankle} ${ey-15} ${ex+ankle+2} ${ey-10}
 Q ${ex+paw+4} ${ey-6} ${ex+paw} ${ey-2}
 Q ${ex+paw*.25} ${ey+1.5} ${ex-paw+2} ${ey}
 Q ${ex-paw-2} ${ey-2} ${ex-ankle} ${ey-10}
 C ${ex-ankle-1} ${ey-22} ${kx-knee} ${ky+8} ${kx-knee} ${ky}
 C ${kx-knee-2} ${ky-len*.11} ${x-upper-5} ${y+len*.22} ${end}`
 return {x,y,ex,ey,kx,ky,start,end,curve,d:`M${start} ${curve} Q${x} ${y-8} ${start}Z`,profile,far}
}
export type SoftLeg=ReturnType<typeof softLeg>
export function paintLeg(p:Pen,l:SoftLeg,c:Palette,near=false){
 const {x,y,ex,ey,kx,ky,profile:{toes,paw,upper,fur,hoof,hoofColor}}=l
 if(!near)fill(p,l.d,linear(p,x-upper,y,x+upper,ey,c.mid,c.shade,c.deep),c.edge,.65)
 p.save();p.clip(new Path2D(l.d))
 // The shadow attaches to the back of the limb, rather than a hard joint outline.
 fill(p,l.d,near?linear(p,x-upper,y,x+upper,ey,c.light+"00",c.mid+"30",c.deep+"50"):linear(p,x-upper,y,x+upper,ey,c.mid,c.shade,c.deep))
 oval(p,kx-3,ky-5,Math.max(5,upper*.8),Math.max(8,(ey-y)*.29),radial(p,kx-3,ky-5,upper*1.3,c.highlight+"20",c.highlight+"00"))
 if(!near)oval(p,x,y-2,upper*1.3,16,radial(p,x,y-2,upper*1.3,c.deep+"4b",c.deep+"00"))
 if(!fur&&near){stroke(p,`M${kx-5} ${ky-5} Q${kx-2} ${ky-8} ${kx+4} ${ky-5} M${kx-4} ${ky-1} q5 -2 9 0`,c.deep+"36",.85)}
 if(fur)stroke(p,`M${kx-4} ${ky+5} q-2 6 0 11 M${kx+2} ${ky+1} q-2 8 1 14`,c.edge+"42",.8)
 if(hoof){
  fill(p,`M${ex-paw-5} ${ey-10} Q${ex} ${ey-12} ${ex+paw+5} ${ey-8} V${ey+3} H${ex-paw-5}Z`,linear(p,ex,ey-10,ex,ey+2,hoofColor??"#6b5b4f","#403b36"))
  stroke(p,`M${ex-paw*.6} ${ey-8} Q${ex} ${ey-9} ${ex+paw*.7} ${ey-7}`,"#e5d8c26b",.7)
  stroke(p,`M${ex+1} ${ey-5} l.4 5`,"#242d306b",.7)
 }else for(let i=0;i<toes;i++){
  const tx=ex+(i-(toes-1)/2)*paw*1.5/toes
  if(fur)stroke(p,`M${tx} ${ey-5} q-1 2 0 5`,c.deep+"8c",.9)
  else fill(p,`M${tx-2.5} ${ey-1} Q${tx-3} ${ey-6} ${tx} ${ey-6} Q${tx+3} ${ey-6} ${tx+2.4} ${ey}Z`,linear(p,tx,ey-6,tx,ey,"#f0e4cd","#b5a492","#8a8074"))
 }
 p.restore()
}
export function softCoat(p:Pen,a:AnimalPose,d:string,bounds:readonly [number,number,number,number],c:Palette,seed:number,material:"hide"|"fur"|"feather"){
 const [x,y,w,h]=bounds
 fill(p,d,radial(p,x+w*.40,y+h*.14,w*.72,c.highlight,c.light,c.mid,c.shade,c.deep),c.edge,.85)
 p.save();p.clip(new Path2D(d))
 fill(p,d,linear(p,0,y,0,y+h,c.rim+"29",c.light+"00",c.deep+"53"))
 texture(p,d,bounds,material,seed,a.detail,c.deep+"26",c.rim+"34")
 p.restore()
}
export function coatGlow(p:Pen,d:string,x:number,y:number,rx:number,ry:number,color:string){
 p.save();p.clip(new Path2D(d));oval(p,x,y,rx,ry,radial(p,x,y,rx,color+"85",color+"00"));p.restore()
}
export function legDebug(p:Pen,a:AnimalPose,...legs:SoftLeg[]){
 if(!a.debug)return
 for(const l of legs){stroke(p,`M${l.x} ${l.y} L${l.kx} ${l.ky} L${l.ex} ${l.ey}`,"#00eaff",1.3);oval(p,l.kx,l.ky,2.5,2.5,"#fff")}
}

// A local skull frame keeps the ears, muzzle, eye and neck contour synchronized.
export function headFrame(x:number,y:number,angle:number,size=1){
 const cs=Math.cos(angle),sn=Math.sin(angle)
 return {x,y,angle,size,pt:(u:number,v:number)=>`${x+(u*cs-v*sn)*size} ${y+(u*sn+v*cs)*size}`}
}
