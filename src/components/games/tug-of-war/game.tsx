"use client"

import Link from "next/link"
import { ArrowLeft, Check, Flag, GraduationCap, Pause, Play, Timer, Trophy, Users, Volume2, VolumeX, X } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState, useReducer, type CSSProperties } from "react"
import { answerText } from "@/components/dashboard/homework-questions"
import { useLanguage } from "@/lib/i18n/language"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"
import { gamesCopy } from "../copy"
import common from "../lucky-fishing/fishing.module.css"
import type { Question } from "@/lib/api/question"
import { useGameAudio, type GameAudio } from "../use-game-audio"
import { useGameFullscreen } from "../use-game-fullscreen"
import { atLine, choiceCount, matchReducer, questionPair, startMatch, type Match, type Reply, type Side, type State, type Team } from "./engine"
import { TugSetup, type SetupValues } from "./setup"
import { TugStage } from "./stage"
import styles from "./tug.module.css"

type Locale = "vi" | "en"

export default function TugOfWar() {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const { screen, presenting, screenButton } = useGameFullscreen(copy)
  const audio = useGameAudio("tug")
  const [match, setMatch] = useState<Match>()
  const [settings, setSettings] = useState<SetupValues>()
  const [session, setSession] = useState(0)

  return <main ref={screen} data-presenting={presenting || undefined} className={`${common.game} ${styles.game}`}>
    <header className={`${common.header} ${styles.header}`}>
      <Link href="/dashboard/games?tab=knowledge" aria-label={copy.back} className={common.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={common.plaque}><Flag aria-hidden="true"/>{copy.tug}</h1>
      {match?.className && <div className={common.classStatus}><GraduationCap aria-hidden="true"/>{match.className}</div>}
      <div className={common.headerActions}>
        <button type="button" className={common.sound} onClick={audio.toggle} aria-pressed={audio.enabled}
          aria-label={audio.enabled ? copy.soundOff : copy.soundOn}>
          {audio.enabled ? <Volume2 aria-hidden="true"/> : <VolumeX aria-hidden="true"/>}
        </button>
        {screenButton}
      </div>
    </header>
    {match ? <ArenaMatch key={session} match={match} locale={locale} audio={audio}
      restart={() => { audio.stop(); setSession(i => i + 1) }}
      settings={() => { audio.stop(); setMatch(undefined) }}/> : <>
      <div className={styles.backdrop} aria-hidden="true"/>
      <TugSetup locale={locale} initial={settings} onStart={(newMatch, setup) => {
        audio.unlock(); setSettings(setup); setMatch(newMatch)
      }}/>
    </>}
  </main>
}

const sides = [0, 1] as const
const keys = ["12345QWERT", "67890YUIOP"] as const
const keyByCode = new Map<string, { side: Side; choice: number }>(sides.flatMap(side => [...keys[side]].map((key, choice) =>
  [`${choice < 5 ? "Digit" : "Key"}${key}`, { side, choice }] as const)))

function ArenaMatch({ match, locale, audio, restart, settings }: {
  match: Match; locale: Locale; audio: GameAudio; restart: () => void; settings: () => void;
}) {
  const [state, dispatch] = useReducer(matchReducer, match, startMatch)
  const [clock, setClock] = useState({ round: 0, seconds: match.rules.seconds })
  const music = useRef<HTMLAudioElement>(null)
  const vi = locale === "vi"
  const copy = gamesCopy[locale]
  const pair = questionPair(state)
  const roundActive = state.phase === "question" || state.phase === "feedback"
  const acceptingAnswers = state.phase === "question" && (!state.roundReplies[0] || !state.roundReplies[1])
  const animated = state.pull?.id ?? (state.phase === "intro" || state.phase === "victory" ? state.phase : undefined)
  const matchPoint = !state.pull && acceptingAnswers && atLine(state.position)
  const clockLeft = clock.round === state.round ? clock.seconds : match.rules.seconds
  const themePlaying = audio.enabled && state.phase !== "result" && !state.paused
  const pressure = Math.abs(state.position) >= 68

  useEffect(() => {
    const track = music.current
    if (!track) return
    track.volume = .3
    const update = () => {
      if (themePlaying && !document.hidden) void track.play().catch(() => {})
      else track.pause()
    }
    update()
    document.addEventListener("visibilitychange", update)
    return () => { track.pause(); document.removeEventListener("visibilitychange", update) }
  }, [themePlaying])
  useEffect(() => { if (music.current) music.current.playbackRate = pressure ? 1.13 : 1 }, [pressure])
  const lastReply = state.replies.at(-1)
  const playMiss = useEffectEvent(() => audio.play("tugWrong"))
  useEffect(() => { if (lastReply && !lastReply.correct) playMiss() }, [lastReply])


  useEffect(() => {
    if (state.phase !== "feedback") return
    const timer = window.setTimeout(() => dispatch({ type: "next", round: state.round }), 1050)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.round])

  function submit(side: Side, choice: number) {
    dispatch({ type: "answer", side, choice, round: state.round })
  }

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (!acceptingAnswers || state.paused || !pair || event.defaultPrevented || event.isComposing ||
        event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input, textarea, select"))) return
    const key = keyByCode.get(event.code)
    if (!key || state.roundReplies[key.side] || key.choice >= choiceCount(pair[key.side])) return
    event.preventDefault()
    submit(key.side, key.choice)
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => handleKey(event)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function complete(scene: "intro" | "victory" | number) {
    if (typeof scene === "number") dispatch({ type: "pullDone", id: scene })
    else dispatch({ type: "sceneDone", phase: scene })
  }

  return <section className={styles.match}>
    <audio ref={music} src="/audio/games/tug-theme.wav" loop preload="none"/>
    <div className={styles.field}>
      <TugStage teams={match.teams} state={state} label={copy.tug} complete={complete} sound={audio.play}
        tick={(seconds, round) => {
          setClock({ round, seconds })
          if (seconds === 0) dispatch({ type: "timeout", round })
        }}/>
      <div className={styles.hud}>
        {sides.map(side => <div key={side} className={styles.scoreTeam}
          data-active={state.pull?.reply.side === side} style={{ "--team": match.teams[side].color } as CSSProperties}>
          <strong><span/>{match.teams[side].name}</strong>
          <small>{state.scores[side].correct}/{state.scores[side].answered} {vi ? "câu đúng" : "correct"}</small>
          {match.rules.combo && state.scores[side].streak > 1 && <small>{vi ? "Chuỗi" : "Streak"} ×{state.scores[side].streak}</small>}
        </div>)}
        <div className={styles.round}>
          <strong>{state.round >= match.rounds.length ? vi ? "Vòng phụ" : "Tiebreak" : `${vi ? "Vòng" : "Round"} ${state.round + 1}/${match.rounds.length}`}</strong>
          {acceptingAnswers && match.rules.seconds > 0 && <small className={styles.timer} data-urgent={clockLeft <= 5}>
            <Timer aria-hidden="true"/>{clockLeft}s
          </small>}
        </div>
      </div>
      {matchPoint && <div className={styles.matchPoint} role="status">
        <Flag aria-hidden="true"/>{vi ? "Chạm vạch thắng · chờ đội còn lại trả lời" : "At the winning line · waiting for the other team"}
      </div>}
      {state.phase === "result" && <MatchResult state={state} locale={locale} restart={restart} settings={settings}/>}
    </div>
    {state.phase !== "result" && <div className={styles.questionZone} data-active={roundActive}>
      <div className={styles.turn}>
        <strong>{state.phase === "intro" ? vi ? "Vào vị trí!" : "Take your places!" :
          state.phase === "victory" ? vi ? "Trận đấu đã kết thúc" : "Match complete" :
          state.paused ? vi ? "Đã tạm dừng" : "Paused" : vi ? "Hai đội trả lời song song" : "Both teams can answer"}</strong>
        <div className={styles.turnActions}>
          {animated !== undefined && <button type="button" onClick={() => { audio.stop(); complete(animated) }}>{copy.skip}</button>}
          {acceptingAnswers && match.rules.seconds > 0 && <button type="button" onClick={() => dispatch({ type: "pause" })}>
            {state.paused ? <Play aria-hidden="true"/> : <Pause aria-hidden="true"/>}
            {state.paused ? vi ? "Tiếp tục giờ" : "Resume timer" : vi ? "Tạm dừng giờ" : "Pause timer"}
          </button>}
          <button type="button" onClick={() => { audio.stop(); dispatch({ type: "stop" }) }}>{copy.finish}</button>
        </div>
      </div>
      {roundActive && pair && <div className={styles.questionGrid}>
        {sides.map(side => <TeamQuestion key={`${state.round}-${side}`} question={pair[side]} locale={locale} side={side}
          team={match.teams[side]} reply={state.roundReplies[side]} paused={state.paused}
          explain={match.rules.explain} onChoice={choice => submit(side, choice)}/>)}
      </div>}
    </div>}
  </section>
}

function TeamQuestion({ question, locale, side, team, reply, paused, explain, onChoice }: {
  question: Question; locale: Locale; side: Side; team: Team; reply?: Reply;
  paused: boolean; explain: boolean; onChoice: (choice: number) => void
}) {
  const vi = locale === "vi"
  const bank = questionBankCopy[locale]
  const truth = question.type === "true_false"
  const options = truth ? [bank.trueLabel, bank.falseLabel] : question.content.options ?? []
  const solution = truth ? question.answer.correct_bool ? 0 : 1 : question.answer.correct_index
  const answerStatus = reply?.correct ? vi ? "Đúng" : "Correct" :
    reply?.choice === undefined ? vi ? "Hết giờ" : "Time up" : vi ? "Sai" : "Incorrect"
  return <section className={styles.teamQuestion} style={{ "--team": team.color } as CSSProperties}
    aria-labelledby={`tug-team-${side}`}>
    <header className={styles.teamHeading}>
      <h2 id={`tug-team-${side}`}><span>{side === 0 ? "A" : "B"}</span>{team.name}</h2>
      {reply ? <span className={styles.answerStatus} data-correct={reply.correct} role="status">
        {reply.correct ? <Check aria-hidden="true"/> : reply.choice === undefined ? <Timer aria-hidden="true"/> : <X aria-hidden="true"/>}
        {answerStatus}{reply.correct && ` +${reply.power}`}
      </span> : <small>{truth ? bank.trueFalse : bank.multipleChoice}</small>}
    </header>
    <div className={styles.teamBody}>
      <p className={styles.prompt}>{question.content.question}</p>
      <div className={styles.answers}>
        {options.map((option, choice) => {
          const key = keys[side][choice]
          const mark = reply ? choice === solution ? "correct" : choice === reply.choice ? "wrong" : undefined : undefined
          return <button type="button" key={choice} className={styles.choice} disabled={Boolean(reply) || paused}
            aria-keyshortcuts={key} data-mark={mark} onClick={() => onChoice(choice)}>
            {key && <kbd>{key}</kbd>} <span>{option}</span>
            {mark === "correct" && <Check aria-hidden="true"/>}{mark === "wrong" && <X aria-hidden="true"/>}
          </button>
        })}
      </div>
      {reply && explain && question.explanation?.text && <p className={styles.explanation}>{question.explanation.text}</p>}
    </div>
  </section>
}

function MatchResult({ state, locale, restart, settings }: {
  state: State; locale: Locale; restart: () => void; settings: () => void;
}) {
  const vi = locale === "vi"
  const copy = gamesCopy[locale]
  const teams = state.match.teams
  const result = state.result
  const winner = result?.winner
  const wrong = state.replies.filter(reply => !reply.correct)
  const title = winner !== undefined ? teams[winner].name : result?.kind === "stopped" ? vi ? "Kết quả tạm thời" : "Partial results" : vi ? "Hai đội hòa!" : "It’s a draw!"
  const subtitle = result?.kind === "line" ? vi ? "Chiến thắng qua vạch" : "Victory across the line" :
    result?.kind === "position" ? vi ? "Chiến thắng theo lợi thế sức kéo" : "Victory on rope position" :
    result?.kind === "stopped" ? vi ? "Trận đấu chưa hoàn thành" : "Match stopped early" : ""
  const percent = (side: Side) => {
    const score = state.scores[side]
    return score.answered ? Math.round(score.correct * 100 / score.answered) : 0
  }
  const rows = [
    [vi ? "Đã trả lời" : "Answered", ...state.scores.map(s => s.answered)],
    [vi ? "Đúng" : "Correct", ...state.scores.map(s => s.correct)],
    [vi ? "Sai / hết giờ" : "Wrong / timed out", ...state.scores.map(s => s.answered - s.correct)],
    [vi ? "Tỷ lệ đúng" : "Accuracy", `${percent(0)}%`, `${percent(1)}%`],
    [vi ? "Chuỗi tốt nhất" : "Best streak", ...state.scores.map(s => s.best)],
    [vi ? "Tổng sức kéo" : "Total pull", ...state.scores.map(s => s.power)],
  ]
  return <section className={`${common.resultCard} ${styles.result}`} aria-label={vi ? "Kết quả kéo co" : "Match results"}>
    <h2 className={common.ribbon}><Trophy aria-hidden="true"/>{title}</h2>
    {subtitle && <p className={styles.resultReason}>{subtitle}</p>}
    <table>
      <thead><tr><th scope="col">{vi ? "Thống kê" : "Statistics"}</th>{teams.map((t,i) =>
        <th scope="col" key={i}><span className={styles.dot} style={{ backgroundColor: t.color }}/>{t.name}</th>)}</tr></thead>
      <tbody>{rows.map(([label, a, b]) => <tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
    </table>
    <p className={styles.resultPosition}><Flag aria-hidden="true"/>{vi ? "Vị trí cờ" : "Flag position"} · {state.position === 0 ?
      vi ? "Ở giữa sân" : "At center" : `${Math.abs(state.position)}% · ${teams[state.position < 0 ? 0 : 1].name}`}</p>
    {teams.some(t => t.students.length > 0) && <details className={styles.details}>
      <summary><Users aria-hidden="true"/>{vi ? "Danh sách hai đội" : "Team rosters"}</summary>
      <div className={styles.resultTeams}>{teams.map((team, i) => <div key={i}><strong>{team.name}</strong>
        <ul>{team.students.map((student, index) => <li key={index}>{student}</li>)}</ul></div>)}</div>
    </details>}
    {wrong.length > 0 && <details className={styles.details}>
      <summary>{vi ? "Ôn tập câu trả lời sai" : "Review missed questions"} ({wrong.length})</summary>
      <ol>{wrong.map(({ question, side }) => <li key={question.id}>
        <strong>{teams[side].name} · {question.content.question}</strong>
        <p>{answerText(question, questionBankCopy[locale])}</p>
        {state.match.rules.explain && question.explanation?.text && <p>{question.explanation.text}</p>}
      </li>)}</ol>
    </details>}
    <div className={styles.resultActions}>
      <button type="button" className={common.goldButton} onClick={restart}>{copy.replay}</button>
      <button type="button" className={common.blueButton} onClick={settings}>{vi ? "Đổi đội hoặc bộ đề" : "Change teams or questions"}</button>
      <Link className={common.quietButton} href="/dashboard/games?tab=knowledge">{copy.back}</Link>
    </div>
  </section>
}
