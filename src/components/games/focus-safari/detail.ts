// Procedural surface detail, cached in local animal coordinates.
// No textures/images are loaded; the marks move with the articulated part.
import {type Pen,random,path,stroke,linear,fill,radial} from "../focus-island/art"
type Bounds=readonly [number,number,number,number]
type Material="fur"|"hide"|"feather"
type Grain={dark:Path2D;light:Path2D}
const grainCache=new Map<string,Grain>()
function marks(bounds:Bounds,material:Material,seed:number,density:number):Grain{
  const key=[...bounds,material,seed,density].join(":")
  const cached=grainCache.get(key);if(cached)return cached
  const [x,y,w,h]=bounds,r=random(seed),dark=new Path2D(),light=new Path2D()
  for(let i=0;i<density;i++){
    const px=x+r()*w,py=y+r()*h
    const len=material==="hide"?2+r()*3:material==="feather"?4+r()*5:2+r()*4
    if(material==="hide"){
      const q=len*.55
      dark.moveTo(px-q,py);dark.quadraticCurveTo(px,py+q*.8,px+q,py-.3)
      light.moveTo(px-q,py-1.1);light.quadraticCurveTo(px,py+q*.65-1,px+q,py-1.2)
    }else{
      const dx=-len*(.65+r()*.4),dy=len*(material==="feather"?.85:.30+r()*.24)
      dark.moveTo(px,py);dark.quadraticCurveTo(px+dx*.25,py+dy*.7,px+dx,py+dy)
      light.moveTo(px,py-.8);light.quadraticCurveTo(px+dx*.25,py+dy*.7-.8,px+dx,py+dy-.8)
    }
  }
  const result={dark,light};grainCache.set(key,result);return result
}
export function texture(p:Pen,outline:string|Path2D,bounds:Bounds,material:Material,seed:number,detail=true,dark="#342a2530",light="#fff4d04a"){
  if(!detail)return
  const density=Math.min(115,Math.max(14,Math.round(bounds[2]*bounds[3]/(material==="hide"?73:60))))
  const q=marks(bounds,material,seed,density)
  p.save();p.clip(typeof outline==="string"?path(outline):outline)
  stroke(p,q.dark,dark,material==="hide"?.75:.85)
  stroke(p,q.light,light,material==="hide"?.6:.7)
  p.restore()
}
// Contact creases are drawn with a soft highlight directly on the upper lip.
export function folds(p:Pen,lines:readonly string[],dark:string,light:string,width=1){
  for(const d of lines){
    stroke(p,d,dark,width)
    p.save();p.translate(0,-.85);stroke(p,d,light,width*.65);p.restore()
  }
}
export function muscle(p:Pen,shape:string,x:number,y:number,r:number,light:string,transparent:string,outline?:string|Path2D){
  if(outline){p.save();p.clip(typeof outline==="string"?path(outline):outline)}
  fill(p,shape,radial(p,x,y,r,light,transparent))
  if(outline)p.restore()
}
export function surfaceShade(p:Pen,outline:string|Path2D,top:number,bottom:number,upper:string,lower:string){
  p.save();p.clip(typeof outline==="string"?path(outline):outline)
  p.fillStyle=linear(p,0,top,0,bottom,upper,"#ffffff00",lower)
  // The clipping path contains the exact organic anatomy.
  p.fill(typeof outline==="string"?path(outline):outline)
  p.restore()
}
