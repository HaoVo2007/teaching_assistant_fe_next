import {type Pen, W,H,TAU,random,fill,stroke,linear,radial,oval,local,shadow,organicPath,leaf,growth} from "./art"

// Ground footprint uses hand-directed cubic curves rather than an ellipse.
export const coast="M108 283 C88 252 124 222 169 210 C209 200 228 171 287 169 C331 168 362 185 404 168 C457 147 501 153 544 173 C580 191 633 172 685 189 C728 202 738 224 785 238 C832 251 867 279 856 309 C845 342 804 349 781 366 C754 389 710 407 660 402 C612 400 582 421 526 420 C474 423 450 409 407 416 C349 429 301 413 270 401 C229 385 202 404 167 379 C139 359 143 334 117 319 C102 310 100 296 108 283Z"
const grassEdge="M142 281 C134 255 164 235 204 222 C250 207 252 188 294 191 C337 194 365 202 414 186 C465 169 499 174 537 193 C584 213 627 191 678 208 C714 220 734 244 777 251 C809 261 832 287 819 306 C803 329 762 337 744 354 C718 374 704 386 657 383 C608 376 580 400 528 397 C475 397 452 389 412 395 C356 406 313 392 280 379 C240 364 203 382 181 359 C156 342 163 318 145 306 C135 299 136 287 142 281Z"
const dirtPath="M269 381 C313 365 333 362 371 343 C410 324 449 316 493 320 C539 323 563 344 611 339 C652 334 679 313 717 313 C735 315 736 322 719 331 C684 333 659 354 617 359 C562 366 533 344 491 341 C445 338 421 350 383 365 C344 382 319 388 291 389Z"
export type TerrainDetail={x:number;y:number;s:number;a:number;kind:number}
export function makeTerrain(seed:number){
  const rng=random(seed),points:TerrainDetail[]=[]
  for(let i=0;i<1700;i++){
    const x=120+rng()*720,y=166+rng()*250
    // Ground clipping is performed in the renderer. Keep the path near the tree clear.
    points.push({x,y,s:.5+rng()*1.5,a:rng()*TAU,kind:Math.floor(rng()*4)})
  }
  return points
}
export function ocean(p:Pen,t:number,light=1,quality=1){
  p.fillStyle=linear(p,0,0,80,H,"#a7e1de","#68c7ce","#399da9","#287c98");p.fillRect(0,0,W,H)
  const sun=p.createRadialGradient(185,65,0,185,65,490);sun.addColorStop(0,"#fff5c16b");sun.addColorStop(1,"#fff5c100");p.fillStyle=sun;p.fillRect(0,0,W,H)
  // Soft interleaved current ribbons and longer reflection streaks.
  for(let i=0;i<19;i++){
    const y=14+i*30,phase=t*.43+i*1.77
    p.beginPath();p.moveTo(-20,y)
    for(let x=0;x<=W+40;x+=60){const wy=y+Math.sin(x*.013+phase)*4+Math.sin(x*.007-phase*.6)*6;p.quadraticCurveTo(x-30,wy-2,x,wy)}
    p.strokeStyle=i%3===0?"#e6ffff3a":"#c5f3ec24";p.lineWidth=i%3===0?1.6:1;p.stroke()
  }
  for(let i=0;i<Math.round(37*quality);i++){
    const x=((i*137.7+t*(3+i%4))%(W+90))-45,y=(i*83.9)%H,tw=.5+.5*Math.sin(t*.8+i*5)
    p.globalAlpha=.28+tw*.35
    local(p,x,y,()=>stroke(p,"M-18 1 Q-8 -2 3 -1 Q12 0 20 -1","#e9ffef88",1.6),.3+(i%5)*.35)
  }
  p.globalAlpha=1
  // Shallow water follows the exact irregular coast; moving foam stays offshore.
  local(p,480,293,()=>{p.translate(-480,-293);fill(p,coast,"#90ded5a6")},1.13,1.20)
  local(p,480,293,()=>{p.translate(-480,-293);fill(p,coast,"#ace6d1b5")},1.065,1.115)
  for(let i=0;i<3;i++){
    const phase=(t*.19+i/3)%1,scale=1.025+phase*.085
    local(p,480,293,()=>{p.translate(-480,-293);p.globalAlpha=(1-phase)*.78;stroke(p,coast,"#f2ffffbd",1.7)},scale,1+(scale-1)*1.65)
  }
  if(light<1){p.fillStyle=`rgba(53,86,122,${(1-light)*.15})`;p.fillRect(0,0,W,H)}
}
function rock(p:Pen,x:number,y:number,s:number,phase:number){
  shadow(p,x+4,y+6,18*s,6*s,.23)
  local(p,x,y,()=>{
    const shape=organicPath([{x:-18,y:1},{x:-14,y:-12},{x:-2,y:-18},{x:13,y:-13},{x:20,y:-1},{x:10,y:7},{x:-10,y:7}],.16)
    fill(p,shape,linear(p,-12,-19,15,8,"#e7d7b0","#b9b9a1","#858c83","#656e68"),"#676f6266",1)
    fill(p,"M-15 -7 Q-10 -16 -2 -17 Q5 -17 12 -11 Q2 -12 -7 -5Z","#fff6d44d")
    stroke(p,"M-9 -3 Q-1 -5 7 1 L13 1","#7b817c75",.9)
    if(phase>.5)fill(p,"M-17 0 Q-9 -7 -3 1 Q-4 6 -13 6Z","#789c5f99")
  },s)
}
export function grass(p:Pen,x:number,y:number,s:number,phase:number,t:number,w:number){
  local(p,x,y,()=>{
    const sway=Math.sin(t*1.8+phase)*2*w
    fill(p,`M0 2 Q-10 -1 -13 -14 Q-5 -10 0 -4 Q-4 -20 ${sway} -25 Q5 -14 4 -5 Q10 -15 14 -14 Q8 -3 3 2Z`,linear(p,0,-25,0,4,"#e4e99b","#94c768","#4c9663"))
    stroke(p,"M0 1 Q-1 -7 0 -14","#d8eeaa60",.7)
  },s)
}
export function terrain(p:Pen,details:TerrainDetail[],green:number,seed:number){
  shadow(p,487,379,382,85,.36)
  // Sidewall is the same footprint translated down, with exposed sediment bands.
  local(p,0,39,()=>fill(p,coast,linear(p,0,190,0,450,"#baa077","#9b775c","#785c4b","#695343"),"#725b4c",1.5))
  local(p,0,26,()=>fill(p,coast,linear(p,0,180,0,430,"#e4bd85","#bc956a","#9d7758"),"#a37b58",1))
  local(p,0,12,()=>fill(p,coast,linear(p,0,170,0,425,"#ffe7af","#e5bc7e","#c39b6d"),"#c79d67",1))
  // Textured front cliff, clipped to the thick island layer.
  p.save();p.translate(0,39);p.clip(new Path2D(coast));p.translate(0,-39)
  for(let i=0;i<35;i++){
    const x=140+i*21,y=374+Math.sin(i*.49)*22
    stroke(p,`M${x} ${y} q-7 16 2 25 t-2 21`,"#72574748",1.6)
    stroke(p,`M${x+3} ${y+5} q-5 15 2 29`,"#f2d09744",1)
  }
  p.restore()
  fill(p,coast,linear(p,50,150,720,425,"#fff0b9","#f4d49a","#e9be82","#cfa575"),"#f8e1ae",1.4)
  // Damp sand rim and dry sand detail.
  stroke(p,coast,"#ffecc599",3)
  p.save();p.clip(new Path2D(coast))
  for(const d of details.slice(0,560))oval(p,d.x,d.y,d.s*1.5,d.s*.67,d.kind%2?"#bb915a30":"#fff3ce87")
  p.restore()
  fill(p,grassEdge,linear(p,240,170,680,410,"#d9ac77","#c28f61","#a97d57"),"#caa271",1.5)
  if(green>0){
    p.save();p.globalAlpha=green
    fill(p,grassEdge,linear(p,260,155,650,421,"#d5ea9b","#a7d47d","#80b96c","#56965e"),"#9abe71",1.3)
    p.restore()
  }
  p.save();p.clip(new Path2D(grassEdge))
  // Broken washes form uneven grassy regions, not a flat uniform plane.
  const rng=random(seed+84)
  for(let i=0;i<35;i++){
    const x=150+rng()*660,y=195+rng()*195,rx=25+rng()*64
    local(p,x,y,()=>oval(p,0,0,rx,rx,radial(p,0,0,rx,green>.2?"#e5f0ab39":"#f8d7a83d","#fff1c000")),1,.42)
  }
  for(const d of details.slice(560)){
    p.globalAlpha=.32+green*.4
    if(d.kind===0&&green>.15){p.strokeStyle="#447f506b";p.lineWidth=.75;p.beginPath();p.moveTo(d.x,d.y);p.quadraticCurveTo(d.x-1,d.y-2,d.x+1.8,d.y-d.s*3);p.stroke()}
    else oval(p,d.x,d.y,d.s,d.s*.54,d.kind%2?"#f6e7ab80":"#57795654")
  }
  p.globalAlpha=1
  fill(p,dirtPath,linear(p,260,325,690,385,"#e9cd92","#d7b883","#c9a678"))
  stroke(p,"M285 382 C333 376 360 358 409 346 C450 333 468 332 493 333 C542 335 570 355 613 349 C653 347 676 326 717 323","#f2dbac88",1)
  p.restore()
  // Intentional rocks border exposed sand, away from the future ecosystem.
  const stones=[[183,324,1.1],[216,345,.55],[742,287,1.15],[766,302,.76],[669,385,.9],[645,390,.53],[282,216,.65],[316,213,.43],[220,372,.38],[787,322,.32]]
  stones.forEach(([x,y,s],i)=>rock(p,x,y,s,green+i%2*.21))
  if(green>.15){
    for(let i=0;i<24;i++){const a=i*TAU/24,x=480+Math.cos(a)*300,y=287+Math.sin(a)*100
      grass(p,x,y,.23+green*.22,i,0,0)}
    for(let i=0;i<5;i++)leaf(p,170+i*8,325,-.5+i*.23,.45*green)
  }
}
export const greenery=(progress:number)=>growth(progress,8,45)
