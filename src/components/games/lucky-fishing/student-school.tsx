import { motion, useReducedMotion } from "motion/react"
import { struggle, struggleSeconds, liftSeconds } from "./fishing-motion"
import { fishSpecies } from "./fish"
import styles from "./fishing.module.css"
import type { FishingPhase, FishingStudent } from "./use-fishing-round"

export type School = {
  students: FishingStudent[]
  remaining: FishingStudent[]
  targetId: string | null
}

export function StudentSchool({ school, phase, prefix }: { prefix: string; school: School; phase: FishingPhase }) {
  const reduced = useReducedMotion()
  const present = new Set(school.remaining.map(({ id }) => id))
  const columns = Math.ceil(Math.sqrt(school.students.length * 2.8))
  const rows = Math.ceil(school.students.length / columns)
  const spacing = 1270 / columns
  const width = Math.min(120, spacing * .68, 350 / rows)
  const labelWidth = Math.min(220, spacing * .72)
  const labelSize = Math.min(22, Math.max(14, spacing / 7.5))

  return school.students.map((student, index) => {
    if (!present.has(student.id)) return null
    const x = 85 + (index % columns + .5) * spacing
    const y = 410 + (Math.floor(index / columns) + .5) * 300 / rows
    const amplitude = Math.min((spacing - labelWidth - 4) / 2, 105)
    const direction = index % 2 ? -1 : 1
    const active = student.id === school.targetId
    const seeking = active && phase === "approach"
    const attached = active && (phase === "bite" || phase === "struggle" || phase === "reeling")
    const escaping = active && phase === "escaped"
    const dodge = phase === "casting" && !active && Math.hypot(x - 551, y - 389) < 260
    const roaming = !seeking && !attached && !escaping && !dodge
    // The fish's mouth is about 0.37 body widths ahead of its centre.
    const hookX = phase === "reeling" ? 365 : 564
    const hookY = phase === "reeling" ? 244 : 342
    const travel = reduced ? 0 : amplitude * direction
    const swim = { x: [x, x + travel, x - travel, x], y: [y, y - travel * .21, y + travel * .14, y] }
    const flee = { x: x + direction * amplitude, y: y + 34 }
    const atHook = { x: hookX - width * .37, y: hookY }
    const fighting = active && phase === "struggle" && !reduced
    const curious = phase === "waiting" && (active || index % 7 === 0)
    const position = active && phase === "reeling" && !reduced ? {
      x: [564,481,365].map(px => px-width*.37), y: [375,194,244],
    } : curious ? { x: [x, hookX - 95, hookX - 60, x], y: [y, hookY + 48, hookY + 62, y] } : fighting ? {
      x: struggle.map((beat) => beat.x + 13 - width * .37),
      y: struggle.map((beat) => beat.y + 27),
    } : seeking || attached ? atHook : roaming ? swim : flee
    const duration = reduced ? .04 : curious ? 3.4 : roaming ? 7 + index % 5 : seeking ? 1.55 : fighting ? struggleSeconds : phase === "reeling" ? liftSeconds : .55

    return (
      <motion.g key={student.id} initial={{ x, y }} animate={position}
        transition={{ duration, repeat: roaming && !reduced ? Infinity : 0, ease: "easeInOut" }}>
        <motion.g animate={{ scaleX: roaming && !reduced ? [direction, direction, -direction, -direction, direction] : seeking || attached ? 1 : direction,
          rotate: fighting ? [0, -48, 36, -40, 27, -15] : phase === "bite" && active && !reduced ? [0, -12, 11, -8, 0] : 0 }}
          transition={{ duration, repeat: roaming && !reduced ? Infinity : 0 }} style={{ transformOrigin: attached ? `${width * .37}px 0px` : "0px 0px" }}>
          <use href={`#${prefix}-fish-${index % fishSpecies.length}`} x={-width / 2} y={-width * .39} width={width} height={width * .78}/>
        </motion.g>
        <foreignObject x={-labelWidth / 2} y={-width * .39 - 56} width={labelWidth} height={56}>
          <div className={styles.fishName} style={{ fontSize: labelSize }}>
            <span>{student.name}</span>
          </div>
        </foreignObject>
      </motion.g>
    )
  })
}
