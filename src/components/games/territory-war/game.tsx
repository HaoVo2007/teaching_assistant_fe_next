"use client"

import Link from "next/link"
import { ArrowLeft, Flag, Pause, Play, Timer, Volume2, VolumeX } from "lucide-react"
import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react"
import { answerText } from "@/components/dashboard/homework-questions"
import { difficultyCodes } from "@/lib/api/question"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "../copy"
import { QuestionPanel } from "../knowledge-journey/questions"
import journey from "../knowledge-journey/journey.module.css"
import common from "../lucky-fishing/fishing.module.css"
import { useGameAudio, type GameAudio } from "../use-game-audio"
import { useGameFullscreen } from "../use-game-fullscreen"
import { palette } from "./art"
import { actionMs, introMs, MoveArt, TerritoryCanvas } from "./canvas"
import { difficultyColors, landDifficulty, values } from "./board"
import { territoryCopy, type Locale } from "./copy"
import { activeQuestion, activeTeam, availableMoves, colors, compareRank, questionSupply, ranking, reducer, remainingSupply, roundIndex, startMatch, targets, type Config } from "./engine"
import { TerritorySetup, type Settings } from "./setup"
import styles from "./territory.module.css"

export default function TerritoryWar() {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const audio = useGameAudio("territory")
  const { screen, presenting, screenButton } = useGameFullscreen(copy)
  const [match,setMatch] = useState<{ config: Config; seed: number; session: number }>()
  const [settings,setSettings] = useState<Settings>()

  return <main ref={screen} data-presenting={presenting || undefined} className={`${common.game} ${styles.game}`}>
    {!match && <div className={`${journey.backdrop} ${styles.backdrop}`} aria-hidden="true"/>}
    <header className={`${common.header} ${styles.header}`}>
      <Link href="/dashboard/games?tab=knowledge" className={common.back} aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={common.plaque}><Flag aria-hidden="true"/>{copy.territory}</h1>
      <div className={common.headerActions}>
        <button type="button" className={common.sound} onClick={audio.toggle} aria-pressed={audio.enabled}
          aria-label={audio.enabled ? copy.soundOff : copy.soundOn}>{audio.enabled ? <Volume2/> : <VolumeX/>}</button>
        {screenButton}
      </div>
    </header>
    {match ? <MatchView key={match.session} config={match.config} seed={match.seed} audio={audio} locale={locale}
      playAgain={() => {
        audio.stop()
        const seed = Math.floor(Math.random() * 0x100000000)
        setMatch(old => old && ({ ...old, seed, session: old.session + 1 }))
      }}
      change={() => { audio.stop(); setMatch(undefined) }}/>
      : <TerritorySetup locale={locale} initial={settings} onStart={(config,options,seed) => {
        audio.unlock()
        setSettings(options)
        setMatch({config,seed,session:0})
      }}/>}
  </main>
}

