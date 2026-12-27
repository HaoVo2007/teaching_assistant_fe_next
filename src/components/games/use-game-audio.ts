import { useCallback, useEffect, useRef, useState } from "react"

type Sample = readonly [file: string, gain: number, rate?: number, maxSeconds?: number]
const tick: Sample = ["impactWood_light_000.ogg", .30]
const go: Sample = ["pluck_001.ogg", .48, 1.3]
const splash: Sample = ["splash.mp3", .82]
const thump: Sample = ["impactSoft_heavy_000.ogg", .48, .86]
const cast: Sample = ["cloth1.ogg", .55, 1.2]
const finish = (name:string):Sample => ["jingles_"+name+"00.ogg", .44]

const banks = {
  territory: {
    territoryCorrect: go, territorySkill: ["forceField_000.ogg", .24], territoryImpact: thump,
    territoryMove: ["footstep_grass_000.ogg", .34], territoryWin: ["tug-crowd.wav", .45, 1, 2],
  },
  headMotion: { headAim: ["pluck_001.ogg", .27, 1.15], headSuccess: ["tug-crowd.wav", .45, 1, 1.2] },
  tug: {
    countdown: tick, whistle: ["ranch-whistle.wav", .42, 1.15],
    tugEntry: ["ranch-hooves.wav", .20, 1.33, 1.2], tugCorrect: go, tugWrong: ["drop_002.ogg", .24, .88],
    tugTension: ["dice-shake-1.ogg", .28, .71, .68], tugPull: ["cloth1.ogg", .67, 1.16],
    tugSkid: ["cloth1.ogg", .51, .63], tugLand: thump, tugWin: finish("HIT"),
    tugCrowd: ["tug-crowd.wav", .58], tugCombo: finish("PIZZI"),
  },
  journey: {
    walk: ["footstep_grass_000.ogg", .28], arrival: ["forceField_000.ogg", .32], attack: ["cloth1.ogg", .48],
    hurt: ["drop_002.ogg", .29, .82], reward: go, evolve: finish("PIZZI"), ascend: finish("STEEL"),
    ultimate: ["forceField_000.ogg", .60, .9], win: finish("HIT"), catch: finish("SAX"),
  },
  fishing: { cast, lake: splash, approach: ["bubble2.wav", .38], bite: go, splash, reel: ["dice-shake-1.ogg", .48, 1.35], catch: finish("STEEL") },
  marble: { countdown: tick, go, roll: ["die-throw-1.ogg", .42], click: ["impactGlass_light_000.ogg", .33], rush: tick, catch: finish("HIT") },
  duck: { countdown: tick, go: splash, splash, lake: ["splash.mp3", .32, .84], quack: ["duck.mp3", .50], rush: thump, catch: finish("SAX") },
  cowboy: {
    go: ["ranch-theme.wav", .52], whistle: ["ranch-whistle.wav", .53], neigh: ["ranch-neigh.wav", .43],
    moo: ["ranch-moo.wav", .46], hooves: ["ranch-hooves.wav", .6], lasso: ["cloth1.ogg", .43, .79],
    throw: ["cloth1.ogg", .52, 1.34], tension: ["dice-shake-1.ogg", .38, .84],
    bump: thump, skid: ["cloth1.ogg", .61, .67], recoil: ["drop_002.ogg", .45, 1.18], catch: finish("STEEL"),
  },
  catMouse: {
    go: ["pluck_001.ogg", .36, .9], snore: ["cartoon-cat-snore.wav", .35],
    meow: ["cartoon-cat-meow.wav", .53], scurry: ["dice-shake-1.ogg", .37, 1.55],
    pounce: ["cloth1.ogg", .55, 1.15], skid: ["cloth1.ogg", .61, .66], bump: ["impactSoft_heavy_000.ogg", .48],
    squeak: ["pluck_001.ogg", .31, 1.8], land: ["drop_002.ogg", .45], catch: finish("PIZZI"),
  },
  octopus: { go: ["bubble2.wav", .52], approach: ["bubble2.wav", .33, 1.25], splash: ["splash.mp3", .48], lift: ["cloth1.ogg", .4, .8], bite: go, catch: finish("SAX") },
  claw: { go, click: tick, bounce: ["drop_002.ogg", .44], lift: ["dice-shake-1.ogg", .45, .9], catch: finish("PIZZI") },
  potato: { cast, pass: ["cloth1.ogg", .48, 1.5], receive: ["drop_002.ogg", .4, 1.2], melody: ["pluck_001.ogg", .38, 1.2], bounce: ["drop_002.ogg", .48], click: tick, splash: ["lowFrequency_explosion_000.ogg", .39, 1.35,.8], catch: finish("PIZZI") },
  dino: { roar: ["giant1.wav", .40, .92,1.5], left: ["footstep_grass_000.ogg", .58], right: ["footstep_grass_001.ogg", .58], stomp: thump, escape: cast, catch: finish("HIT") },
  ufo: { blackout: ["spaceEngineLow_000.ogg", .17,.8,1.8], arrival: ["spaceEngineLow_000.ogg", .22,1.15,2], scan: ["computerNoise_000.ogg", .17,1.25,.52], lock: go, lift: ["forceField_000.ogg", .46], pulse: ["pluck_001.ogg", .36,.76], escape: ["drop_002.ogg", .44,.75], beamUp: ["doorClose_000.ogg", .42], caught: finish("NES") },
} as const satisfies Record<string, Record<string, Sample>>

