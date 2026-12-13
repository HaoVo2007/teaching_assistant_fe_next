"use client"

import { ArrowLeft, Fish, GraduationCap, Sparkles, Users, Volume2, VolumeX } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy, type FishingCopy } from "../copy"
import { fishSpecies } from "./fish"
import { FishingResult, FishingRoster, FishingSummary } from "./fishing-results"
import { FishingSetup, type FishingSetupValues } from "./fishing-setup"
import { OceanScene } from "./ocean-scene"
import { useFishingRound } from "./use-fishing-round"
import { useGameFullscreen } from "../use-game-fullscreen"
import styles from "./fishing.module.css"

type View = { mode: "setup"; last?: FishingSetupValues } | { mode: "game"; config: FishingSetupValues }

export function LuckyFishing() {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const [view, setView] = useState<View>({ mode: "setup" })

  const { screen, presenting, screenButton } = useGameFullscreen(copy)
  return (
    <section ref={screen} className={styles.screen} data-presenting={presenting || undefined}>
      {view.mode === "game" ? (
        <FishingTable config={view.config} copy={copy} screenButton={screenButton} onSettings={() => setView({ mode: "setup", last: view.config })}/>
      ) : (
        <main className={`${styles.game} ${styles.setup}`}>
          <OceanScene/>
          <FishingHeader copy={copy}><div className={styles.headerActions}>{screenButton}</div></FishingHeader>
          <FishingSetup initial={view.last} onStart={(config) => setView({ mode: "game", config })}/>
        </main>
      )}
    </section>
  )
}

function FishingHeader({ copy, children }: { copy: FishingCopy; children?: React.ReactNode }) {
  return (
    <header className={styles.header}>
      <Link className={styles.back} href="/dashboard/games" aria-label={copy.back}><ArrowLeft aria-hidden="true"/><span>{copy.back}</span></Link>
      <h1 className={styles.plaque}><Sparkles aria-hidden="true"/>{copy.fishing}<Sparkles aria-hidden="true"/></h1>
      {children}
    </header>
  )
}

function FishingTable({ config, copy, screenButton, onSettings }: { screenButton: React.ReactNode; config: FishingSetupValues; copy: FishingCopy; onSettings: () => void }) {
  const round = useFishingRound(config.students, config.target, fishSpecies.length)
  const { phase } = round
  const lastStudent = round.picked.at(-1)
  const inProgress = phase === "waiting" || phase === "approach" || phase === "casting" || phase === "struggle" || phase === "bite" || phase === "reeling"
  const soundLabel = round.muted ? copy.soundOn : copy.soundOff

  return (
    <main className={styles.game} data-phase={phase}>
      <OceanScene phase={phase} school={{ students: config.students, remaining: round.remaining, targetId: round.targetId }}/>
      <FishingHeader copy={copy}>
        <div className={styles.classStatus}>
          <span><GraduationCap aria-hidden="true"/>{config.className}</span>
          <span><Users aria-hidden="true"/>{copy.remaining} <strong>{round.remaining.length}</strong></span>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.sound} type="button" aria-label={soundLabel} title={soundLabel} aria-pressed={!round.muted} onClick={round.toggleSound}>
          {round.muted ? <VolumeX aria-hidden="true"/> : <Volume2 aria-hidden="true"/>}
          </button>
          {screenButton}
        </div>
      </FishingHeader>
      <div className={styles.table}>
        {phase === "ready" || phase === "escaped" || inProgress ? (
          <div className={styles.castControls}>
            <p className={styles.hint} role="status">{copy[phase]}</p>
            <button className={styles.goldButton} type="button" onClick={inProgress ? round.skip : round.cast}>
              <Fish aria-hidden="true"/>{inProgress ? copy.skip : phase === "escaped" ? copy.next : copy.start}
            </button>
            <button className={styles.quietButton} onClick={round.finish}>{copy.finish}</button>
          </div>
        ) : null}
        {phase === "caught" && lastStudent ? (
          <div className={styles.resultPlacement}>
            <FishingResult rank={round.picked.length} student={lastStudent} fish={round.fish} complete={round.complete} copy={copy} onNext={round.cast} onFinish={round.finish}/>
          </div>
        ) : null}
        {phase === "finished" ? (
          <div className={styles.resultPlacement}>
            <FishingSummary count={round.picked.length} target={config.target} copy={copy} onReplay={round.replay} onSettings={onSettings}/>
          </div>
        ) : null}
      </div>
      <FishingRoster picked={round.picked} remaining={round.remaining} copy={copy}/>
    </main>
  )
}
