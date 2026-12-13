"use client"

import { Maximize, Minimize } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { FishingCopy } from "./copy"
import styles from "./lucky-fishing/fishing.module.css"

export function useGameFullscreen(copy: FishingCopy) {
  const screen = useRef<HTMLElement>(null)
  const [nativeScreen, setNativeScreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const presenting = nativeScreen || expanded
  useEffect(() => {
    const sync = () => setNativeScreen(Boolean(screen.current && document.fullscreenElement === screen.current))
    document.addEventListener("fullscreenchange", sync)
    return () => document.removeEventListener("fullscreenchange", sync)
  }, [])
  useEffect(() => {
    if (!expanded) return
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false) }
    document.addEventListener("keydown", escape)
    return () => document.removeEventListener("keydown", escape)
  }, [expanded])
  async function toggleScreen() {
    if (expanded) return setExpanded(false)
    if (document.fullscreenElement === screen.current && screen.current) {
      await document.exitFullscreen().catch(() => setNativeScreen(document.fullscreenElement === screen.current))
    } else if (screen.current) {
      try {
        await screen.current.requestFullscreen()
      } catch {
        setExpanded(true)
      }
    }
  }
  const screenButton = (
    <button type="button" className={styles.sound} aria-label={presenting ? copy.exitFullscreen : copy.fullscreen} title={presenting ? copy.exitFullscreen : copy.fullscreen} aria-pressed={presenting} onClick={toggleScreen}>
      {presenting ? <Minimize aria-hidden="true"/> : <Maximize aria-hidden="true"/>}
    </button>
  )
  return { screen, presenting, screenButton }
}
