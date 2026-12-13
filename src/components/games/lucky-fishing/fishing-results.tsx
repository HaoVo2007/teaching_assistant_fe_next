import { Check, RotateCcw, Settings, Sparkles, Users } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef } from "react"
import type { FishingCopy } from "../copy"
import { Fish } from "./fish"
import type { FishingStudent } from "./use-fishing-round"
import styles from "./fishing.module.css"

export function FishingResult({ rank, student, fish, complete, copy, onNext, onFinish }: {
  rank: number; student: FishingStudent; fish: number; complete: boolean; copy: FishingCopy; onNext: () => void; onFinish: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  return (
    <motion.section className={styles.resultCard} aria-label={copy.caught} initial={reduced ? false : { opacity: 0, y: 25, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 23 }}>
      <h2 className={styles.ribbon}><Sparkles aria-hidden="true"/>{copy.caught}</h2>
      <div className={styles.prizeFish}>
        <Sparkles className={styles.prizeStar} aria-hidden="true"/><Sparkles className={styles.prizeStar} aria-hidden="true"/>
        <motion.div initial={reduced ? false : { scale: .45, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 280, damping: 14 }}><Fish species={fish}/></motion.div>
      </div>
      <p className={styles.resultLabel}>{copy.selected} · #{rank}</p>
      <h3 ref={heading} tabIndex={-1} className={styles.studentName}>{student.name}</h3>
      {student.code ? <span className={styles.studentCode}>{student.code}</span> : null}
      {complete ? <p className={styles.completeNotice}>{copy.done}</p> : null}
      <div className={styles.actions}>
        {!complete ? <button className={styles.blueButton} type="button" onClick={onNext}><RotateCcw aria-hidden="true"/>{copy.next}</button> : null}
        <button className={styles.greenButton} type="button" onClick={onFinish}><Check aria-hidden="true"/>{copy.finish}</button>
      </div>
    </motion.section>
  )
}

export function FishingSummary({ count, target, copy, onReplay, onSettings }: {
  count: number; target: number; copy: FishingCopy; onReplay: () => void; onSettings: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  return (
    <section className={styles.resultCard}>
      <h2 ref={heading} tabIndex={-1} className={styles.ribbon}><Check aria-hidden="true"/>{count >= target ? copy.done : copy.ended}</h2>
      <p className={styles.roundSummary}>{copy.summary.replace("{count}", String(count)).replace("{total}", String(target))}</p>
      <div className={styles.actions}>
        <button className={styles.blueButton} type="button" onClick={onReplay}><RotateCcw aria-hidden="true"/>{copy.replay}</button>
        <button className={styles.quietButton} type="button" onClick={onSettings}><Settings aria-hidden="true"/>{copy.settings}</button>
      </div>
    </section>
  )
}

export function FishingRoster({ picked, remaining, copy }: { picked: FishingStudent[]; remaining: FishingStudent[]; copy: FishingCopy }) {
  return (
    <details className={styles.gameRoster}>
      <summary><Users aria-hidden="true"/>{copy.roster}</summary>
      <div className={styles.rosterLists}>
        <RosterList title={copy.picked} students={picked} empty={copy.nonePicked}/>
        <RosterList title={copy.unpicked} students={remaining} empty={copy.noneRemaining}/>
      </div>
    </details>
  )
}

function RosterList({ title, students, empty }: { title: string; students: FishingStudent[]; empty: string }) {
  return (
    <section>
      <h3>{title} <span>{students.length}</span></h3>
      {students.length ? <ol>{students.map((student) => <li key={student.id}>{student.name}{student.code ? <small>{student.code}</small> : null}</li>)}</ol> : <p>{empty}</p>}
    </section>
  )
}
