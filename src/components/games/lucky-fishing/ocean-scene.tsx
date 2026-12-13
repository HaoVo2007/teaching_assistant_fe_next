import { useId, type CSSProperties } from "react"
import { motion, useReducedMotion } from "motion/react"
import { struggle, struggleSeconds, liftSeconds } from "./fishing-motion"
import { StudentSchool, type School } from "./student-school"
import { FishSymbols } from "./fish"
import type { FishingPhase } from "./use-fishing-round"
import styles from "./fishing.module.css"

const swimmers = [
  [76, 431, 139, 88, -3], [797, 389, 158, -86, -4], [335, 585, 153, 93, -6],
  [470, 426, 136, 99, -2], [998, 545, 169, -120, -5], [698, 628, 147, 95, -1],
  [1227, 454, 112, -83, -8], [181, 534, 110, -63, -7],
]
const bubbles = [
  [125, 692, 12], [235, 504, 7], [324, 720, 16], [437, 611, 13], [561, 726, 10],
  [641, 516, 18], [730, 684, 10], [832, 595, 9], [909, 748, 14], [1046, 602, 9],
  [1156, 706, 16], [1286, 549, 10], [1357, 716, 11], [502, 565, 7], [967, 469, 13],
]

// The scene and its mobile close-up share these paints. Light falls from the upper left.
const materials = {
  fur: ["#ffe0a7", "#de9b60", "#aa6545", "#704438"],
  suede: ["#fff9db", "#ffe8b7", "#e7ba82", "#bd916b"],
  straw: ["#fff1b0", "#ffd175", "#e69a48", "#b76838"],
  scarf: ["#bdfff0", "#58debe", "#1a9c9c", "#216e79"],
  copper: ["#fff0b1", "#ffcb65", "#cb8037", "#865431"],
  timber: ["#f4cf84", "#e4aa63", "#b57546", "#865137"],
  post: ["#edb979", "#be8353", "#925d41", "#684336"],
  cloud: ["#ffffff", "#fffdf1", "#deeff5", "#a9daec"],
  rock: ["#abaed0", "#888ba9", "#686c94", "#4f587d"],
  island: ["#c5e89a", "#8dcc79", "#60ac78", "#458a80"],
  ceramic: ["#fff3d7", "#fffcde", "#e8cdb3", "#b99188"],
  lacquer: ["#ffb790", "#ff8073", "#e85665", "#a84162"],
} as const

function MaterialPaints({ id }: { id: string }) {
  return <>{Object.entries(materials).map(([key, stops]) => (
    <linearGradient key={key} id={`${id}-${key}`} x1=".22" y1="0" x2=".65" y2="1">
      <stop stopColor={stops[0]}/><stop offset=".37" stopColor={stops[1]}/>
      <stop offset=".79" stopColor={stops[2]}/><stop offset="1" stopColor={stops[3]}/>
    </linearGradient>
  ))}</>
}

function Coral({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  const id = useId()
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs><linearGradient id={id} x1=".1" x2=".85" y2="1">
        <stop stopColor="#ffdfb8"/><stop offset=".32" stopColor={color}/>
        <stop offset=".68" stopColor={color}/><stop offset="1" stopColor="#80567e"/>
      </linearGradient></defs>
      <g className={styles.coral} strokeLinejoin="round">
        <path fill={`url(#${id})`} d="M-14 2C-8-9-7-22-15-31C-19-36-35-35-39-45C-42-53-38-59-44-68C-48-76-40-81-36-73C-31-63-34-50-28-49C-23-48-26-63-21-63C-15-64-21-48-16-44L-8-38C-9-52-3-58-9-70C-14-82-8-91-3-86C1-82-4-74 1-69C5-65 7-78 13-82C21-87 23-79 17-73C7-63 9-51 7-42C13-43 16-51 21-55C27-60 35-55 38-66C40-75 45-77 48-73C51-66 43-60 44-56C46-52 53-55 54-49C54-42 39-45 33-43C23-40 20-26 13-19C8-13 10-4 15 2Z"/>
        <path d="M-3-9C1-29-2-48 2-58M-17-42q-12-1-15-12m53 11q5-9 14-10" fill="none" stroke="#fff3e1" strokeWidth="2.4" opacity=".47" strokeLinecap="round"/>
      </g>
    </g>
  )
}

