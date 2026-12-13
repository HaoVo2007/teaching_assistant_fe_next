import { useEffect, useRef, useState } from "react"

export type Cue = "melody" | "bounce" | "lake" | "roll" | "quack" | "click" | "reel" | "cast" | "bite" | "splash" | "catch"

const tones: Record<Cue, { notes: number[]; duration: number; wave: OscillatorType }> = {
  melody: {notes: [523,659,784,659], duration: .13, wave: "sine"},
  bounce: {notes: [293,392], duration: .085, wave: "triangle"},
  lake: {notes: [245, 282, 231], duration: .4, wave: "sine"},
  roll: {notes: [88, 76, 90], duration: .13, wave: "triangle"},
  quack: {notes: [410, 305], duration: .095, wave: "sawtooth"},
  click: {notes: [620, 830], duration: .035, wave: "triangle"},
  reel: {notes: [360, 420, 470, 535], duration: .09, wave: "triangle"},
  cast: { notes: [570, 420], duration: 0.12, wave: "sine" },
  bite: { notes: [380, 670], duration: 0.11, wave: "triangle" },
  splash: { notes: [660, 440, 290], duration: 0.11, wave: "triangle" },
  catch: { notes: [523, 659, 784, 1047], duration: 0.21, wave: "sine" },
}

export function useGameAudio() {
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const on = useRef(false)

  useEffect(() => () => {
    if (audio.current) void audio.current.close().catch(() => undefined)
    audio.current = null
  }, [])

  const noise = useRef<AudioBuffer | null>(null)

  function play(cue: Cue) {
    const context = audio.current
    if (!on.current || !context || context.state !== "running") return
    if (cue === "lake" || cue === "splash" || cue === "roll") {
      if (!noise.current) {
        noise.current = context.createBuffer(1, context.sampleRate, context.sampleRate)
        const samples = noise.current.getChannelData(0)
        for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1
      }
      const source = context.createBufferSource(), filter = context.createBiquadFilter()
      const gain = context.createGain(), at = context.currentTime
      const length = cue === "splash" ? .36 : .85
      source.buffer = noise.current
      filter.type = "bandpass"
      filter.frequency.setValueAtTime(cue === "roll" ? 190 : 1500, at)
      filter.frequency.exponentialRampToValueAtTime(cue === "roll" ? 75 : 480, at+length)
      gain.gain.setValueAtTime(.001,at)
      gain.gain.exponentialRampToValueAtTime(cue==="splash" ? .15 : .045,at+.05)
      gain.gain.exponentialRampToValueAtTime(.001,at+length)
      source.connect(filter).connect(gain).connect(context.destination)
      source.start(at);source.stop(at+length)
    }
    const { notes, duration, wave } = tones[cue]
    for (const [index, note] of notes.entries()) {
      const start = context.currentTime + index * duration * 0.58
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = wave
      oscillator.frequency.setValueAtTime(note, start)
      if (cue === "splash") oscillator.frequency.exponentialRampToValueAtTime(note * 0.58, start + duration)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(cue === "lake" || cue === "roll" || cue === "quack" ? .035 : .10, start + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + duration)
    }
  }

  function toggle() {
    if (!window.AudioContext) return
    on.current = !on.current
    setEnabled(on.current)
    if (on.current) {
      audio.current ??= new AudioContext()
      void audio.current.resume().catch(() => undefined)
    } else if (audio.current) {
      void audio.current.suspend().catch(() => undefined)
    }
  }

  return { enabled, toggle, play }
}
