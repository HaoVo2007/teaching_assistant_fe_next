import {W,H,growth,random,wind,fill,linear,radial,oval,local,shadow,leaf,type Pen} from "./art"
import {makeTerrain,terrain,ocean,grass,greenery} from "./terrain"
import {makeAppleTree,makeFlowers,appleTree,flowers} from "./plants"
import {rabbit,rabbitPose,type RabbitAction} from "./rabbit"
import {pond,pondGrowth,lotus,pine,palm,sunflower,mushroom,shrub} from "./garden"
import {creature,squirrelPose,birdPose,insectPose,fishPose,type AnimalKind,type Noise,type Behavior} from "./animals"
import {makeParticles,particles,atmosphere,timeOfDay,type Environment} from "./environment"
import {dolphins,dolphinDetail} from "./dolphins"

export type View="island"|"tree"|"orange"|"cherry"|"pine"|"palm"|"flowers"|"sunflower"|"lotus"|"rabbit"|"dolphin"|AnimalKind
export const views:View[]=["island","tree","orange","cherry","pine","palm","flowers","sunflower","lotus","rabbit","squirrel","bird","butterfly","bee","dragonfly","fish","dolphin"]
export type SceneOptions={progress:number;wind:number;view:View;action:RabbitAction;quality:"high"|"medium"|"low"|"auto";environment:Environment;noise:Noise;celebrate:boolean;behavior?:Behavior|"auto"}
export const defaults:SceneOptions={progress:100,wind:1,view:"island",action:"auto",quality:"high",environment:"day",noise:"quiet",celebrate:false}
export function makeScene(seed:number){
  const r=random(seed+139)
  return {seed,terrain:makeTerrain(seed),tree:makeAppleTree(seed),orange:makeAppleTree(seed+17,"orange"),cherry:makeAppleTree(seed+31,"cherry"),flowers:makeFlowers(seed),particles:makeParticles(seed),
    grass:Array.from({length:64},(_,i)=>({x:220+r()*515,y:245+r()*108,s:.20+r()*.25,phase:i*.7,unlock:r()*.55})),
    terrainLayer:null as HTMLCanvasElement|null,terrainKey:-1,alert:0,last:0}
}
export type Island=ReturnType<typeof makeScene>
function terrainLayer(p:Pen,island:Island,green:number){
  const key=Math.round(green*25)
  if(typeof document==="undefined"){terrain(p,island.terrain,green,island.seed);return}
  if(!island.terrainLayer){island.terrainLayer=document.createElement("canvas");island.terrainLayer.width=W*2;island.terrainLayer.height=H*2}
  if(island.terrainKey!==key){
    const ctx=island.terrainLayer.getContext("2d")
    if(!ctx){terrain(p,island.terrain,green,island.seed);return}
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,W,H);terrain(ctx,island.terrain,key/25,island.seed);island.terrainKey=key
  }
  p.drawImage(island.terrainLayer,0,0,W,H)
}
function lighting(p:Pen,t:number){
  p.save()
  // A pair of thin drifting cloud banks frames the island from the ocean corners.
  for(let i=0;i<2;i++){
    const x=((t*4+i*730+40)%1200)-120,y=i===0?48:99
    local(p,x,y,()=>{
      p.globalAlpha=.28
      fill(p,"M-105 9 C-122 -5 -91 -23 -67 -20 C-55 -43 -25 -42 -9 -29 C11 -45 46 -37 58 -19 C91 -25 118 -9 104 10 C81 24 46 19 20 21 C-16 30 -71 23 -105 9Z",linear(p,0,-42,0,25,"#fffff3","#e9f7ef","#c5e6e54d"))
    },.72+i*.16)
  }
  p.globalAlpha=1
  const warm=p.createRadialGradient(225,92,25,225,92,590);warm.addColorStop(0,"#fff0b41e");warm.addColorStop(1,"#fff0b400")
  p.fillStyle=warm;p.fillRect(0,0,W,H)
  const vignette=p.createRadialGradient(480,265,235,480,265,610);vignette.addColorStop(0,"#17436700");vignette.addColorStop(1,"#16466327")
  p.fillStyle=vignette;p.fillRect(0,0,W,H)
  for(let i=0;i<12;i++){
    const x=183+(i*71.3)%580+Math.sin(t*.6+i)*12,y=80+(i*47.8)%300+Math.cos(t*.5+i)*9
    const alpha=.2+.3*Math.sin(t+i)**2;p.globalAlpha=alpha
    oval(p,x,y,1.5,1.5,"#fff4cb")
  }
  p.restore()
}
function studio(p:Pen){
  p.fillStyle=linear(p,0,0,0,H,"#e8f1db","#d7ecd1","#9fbfa5");p.fillRect(0,0,W,H)
  local(p,480,405,()=>oval(p,0,0,345,345,radial(p,0,0,345,"#f7f4cb","#c9dda2","#a5be9500")),1,.21)
}
export function renderIsland(p:Pen,island:Island,t:number,options:SceneOptions){
  const {progress,wind:windStrength,view,action,quality,environment,noise,celebrate}=options
  const w=windStrength*(noise==="loud"?.8:1),hi=quality==="high"||quality==="auto",density=hi?1:quality==="medium"?.7:.45
  const green=greenery(progress),time=timeOfDay(environment,t),night=time==="night"
  const dt=Math.max(0,Math.min(.1,t-island.last));island.last=t
  island.alert+=(Number(noise==="loud")-island.alert)*(1-Math.exp(-dt*3))
  p.clearRect(0,0,W,H)
  const treeGrowth=growth(progress,15,64),flowerGrowth=growth(progress,28,72),rabbitGrowth=growth(progress,65,77),fruit=growth(progress,65,100)
  if(view!=="island"){
    if(view==="dolphin"){ocean(p,t,1,density);dolphinDetail(p,t);return 1}
    studio(p)
    const g=Math.max(.015,progress/100)
    if(view==="tree"||view==="orange"||view==="cherry")return appleTree(p,view==="tree"?island.tree:island[view],480,442,g,t,w,1.40,hi,g)
    if(view==="pine")return pine(p,480,440,g,t,w,1.65)
    if(view==="palm")return palm(p,460,445,g,t,w,1.65,growth(g,.6,1))
    if(view==="flowers")return flowers(p,island.flowers,480,379,Math.max(.16,g),t,w,3.1)
    if(view==="sunflower")return sunflower(p,480,395,g,t,w,3.7)
    if(view==="lotus"){lotus(p,480,310,g,t,4);return 1}
    if(view==="rabbit"){rabbit(p,{...rabbitPose(t,action),x:480,y:398,direction:1},t,w,2.8);return 1}
    const pose=view==="squirrel"?squirrelPose(t,noise,night):view==="bird"?birdPose(t,0,noise,night):view==="fish"?fishPose(t,0):insectPose(t,0,[{x:420,y:260},{x:540,y:260}],noise)
    creature(p,view,{...pose,state:options.behavior&&options.behavior!=="auto"?options.behavior:pose.state,x:480,y:view==="squirrel"?390:275,direction:1,altitude:0},t,view==="squirrel"?4:4.5)
    return 1
  }
  ocean(p,t,night?.72:1,density)
  const marineCount=dolphins(p,t,hi)
  terrainLayer(p,island,green)
  let count=1+marineCount
  const water=pondGrowth(progress)
  pond(p,water,t)
  if(water>.01){
    const aquatic=growth(progress,55,72)
    const fishCount=hi?4:2
    if(growth(progress,56,66)>.01)for(let i=0;i<fishCount;i++){
      p.save();p.globalAlpha=.72*growth(progress,56,66);creature(p,"fish",fishPose(t,i,.18+.82*water),t,.46*water,i);p.restore();count++
    }
    lotus(p,461,348,aquatic,t,.9);lotus(p,503,363,aquatic,t,.72)
  }
  for(const [i,g] of island.grass.entries()){
    if(!hi&&i%2===0)continue
    if((g.x>275&&g.x<490&&g.y<320)||(g.x>540&&g.x<715&&g.y>320)||Math.hypot((g.x-478)/1.8,g.y-354)<39)continue
    const v=growth(green,g.unlock,g.unlock+.3)
    if(v<=0)continue
    grass(p,g.x,g.y,g.s*v,g.phase,t,w);count++
  }
  if(progress<25)for(let i=0;i<5;i++){const x=380+i*7,y=320+Math.sin(i)*3;oval(p,x,y,3,1.7,"#936b43");if(progress>4)leaf(p,x,y,-.4+i*.2,.17*progress/25)}
  // Depth-sorted trunks, blooms and land animals. All permanent positions stay inside the coast.
  const moving=rabbitPose(t,action),pose={...moving,hop:moving.hop*(1-island.alert),action:night?"rest" as const:island.alert>.45?"look" as const:moving.action}
  const subjects=[
    {y:232,draw:()=>appleTree(p,island.cherry,555,232,growth(progress,27,70),t,w,.61,hi,0)},
    {y:252,draw:()=>pine(p,224,252,growth(progress,25,60),t,w,.84)},
    {y:291,draw:()=>palm(p,748,291,growth(progress,32,81),t,w,.72,fruit)},
    {y:301,draw:()=>appleTree(p,island.tree,372,301,treeGrowth,t,w,.86,hi,fruit)},
    {y:347,draw:()=>appleTree(p,island.orange,238,347,growth(progress,25,72),t,w,.52,hi,fruit)},
    {y:338,draw:()=>flowers(p,island.flowers,627,338,flowerGrowth,t,w,.82)},
    {y:388,draw:()=>{let n=0;for(let i=0;i<4;i++)n+=sunflower(p,590+i*27,388+Math.sin(i)*5,growth(progress,35+i*2,67+i*2),t,w,.72+i%2*.15);return n}},
    {y:269,draw:()=>shrub(p,650,269,growth(progress,27,46),t,w,.8)+shrub(p,694,273,growth(progress,30,48),t,w,.65)},
    {y:372,draw:()=>shrub(p,204,372,growth(progress,32,52),t,w,.57)},
    {y:365,draw:()=>{const g=growth(progress,34,52);mushroom(p,300,365,g,.55);mushroom(p,315,369,g,.41);return g>0?2:0}},
  ]
  if(rabbitGrowth>.005)subjects.push({y:pose.y,draw:()=>{p.save();p.globalAlpha=rabbitGrowth;rabbit(p,pose,t,w,.82);p.restore();return 1}})
  const activeSq=squirrelPose(t,"quiet",night),sq={...activeSq,x:activeSq.x+(330-activeSq.x)*island.alert,y:activeSq.y+(331-activeSq.y)*island.alert,altitude:activeSq.altitude*(1-island.alert),state:island.alert>.45?"rest" as const:activeSq.state}
  if(progress>=68)subjects.push({y:sq.y+sq.altitude,draw:()=>{p.save();p.globalAlpha=growth(progress,68,79);creature(p,"squirrel",sq,t,.67);p.restore();return 1}})
  subjects.sort((a,b)=>a.y-b.y)
  for(const s of subjects)count+=s.draw()
  if(green>.2){
    shadow(p,532,397,38,8,.10)
    for(let i=0;i<7;i++)grass(p,501+i*10,394+Math.sin(i)*3,.35*green,i+10,t,w)
    for(let i=0;i<5;i++)leaf(p,251+i*7,365,wind(t,i,w)*.10-.9+i*.4,.37*green)
  }
  const targets=island.flowers.flatMap(f=>{
    const g=growth(flowerGrowth,f.unlock,Math.min(1,f.unlock+.51))
    return g>.35?[{x:627+f.x*.82+wind(t,f.phase,w)*4*g*f.size*.82,y:338+f.y*.82-(30+f.size*15)*g*f.size*.82}]:[]
  })
  if(progress>=48&&!night&&(targets.length>0||water>.3)){
    const kinds:AnimalKind[]=["butterfly","butterfly","dragonfly","bee","bee"]
    for(let i=0;i<kinds.length;i++){
      const unlock=i<3?48+i*2:65+i*2
      if(progress<unlock||!hi&&i%2===1||kinds[i]!=="dragonfly"&&targets.length===0)continue
      p.save();p.globalAlpha=growth(progress,unlock,unlock+8);creature(p,kinds[i],insectPose(t,i,kinds[i]==="dragonfly"?[{x:441,y:337},{x:511,y:340},{x:480,y:320}]:targets,noise),t,kinds[i]==="butterfly"?.53:.42);p.restore();count++
    }
  }
  if(progress>=72)for(let i=0;i<(hi?3:2);i++){
    p.save();p.globalAlpha=growth(progress,72+i*2,84+i*2);creature(p,"bird",birdPose(t,i,noise,night),t,.65);p.restore();count++
  }
  lighting(p,t)
  atmosphere(p,time,t,noise)
  count+=particles(p,island.particles,t,progress,time,density,celebrate,w)
  return count
}
