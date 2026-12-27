"use client"

import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight, BookOpen, Camera, CameraOff, Check, ScanFace, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, type CSSProperties } from "react"
import { ScopeBadge, ScopeFilter } from "@/components/dashboard/question-scope"
import { Button } from "@/components/ui/button"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import type { ScopeSelection } from "@/lib/api/question-scope"
import { listQuestionSets, questionSetDetail } from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "../copy"
import journey from "../knowledge-journey/journey.module.css"
import common from "../lucky-fishing/fishing.module.css"
import { useGameAudio } from "../use-game-audio"
import { useGameFullscreen } from "../use-game-fullscreen"
import { headMotionCopy } from "./copy"
import { calibrate, initialCalibration, type Direction } from "./motion"
import { headMotionQuestions, prepareRounds, startQuiz, trackQuiz, type Quiz, type Round } from "./quiz"
import { useHeadCamera } from "./use-camera"
import styles from "./head-motion.module.css"

type Locale = "vi" | "en"
type Config = { setId: string; title: string; rounds: Round[] }

export default function HeadMotionQuiz() {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const text = headMotionCopy[locale]
  const audio = useGameAudio("headMotion")
  const { screen, screenButton, presenting } = useGameFullscreen(copy)
  const [config, setConfig] = useState<Config>()
  const [previousConfig, setPreviousConfig] = useState<Config>()
  const [calibration, setCalibration] = useState(initialCalibration)
  const [settingUp, setSettingUp] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [quiz, setQuiz] = useState<Quiz>()
  const done = quiz?.phase === "done"
  const round = quiz?.rounds[quiz.index]
  const reply = quiz?.phase === "feedback" ? quiz.replies.at(-1) : undefined
  const { video, status: camera } = useHeadCamera(attempt, Boolean(config && !done), sample => {
    if (settingUp) setCalibration(current => calibrate(current, sample))
    else setQuiz(current => current && trackQuiz(current, sample, calibration))
  })
  const cameraError = camera === "secure" || camera === "permission" || camera === "device" || camera === "model" || camera === "video"
  const setup = settingUp || cameraError
  const showingSetup = !config || (setup && !done)
  const { play } = audio

  useEffect(() => { if (reply) play(reply.correct ? "headSuccess" : "headAim") }, [reply, play])

  function calibrateCamera(reopen: boolean) {
    audio.unlock()
    setSettingUp(true)
    setCalibration(initialCalibration)
    setQuiz(current => current && current.phase !== "feedback"
      ? { ...current, phase: "center", progress: 0, hold: undefined, detected: "missing" } : current)
    if (reopen) setAttempt(current => current + 1)
  }

  function reset(replay: boolean) {
    audio.stop()
    setAttempt(0)
    setSettingUp(true)
    setCalibration(initialCalibration)
    setQuiz(undefined)
    if (!replay) {
      setPreviousConfig(config)
      setConfig(undefined)
    }
  }

  function begin() {
    if (!config || camera !== "running" || calibration.step !== "ready" || calibration.detected !== "center") return
    audio.unlock()
    setQuiz(current => current ?? startQuiz(config.rounds))
    setSettingUp(false)
  }

  const instruction = setup
    ? camera === "running"
      ? calibration.detected === "missing" ? text.findFace
        : calibration.step === "ready" && calibration.detected !== "center" ? text.centerAgain : text[calibration.step]
      : camera === "opening" || camera === "loading" ? text[camera] : cameraError ? text[camera] : text.cameraHint
    : reply ? reply.correct ? text.correct[(quiz?.index ?? 0) % text.correct.length] : text.wrong
      : quiz?.detected === "missing" ? text.findFace : quiz?.phase === "center" ? text.centerAgain : text.aim

  return <main ref={screen} data-presenting={presenting || undefined} data-setup={showingSetup || undefined} className={`${common.game} ${styles.game}`}>
    {showingSetup && <div className={`${journey.backdrop} ${styles.backdrop}`} aria-hidden="true" />}
    <header className={`${common.header} ${showingSetup ? journey.header : styles.header}`}>
      <Link href="/dashboard/games?tab=knowledge" aria-label={copy.back} className={common.back}>
        <ArrowLeft aria-hidden="true" /><span>{copy.back}</span>
      </Link>
      <h1 className={common.plaque}><ScanFace aria-hidden="true" />{copy.headMotion}</h1>
      <div className={common.headerActions}>
        <button type="button" className={common.sound} onClick={audio.toggle} aria-pressed={audio.enabled}
          aria-label={audio.enabled ? copy.soundOff : copy.soundOn}>
          {audio.enabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        {screenButton}
      </div>
    </header>

    {!config ? <SetSetup locale={locale} previous={previousConfig} onSelect={setConfig} /> : done && quiz ? (
      <section className={`${common.resultCard} ${styles.result}`} aria-labelledby="head-motion-result">
        <h2 id="head-motion-result" className={common.ribbon}><Trophy aria-hidden="true" />{text.finishTitle}</h2>
        <p className={styles.setName}>{config.title}</p>
        <dl className={styles.metrics}>
          <div><dt>{text.points}</dt><dd>{quiz.score}</dd></div>
          <div><dt>{text.correctCount}</dt><dd>{quiz.replies.filter(item => item.correct).length}/{quiz.rounds.length}</dd></div>
          <div><dt>{text.best}</dt><dd>{quiz.best}</dd></div>
        </dl>
        <div className={styles.actions}>
          <Button type="button" onClick={() => reset(true)}>{copy.replay}</Button>
          <Button type="button" variant="outline" onClick={() => reset(false)}>{text.change}</Button>
        </div>
      </section>
    ) : (
      <section className={setup ? `${journey.setup} ${styles.cameraSetup}` : styles.arena} aria-label={setup ? text.cameraSetup : copy.headMotion}>
        <div className={setup ? undefined : styles.question}>
          {setup ? <>
            <SetupSteps text={text} camera onBack={() => reset(false)} />
            <h2><Camera aria-hidden="true" />{text.cameraSetup}</h2>
            <p className={styles.setupHint}>{text.cameraHint}</p>
          </> : round && quiz && <>
            <div className={styles.score}>
              <span>{text.question} {quiz.index + 1}/{quiz.rounds.length}</span>
              <span>{quiz.score} {text.points}</span>
              <span>{text.combo} ×{quiz.combo}</span>
            </div>
            <h2 key={quiz.index} className={styles.enter}>{round.question.content.question}</h2>
          </>}
        </div>
        <div className={setup ? journey.selection : styles.stage}>
          {!setup && (["left", "right"] as const).map((side, index) => {
            const option = round?.options[index]
            return <AnswerCard key={side} side={side} value={option === undefined ? undefined : round?.question.content.options?.[option]}
              chosen={reply?.direction === side}
              outcome={reply && option !== undefined
                ? option === round?.question.answer.correct_index ? "correct" : reply.direction === side ? "incorrect" : undefined
                : undefined}
              points={reply?.correct && reply.direction === side ? `+${reply.points} ${text.points}` : undefined} />
          })}
          <div key="camera" className={styles.camera} data-direction={reply?.direction ?? (setup && (calibration.detected === "left" || calibration.detected === "right") ? calibration.detected : undefined)}>
            <video ref={video} autoPlay playsInline muted disablePictureInPicture aria-label={text.cameraLabel}
              className={camera === "running" || camera === "loading" ? styles.preview : styles.hiddenVideo} />
            {camera === "running" ? <>
              <span className={styles.cameraOn}><i />{text.running}</span>
              <div className={styles.guide} aria-hidden="true"><ScanFace /></div>
            </> : camera !== "loading" && <CameraOff className={styles.cameraPlaceholder} aria-hidden="true" />}
          </div>
          {setup && <CalibrationSteps text={text} active={camera === "running"} calibration={calibration} />}
        </div>
        <footer className={styles.feedback}>
          <p role={cameraError ? "alert" : "status"} data-outcome={reply ? reply.correct ? "correct" : "incorrect" : undefined}>
            {reply?.correct && <Sparkles aria-hidden="true" />}{instruction}
          </p>
          {setup && camera === "running" && calibration.step === "center" && (
            <progress className={styles.progress} max={1} value={calibration.progress} aria-label={text[calibration.step]} />
          )}
          {!setup && !reply && quiz?.phase === "center" && (
            <progress className={styles.progress} max={1} value={quiz.progress} aria-label={text.centerAgain} />
          )}
          {reply && !reply.correct && round?.question.explanation?.text && (
            <p className={styles.explanation}><strong>{text.explanation} </strong>{round.question.explanation.text}</p>
          )}
          <div className={setup ? journey.setupActions : styles.actions}>
            {setup && (camera === "idle" || cameraError) && <Button type="button" className={journey.primary} onClick={() => calibrateCamera(true)}><Camera />{cameraError ? text.retry : text.enable}</Button>}
            {setup && camera === "running" && calibration.step === "ready" && (
              <Button type="button" className={journey.primary} disabled={calibration.detected !== "center"} onClick={begin}>{quiz ? text.resume : text.start}</Button>
            )}
            {!setup && <Button type="button" variant="outline" size="sm" onClick={() => calibrateCamera(false)}>{text.recalibrate}</Button>}
            <Button type="button" variant="outline" size="sm" onClick={() => reset(false)}>{setup ? text.setStep : copy.back}</Button>
          </div>
        </footer>
      </section>
    )}
  </main>
}

function SetSetup({ locale, previous, onSelect }: { locale: Locale; previous?: Config; onSelect: (config: Config) => void }) {
  const text = headMotionCopy[locale]
  const [setId, setSetId] = useState(previous?.setId ?? "")
  const [limit, setLimit] = useState(previous ? String(previous.rounds.length) : "")
  const [search, setSearch] = useState("")
  const [title, setTitle] = useState("")
  const [page, setPage] = useState(1)
  const [scope, setScope] = useState<ScopeSelection>("all")
  const query = { page_index: page, page_size: 20, title, scope: scope === "all" ? undefined : scope }
  const sets = useQuery({ queryKey: ["question-sets", query], queryFn: () => listQuestionSets(query, teacherToken()) })
  const detail = useQuery({
    queryKey: ["question-set", setId],
    enabled: Boolean(setId),
    queryFn: () => questionSetDetail(setId, teacherToken()),
  })
  const questions = headMotionQuestions(detail.data?.questions ?? [])
  const count = limit === "" ? questions.length : Number(limit)
  const valid = detail.isSuccess && Number.isInteger(count) && count >= 1 && count <= questions.length
  const error = sets.error ?? detail.error
  const last = Math.max(1, sets.data?.meta.total_pages ?? 1)

  function next() {
    if (valid) onSelect({ setId, title: detail.data.title, rounds: prepareRounds(questions.slice(0, count)) })
  }

  return <section className={journey.setup} aria-labelledby="head-motion-setup">
    <SetupSteps text={text} onNext={valid ? next : undefined} />
    <h2 id="head-motion-setup"><BookOpen aria-hidden="true" />{text.setup}</h2>
    <div className={styles.setFilters}>
      <form className={journey.search} onSubmit={event => { event.preventDefault(); setTitle(search.trim()); setPage(1) }}>
        <input aria-label={text.search} value={search} onChange={event => setSearch(event.target.value)} placeholder={text.search} />
        <button type="submit">{locale === "vi" ? "Tìm" : "Search"}</button>
      </form>
      <ScopeFilter value={scope} onChange={value => { setScope(value); setPage(1) }} />
    </div>
    <div className={journey.sets}>
      {sets.data?.question_sets.map(set => (
        <button type="button" key={set.id} aria-pressed={setId === set.id}
          onClick={() => { if (setId !== set.id) { setSetId(set.id); setLimit("") } }}>
          <strong>{set.title}</strong>
          {set.description && <small>{set.description}</small>}
        </button>
      ))}
    </div>
    {last > 1 && <div className={journey.pagination}>
      <button type="button" disabled={page <= 1} aria-label={locale === "vi" ? "Trang trước" : "Previous page"} onClick={() => setPage(page - 1)}><ArrowLeft /></button>
      <span>{page} / {last}</span>
      <button type="button" disabled={page >= last} aria-label={locale === "vi" ? "Trang sau" : "Next page"} onClick={() => setPage(page + 1)}><ArrowRight /></button>
    </div>}
    {(sets.isPending || (setId && detail.isPending)) && <p role="status">{locale === "vi" ? "Đang tải bộ câu hỏi…" : "Loading question sets…"}</p>}
    {sets.isSuccess && sets.data.question_sets.length === 0 && <p>{locale === "vi" ? "Không tìm thấy bộ câu hỏi." : "No question sets found."}</p>}
    {error && <div role="alert">
      {translateError(locale, error instanceof ApiRequestError ? error.code : undefined)}
      <button type="button" onClick={() => {
        if (sets.isError) void sets.refetch()
        if (detail.isError) void detail.refetch()
      }}>{text.retry}</button>
    </div>}
    {detail.isSuccess && <div className={journey.details}>
      <p className={styles.selectedSet}><strong>{detail.data.title} · {questions.length} {text.playable}</strong><ScopeBadge scope={detail.data.scope} /></p>
      {!questions.length ? <p>{text.empty}</p> : <label className={journey.field}>
        <span>{text.count}</span>
        <input type="number" min={1} max={questions.length} value={limit || questions.length} onChange={event => setLimit(event.target.value)} />
      </label>}
    </div>}
    <small>{text.pickHint}</small>
    <div className={journey.setupActions}>
      <button type="button" className={journey.primary} disabled={!valid} onClick={next}>{text.next}<ArrowRight aria-hidden="true" /></button>
    </div>
  </section>
}

function teacherToken() {
  const token = getToken()
  if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
  return token
}

type SetupCopy = (typeof headMotionCopy)[Locale]

function SetupSteps({ text, camera = false, onBack, onNext }: {
  text: SetupCopy; camera?: boolean; onBack?: () => void; onNext?: () => void
}) {
  return <nav className={journey.steps} aria-label={text.setupSteps}>
    <button type="button" aria-current={camera ? undefined : "step"} onClick={onBack}><b>1</b>{text.setStep}</button>
    <button type="button" aria-current={camera ? "step" : undefined} disabled={!camera && !onNext} onClick={onNext}>
      <b>2</b>{text.cameraSetup}
    </button>
  </nav>
}

function CalibrationSteps({ text, active, calibration }: {
  text: SetupCopy; active: boolean; calibration: typeof initialCalibration
}) {
  const step = (["center", "left", "right", "ready"] as const).indexOf(calibration.step)
  return <aside className={`${journey.preview} ${styles.coach}`}>
    <h3>{text.calibration}</h3>
    <p>{text.turnHint}</p>
    <ol>
      {text.checks.map((label, index) => (
        <li key={label} aria-current={active && index === step ? "step" : undefined} data-done={active && index < step || undefined}>
          <b>{active && index < step ? <Check aria-hidden="true" /> : index + 1}</b>{label}
          {index === 1 && <ArrowLeft className={styles.stepDirection} aria-hidden="true" />}
          {index === 2 && <ArrowRight className={styles.stepDirection} aria-hidden="true" />}
        </li>
      ))}
    </ol>
    <p className={styles.setupHint}>{active && step === 3 ? text.returnCenter : text.privacy}</p>
  </aside>
}

function AnswerCard({ side, value, chosen, outcome, points }: {
  side: Direction; value?: string; chosen: boolean;
  outcome?: "correct" | "incorrect"; points?: string
}) {
  const Icon = side === "left" ? ArrowLeft : ArrowRight
  return <div className={styles.answer} data-side={side} data-selected={chosen || undefined} data-outcome={outcome}>
    <div className={styles.answerHeading}><Icon aria-hidden="true" /><b>{side === "left" ? "A" : "B"}</b>
      {outcome === "correct" && <Check aria-hidden="true" />}</div>
    <p>{value}</p>
    {points && <>
      <strong className={styles.points}>{points}</strong>
      <div className={styles.confetti} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ "--i": i, "--x": `${(i % 8 - 3.5) * 28}px`, "--y": `${-42 - (i % 5) * 21}px` } as CSSProperties} />)}
      </div>
    </>}
  </div>
}
