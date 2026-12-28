// Shared illustration primitives. All paths and textures are generated in code.
export type Pen = CanvasRenderingContext2D
export type Point = {x:number;y:number}
export const W=960,H=540,TAU=Math.PI*2
export const clamp=(n:number,min=0,max=1)=>Math.max(min,Math.min(max,n))
export const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}
export const growth=(p:number,start:number,end:number)=>smooth((p-start)/(end-start))
export function random(seed:number){
  let n=seed>>>0
  return ()=>{n=(n+0x6d2b79f5)>>>0;let v=n;v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);return ((v^v>>>14)>>>0)/4294967296}
}
export const wind=(t:number,phase:number,strength:number)=>strength*(Math.sin(t*1.35+phase)*.65+Math.sin(t*.71+phase*1.7)*.35)
const cache=new Map<string,Path2D>()
export function path(d:string){let p=cache.get(d);if(!p){p=new Path2D(d);if(cache.size>=700)cache.delete(cache.keys().next().value!);cache.set(d,p)}return p}
export function fill(p:Pen,d:string|Path2D,c:string|CanvasGradient,edge?:string,weight=1){
  const q=typeof d==="string"?path(d):d;p.fillStyle=c;p.fill(q)
  if(edge){p.strokeStyle=edge;p.lineWidth=weight;p.lineJoin="round";p.stroke(q)}
}
export function stroke(p:Pen,d:string|Path2D,c:string|CanvasGradient,w=1){
  p.strokeStyle=c;p.lineWidth=w;p.lineJoin="round";p.lineCap="round";p.stroke(typeof d==="string"?path(d):d)
}
export function linear(p:Pen,x:number,y:number,x2:number,y2:number,...colors:string[]){
  const g=p.createLinearGradient(x,y,x2,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
export function radial(p:Pen,x:number,y:number,r:number,...colors:string[]){
  const g=p.createRadialGradient(x-r*.23,y-r*.28,0,x,y,r);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
export function oval(p:Pen,x:number,y:number,rx:number,ry:number,c:string|CanvasGradient){
  p.beginPath();p.ellipse(x,y,rx,ry,0,0,TAU);p.fillStyle=c;p.fill()
}
export function local(p:Pen,x:number,y:number,draw:()=>void,sx=1,sy=sx,rotation=0){
  p.save();p.translate(x,y);p.rotate(rotation);p.scale(sx,sy);draw();p.restore()
}
export function shadow(p:Pen,x:number,y:number,rx:number,ry:number,alpha=.28){
  local(p,x,y,()=>oval(p,0,0,rx,rx,radial(p,0,0,rx,`rgba(32,65,58,${alpha})`,`rgba(32,65,58,${alpha*.55})`,"#20413a00")),1,ry/rx)
}
export function organicPath(points:readonly Point[],tension=.18){
  const q=new Path2D();q.moveTo(points[0].x,points[0].y)
  for(let i=0;i<points.length;i++){
    const a=points[(i+points.length-1)%points.length],b=points[i],c=points[(i+1)%points.length],d=points[(i+2)%points.length]
    q.bezierCurveTo(b.x+(c.x-a.x)*tension,b.y+(c.y-a.y)*tension,c.x-(d.x-b.x)*tension,c.y-(d.y-b.y)*tension,c.x,c.y)
  }
  q.closePath();return q
}
export function leaf(p:Pen,x:number,y:number,angle:number,size:number,light="#c7e58a",mid="#7ebc60",dark="#45844e"){
  local(p,x,y,()=>{
    fill(p,"M0 0 C-10 -6 -13 -21 1 -33 C16 -22 12 -7 0 0Z",linear(p,-10,-30,10,0,light,mid,dark),"#3e795548",.7)
    stroke(p,"M0 -1 Q2 -15 1 -30 M1 -12 L-6 -20 M2 -17 L8 -23","#e6f3b480",.8)
  },size,size,angle)
}
