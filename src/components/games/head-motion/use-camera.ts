"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"
import type { FaceLandmarker } from "@mediapipe/tasks-vision"
import { faceYaw, type Sample } from "./motion"

const wasmRoot = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm"
const modelUrl = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
const frameInterval = 30

type CameraError = "secure" | "permission" | "device" | "model" | "video"
type CameraStatus = "idle" | "opening" | "loading" | "running" | CameraError

async function loadLandmarker(signal: AbortSignal) {
  const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision")
  signal.throwIfAborted()
  const [assets, model] = await Promise.all([
    FilesetResolver.forVisionTasks(wasmRoot),
    fetch(modelUrl, { signal }).then(response => {
      if (!response.ok) throw new Error("Face Landmarker model download failed")
      return response.arrayBuffer()
    }),
  ])
  signal.throwIfAborted()
  const tracker = await FaceLandmarker.createFromOptions(assets, {
    baseOptions: { modelAssetBuffer: new Uint8Array(model), delegate: "CPU" },
    runningMode: "VIDEO",
    numFaces: 2,
    minFaceDetectionConfidence: .6,
    minFacePresenceConfidence: .6,
  })
  if (signal.aborted) {
    tracker.close()
    signal.throwIfAborted()
  }
  return tracker
}

export function useHeadCamera(attempt: number, enabled: boolean, onSample: (sample: Sample) => void) {
  const video = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<{ attempt: number; status: CameraStatus }>({ attempt: 0, status: "idle" })
  const publish = useEffectEvent(onSample)
  const status = !enabled || !attempt ? "idle" : state.attempt === attempt ? state.status : "opening"

  useEffect(() => {
    const element = video.current
    if (!attempt || !enabled || !element) return

    const abort = new AbortController()
    let stream: MediaStream | undefined
    let tracker: FaceLandmarker | undefined
    let frame = 0
    let timeout = 0
    let lastFrame = -1
    let lastVideoTime = -1
    let lastSample = -1
    let filteredYaw: number | null = null
    let disposed = false

    function release() {
      disposed = true
      abort.abort()
      window.clearTimeout(timeout)
      cancelAnimationFrame(frame)
      if (stream) {
        for (const track of stream.getTracks()) {
          track.removeEventListener("ended", trackEnded)
          track.stop()
        }
      }
      if (element && element.srcObject === stream) element.srcObject = null
      tracker?.close()
      tracker = undefined
    }

    function fail(error: CameraError) {
      if (disposed) return
      release()
      setState({ attempt, status: error })
    }

    function trackEnded() {
      fail("device")
    }

    function tick(time: number) {
      if (disposed || !element || !tracker) return
      if (time - lastFrame >= frameInterval) {
        lastFrame = time
        try {
          if (element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && element.currentTime !== lastVideoTime) {
            lastVideoTime = element.currentTime
            const faces = tracker.detectForVideo(element, time).faceLandmarks
            const yaw = faceYaw(faces, element.videoWidth / element.videoHeight)
            filteredYaw = yaw === null || filteredYaw === null || time - lastSample > 250
              ? yaw : .95 * yaw + .05 * filteredYaw
            lastSample = time
            publish({ yaw: filteredYaw, time })
          } else if (time - lastSample >= 250) {
            filteredYaw = null
            publish({ yaw: null, time })
          }
        } catch {
          fail("video")
          return
        }
      }
      frame = requestAnimationFrame(tick)
    }

    function visibility() {
      cancelAnimationFrame(frame)
      if (document.hidden) {
        filteredYaw = null
        publish({ yaw: null, time: performance.now() })
      }
      else if (tracker && !disposed) frame = requestAnimationFrame(tick)
    }

    function pageHide() {
      fail("device")
    }

    async function start() {
      if (!element) return
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        fail("secure")
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30, max: 30 } },
        })
      } catch (error) {
        fail(error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "SecurityError") ? "permission" : "device")
        return
      }
      if (disposed) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      for (const track of stream.getVideoTracks()) track.addEventListener("ended", trackEnded)
      element.srcObject = stream
      timeout = window.setTimeout(() => fail("video"), 10000)
      try {
        await element.play()
      } catch {
        fail("video")
        return
      }
      if (disposed) return
      setState({ attempt, status: "loading" })
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => fail("model"), 25000)
      try {
        tracker = await loadLandmarker(abort.signal)
      } catch {
        fail("model")
        return
      }
      if (disposed) {
        tracker.close()
        tracker = undefined
        return
      }
      window.clearTimeout(timeout)
      setState({ attempt, status: "running" })
      if (!document.hidden) frame = requestAnimationFrame(tick)
    }

    document.addEventListener("visibilitychange", visibility)
    window.addEventListener("pagehide", pageHide)
    void start()
    return () => {
      document.removeEventListener("visibilitychange", visibility)
      window.removeEventListener("pagehide", pageHide)
      release()
    }
  }, [attempt, enabled])

  return { video, status }
}