function MatchView({config, seed, locale, audio, playAgain, change}: {
  config: Config; seed: number; locale: Locale; audio: GameAudio; playAgain: () => void; change: () => void
}) {
  const t = territoryCopy[locale]
  const [s,dispatch] = useReducer(reducer, {config,seed}, ({config,seed}) => startMatch(config,seed))
  const team = activeTeam(s)
  const round = roundIndex(s)
  const question = activeQuestion(s)
  const supply = questionSupply(config.questions)
  const levels = difficultyCodes.filter(level => supply[level] > 0)
  const remaining = remainingSupply(s)
  const reply = s.answers.at(-1)
  const ranks = ranking(s)
  const [clock,setClock] = useState({turn: 0, seconds: config.rules.seconds})
  const elapsed = useRef(0)
  const flight = useRef<HTMLCanvasElement>(null)
  const scoreboard = useRef<HTMLDivElement>(null)
  const { phase,turn,paused,effect } = s
  const options = phase === "action" ? availableMoves(s).map(move => ({ move, valid: targets(s,move) })) : []
  const active = options.find(item => item.move === s.selected)
  const valid = active?.valid.map(item=>item.id) ?? []
  const challengeTile = s.challenge && s.board.tiles[s.challenge.target.id]
  const challengeLevel = challengeTile && landDifficulty[challengeTile.land]
  const questionVisible = phase === "question" || phase === "answer"
  const { play } = audio

  useEffect(() => { elapsed.current = 0 }, [phase,turn])
  useEffect(() => {
    if (phase === "question" && config.rules.seconds <= 0 || paused || phase !== "question" && phase !== "intro" && phase !== "animation") return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const limit = phase === "question" ? config.rules.seconds * 1000 : reduced ? 350 : phase === "intro" ? introMs : actionMs
    let frame=0, previous=0, shown=-1
    function tick(now: number) {
      elapsed.current += previous ? now - previous : 0
      previous = now
      const seconds = Math.max(0,Math.ceil((limit-elapsed.current)/1000))
      if (phase === "question" && seconds !== shown) { shown=seconds;setClock({turn,seconds}) }
      if (elapsed.current >= limit) {
        if (phase === "question") dispatch({type:"answer",turn})
        else dispatch({type:"advance",turn,phase})
        return
      }
      frame=requestAnimationFrame(tick)
    }
    function visibility() {
      cancelAnimationFrame(frame);previous=0
      if (!document.hidden) frame=requestAnimationFrame(tick)
    }
    visibility()
    document.addEventListener("visibilitychange",visibility)
    return () => {cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility)}
  }, [config.rules.seconds, phase, turn, paused])
  useEffect(() => {
    if (phase === "answer" && reply?.correct) play("territoryCorrect")
    if (phase === "answer" && reply?.skill) play("territorySkill")
    if (phase === "result") play("territoryWin")
  },[phase,play,reply])
  useEffect(() => {
    if (effect) play(effect.move === "attack" || effect.move === "power" ? "territoryImpact" : "territoryMove")
  },[effect,play])

  function pick(id: number) { dispatch({type:"target",turn,id}) }
  const terrain = (id: number) => t.lands[s.board.tiles[id].land]
  const next = () => dispatch({type:"advance",turn,phase})
  const currentTurnComplete = phase === "answer" || phase === "animation" || s.extraFrom !== undefined
  const clockLeft = clock.turn === turn ? clock.seconds : config.rules.seconds
  const actionText = effect?.blocked ? t.blocked : effect?.changed ? `${t.took} · ${terrain(effect.to)}`
    : effect?.move === "shield" ? t.shielded : effect?.move === "build" || effect?.move === "fort" ? t.reinforced : t.lowered

  return <section className={styles.match}>
    <div ref={scoreboard} className={styles.scoreboard} style={{"--team-count":s.teams.length} as CSSProperties}>
      {[...ranks].sort((a,b)=>a.id-b.id).map(entry => (
        <div className={styles.team} key={entry.id} data-current={phase !== "result" && entry.id === team}
          style={{"--team":colors[entry.id]} as CSSProperties}>
          <h2><i/>{entry.name}</h2>
          <p><strong data-score-team={entry.id}>{entry.points} {t.points}</strong> · {entry.count} {t.tiles}</p>
          <small>{t.correct} {entry.right} · {t.incorrect} {entry.wrong} · {t.streak} ×{entry.streak}</small>
          <small>{Math.max(0,phase === "result" ? 0 : config.rules.turns-round-Number(entry.id < team || entry.id === team && currentTurnComplete))} {t.remaining}</small>
        </div>
      ))}
    </div>
    <div className={styles.roundBar}>
      <strong>{t.round} {Math.min(round+1,config.rules.turns)}/{config.rules.turns}</strong>
      <span aria-label={`${t.mapSize} ${s.board.size} × ${s.board.size}`}>{s.board.size} × {s.board.size}</span>
      {phase === "question" && config.rules.seconds > 0 && <span data-urgent={clockLeft<=4}><Timer aria-hidden="true"/>{clockLeft}s</span>}
      {phase !== "result" && <button type="button" onClick={() => dispatch({type:"pause"})}>
        {paused ? <Play aria-hidden="true"/> : <Pause aria-hidden="true"/>}{paused ? t.resume : t.pause}
      </button>}
    </div>
    <div className={styles.field}>
      <TerritoryCanvas state={s} valid={paused ? [] : valid} onPick={pick} label={t.preview} flight={flight} scoreboard={scoreboard} phaseElapsed={elapsed}/>
      {questionVisible && question && (
        <section className={`${journey.controls} ${styles.question}`} aria-label={`${t.turn} ${s.teams[team].name}`}>
          <div className={journey.turn}>
            <span>{t.turn} · {s.teams[team].name}</span>
            {challengeTile && challengeLevel && <span>{t.lands[challengeTile.land]} · {values[challengeTile.land]} {t.points} · {t.levels[challengeLevel]}</span>}
            {reply?.skill && phase === "answer" && <span className={styles.award}><MoveArt move={reply.skill}/>{t.awarded} · {t.moves[reply.skill][0]}</span>}
          </div>
          <QuestionPanel key={turn} question={question} locale={locale}
            locked={paused || phase === "answer"} correct={phase === "answer" ? reply?.correct ?? false : null}
            retry={false} timedOut={phase==="answer" && reply?.timeout}
            submit={draft => dispatch({type:"answer",turn,draft})}
            actions={phase === "answer" && <button type="button" className={journey.primary} disabled={paused} onClick={next}>{t.next}</button>}/>
        </section>
      )}
      {phase === "result" && <Result state={s} locale={locale} playAgain={playAgain} change={change}/>}
      {paused && <div className={styles.pauseOverlay} role="status">
        <strong>{t.paused}</strong><button type="button" onClick={() => dispatch({type:"pause"})}><Play/>{t.resume}</button>
      </div>}
    </div>
    <canvas ref={flight} className={styles.flight} aria-hidden="true"/>
    {phase !== "result" && <div className={styles.bottom}>
      <div className={styles.turnLine}>
        <strong><i style={{background:colors[team]}}/>{s.teams[team].name}</strong>
        <span role="status">{phase === "intro" ? t.ready : phase === "animation" ? actionText
          : phase === "action" ? s.extraFrom !== undefined ? t.secondTile : active?.valid.length ? t.target : t.action : `${t.turn} ${team+1}/${s.teams.length}`}</span>
        {config.rules.skills && <div className={styles.inventory}>
          <small>{t.skills}</small>
          {s.teams[team].skills.length ? s.teams[team].skills.map((skill,i) => <span key={i} title={t.moves[skill][0]}><MoveArt move={skill}/><span className="sr-only">{t.moves[skill][0]}</span></span>) : <small>{t.noSkills}</small>}
        </div>}
      </div>
      {phase === "action" && <div className={styles.moves}>
        {options.map(({move,valid}) => <button key={move} type="button" title={t.moves[move][1]}
          disabled={!valid.length || paused || s.extraFrom !== undefined} aria-pressed={s.selected===move} onClick={()=>dispatch({type:"select",move})}>
          <MoveArt move={move}/><span>{t.moves[move][0]}</span>
        </button>)}
        {valid.length>0 && <label className={styles.tileSelect}>{t.targetLabel}
          <select aria-label={t.targetLabel} value="" disabled={paused} onChange={event=>{if(event.target.value!=="")pick(Number(event.target.value))}}>
            <option value="" disabled>{t.emptyTarget}</option>
            {valid.map(id => {
              const tile=s.board.tiles[id]
              return <option key={id} value={id}>{String.fromCharCode(65+tile.col)}{tile.row+1} · {terrain(id)} · {values[tile.land]} {t.points} · {t.levels[landDifficulty[tile.land]!]} · {t.defenseLevel} {tile.defense}</option>
            })}
          </select>
        </label>}
        {!options.some(item=>item.valid.length) && <><p>{t.none}</p><button type="button" disabled={paused} onClick={()=>dispatch({type:"skip"})}>{t.skip}</button></>}
      </div>}
      <div className={styles.levelKey} aria-label={t.terrain}>
        {levels.map(level => <span key={level} data-exhausted={!remaining[level]}>
          <i style={{background:difficultyColors[level]}}/>{t.levels[level]} · {t.pointBands[level]} {t.points} · {remaining[level] ? `${remaining[level]} ${t.questionsLeft}` : t.exhausted}
        </span>)}
      </div>
      <details className={styles.legend}>
        <summary>{t.terrain}</summary>
        <div>{Object.entries(values).map(([key,points]) => {
          const land=key as keyof typeof values
          const level = landDifficulty[land]
          if (level && !levels.includes(level)) return null
          return <span key={key}><i style={{background:palette[land][1]}}/>{t.lands[land]} · {points}</span>
        })}</div>
      </details>
    </div>}
  </section>
}

