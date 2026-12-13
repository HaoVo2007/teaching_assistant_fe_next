"use client"

import { ArrowLeft, ChevronLeft, ChevronRight, Flag, GraduationCap, RotateCcw, Settings, Trophy, Users } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy, type FishingCopy } from "./copy"
import { FishingSetup, type FishingSetupValues } from "./lucky-fishing/fishing-setup"
import styles from "./lucky-fishing/fishing.module.css"
import { DuckBoard, DuckPreview } from "./duck-race/board"
import { RaceBoard, RacePreview } from "./marble-race/board"
import { useGameFullscreen } from "./use-game-fullscreen"
import track from "./marble-race/race.module.css"

export default function RaceGame({ kind = "marble" }: { kind?: "marble" | "duck" }) {
  const duck = kind === "duck"
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const [config, setConfig] = useState<FishingSetupValues>()
  const [setup, setSetup] = useState(true)
  const [round, setRound] = useState(0)
  const { screen, presenting, screenButton } = useGameFullscreen(copy)
  const configuring = setup || !config
  return (
    <main ref={screen} data-duck={duck || undefined} data-presenting={presenting || undefined} data-racing={!configuring || undefined} className={`${styles.game} ${track.game}`}>
      {configuring && (
        <div className={`${styles.scene} ${track.setupScene}`} aria-hidden="true">
          {duck ? <DuckPreview/> : <RacePreview/>}
        </div>
      )}
      <header className={`${styles.header} ${track.header}`}>
        <Link href="/dashboard/games" className={styles.back} aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
        <h1 className={styles.plaque}><Flag aria-hidden="true"/>{duck ? copy.duck : copy.race}</h1>
        {!configuring && (
          <div className={`${styles.classStatus} ${track.classStatus}`}>
            <span><GraduationCap aria-hidden="true"/>{config.className}</span>
            <span><Users aria-hidden="true"/>{copy.studentsLabel} <strong>{config.students.length}</strong></span>
          </div>
        )}
        {screenButton}
      </header>
      {configuring ? (
        <FishingSetup game="race" initial={config} onStart={value => { setConfig(value); setSetup(false) }}/>
      ) : <Round duck={duck} key={round} config={config} copy={copy} replay={() => setRound(r => r + 1)} settings={() => setSetup(true)}/>}
    </main>
  )
}

function Round({ config, copy, replay, settings, duck }: {
  duck: boolean;
  config: FishingSetupValues; copy: FishingCopy; replay: () => void; settings: () => void
}) {
  const [running, setRunning] = useState(false)
  const [winners, setWinners] = useState<number[]>([])
  const [resultIndex, setResultIndex] = useState<number>()
  const [announced, setAnnounced] = useState(0)
  const onArrival = useCallback((next: number[]) => setWinners(old => [...old, ...next]), [])
  const Board = duck ? DuckBoard : RaceBoard
  const done = winners.length >= config.target
  const announcing = announced < winners.length
  const showSummary = done && !announcing && config.target > 2
  const visibleIndex = announcing ? announced : resultIndex ?? winners.length - 1
  useEffect(() => {
    if (!announcing) return
    const timer = window.setTimeout(() => setAnnounced(announced + 1), 2300)
    return () => window.clearTimeout(timer)
  }, [announced, announcing])
  const visibleStudent = config.students[winners[visibleIndex]]
  return (
    <div className={track.layout}>
      <section className={track.board}>
        <div className={track.actions}>
          {!running && <button type="button" className={styles.goldButton} onClick={() => setRunning(true)}><Flag aria-hidden="true"/>{duck ? copy.startDuck : copy.release}</button>}
          {done && <button type="button" className={styles.blueButton} onClick={replay}><RotateCcw aria-hidden="true"/>{copy.replay}</button>}
          {(!running || done) && <button type="button" className={styles.quietButton} onClick={settings}><Settings aria-hidden="true"/>{copy.settings}</button>}
        </div>
        <div className={track.stage}>
          <Board students={config.students} target={config.target} running={running} onArrival={onArrival} finish={copy.finishLine} label={duck ? copy.duck : copy.race}/>
          {showSummary ? (
            <div className={`${track.finishSpotlight} ${track.summarySpotlight}`} key="summary">
              <section className={`${styles.resultCard} ${track.finishCard} ${track.summaryCard}`} aria-label={copy.raceSummary}>
                <h2 className={styles.ribbon} role="status"><Trophy aria-hidden="true"/>{copy.raceSummary}</h2>
                <ol className={track.rankingList} aria-label={copy.raceSummary} tabIndex={0}>
                  {winners.map((index, rank) => (
                    <li key={config.students[index].id}>
                      <strong>#{rank + 1}</strong>
                      <span>{config.students[index].name}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          ) : (announcing || done) && visibleStudent ? (
            <div className={track.finishSpotlight} key={announcing ? visibleIndex : "final"}>
              <section className={`${styles.resultCard} ${track.finishCard}`}>
                <h2 className={styles.ribbon}><Trophy aria-hidden="true"/>{copy.finishRank.replace("{rank}", String(visibleIndex + 1))}</h2>
                <p className={styles.studentName} aria-live="polite">{visibleStudent.name}</p>
                {done && !announcing && winners.length > 1 && (
                  <div className={track.resultNav}>
                    <button type="button" aria-label={copy.previousFinisher} disabled={visibleIndex === 0} onClick={() => setResultIndex(visibleIndex - 1)}><ChevronLeft aria-hidden="true"/></button>
                    <button type="button" aria-label={copy.nextFinisher} disabled={visibleIndex === winners.length - 1} onClick={() => setResultIndex(visibleIndex + 1)}><ChevronRight aria-hidden="true"/></button>
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