type Game = keyof typeof banks
type Keys<T> = T extends unknown ? keyof T : never
export type Cue = Keys<typeof banks[Game]>
export type GameAudio = ReturnType<typeof useGameAudio>

export function useGameAudio(game:Game, initiallyEnabled=true) {
  const [enabled,setEnabled]=useState(initiallyEnabled)
  const on=useRef(initiallyEnabled)
  const context=useRef<AudioContext|null>(null)
  const mix=useRef<DynamicsCompressorNode|null>(null)
  const samples=useRef(new Map<string,Promise<AudioBuffer>>())
  const voices=useRef(new Set<AudioBufferSourceNode>())
  const epoch=useRef(0)
  const last=useRef(new Map<Cue,number>())
  const bank: Partial<Record<Cue,Sample>>=banks[game]

  const stop=useCallback(()=>{
    epoch.current++
    for(const voice of voices.current)voice.stop()
    voices.current.clear()
    last.current.clear()
  },[])
  const load=useCallback((ctx:AudioContext,file:string)=>{
    const cached=samples.current.get(file)
    if(cached)return cached
    const cache=samples.current
    const pending=fetch("/audio/games/"+file).then(response=>{
      if(!response.ok)throw new Error(file)
      return response.arrayBuffer()
    }).then(data=>ctx.decodeAudioData(data)).catch(error=>{cache.delete(file);throw error})
    cache.set(file,pending)
    return pending
  },[])
  const unlock=useCallback(()=>{
    if(!on.current || !window.AudioContext)return
    const ctx=context.current??=new AudioContext()
    if(!mix.current){
      const limiter=ctx.createDynamicsCompressor()
      limiter.threshold.value=-9
      limiter.ratio.value=6
      limiter.connect(ctx.destination)
      mix.current=limiter
    }
    if(ctx.state!=="running")void ctx.resume().catch(()=>{})
    for(const spec of Object.values(bank))void load(ctx,spec[0]).catch(()=>{})
  },[bank,load])
  const play=useCallback((cue:Cue,pitch=1)=>{
    const spec=bank[cue],ctx=context.current
    if(!on.current || !ctx || !spec || document.hidden)return
    const now=performance.now()
    if(now-(last.current.get(cue)??-Infinity)<(cue==="catch"?500:75))return
    last.current.set(cue,now)
    const token=epoch.current
    const [file,volume,baseRate=1,maxSeconds=3]=spec
    const rate=baseRate*pitch
    void load(ctx,file).then(buffer=>{
      if(token!==epoch.current || !on.current || ctx.state!=="running" || document.hidden || performance.now()-now>450 || voices.current.size>=8)return
      const source=ctx.createBufferSource(), gain=ctx.createGain()
      const duration=Math.min(buffer.duration/rate,maxSeconds), end=ctx.currentTime+duration
      source.buffer=buffer;source.playbackRate.value=rate
      gain.gain.setValueAtTime(volume,ctx.currentTime)
      gain.gain.setValueAtTime(volume,Math.max(ctx.currentTime,end-.07))
      gain.gain.linearRampToValueAtTime(0,end)
      source.connect(gain).connect(mix.current!)
      voices.current.add(source)
      source.onended=()=>{voices.current.delete(source);source.disconnect();gain.disconnect()}
      source.start();source.stop(end)
    }).catch(()=>{})
  },[bank,load])
  useEffect(()=>{
    const hidden=()=>{if(document.hidden)stop()}
    document.addEventListener("visibilitychange",hidden)
    return ()=>{
      document.removeEventListener("visibilitychange",hidden)
      stop()
      void context.current?.close().catch(()=>{})
      context.current=null;mix.current=null;samples.current=new Map()
    }
  },[stop])
  function toggle(){
    on.current=!on.current
    setEnabled(on.current)
    if(on.current)unlock()
    else {stop();void context.current?.suspend().catch(()=>{})}
  }
  return {enabled,toggle,unlock,play,stop}
}