function Kelp({ x, y, color, scale }: { x: number; y: number; color: string; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={styles.kelp} fill={color}>
        <path d="M0 0Q-19-48-13-91Q-11-117-27-141Q3-127 2-94Q0-58 8-2Z"/>
        <path d="M4 0Q12-29 21-49Q31-78 22-104Q49-79 32-52Q21-28 14 0Z"/>
        <path d="M1 0Q-8-29-29-43Q-47-55-47-78Q-40-65-25-61Q-5-49 5-9Z" opacity=".78"/>
        <path d="M1-4Q-6-49-6-85Q-5-110-19-130M10-3Q16-28 27-54Q35-74 30-88" fill="none" stroke="#a3f3c3" opacity=".48" strokeWidth="2.6" strokeLinecap="round"/>
      </g>
    </g>
  )
}

function FishingGear({ phase, id }: { id: string; phase: FishingPhase }) {
  const reduced = useReducedMotion()
  const fighting = phase === "struggle" && !reduced
  const extended = phase === "waiting" || phase === "approach" || phase === "casting" || phase === "bite" || phase === "struggle"
  const reeling = phase === "reeling"
  const endX = extended ? 551 : reeling ? 352 : 526
  const endY = phase === "struggle" ? 362 : extended ? 315 : reeling ? 217 : 220
  const lineStart = extended ? "535 179" : reeling ? "515 141" : "525 159"
  const line = `M${lineStart} Q${extended ? "548 254" : "534 226"} ${endX} ${endY}`
  const transition = { duration: reduced ? 0 : fighting ? struggleSeconds : reeling ? liftSeconds : extended ? .85 : .55, ease: "easeInOut" as const }
  const tip = extended ? [535, 179] : reeling ? [515, 141] : [525, 159]
  function rodPath(x: number, y: number) {
    return `M240 316 Q395 ${y - 50} ${x} ${y}`
  }
  const rod = fighting ? struggle.map((beat) => rodPath(beat.tipX, beat.tipY)) : rodPath(tip[0], tip[1])
  const castingLine = ["M525 159 Q530 163 526 220","M535 179 Q587 109 620 154",line]
  const liftLine = [line.replace(/Q.*/, "Q520 250 551 348"), "M515 141 Q505 138 468 167", line]
  const tautLine = reeling && !reduced ? liftLine : phase === "casting" && !reduced ? castingLine : fighting ? struggle.map((beat) => `M${beat.tipX} ${beat.tipY} Q${(beat.tipX + beat.x) / 2} ${(beat.tipY + beat.y) / 2} ${beat.x} ${beat.y}`) : line

  return (
    <>
      <g>
        <motion.path initial={false} animate={{ d: rod }} transition={transition} fill="none" stroke="#60361f" strokeWidth="9" strokeLinecap="round"/>
        <motion.path initial={false} animate={{ d: rod }} transition={transition} fill="none" stroke="#ffc379" strokeWidth="3.5" strokeLinecap="round"/>
        <path d="m241 315 37-31" fill="none" stroke="#744632" strokeWidth="13" strokeLinecap="round"/>
        <circle cx="277" cy="288" r="11" fill={`url(#${id}-copper)`} stroke="#754431" strokeWidth="3"/>
        <circle cx="277" cy="288" r="6.8" fill="#6b737b"/><circle cx="275" cy="286" r="3" fill="#fce9ab"/>
        <path d="m278 289 8 4 2-4m-42 22 5 4m0-10 5 4m0-10 5 4" fill="none" stroke="#d7aa78" strokeWidth="2.4" strokeLinecap="round"/>
        </g>
      <motion.path initial={false} animate={{ d: tautLine }} transition={transition} fill="none" stroke="#fff6d8" strokeWidth="2"/>
      <motion.g initial={false} animate={{ x: fighting ? struggle.map((beat) => beat.x) : reeling && !reduced ? [551,468,endX] : phase === "casting" && !reduced ? [526, 620, endX] : endX, y: fighting ? struggle.map((beat) => beat.y) : reeling && !reduced ? [348,167,endY] : phase === "casting" && !reduced ? [220, 154, endY] : phase === "waiting" && !reduced ? [endY, endY+4, endY-2, endY+7, endY] : phase === "bite" && !reduced ? [endY, endY + 12, endY, endY + 8, endY] : endY }} transition={phase === "waiting" && !reduced ? { duration: 2.3, repeat: Infinity } : transition}>
        <path d="M11 25q3-7 8-3t6-3" fill="none" stroke="#ff956f" strokeWidth="5" strokeLinecap="round"/>
        <path d="M0 7v19c2 12 15 8 17-1l-4 2" fill="none" stroke="#ccebf3" strokeWidth="2.7" strokeLinecap="round"/>
        <path d="M-15 1c0-19 30-19 30 0-3 11-27 11-30 0Z" fill={`url(#${id}-ceramic)`} stroke="#ba435a" strokeWidth="2.5"/>
        <path d="M-13-2c3-16 24-16 27 0-9 4-17 4-27 0Z" fill={`url(#${id}-lacquer)`}/>
        <path d="M-6-9l4-2" stroke="#ffd1c8" strokeWidth="3" strokeLinecap="round"/>
      </motion.g>
      {(phase==="waiting" || phase==="bite") && [0,1,2,3].map(i=>
        <circle key={i} cx={541+i*7} cy={388+i%2*3} r={2+i%3} fill="#bff9ff" className={styles.bubble} style={{animationDelay:`${-i*.65}s`}}/>
      )}
      {extended && <ellipse cx="551" cy="320" rx="30" ry="6" fill="none" stroke="#bcffff" strokeWidth="3" className={styles.ripple}/>}
      {(reeling || fighting || phase === "escaped") && (
        <motion.g initial={{ opacity: 0, y: 12 }} animate={{ opacity: [0, 1, 0], y: [12, -11, -25] }} transition={{ duration: reduced ? 0 : 0.7 }} fill="#b8ffff" stroke="#f1ffff" strokeWidth="2">
          <path d="M520 324q-28 3-43-28 27 4 43 28Zm57-9q7-37 31-43-2 24-31 43Zm-19 10q-7-28 1-50 14 25-1 50Z"/>
          <ellipse cx="525" cy="272" rx="7" ry="12" transform="rotate(-32 525 272)"/><circle cx="616" cy="298" r="6"/><circle cx="488" cy="276" r="5"/>
          <ellipse cx="550" cy="325" rx="78" ry="13" fill="none" strokeWidth="4"/>
        </motion.g>
      )}
    </>
  )
}

