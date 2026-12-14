"use client"

import { MessageCircle } from "lucide-react"
import styles from "./game-dialogue.module.css"

export type DialogueLine = { vi: string; en: string }

export function GameDialogue({ text }: { text: string }) {
  if (!text) return null
  return (
    <div className={styles.caption} role="status">
      <MessageCircle aria-hidden="true"/>
      <span>{text}</span>
    </div>
  )
}
