// Common articulation and painting helpers, not a shared animal silhouette.
import {type Pen,type AnimalPose,fill,radial,foot,limb} from "./rig"
import {texture,surfaceShade} from "./detail"
type Coat=Parameters<typeof limb>[6]
export function legs(p:Pen,a:AnimalPose,points:readonly (readonly [number,number,number,number])[],range:number,lift:number,coat:Coat){
 for(let i=0;i<points.length;i++){
  const [x,y,phase,knee]=points[i],far=i<2&&points.length===4,f=foot(a.gait,phase,range,lift,a.motion)
  if(far){f.x+=5;f.y-=4}
  limb(p,x,y,-y,knee,f,far?{...coat,light:coat.mid,mid:coat.dark}:coat,a.debug)
 }
}
export function paint(p:Pen,a:AnimalPose,d:string,bounds:readonly [number,number,number,number],colors:readonly [string,string,string,string],seed:number,material:"fur"|"hide"|"feather"="fur"){
 const [x,y,w,h]=bounds
 fill(p,d,radial(p,x+w*.36,y+h*.16,w*.85,...colors),colors[3],1.25)
 surfaceShade(p,d,y,y+h,"#fff6db27","#1c233e44")
 texture(p,d,bounds,material,seed,a.detail,"#15233045","#fff2d04d")
}