function Dock({ id }: { id: string }) {
  return (
    <g>
      <path d="M-40 373 201 346 373 369 289 422-40 460Z" fill={`url(#${id}-post)`} stroke="#733d31" strokeWidth="4"/>
      <path d="M-40 356 201 328 373 350 289 403-40 433Z" fill={`url(#${id}-timber)`} stroke="#a66543" strokeWidth="4"/>
      <ellipse cx="199" cy="360" rx="63" ry="9" fill="#754831" opacity=".25"/>
      <path d="M55 389c23-12 46-14 69-11-18 7-42 10-54 9m102-21q34-10 60-6m-40 1q13-5 23-3m49 12 26-4" fill="none" stroke="#a36b40" strokeWidth="2" strokeLinecap="round"/>
      <path d="M-13 427 285 398l78-45" fill="none" stroke="#ffda94" strokeWidth="3"/>
      <path d="m-16 371 325-32m-318 52 347-39M2 409l305-35" fill="none" stroke="#b67848" strokeWidth="3"/>
      <path d="M9 414v115q13 20 31-4V406m116-6v110q16 12 32-4V397m116-24v118q15 11 26-7V366" fill={`url(#${id}-post)`} stroke="#774232" strokeWidth="4"/>
      <g fill={`url(#${id}-timber)`} stroke="#a06143" strokeWidth="3">
        <path d="M11 360v71q14 13 28-1v-73m119-18v78q13 12 28-2v-80m117 1v57q11 10 26-2v-57"/>
        <ellipse cx="25" cy="357" rx="15" ry="6" fill={`url(#${id}-straw)`}/><ellipse cx="172" cy="335" rx="15" ry="6" fill={`url(#${id}-straw)`}/><ellipse cx="316" cy="334" rx="14" ry="6" fill={`url(#${id}-straw)`}/>
      </g>
      <path d="M11 391q14 8 28-2m119-11q14 8 29-2m116-10q13 8 27-2" fill="none" stroke="#ffe1a0" strokeWidth="5"/>
    </g>
  )
}

