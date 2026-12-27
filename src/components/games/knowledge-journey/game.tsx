"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Compass, GraduationCap, Heart, Shield, Sparkles, Volume2, VolumeX, Zap } from "lucide-react"
import { useEffect, useReducer, useRef, useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "../copy"
import { useGameAudio, type GameAudio, type Cue } from "../use-game-audio"
import { useGameFullscreen } from "../use-game-fullscreen"
import common from "../lucky-fishing/fishing.module.css"
import { creatureArtwork } from "./artwork"
import { creatureForm, creatureStageLabel, creatures, elements, encounterNames, stats, worlds } from "./data"
import { canAscend, canPower, currentQuestion, currentZone, encounter, evolutionProgress, isBattle, reducer, start, type Effect, type Journey } from "./engine"
import { QuestionPanel } from "./questions"
import { JourneySetup, loadJourneyArtwork, type GameConfig } from "./setup"
import { JourneyStage } from "./stage"
import styles from "./journey.module.css"

type Locale = "vi" | "en"

const sounds: Record<Effect, Cue> = {
  walk: "walk", arrive: "arrival", evolve: "evolve", ascend: "ascend", attack: "attack", hurt: "hurt",
  ultimate: "ultimate", reward: "reward", win: "win",
}

export default function KnowledgeJourney() {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const [creature, setCreature] = useState(creatures[0])
  const [worldId, setWorld] = useState("all")
  const [config, setConfig] = useState<GameConfig>()
  const [selection, setSelection] = useState<GameConfig>()
  const [initialStep, setInitialStep] = useState(0)
  const [round, setRound] = useState(0)
  const [startedAt, setStartedAt] = useState(0)
  const { screen, presenting, screenButton } = useGameFullscreen(copy)
  const audio = useGameAudio("journey")
  const preview = worlds.find(world => world.id === worldId) ?? worlds[0]
  const restart = () => {
    audio.stop()
    setStartedAt(Date.now())
    setRound(round + 1)
  }
  return <main ref={screen} data-presenting={presenting || undefined} className={`${common.game} ${styles.game}`}>
    <header className={`${common.header} ${styles.header}`}>
      <Link href="/dashboard/games?tab=knowledge" aria-label={copy.back} className={common.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={common.plaque}><Compass aria-hidden="true"/>{copy.journey}</h1>
      {config?.className && <div className={common.classStatus}><GraduationCap aria-hidden="true"/>{config.className}</div>}
      <div className={common.headerActions}>
        <button type="button" className={common.sound} onClick={audio.toggle} aria-pressed={audio.enabled}
          aria-label={audio.enabled ? copy.soundOff : copy.soundOn}>
          {audio.enabled ? <Volume2 aria-hidden="true"/> : <VolumeX aria-hidden="true"/>}
        </button>
        {screenButton}
      </div>
    </header>
    {config ? <Expedition key={round} config={config} startedAt={startedAt} locale={locale} audio={audio}
      replay={restart} settings={(step) => { audio.stop(); setInitialStep(step); setConfig(undefined) }}/> : <>
      <div className={styles.backdrop} aria-hidden="true"><JourneyStage creature={creature} world={preview} label={copy.journey}/></div>
      <JourneySetup locale={locale} creature={creature} onCreature={setCreature} worldId={worldId} onWorld={setWorld}
        initial={selection} initialStep={initialStep}
        onStart={value => { audio.unlock(); setStartedAt(Date.now()); setSelection(value); setConfig(value) }}/>
    </>}
  </main>
}

function Meter({ value, max, label, theme }: { value: number; max: number; label: string; theme: "hp" | "energy" | "ultimate" | "boss" }) {
  return <div className={styles.meter} data-theme={theme}>
    <span>{label}<b>{value} / {max}</b></span>
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <i style={{ width: `${100 * value / max}%` }}/>
    </div>
  </div>
}

function Expedition({ config, startedAt, locale, audio, replay, settings }: {
  config: GameConfig; startedAt: number; locale: Locale; audio: GameAudio; replay: () => void; settings: (step: number) => void;
}) {
  const vi = locale === "vi"
  const lang = vi ? 0 : 1
  const copy = gamesCopy[locale]
  const { play, stop } = audio
  const theme = useRef<HTMLAudioElement>(null)
  const [missingArtwork, setMissingArtwork] = useState(config.missingArtwork)
  const [retryingArtwork, setRetryingArtwork] = useState(false)
  const [state, dispatch] = useReducer(reducer, config, value => start(value.zones, value.creature, startedAt, value.difficulty))
  const zone = currentZone(state)
  const question = currentQuestion(state)
  const battle = isBattle(state)
  const megaAvailable = Boolean(config.creature.forms[3])
  const animated = state.phase === "travel" || state.phase === "effect"
  const autoContinue = state.phase === "feedback" && state.correct === true
  const automaticPhase = state.phase === "zone" ? "zone" : autoContinue ? "feedback" : null
  const nextWorld = state.zones[state.world + 1]?.world
  const canUsePower = canPower(state)
  const ascendReady = canAscend(state)
  const canUltimate = canUsePower && state.ultimate === 100
  const powerReady = ascendReady || canUltimate
  const total = state.zones.reduce((sum, item) => sum + item.questions.length, 0)
  const done = Object.keys(state.entries).length
  const playingMusic = audio.enabled && state.phase !== "result"
  const complete = () => dispatch({ type: "complete" })
  const next = () => dispatch({ type: "next", now: Date.now() })
  async function retryArtwork() {
    setRetryingArtwork(true)
    setMissingArtwork(await loadJourneyArtwork(config.creature, config.zones, true))
    setRetryingArtwork(false)
  }

  useEffect(() => {
    if (animated) play(sounds[state.effect])
    if (state.phase === "result") play("catch")
  }, [animated, play, state.effect, state.sequence, state.phase])

  useEffect(() => {
    if (!automaticPhase) return
    const delay = automaticPhase === "zone" ? 3200 : powerReady ? 2500 : 850
    let timer: number | undefined
    const schedule = () => {
      window.clearTimeout(timer)
      if (!document.hidden) {
        timer = window.setTimeout(() => {
          if (!document.hidden) {
            dispatch({ type: "next", now: Date.now(), automatic: { phase: automaticPhase, sequence: state.sequence } })
          }
        }, delay)
      }
    }
    schedule()
    document.addEventListener("visibilitychange", schedule)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [automaticPhase, powerReady, state.sequence])

  useEffect(() => {
    const music = theme.current
    if (!music) return
    const update = () => {
      if (playingMusic && !document.hidden) void music.play().catch(() => {})
      else music.pause()
    }
    update()
    document.addEventListener("visibilitychange", update)
    return () => {
      music.pause()
      document.removeEventListener("visibilitychange", update)
    }
  }, [playingMusic])
  useEffect(() => {
    if (theme.current) {
      theme.current.volume = battle ? .35 : .24
      theme.current.playbackRate = battle ? 1.16 : 1
    }
  }, [battle])

  return <section className={styles.expedition} aria-label={config.name}>
    <audio ref={theme} src="/audio/games/journey-theme.wav" loop preload="none"/>
    <div className={styles.stage}>
      <JourneyStage state={state} creature={config.creature} world={zone.world} label={zone.world.name[lang]} onComplete={complete}/>
      <div className={styles.hud}>
        <div className={styles.hudCard}>
          <strong>{creatureForm(config.creature, state.stage).name} · {creatureStageLabel(config.creature, state.stage)[lang]}</strong>
          <Meter label="HP" value={state.hp} max={stats[state.stage].hp} theme="hp"/>
          <Meter label={state.stage >= 2 ? megaAvailable ? "Mega" : vi ? "Cường hóa" : "Power boost" : vi ? "Tiến hóa" : "Evolution"} value={evolutionProgress(state)} max={100} theme="energy"/>
          {battle && state.bossHp > 0 && <Meter label={vi ? "Tuyệt chiêu" : "Ultimate"} value={state.ultimate} max={100} theme="ultimate"/>}
        </div>
        <div className={styles.hudCard}>
          <strong>{zone.world.badge} {zone.world.name[lang]}</strong>
          <span>{vi ? "Vùng" : "World"} {state.world + 1}/{state.zones.length} · {done}/{total} {vi ? "câu" : "questions"}</span>
          {battle && state.bossHp > 0 && <Meter label={zone.world.boss.name} value={state.bossHp} max={state.bossMax} theme="boss"/>}
        </div>
      </div>
    </div>
    {state.phase === "result" ? <Results state={state} locale={locale} total={total}
      replay={replay} settings={settings} practice={() => dispatch({ type: "practice" })}/> :
      <div className={styles.controls}>
        <div className={styles.turn}>
          <span>{state.phase === "travel" ? vi ? "Hành trình" : "Journey" : state.review ? vi ? "Ôn tập câu sai" : "Review missed questions" : encounter(state) === "mini" ? `${encounterNames.mini[lang]} · ${zone.world.mini.name}` : encounterNames[encounter(state)][lang]}</span>
          {state.combo >= 3 && <span className={styles.combo}>✦ {vi ? "Chuỗi" : "Streak"} ×{state.combo}</span>}
          {state.shield && <span className={styles.combo}><Shield aria-hidden="true"/>{vi ? "Có khiên" : "Shielded"}</span>}
          <div className={styles.turnActions}>
            {missingArtwork > 0 && <button type="button" disabled={retryingArtwork} onClick={() => void retryArtwork()}>
              {retryingArtwork ? vi ? "Đang tải ảnh…" : "Loading artwork…" : vi ? "Thử tải lại ảnh" : "Retry artwork"}
            </button>}
            {animated && <button type="button" onClick={() => { stop(); complete() }}>{copy.skip}</button>}
            <button type="button" onClick={() => { stop(); dispatch({ type: "finish", now: Date.now() }) }}>{copy.finish}</button>
          </div>
        </div>
        {animated && <p role="status" className={styles.actionText}>
          {animationText(state, vi)}
        </p>}
        {question && state.phase !== "travel" && state.phase !== "zone" && state.phase !== "recovery" && (
          <QuestionPanel key={`${state.review}-${question.id}-${state.retry}-${state.reviewIndex}`}
            question={question} locale={locale} locked={state.phase !== "question"} retry={state.retry}
            correct={state.phase === "feedback" ? state.correct : null}
            submit={draft => dispatch({ type: "submit", draft })}
            actions={<>
              {ascendReady && <button type="button" onClick={() => dispatch({ type: "ascend" })}>
                <Sparkles aria-hidden="true"/>{megaAvailable ? vi ? "Tiến hóa Mega" : "Mega Evolve" : vi ? "Cường hóa Pokémon" : "Power up Pokémon"}
              </button>}
              {canUltimate && <button type="button" onClick={() => dispatch({ type: "ultimate" })}>
                <Zap aria-hidden="true"/>{vi ? "Dùng tuyệt chiêu" : "Use ultimate"}
              </button>}
              {state.phase === "feedback" && !autoContinue && <>
                {state.correct === false && !state.retry && !state.review && state.hp > 0 && <button type="button" onClick={() => dispatch({ type: "retry" })}>
                  {vi ? "Thử lại câu này" : "Try this question again"}
                </button>}
                <button type="button" className={styles.primary} onClick={next}>{vi ? "Tiếp tục" : "Continue"}</button>
              </>}
            </>}
          />
        )}
        {state.phase === "zone" && <div className={styles.badgeAward} role="status">
          <span className={styles.badgeMedal} aria-hidden="true">{zone.world.badge}</span>
          <div>
            <h2>{vi ? "Đã nhận huy hiệu" : "Badge earned"}</h2>
            <strong>{zone.world.name[lang]}</strong>
            <p>{nextWorld
              ? vi ? `Đang sang ${nextWorld.name[lang]}…` : `Heading to ${nextWorld.name[lang]}…`
              : vi ? "Đang mở kết quả hành trình…" : "Opening journey results…"}</p>
          </div>
        </div>}
        {state.phase === "recovery" && <div className={styles.passage}>
          <Heart aria-hidden="true"/><div><h2>{vi ? "Cùng thử thêm một lần!" : "Let’s give it another try!"}</h2>
            <p>{vi ? "Boss vẫn còn sức. Bạn có thể ôn câu sai hoặc xem kết quả hiện tại." : "The boss is still standing. Review missed questions or see your results."}</p></div>
          {!state.recovered && zone.questions.some(q => state.entries[q.id]?.first === false) &&
            <button type="button" className={styles.primary} onClick={() => dispatch({ type: "recover" })}>{vi ? "Ôn tập và hồi phục" : "Review and recover"}</button>}
        </div>}
      </div>}
  </section>
}

function animationText(state: Journey, vi: boolean) {
  switch (state.effect) {
    case "walk": return vi ? "Pokémon đang tiến tới thử thách…" : "Your Pokémon is heading to the next challenge…"
    case "arrive": return vi ? "Pokémon đang tiến vào khu vực Boss…" : "Your Pokémon is approaching the guardian…"
    case "evolve": case "ascend": return `${creatureForm(state.creature, state.stage).name} · ${creatureStageLabel(state.creature, state.stage)[vi ? 0 : 1]}`
    case "attack": case "ultimate": return elements[state.creature.element].skill[vi ? 0 : 1]
    case "reward":
      return !state.review && !isBattle(state)
        ? vi ? "Đúng rồi! Pokémon tiến lên…" : "Correct! Your Pokémon moves forward…"
        : vi ? "Thu thập năng lượng!" : "Knowledge energy collected!"
    case "win": return vi ? "Vệ binh đã được giải cứu!" : "The guardian is free!"
    case "hurt": return state.amount ? vi ? "Vệ binh phản công!" : "The guardian strikes back!" : vi ? "Bạn vẫn còn cơ hội!" : "You still have a chance!"
  }
}

function Results({ state, locale, total, replay, settings, practice }: {
  state: Journey; locale: Locale; total: number; replay: () => void; settings: (step: number) => void; practice: () => void;
}) {
  const vi = locale === "vi"
  const lang = vi ? 0 : 1
  const answers = Object.values(state.entries)
  const correct = answers.filter(item => item.first).length
  const corrected = answers.filter(item => item.corrected).length
  const accuracy = answers.length ? Math.round(correct / answers.length * 100) : 0
  const seconds = Math.floor(((state.endedAt ?? state.startedAt) - state.startedAt) / 1000)
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
  const finished = state.badges.length === state.zones.length
  const source = creatureArtwork(state.creature, state.highest).src
  const missed = state.zones.flatMap(zone => zone.questions.filter(q => state.entries[q.id]?.first === false))
  return <section className={`${common.resultCard} ${styles.results}`} aria-label={vi ? "Kết quả hành trình" : "Journey results"}>
    <Image unoptimized src={source} width={250} height={230} alt={creatureForm(state.creature, state.highest).name}/>
    <div>
      <h2>{finished ? vi ? "Hoàn thành hành trình!" : "Journey complete!" : vi ? "Kết quả hành trình" : "Journey results"}</h2>
      <p>{creatureForm(state.creature, state.highest).name} · {creatureStageLabel(state.creature, state.highest)[lang]}</p>
      {state.ended && !finished && <p>{vi ? "Hành trình đã dừng giữa chừng." : "The journey ended early."}</p>}
      <ul className={styles.discovered} aria-label={vi ? "Các dạng đã khám phá" : "Discovered forms"}>
        {state.creature.forms.slice(0, state.highest + 1).map(form => <li key={form.name}>
          <Image unoptimized src={form.portrait.src} width={39} height={36} alt=""/>
          {form.name}
        </li>)}
      </ul>
      <dl>
        <div><dt>{vi ? "Đã trả lời" : "Answered"}</dt><dd>{answers.length}/{total}</dd></div>
        <div><dt>{vi ? "Đúng lần đầu" : "First-try correct"}</dt><dd>{correct}</dd></div>
        <div><dt>{vi ? "Sai lần đầu" : "First-try wrong"}</dt><dd>{answers.length - correct}</dd></div>
        <div><dt>{vi ? "Đã sửa đúng" : "Corrected"}</dt><dd>{corrected}</dd></div>
        <div><dt>{vi ? "Độ chính xác" : "Accuracy"}</dt><dd>{accuracy}%</dd></div>
        <div><dt>{vi ? "Chuỗi tốt nhất" : "Best streak"}</dt><dd>{state.best}</dd></div>
        <div><dt>{vi ? "Huy hiệu" : "Badges"}</dt><dd>{state.badges.length}/{state.zones.length}</dd></div>
        <div><dt>{vi ? "Thời gian" : "Time"}</dt><dd>{time}</dd></div>
      </dl>
      {state.badges.length > 0 && <ul>{state.badges.map(world => <li key={world.id}>{world.badge} {world.name[lang]}</li>)}</ul>}
      {missed.length > 0 && <details className={styles.missed}>
        <summary>{vi ? "Câu cần ôn tập" : "Questions to review"} ({missed.length})</summary>
        <ol>{missed.map(q => <li key={q.id}>{q.content.question}</li>)}</ol>
      </details>}
      <div className={styles.questionActions}>
        <button type="button" className={styles.primary} onClick={replay}>{gamesCopy[locale].replay}</button>
        <button type="button" onClick={() => settings(0)}>{vi ? "Đổi bộ câu hỏi" : "Change question set"}</button>
        <button type="button" onClick={() => settings(1)}>{vi ? "Đổi Pokémon" : "Change Pokémon"}</button>
        {answers.length > correct && <button type="button" onClick={practice}>{vi ? "Ôn câu sai" : "Review missed questions"}</button>}
        <Link href="/dashboard/games?tab=knowledge">{gamesCopy[locale].back}</Link>
      </div>
    </div>
  </section>
}
