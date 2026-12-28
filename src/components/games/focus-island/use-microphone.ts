"use client"
import {useCallback,useEffect,useRef,useState} from "react"
import {detect,newDetector,rmsLevel,type Detector} from "./engine"

export type MicStatus="idle"|"opening"|"ready"|"denied"|"unavailable"|"lost"
export function useMicrophone(threshold:number){
  const [status,setStatus]=useState<MicStatus>("idle"),[reading,setReading]=useState<Detector>(newDetector)
  const current=useRef<Detector>(newDetector()),limit=useRef(threshold),version=useRef(0)
  const resources=useRef<{stream:MediaStream;context:AudioContext;source:MediaStreamAudioSourceNode;analyser:AnalyserNode;timer:number}|null>(null)
  const pending=useRef<{stream:MediaStream;context:AudioContext}|null>(null)
  useEffect(()=>{limit.current=threshold},[threshold])
  const dispose=useCallback(()=>{
    version.current++
    const opening=pending.current;pending.current=null
    if(opening){opening.stream.getTracks().forEach(track=>track.stop());void opening.context.close().catch(()=>undefined)}
    const r=resources.current;resources.current=null
    if(!r)return
    window.clearInterval(r.timer)
    r.stream.getTracks().forEach(track=>{track.onended=null;track.stop()})
    r.source.disconnect();r.analyser.disconnect()
    void r.context.close().catch(()=>undefined)
  },[])
  const stop=useCallback(()=>{dispose();setStatus("idle");current.current=newDetector();setReading(current.current)},[dispose])
  const start=useCallback(async()=>{
    dispose();const token=version.current
    if(!navigator.mediaDevices?.getUserMedia||typeof AudioContext==="undefined"){setStatus("unavailable");return false}
    setStatus("opening");current.current=newDetector();setReading(current.current)
    let stream:MediaStream|undefined,context:AudioContext|undefined,source:MediaStreamAudioSourceNode|undefined
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false})
      if(token!==version.current){stream.getTracks().forEach(v=>v.stop());return false}
      context=new AudioContext()
      pending.current={stream,context}
      await context.resume()
      if(token!==version.current){stream.getTracks().forEach(v=>v.stop());void context.close().catch(()=>undefined);return false}
      pending.current=null
      const analyser=context.createAnalyser();analyser.fftSize=1024
      source=context.createMediaStreamSource(stream);source.connect(analyser)
      const buffer=new Float32Array(analyser.fftSize)
      let previous=performance.now()
      const timer=window.setInterval(()=>{
        if(token!==version.current)return
        if(context?.state!=="running"||stream?.getAudioTracks().every(track=>track.readyState!=="live")){dispose();setStatus("lost");return}
        const now=performance.now(),dt=Math.min(.25,(now-previous)/1000);previous=now
        analyser.getFloatTimeDomainData(buffer)
        current.current=detect(current.current,rmsLevel(buffer),limit.current,dt);setReading(current.current)
      },100)
      resources.current={stream,context,source,analyser,timer}
      stream.getTracks().forEach(track=>{track.onended=()=>{if(token===version.current){dispose();setStatus("lost")}}})
      setStatus("ready");return true
    }catch(error){
      stream?.getTracks().forEach(track=>track.stop());source?.disconnect()
      if(context)void context.close().catch(()=>undefined)
      if(token===version.current){pending.current=null;setStatus(error instanceof DOMException&&["NotAllowedError","SecurityError"].includes(error.name)?"denied":"unavailable")}
      return false
    }
  },[dispose])
  useEffect(()=>()=>dispose(),[dispose])
  return {status,reading,current,start,stop}
}
