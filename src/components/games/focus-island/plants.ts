import {type Pen,type Point,TAU,clamp,growth,random,wind,fill,stroke,linear,radial,oval,local,shadow,organicPath,leaf} from "./art"

type Branch={parent:number;end:Point;bend:number;width:number;unlock:number}
type Crown={branch:number;x:number;y:number;rx:number;ry:number;outline:Path2D;leaves:{x:number;y:number;size:number;angle:number;shade:number}[];phase:number;tile?:HTMLCanvasElement;lowTile?:HTMLCanvasElement}
export type Broadleaf="apple"|"orange"|"cherry"
export type AppleTree={kind:Broadleaf;branches:Branch[];crowns:Crown[];fruit:{crown:number;x:number;y:number;s:number}[]}
export function makeAppleTree(seed:number,kind:Broadleaf="apple"):AppleTree {
  const r=random(seed)
  // Parent-indexed branching skeleton. Child lengths grow independently.
  const branches:Branch[]=[
    {parent:-1,end:{x:5,y:-108},bend:-10,width:22,unlock:0},
    {parent:0,end:{x:-53,y:-154},bend:-10,width:12,unlock:.26},
    {parent:0,end:{x:61,y:-144},bend:12,width:11,unlock:.30},
    {parent:0,end:{x:2,y:-189},bend:7,width:13,unlock:.28},
    {parent:1,end:{x:-100,y:-162},bend:-12,width:7,unlock:.44},
    {parent:1,end:{x:-48,y:-199},bend:-8,width:6,unlock:.46},
    {parent:2,end:{x:98,y:-155},bend:12,width:6,unlock:.45},
    {parent:2,end:{x:57,y:-186},bend:9,width:7,unlock:.49},
    {parent:3,end:{x:-24,y:-221},bend:-7,width:5,unlock:.52},
    {parent:3,end:{x:26,y:-209},bend:9,width:5,unlock:.54}
  ]
  const crowns:Crown[]=[]
  for(let i=4;i<10;i++){
    const b=branches[i]
    for(let j=0;j<2;j++){
      const sign=j===0?-1:1
      const end={x:b.end.x+sign*(15+r()*15),y:b.end.y-10-r()*22}
      const child=branches.length;branches.push({parent:i,end,bend:sign*6,width:3.3,unlock:.60+j*.04})
      const rx=32+r()*13,ry=25+r()*9
      const points=Array.from({length:19},(_,k)=>{const a=k*TAU/19,f=.80+r()*.25;return {x:Math.cos(a)*rx*f,y:Math.sin(a)*ry*f}})
      const leaves=Array.from({length:34},()=>{const a=r()*TAU,d=Math.sqrt(r())*.86;return {x:Math.cos(a)*rx*d,y:Math.sin(a)*ry*d,size:.16+r()*.23,angle:r()*TAU,shade:r()}})
      crowns.push({branch:child,x:0,y:-7,rx,ry,outline:organicPath(points,.20),leaves,phase:r()*TAU})
    }
  }
  const fruit=Array.from({length:13},(_,i)=>({crown:i%crowns.length,x:-17+r()*34,y:2+r()*18,s:.67+r()*.34}))
  if(kind!=="apple")for(const b of branches){b.end.x*=kind==="cherry"?1.22:.86;b.end.y*=kind==="cherry"?.84:.90}
  return {kind,branches,crowns,fruit}
}
function branch(p:Pen,start:Point,end:Point,bend:number,width:number){
  const dx=end.x-start.x,dy=end.y-start.y,len=Math.hypot(dx,dy)
  if(len<.8||width<.3)return
  const nx=-dy/len,ny=dx/len
  const w=width*.5,e=width*.23
  const ax=start.x+nx*w,ay=start.y+ny*w,bx=start.x-nx*w,by=start.y-ny*w
  const cx=start.x+dx*.45+nx*bend,cy=start.y+dy*.45+ny*bend
  const ex=end.x+nx*e,ey=end.y+ny*e,fx=end.x-nx*e,fy=end.y-ny*e
  const q=new Path2D();q.moveTo(ax,ay);q.quadraticCurveTo(cx+nx*w*.6,cy+ny*w*.6,ex,ey);q.lineTo(fx,fy);q.quadraticCurveTo(cx-nx*w*.6,cy-ny*w*.6,bx,by);q.closePath()
  fill(p,q,linear(p,ax,ay,bx,by,"#cfa477","#a87855","#79543f","#624939"),"#694c4040",.7)
  const ridge=new Path2D();ridge.moveTo(start.x-nx*w*.48,start.y-ny*w*.48);ridge.quadraticCurveTo(cx-nx*w*.36,cy-ny*w*.36,end.x-nx*e*.5,end.y-ny*e*.5)
  stroke(p,ridge,"#f3c99485",Math.max(.6,width*.095))
  if(width>8){
    const ridge2=new Path2D();ridge2.moveTo(start.x+nx*w*.45,start.y+ny*w*.45);ridge2.quadraticCurveTo(cx+nx*w*.5,cy+ny*w*.5,end.x+nx*e*.5,end.y+ny*e*.5)
    stroke(p,ridge2,"#61463266",Math.max(.6,width*.11))
  }
}
function apple(p:Pen,x:number,y:number,s:number,a:number,orange=false){
  local(p,x,y,()=>{
    stroke(p,"M0 -12 Q1 -18 6 -21","#674e38",2)
    leaf(p,2,-15,1.08,.3,"#d0eaa2","#83b95b","#3c8050")
    if(orange){oval(p,0,2,13,14,radial(p,-2,-1,17,"#ffefa4","#ffb94d","#e47b28","#ac542a"));for(let i=0;i<5;i++)oval(p,-6+i*3,6+Math.sin(i)*3,.6,.6,"#9e622f70")}
    else fill(p,"M0 -10 C-12 -17 -19 -4 -13 8 Q-7 21 0 16 Q7 20 12 9 C19 -4 11 -17 0 -10Z",radial(p,0,0,20,"#ffe291","#f77c59","#c43d40","#8b3851"),"#9e4047",.85)
    stroke(p,"M-9 -8 Q-13 -2 -10 3","#fff2c69c",2)
  },s,s,a)
}
function drawCrown(p:Pen,c:Crown,i:number,detail:boolean,kind:Broadleaf){
  const paint=(p:Pen)=>{
          const dark=kind==="cherry"?"#c77d9a":i%3===0?"#347d52":"#4a9252",mid=kind==="cherry"?"#eaa7bc":i%3===0?"#72b56a":"#8bc66d",light=kind==="cherry"?"#fff0e5":i%3===0?"#c6e59c":"#d8e9a5"
          fill(p,c.outline,radial(p,-c.rx*.12,-c.ry*.14,c.rx*1.2,light,mid,dark,kind==="cherry"?"#ad6a91":"#34754f"),kind==="cherry"?"#bf809b55":"#43865566",1)
          p.save();p.clip(c.outline)
          const count=detail?c.leaves.length:Math.floor(c.leaves.length*.45)
          for(let j=0;j<count;j++){
            const l=c.leaves[j]
            if(kind==="cherry"){local(p,l.x,l.y,()=>{for(let j=0;j<5;j++)local(p,0,0,()=>oval(p,0,-4,3.5,4.3,radial(p,0,-4,5,"#fff9eb","#f6c8d6","#e69ab5")),1,1,j*TAU/5);oval(p,0,0,1.6,1.6,"#d6a246")},l.size*2.5)}
            else leaf(p,l.x,l.y,l.angle,l.size,l.shade>.56?"#e6efb2":"#b7da8f",l.shade>.5?"#9acb73":"#73ae5e","#4d975d")
          }
          p.restore()
  }
  if(typeof document==="undefined"){paint(p);return}
  const key=detail?"tile":"lowTile",pad=8,rx=Math.ceil(c.rx+pad),ry=Math.ceil(c.ry+pad)
  let tile=c[key]
  if(!tile){
    tile=document.createElement("canvas");tile.width=rx*4;tile.height=ry*4
    const q=tile.getContext("2d")
    if(!q){paint(p);return}
    q.setTransform(2,0,0,2,rx*2,ry*2);paint(q);c[key]=tile
  }
  p.drawImage(tile,-rx,-ry,rx*2,ry*2)
}
export function appleTree(p:Pen,tree:AppleTree,x:number,y:number,progress:number,t:number,w:number,scale=1,detail=true,fruit=progress){
  if(progress<=0)return 0
  const g=clamp(progress),ends:Point[]=[],ratios:number[]=[]
  let visible=0
  shadow(p,x+20*scale,y+5*scale,(85*g+15)*scale,(20*g+4)*scale,.27)
  local(p,x,y,()=>{
    const root=growth(g,0,.25)
    if(root>0)local(p,0,0,()=>fill(p,"M-18 1 Q-7 -11 -9 -25 L13 -24 Q13 -8 28 2 Q10 6 0 1 Q-9 8 -18 1Z",linear(p,-20,-15,25,5,"#d0a475","#916443","#624536"),"#6d503955",.8),root)
    for(let i=0;i<tree.branches.length;i++){
      const b=tree.branches[i],start=b.parent<0?{x:0,y:0}:ends[b.parent]
      const ratio=growth(g,b.unlock,Math.min(1,b.unlock+.40))
      const natural=b.parent<0?{x:0,y:0}:tree.branches[b.parent].end
      const sway=wind(t,i*.7,w)*(i===0?1.7:4.3)
      const end={x:start.x+(b.end.x-natural.x+sway)*ratio,y:start.y+(b.end.y-natural.y)*ratio}
      ends.push(end);ratios.push(ratio)
      branch(p,start,end,b.bend*ratio,b.width*(.2+.8*root)*Math.sqrt(ratio))
      if(ratio>.01)visible++
    }
    // Leaf buds open in order of the branch skeleton; broad foliage grows last.
    const order=tree.crowns.map((c,i)=>({c,i})).sort((a,b)=>ends[a.c.branch].y-ends[b.c.branch].y)
    for(const {c,i} of order){
      const k=growth(g,.47+(i%4)*.055,.86+(i%3)*.06)*ratios[c.branch]
      if(k<.006)continue
      visible++
      const end=ends[c.branch]
      local(p,end.x+c.x,end.y+c.y,()=>{
        drawCrown(p,c,i,detail,tree.kind)
        // Fruit and stem inherit each crown's wind transform.
        const fruitGrowth=tree.kind==="cherry"?0:growth(fruit,.05,1)
        if(fruitGrowth>0)for(const f of tree.fruit)if(f.crown===i)apple(p,f.x,f.y,f.s*fruitGrowth,wind(t,c.phase+f.x,w)*.08,tree.kind==="orange")
      },k,k,wind(t,c.phase,w)*.035)
    }
    if(g<.65){const tip=ends[0];leaf(p,tip.x,tip.y,-.6,.65*root);leaf(p,tip.x,tip.y,.7,.55*root)}
  },scale)
  return visible
}
type Flower={x:number;y:number;size:number;phase:number;unlock:number;color:number}
export function makeFlowers(seed:number):Flower[]{
  const r=random(seed+993)
  return Array.from({length:15},(_,i)=>({x:(r()-.5)*118,y:(r()-.5)*39,size:.55+r()*.50,phase:r()*TAU,unlock:.15+r()*.35,color:i%4})).sort((a,b)=>a.y-b.y)
}
const petals=[["#fff7d2","#f5c85f","#d79b37"],["#ffe3e8","#f2a9be","#b76c96"],["#faf0ff","#c2b4eb","#8477bc"],["#fffdeb","#f3eee0","#b5c5d0"]]
function blossom(p:Pen,w:number,color:number){
  const colors=petals[color]
  for(let i=0;i<7;i++)local(p,0,0,()=>{
    fill(p,"M0 2 C-5 -1 -12 -11 -6 -19 C-2 -23 6 -21 8 -15 Q10 -7 0 2Z",radial(p,0,-13,16,...colors),"#90685e25",.65)
    stroke(p,"M0 0 Q-2 -10 0 -16","#fff8e3a0",.65)
  },1,w,i*TAU/7)
  oval(p,0,0,5.8,5.5,radial(p,0,0,6,"#fff1a1","#e9b456","#b77c42"))
  for(let i=0;i<7;i++){const a=i*TAU/7;oval(p,Math.cos(a)*3.2,Math.sin(a)*3.2,.65,.65,"#a9763f")}
}
export function flowers(p:Pen,list:Flower[],x:number,y:number,progress:number,t:number,w:number,scale=1){
  let count=0
  for(const f of list){
    const g=growth(progress,f.unlock,Math.min(1,f.unlock+.51));if(g<=0)continue
    count++
    const px=x+f.x*scale,py=y+f.y*scale,s=f.size*scale
    shadow(p,px,py,11*s,4*s,.17)
    local(p,px,py,()=>{
      const h=(30+f.size*15)*g,sway=wind(t,f.phase,w)*4*g
      const stem=new Path2D();stem.moveTo(0,0);stem.quadraticCurveTo(-sway*.7,-h*.5,sway,-h)
      stroke(p,stem,"#467e4b",2.5);stroke(p,stem,"#b4d47c",.9)
      leaf(p,-sway*.25,-h*.38,-.95,.40*g)
      leaf(p,sway*.3,-h*.62,.9,.32*g)
      local(p,sway,-h,()=>blossom(p,.24+.76*growth(g,.3,1),f.color),g*.85,g,wind(t,f.phase,w)*.10)
    },s)
  }
  return count
}