function Result({ state, locale, playAgain, change }: {state: ReturnType<typeof startMatch>;locale: Locale;playAgain:()=>void;change:()=>void}) {
  const t = territoryCopy[locale]
  const copy = gamesCopy[locale]
  const ranks = ranking(state)
  const win = compareRank(ranks[0],ranks[1]) === 0 ? t.draw : `${ranks[0].name} ${t.winner}`
  const misses = state.answers.filter(answer=>!answer.correct)
  const bank = questionBankCopy[locale]
  return <section className={`${common.resultCard} ${styles.result}`} aria-labelledby="territory-result">
    <h2 id="territory-result" className={common.ribbon}><MoveArt move="trophy"/>{win}</h2>
    <p>{t.finished.replace("{count}",String(state.config.rules.turns))}</p>
    <div className={styles.resultScores}>
      {ranks.map(entry=><article key={entry.id} style={{"--team":colors[entry.id]} as CSSProperties}>
        <h3>{entry.name}</h3><strong>{entry.points} {t.points}</strong>
        <p>{entry.count} {t.tiles} · {entry.right}/{entry.right+entry.wrong} {t.correct} · {entry.wrong} {t.incorrect}</p>
        <p>{t.accuracy} · {Math.round(entry.right/Math.max(1,entry.right+entry.wrong)*100)}%</p>
        <small>{t.resources} {entry.resources} · {t.captures} {entry.taken} · {t.best} {entry.best}</small>
      </article>)}
    </div>
    {misses.length>0 && <details className={styles.review}>
      <summary>{t.review} ({misses.length})</summary>
      <ol>{misses.map((item,i)=><li key={i}><strong>{state.teams[item.team].name} · {item.question.content.question}</strong>
        <p>{t.answer} · {answerText(item.question,bank)}</p>
        {item.question.explanation?.text && <p>{item.question.explanation.text}</p>}</li>)}</ol>
    </details>}
    <div className={styles.resultActions}>
      <button type="button" className={common.goldButton} onClick={playAgain}>{copy.replay}</button>
      <button type="button" className={common.blueButton} onClick={change}>{t.change}</button>
    </div>
  </section>
}
