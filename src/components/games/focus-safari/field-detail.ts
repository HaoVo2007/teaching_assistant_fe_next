// Fine tapered guard hairs follow a local anatomical flow. Seeded and cached;
// no per-frame random variation or external assets.
import {type Pen, type AnimalPose, random, stroke, fill, radial, linear} from "./rig"
type Bounds=readonly [number,number,number,number]
const cache=new Map<string,[Path2D,Path2D]>()
export function guardHairs(p:Pen,a:AnimalPose,outline:string,box:Bounds,seed:number,angle:number,dark:string,light:string){
 if(a.detail===false)return
 const key=[...box,seed,angle].join(":");let pair=cache.get(key)
 if(!pair){
  const [x,y,w,h]=box,r=random(seed),lo=new Path2D(),hi=new Path2D()
  for(let i=0;i<Math.min(340,Math.round(w*h/36));i++){
   const px=x+r()*w,py=y+r()*h,theta=angle+(r()-.5)*.8,ln=2+r()*6,dx=Math.cos(theta)*ln,dy=Math.sin(theta)*ln
   lo.moveTo(px,py);lo.quadraticCurveTo(px+dx*.56,py+dy*.32,px+dx,py+dy)
   hi.moveTo(px,py-.6);hi.quadraticCurveTo(px+dx*.56,py+dy*.32-.6,px+dx*.85,py+dy*.85-.6)
  }
  pair=[lo,hi];cache.set(key,pair)
 }
 p.save();p.clip(new Path2D(outline));stroke(p,pair[0],dark,.66);stroke(p,pair[1],light,.48);p.restore()
}
export function anatomyShade(p:Pen,outline:string,shape:string,x:number,y:number,r:number,color:string){
 p.save();p.clip(new Path2D(outline));fill(p,shape,radial(p,x,y,r,color,color.slice(0,7)+"00"));p.restore()
}
// Smaller almond-shaped gaze, strongly shaded brow, small reflection.
export function wildlifeEye(p:Pen,a:AnimalPose,x:number,y:number,r:number,iris:string){
 const opening=Math.max(.05,a.blink),h=r*.55*opening
 const d=`M${x-r*1.25} ${y} Q${x-.1*r} ${y-h*1.65} ${x+r*1.14} ${y-h*.12} Q${x+r*.16} ${y+h*1.62} ${x-r*1.25} ${y}Z`
 fill(p,d,"#272820")
 p.save();p.clip(new Path2D(d))
 const cx=x+r*.22+a.look*r*.17
 fill(p,`M${cx-r*.8} ${y-h*2} h${r*1.6} v${h*4} h${-r*1.6}Z`,radial(p,cx,y,r,iris,"#8b713f","#3b3429"))
 fill(p,`M${cx-.31*r} ${y-h*2} Q${cx+.31*r} ${y-h*2} ${cx+.33*r} ${y} Q${cx+.22*r} ${y+h*2} ${cx-.32*r} ${y+h*2}Z`,"#222221")
 if(opening>.4)fill(p,`M${cx-r*.25} ${y-h*.75} q${r*.25} ${-r*.12} ${r*.32} ${r*.03} q${r*.04} ${r*.24} ${-r*.28} ${r*.21}Z`,"#fff8e8")
 p.restore()
 stroke(p,`M${x-r*1.3} ${y-.3} Q${x} ${y-h*1.95} ${x+r*1.23} ${y-h*.12}`,"#29251f",.95)
 if(opening>.45)stroke(p,`M${x-r*.75} ${y+h*.7} Q${x} ${y+h*1.25} ${x+r*.73} ${y+h*.65}`,"#f4dec890",.5)
}
// Fine lines on exposed face follow bone, rather than giving it a round border.
export function cheekShade(p:Pen,d:string,x:number,y:number,r:number,light:string,dark:string){
 fill(p,d,linear(p,x,y-r,x+r*.4,y+r,light,dark))
}
