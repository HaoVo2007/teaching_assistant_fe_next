import {type Pen,W,H,TAU,random,clamp,local,oval,radial,linear,fill,stroke} from "./art"

export type Environment="auto"|"morning"|"day"|"sunset"|"night"
export function timeOfDay(mode:Environment,t:number):Exclude<Environment,"auto">{
  if(mode!=="auto")return mode
  const phase=((t%180)+180)%180
  return phase<28?"morning":phase<110?"day":phase<143?"sunset":"night"
}
export function atmosphere(p:Pen,mode:Exclude<Environment,"auto">,t:number,noise:"quiet"|"noisy"|"loud"){
  p.save()
  if(mode==="morning"){
    p.fillStyle=linear(p,180,0,700,H,"#fff0b72c","#f5e4bb10","#f0ffff13");p.fillRect(0,0,W,H)
    for(let i=0;i<3;i++)local(p,210+i*255+Math.sin(t*.1+i)*20,300+i%2*28,()=>oval(p,0,0,120,120,radial(p,0,0,120,"#effff034","#effff000")),1,.19)
  }else if(mode==="sunset"||mode==="night"){
    p.fillStyle=mode==="sunset"?linear(p,0,0,760,H,"#ffb06d43","#a26b932e","#56578532"):linear(p,0,0,0,H,"#2c477275","#34487975","#213e6658")
    p.fillRect(0,0,W,H)
    local(p,804,93,()=>oval(p,0,0,80,80,radial(p,0,0,80,mode==="night"?"#c6edff55":"#ffe4a66b","#ffffed00")),1,.22)
    for(let i=0;i<7;i++){const x=787+Math.sin(i*2+t*.5)*29,y=49+i*13;stroke(p,`M${x-9} ${y} q12 -2 24 0`,mode==="night"?"#d2e9ff60":"#ffedc05e",1.5)}
  }
  if(noise!=="quiet"){p.fillStyle=noise==="loud"?"#4b62781a":"#5c76820d";p.fillRect(0,0,W,H)}
  p.restore()
}
type Kind="petal"|"leaf"|"pollen"|"firefly"|"bubble"|"spark"
type Particle={active:boolean;kind:Kind;x:number;y:number;vx:number;vy:number;life:number;max:number;rotation:number;size:number}
export function makeParticles(seed:number){
  return {rng:random(seed+791),pool:Array.from({length:70},():Particle=>({active:false,kind:"pollen",x:0,y:0,vx:0,vy:0,life:0,max:1,rotation:0,size:1})),last:0,spawn:0,celebration:false}
}
export type Particles=ReturnType<typeof makeParticles>
function spawn(system:Particles,kind:Kind,x:number,y:number){
  const item=system.pool.find(v=>!v.active);if(!item)return
  const r=system.rng
  item.active=true;item.kind=kind;item.x=x;item.y=y;item.vx=(r()-.5)*18;item.vy=kind==="petal"||kind==="leaf"?8+r()*11:kind==="spark"?-18-r()*18:-4-r()*5
  item.life=item.max=kind==="spark"?2+r()*2:4+r()*4;item.rotation=r()*TAU;item.size=.8+r()*2.4
}
export function particles(p:Pen,system:Particles,t:number,progress:number,mode:Exclude<Environment,"auto">,quality:number,celebrate:boolean,wind:number){
  const dt=clamp(t-system.last,0,.05);system.last=t
  if(t<.01){system.spawn=0;system.celebration=false}
  system.spawn+=dt
  if(system.spawn>.17/quality&&progress>25){system.spawn=0
    const r=system.rng,kind:Kind=mode==="night"?"firefly":progress>45&&r()<.30?"petal":r()<.4?"leaf":"pollen"
    spawn(system,kind,kind==="petal"?555+(r()-.5)*90:210+r()*540,kind==="petal"?126+r()*42:210+r()*170)
    if(progress>55&&r()<.33)spawn(system,"bubble",465+r()*26,350+r()*10)
  }
  if(celebrate&&!system.celebration){system.celebration=true;for(let i=0;i<Math.round(26*quality);i++)spawn(system,"spark",165+system.rng()*630,280+system.rng()*95)}
  if(!celebrate)system.celebration=false
  let count=0
  for(const v of system.pool){
    if(!v.active)continue
    v.life-=dt;if(v.life<=0){v.active=false;continue}
    v.x+=(v.vx+wind*4)*dt;v.y+=v.vy*dt;v.rotation+=dt*.8
    if(v.kind==="bubble"){v.vy-=dt*.2;if(v.y<320){v.active=false;continue}}
    count++
    p.save();p.globalAlpha=Math.min(1,v.life)*Math.min(1,(v.max-v.life)*2)*.76
    if(v.kind==="petal"||v.kind==="leaf")local(p,v.x,v.y,()=>fill(p,"M0 -4 Q7 -1 0 5 Q-6 0 0 -4Z",v.kind==="petal"?"#f8ccda":"#c8e39b"),v.size*.7,v.size*.5,v.rotation)
    else if(v.kind==="firefly")oval(p,v.x,v.y,v.size*4,v.size*4,radial(p,v.x,v.y,v.size*4,"#fff9b9","#d7ee7770","#d7ee7700"))
    else if(v.kind==="bubble"){oval(p,v.x,v.y,v.size,v.size,"#efffff65");oval(p,v.x-.6,v.y-.8,.65,.65,"#fff")}
    else if(v.kind==="spark")local(p,v.x,v.y,()=>fill(p,"M0 -5 Q1 -1 5 0 Q1 1 0 5 Q-1 1 -5 0 Q-1 -1 0 -5Z","#fff4b4"),v.size*.65)
    else oval(p,v.x,v.y,v.size*.6,v.size*.6,"#fff4c7")
    p.restore()
  }
  return count
}