function Otter({ phase, id }: { id: string; phase: FishingPhase }) {
  const reduced = useReducedMotion()
  const fighting = phase === "struggle"
  const cheering = phase === "caught"
  const lean = fighting ? struggle.map((beat) => beat.lean) : phase === "casting" ? [0, -6, 5, 2] : phase === "reeling" ? [-9, -19, -5] : 0
  return (
    <motion.g initial={false} animate={{ rotate: reduced ? 0 : lean, y: cheering && !reduced ? [0, -24, 0, -12, 0] : 0 }}
      transition={{ duration: reduced ? 0 : fighting ? struggleSeconds : .85, ease: "easeInOut" }}
      style={{ transformOrigin: "265px 295px" }} stroke="#824d39" strokeWidth="3.3" strokeLinejoin="round">
      <path d="M152 338q-38 19-63 0-8-9 6-16 27 7 53-17Z" fill={`url(#${id}-fur)`}/>
      <path d="M158 343q-16 9-11 21 13 10 43-4m30-7q19 14 35 7 8-12-5-20" fill={`url(#${id}-fur)`}/>
      <path d="M146 332q0-54 40-63 48-10 65 49 17 48-53 47-52 0-52-33Z" fill={`url(#${id}-fur)`}/>
      <path d="M175 332q7-39 30-36 26 5 29 33 5 26-26 28-38 0-33-25Z" fill={`url(#${id}-suede)`} stroke="none"/>
      <path d="M164 279q34 9 69-3l3 12q-50 21-70 6l-20 20-3-15Z" fill={`url(#${id}-scarf)`} stroke="#378d84"/>
      <circle cx="152" cy="222" r="19" fill={`url(#${id}-fur)`}/><circle cx="242" cy="211" r="17" fill={`url(#${id}-fur)`}/>
      <path d="M129 237C127 210 154 191 187 187C225 181 256 194 263 221C268 234 262 244 264 249L259 248Q258 264 238 273C211 290 170 291 146 272Q129 259 129 237Z" fill={`url(#${id}-fur)`}/>
      <path d="M131 228Q163 220 194 218T257 220L259 228Q231 221 189 228T132 238Z" fill="#884d41" opacity=".32" stroke="none"/>
      <path d="M135 220q9-38 43-53 38-20 63 18l17 21Z" fill={`url(#${id}-straw)`} stroke="#aa6a47"/>
      <path d="M140 213q24-23 90-23l13 11q-71 0-103 24Z" fill="#008d91" stroke="#397c78"/>
      <path d="M117 230q4-16 49-27 56-12 102 1 11 11-1 18-51-13-106 3-33 15-44 5Z" fill={`url(#${id}-straw)`} stroke="#ae764a"/>
      <path d="M180 177q16-7 29-3" fill="none" stroke="#fff4b8" strokeWidth="5" strokeLinecap="round"/>
      <path d="M128 225Q165 207 199 205T258 208" fill="none" stroke="#fff2b6" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M158 203q6-16 21-23m-10 21q7-17 17-23" fill="none" stroke="#b67642" strokeWidth="1.6" opacity=".6"/>
      <path d="M154 269q-6-22 17-28 11-2 24 10 16-15 33-6 13 7 11 22-20 18-47 17-26 0-38-15Z" fill={`url(#${id}-suede)`} stroke="none"/>
      <ellipse cx="174" cy="240" rx="8" ry="11" fill="#372d35" stroke="none"/><circle cx="177" cy="236" r="2.5" fill="white" stroke="none"/>
      <path d="M217 239q6-10 13-4" fill="none" stroke="#463039" strokeLinecap="round" strokeWidth="4"/>
      <path d="M189 249q7-8 16-2 5 5-8 11-10-2-8-9Z" fill="#463039" stroke="none"/>
      <path d="M188 262q13 14 23-2" fill="#9d462e" stroke="#53363a" strokeWidth="2.5" strokeLinecap="round"/>
      <ellipse cx="158" cy="254" rx="8" ry="4" fill="#ef8f81" stroke="none"/><ellipse cx="232" cy="248" rx="8" ry="4" fill="#ef8f81" stroke="none"/>
      <path d="M152 256l-13-1m15 6-12 3m88-10 12-4m-11 9 12 1" fill="none" stroke="#864f39" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M192 249q3-3 7-2" stroke="#efc2a0" strokeWidth="2" strokeLinecap="round"/>
      {fighting && <path d="M144 235q-14 11-8 15 9 5 8-15Z" fill="#89eaff" stroke="#2988ab"/>}
      <motion.path animate={{rotate: cheering && !reduced ? [0,-55,-28,-55,0] : 0}} transition={{duration:.9}} style={{transformOrigin:"233px 317px"}} d="M233 317q12-32 32-25 10 6-4 20-10 10-28 12" fill={`url(#${id}-fur)`}/>
    </motion.g>
  )
}

export function OceanScene({ phase = "ready", school, preview = false }: { phase?: FishingPhase; school?: School; preview?: boolean }) {
  const id = useId()
  return (
    <div className={styles.scene} data-preview={preview || undefined} aria-hidden="true">
      <svg className={styles.world} viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" focusable="false">
        <FishSymbols prefix={id}/>
        <defs>
          <MaterialPaints id={id}/>
          <radialGradient id={`${id}-bubble`} cx=".35" cy=".25" r=".82"><stop stopColor="#f2ffff" stopOpacity=".62"/><stop offset=".33" stopColor="#9de8ff" stopOpacity=".08"/><stop offset=".74" stopColor="#65baea" stopOpacity=".12"/><stop offset=".94" stopColor="#ddffff" stopOpacity=".8"/><stop offset="1" stopColor="#87cce4"/></radialGradient>
          <linearGradient id={`${id}-shaft`} x2=".2" y2="1"><stop stopColor="#defff5" stopOpacity=".55"/><stop offset="1" stopColor="#e0ffff" stopOpacity="0"/></linearGradient>
          <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#249ded"/><stop offset="1" stopColor="#a2f3ff"/></linearGradient>
          <linearGradient id={`${id}-sea`} x2="0" y2="1"><stop stopColor="#18cee9"/><stop offset=".46" stopColor="#138ec7"/><stop offset="1" stopColor="#174772"/></linearGradient>
          <linearGradient id={`${id}-sand`} x2="0" y2="1"><stop stopColor="#ffe098"/><stop offset="1" stopColor="#f4a46d"/></linearGradient>
        </defs>
        <path d="M0 0h1440v362H0z" fill={`url(#${id}-sky)`}/>
        <g fill="#fff4b1" stroke="#ffcf61" strokeWidth="7" strokeLinecap="round" transform="translate(365 118)">
          <path d="M0-68v-14m0 150v14m68-82h14m-150 0h-14m34-48-10-10m106 106 10 10m-106-10-10 10m106-106 10-10"/>
          <circle r="50" fill={`url(#${id}-straw)`}/><path d="M-35-21q11-17 29-20" fill="none" stroke="#fff4af" strokeWidth="4"/>
          <circle cx="-15" cy="-5" r="3.6" fill="#b5653e" stroke="none"/><circle cx="15" cy="-5" r="3.6" fill="#b5653e" stroke="none"/>
          <path d="M-7 8q7 10 14 0" fill="none" stroke="#b5653e" strokeWidth="3"/>
          <path d="M-28 7h7m42 0h7" stroke="#fca58c" strokeWidth="5"/>
        </g>
        <g fill={`url(#${id}-cloud)`}>
          <path d="M-36 182q25-32 57-13 6-43 52-45 36 0 46 30 39-12 52 22 26 0 34 17H-36Z"/>
          <path d="M865 215q24-19 54-16 9-25 37-22 29-23 52 4 29-2 44 34Z" opacity=".82"/>
          <path d="M1176 155q14-25 46-24 9-32 43-31 35-2 50 30 38-2 53 26Z"/>
        </g>
        <path d="M1080 319q75-8 115-48 37-39 79-20 43-24 82-7 42-13 84 10v88H1080Z" fill={`url(#${id}-island)`}/>
        <path d="M1120 322q85-29 160-27 63-20 160-19v63h-320Z" fill="#f4d68c"/>
        <path d="m1253 270 10-107h26l12 107Z" fill={`url(#${id}-ceramic)`} stroke="#d87868" strokeWidth="3"/>
        <path d="m1259 213 33-8 3 19-38 9Zm-4 38 42-9 2 16-46 10Z" fill={`url(#${id}-lacquer)`}/>
        <path d="M1260 159h31v16h-31z" fill="#42688b"/><path d="m1251 159 24-22 24 22Z" fill={`url(#${id}-lacquer)`} stroke="#ce555b" strokeWidth="3"/>
        <path d="M1343 272q1-39 22-72-11 33-12 72Z" fill={`url(#${id}-post)`}/>
        <path d="M1365 201c-23-24-44-18-51-9 22-3 29 6 51 9Zm0 0q-31-2-45 25 24-17 45-25Zm0 0q-10-31-30-30 17 14 30 30Zm0 0q8-32 34-29-24 12-34 29Zm0 0q29-19 46 2-25-7-46-2Zm0 0q22 0 31 22-18-16-31-22Z" fill={`url(#${id}-island)`} stroke="#529775" strokeWidth="1.5"/>
        <path d="M1267 176v-13h6v13m6-1v-12h6v12" fill="#fbe5a2"/>
        <path d="M1255 177h42m-40 3h38" stroke="#567590" strokeWidth="2"/>
        <path d="M1270 264v-12q4-7 9-1v13" fill="#876758"/>
        <path d="M0 311q135-11 262 0t236 1q140-10 280-4t230 0 232-2 200 3v511H0Z" fill={`url(#${id}-sea)`}/>
        <g opacity=".57" fill={`url(#${id}-shaft)`}><path d="M255 312h59l148 343-174-16Z"/><path d="M874 309h61l-19 408-140-32Z"/><path d="M1002 310h32l62 289-75-31Z"/></g>
        <path className={styles.current} d="M-100 341Q44 317 156 345T461 339 781 346 1080 335 1390 343 1570 337M-100 362Q44 350 156 366T461 359 781 371 1080 357 1390 366 1570 359" fill="none" stroke="#b8ffff" strokeWidth="7" opacity=".56"/>
        <path className={styles.current} d="M-94 386q175-15 300 5t295-3 319 0m123 9q190-22 343-1t243-9" fill="none" stroke="#79eaff" strokeWidth="3" opacity=".55"/>
        <path d="M0 740q91-53 181 1 67-86 150 6 124-51 223 9 104-74 240 8 156-71 249-19 132-75 227-16 93-57 170-13v104H0Z" fill="#235e85"/>
        <path d="M0 744q52-39 77-32l26-24 27 9 17 25q44-17 81 14l33 13 16 25H0ZM1019 754l46-15 23-33 42-8 31 29 43 9 22 23 54-28 29-23 41 8 17 23 73-9v58h-421Z" fill="#417a99" opacity=".64"/>
        <Kelp x={102} y={759} scale={1.42} color="#2a9d87"/><Kelp x={296} y={767} scale={.98} color="#2ab18c"/>
        <Kelp x={1190} y={767} scale={1.45} color="#52b199"/><Kelp x={1370} y={767} scale={1.65} color="#38a99a"/>
        <Kelp x={623} y={797} scale={.7} color="#66bc91"/><Kelp x={827} y={808} scale={.88} color="#49a88f"/>
        <path d="M0 775q220-37 429 9t430 10q279-42 581-29v55H0Z" fill={`url(#${id}-sand)`}/>
        <path d="M0 789q183-23 371 7t381 18m220-19q246-38 468-16" fill="none" stroke="#fff0b8" strokeWidth="4" opacity=".65"/>
        <Coral x={78} y={805} color="#ff9099" scale={1.5}/><Coral x={196} y={803} color="#a88df4" scale={1.1}/>
        <Coral x={1057} y={810} color="#f7a77a" scale={1.1}/><Coral x={1306} y={805} color="#c193fb" scale={1.6}/>
        <path d="M0 803q26-40 66-14 17-26 55 31H0Zm141 17q66-48 105 0Zm1143 0q83-56 115-19 16-14 41-3v22Z" fill={`url(#${id}-rock)`}/>
        <path d="M646 812q7-19 35-18 17 1 26 18m211-2q14-26 45-21 11 3 18 21" fill={`url(#${id}-rock)`}/>
        <path d="M9 806q28-31 55-13l-23 2-13 9Zm1280 9q45-37 74-26l-30 5-18 13Z" fill="#c0aac1" opacity=".76"/>
        <g transform="translate(425 792) rotate(-11)">
          <ellipse cy="9" rx="27" ry="4" fill="#ad7b60" opacity=".28"/>
          <path d="M-4-6C0-29 7-28 8-8C30-19 33-10 15 1C30 18 22 22 5 10C-7 29-13 25-9 6C-35 6-34-3-12-5Z" fill={`url(#${id}-lacquer)`} stroke="#cf7861" strokeWidth="1.6"/>
          <path d="M2 0 4-15M5 1l14-7M4 4l12 8M0 4l-6 11M-3 0l-16 1" stroke="#ffcf98" strokeWidth="2" strokeLinecap="round" fill="none"/>
        </g>
        <g transform="translate(1082 736) rotate(8)" stroke="#824b4d" strokeWidth="3" strokeLinejoin="round">
          <path d="M0 24h81v35H0z" fill={`url(#${id}-post)`}/><path d="M0 26Q4 1 20 0h47q11 4 14 26Z" fill={`url(#${id}-timber)`}/>
          <path d="M11 9v50m58-49v49M1 27h80" stroke="#ffe092" strokeWidth="6"/>
          <path d="M2 31h76m-63 11q9-3 16-1m20 9q7-3 12-2" fill="none" stroke="#814a39" strokeWidth="2"/>
          <path d="M6 18q3-12 15-14h42" fill="none" stroke="#ffe4a6" strokeWidth="2"/>
          <rect x="32" y="21" width="17" height="15" rx="3" fill={`url(#${id}-copper)`}/><circle cx="40" cy="28" r="2" fill="#824b4d"/>
          <path d="M94 1l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#fff4ba" stroke="none" className={styles.twinkle}/>
        </g>
        {!school && swimmers.map(([x, y, width, distance, delay], index) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <g className={styles.swim} style={{ "--swim-distance": `${distance * 2}px`, "--swim-direction": Math.sign(distance), "--swim-delay": `${delay}s`, "--swim-time": `${8 + index % 4 * 1.5}s` } as CSSProperties}>
              <use href={`#${id}-fish-${index % 6}`} width={width} height={width * .77}/>
            </g>
          </g>
        ))}
        {bubbles.map(([x, y, radius], index) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <g className={styles.bubble} style={{ animationDelay: `${index * -.83}s` }}><circle r={radius} fill={`url(#${id}-bubble)`}/><path d={`M${-radius*.67} ${-radius*.28}q${radius*.15} ${-radius*.42} ${radius*.53} ${-radius*.45}`} fill="none" stroke="#efffff" strokeWidth="1.7" strokeLinecap="round"/></g>
          </g>
        ))}
        <g transform="translate(360 281)">
          <g className={styles.dragonfly} stroke="#396b72" strokeWidth="2">
            <path d="M0 0Q-23-16-21-5Q-13 1 0 0Q9-19 15-14Q15-7 0 0Z" fill="#d8ffff"/>
            <path d="M-9 6 5-3" strokeWidth="4" strokeLinecap="round"/>
          </g>
        </g>
        <Dock id={id}/>
        <Otter phase={phase} id={id}/>
        <FishingGear phase={phase} id={id}/>
        {school && <StudentSchool school={school} phase={phase} prefix={id}/>}
      </svg>
      {school && <svg className={styles.anglerCloseup} viewBox="68 133 225 250" focusable="false">
        <Otter phase={phase} id={id}/>
        <path d="m250 305 49-44" fill="none" stroke="#915b37" strokeWidth="6" strokeLinecap="round"/>
      </svg>}
    </div>
  )
}
