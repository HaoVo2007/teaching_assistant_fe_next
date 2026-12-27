import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight, BookOpen, Compass, School, Sparkles } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { getToken } from "@/lib/api/auth"
import { listClasses } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { listQuestionSets, questionSetDetail } from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"
import { bossArtwork, creatureArtwork, imageAssets, miniArtwork } from "./artwork"
import { creatures, elements, encounters, journeyDifficulties, styles as fightingStyles, worlds, type Creature, type JourneyDifficulty } from "./data"
import { plan, playable, type Zone } from "./engine"
import styles from "./journey.module.css"

type Selection = { classId: string; setId: string; limit: string; difficulty: JourneyDifficulty }
const difficultyOptions = ["easy", "medium", "hard"] as const satisfies readonly JourneyDifficulty[]
export type GameConfig = Selection & { name: string; className: string; zones: Zone[]; creature: Creature; missingArtwork: number }

export function loadJourneyArtwork(creature: Creature, zones: Zone[], retry = false) {
  return imageAssets.preload([
    ...creature.forms.map(form => form.portrait),
    ...zones.flatMap(({ world, training }, index) => {
      const hasMini = Array.from({ length: training }, (_, step) => step).some(step => encounters[(step + index * 2) % encounters.length] === "mini")
      return hasMini ? [bossArtwork(world), miniArtwork(world)] : [bossArtwork(world)]
    }),
  ], retry)
}

function token() {
  const value = getToken()
  if (!value) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
  return value
}

async function classOptions(signal: AbortSignal) {
  const pageSize = 50
  const allClasses = new Map<string, string>()
  let total = 1
  const access = token()
  for (let page = 1; page <= total; page++) {
    signal.throwIfAborted()
    const result = await listClasses({ page_index: page, page_size: pageSize }, access)
    result.classes.forEach(({ id, name }) => allClasses.set(id, name))
    total = result.meta.total_pages
  }
  return Array.from(allClasses, ([id, name]) => ({ id, name }))
}

export function JourneySetup({ locale, creature, onCreature, worldId, onWorld, initial, initialStep, onStart }: {
  locale: "vi" | "en"; creature: Creature; onCreature: (value: Creature) => void; worldId: string;
  onWorld: (value: string) => void; initial?: Selection; initialStep: number; onStart: (config: GameConfig) => void;
}) {
  const vi = locale === "vi"
  const language = vi ? 0 : 1
  const [classId, setClassId] = useState(initial?.classId ?? "")
  const [setId, setSetId] = useState(initial?.setId ?? "")
  const [step, setStep] = useState(initialStep)
  const [search, setSearch] = useState("")
  const [title, setTitle] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(initial?.limit ?? "")
  const [difficulty, setDifficulty] = useState<JourneyDifficulty>(initial?.difficulty ?? "medium")
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(0)
  const query = { page_index: page, page_size: 20, title }
  const classes = useQuery({ queryKey: ["classes", "knowledge-journey"], queryFn: ({ signal }) => classOptions(signal) })
  const sets = useQuery({ queryKey: ["question-sets", query], queryFn: () => listQuestionSets(query, token()) })
  const detail = useQuery({ queryKey: ["question-set", setId], queryFn: () => questionSetDetail(setId, token()), enabled: Boolean(setId) })
  const playableQuestions = (detail.data?.questions ?? []).filter(playable)
  const total = playableQuestions.length
  const count = limit ? Number(limit) : total
  const valid = count >= 1 && count <= total && Number.isInteger(count)
  const last = sets.data?.meta.total_pages ?? 1
  const error = sets.error ?? detail.error
  const subjects = new Set((detail.data?.questions ?? []).map(q => questionBankCopy[locale].subjects[q.subject] ?? q.subject))

  async function begin() {
    if (loading || !detail.data || !valid) return
    setLoading(true)
    setFailed(0)
    const zones = plan(playableQuestions.slice(0, count), worldId)
    const failures = await loadJourneyArtwork(creature, zones, true)
    setLoading(false)
    setFailed(failures)
    if (!failures) start(zones)
  }

  function start(zones: Zone[], missingArtwork = 0) {
    if (detail.data) onStart({ classId, setId, limit, difficulty, name: detail.data.title,
      className: classes.data?.find(item => item.id === classId)?.name ?? "", zones, creature, missingArtwork })
  }

  return <section className={styles.setup} aria-label={vi ? "Thiết lập hành trình" : "Journey setup"}>
    <nav className={styles.steps} aria-label={vi ? "Các bước thiết lập" : "Setup steps"}>
      {[vi ? "Bộ câu hỏi" : "Question set", "Pokémon", vi ? "Hành trình" : "Route"].map((label, index) =>
        <button key={label} type="button" aria-current={step === index ? "step" : undefined}
          disabled={loading || index > 0 && !valid} onClick={() => { setStep(index); setFailed(0) }}>
          <b>{index + 1}</b>{label}
        </button>
      )}
    </nav>
    {step === 0 && <>
      <h2><BookOpen aria-hidden="true"/>{vi ? "Chọn bộ câu hỏi" : "Choose a question set"}</h2>
      <label className={styles.field}><span><School aria-hidden="true"/>{vi ? "Lớp học (tùy chọn)" : "Class (optional)"}</span>
        <select value={classId} onChange={event => setClassId(event.target.value)}>
          <option value="">{vi ? "Không chọn lớp" : "No class selected"}</option>
          {classes.data?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      {classes.isError && <button type="button" onClick={() => void classes.refetch()}>{vi ? "Tải lại danh sách lớp" : "Reload classes"}</button>}
      <form className={styles.search} onSubmit={event => { event.preventDefault(); setTitle(search.trim()); setPage(1) }}>
        <input aria-label={vi ? "Tên bộ câu hỏi" : "Question set name"} value={search} onChange={event => setSearch(event.target.value)} placeholder={vi ? "Tìm theo tên bộ câu hỏi" : "Find by title"}/>
        <button type="submit">{vi ? "Tìm" : "Search"}</button>
      </form>
      <div className={styles.sets}>
        {sets.data?.question_sets?.map(set => <button type="button" key={set.id} aria-pressed={set.id === setId}
          onClick={() => { setSetId(set.id); setLimit("") }}>
          <strong>{set.title}</strong>
          {set.description && <small>{set.description}</small>}
        </button>)}
      </div>
      <div className={styles.pagination}>
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label={vi ? "Trang trước" : "Previous page"}><ArrowLeft/></button>
        <span>{page} / {Math.max(1, last)}</span>
        <button type="button" disabled={page >= last} onClick={() => setPage(page + 1)} aria-label={vi ? "Trang sau" : "Next page"}><ArrowRight/></button>
      </div>
      {(sets.isPending || Boolean(setId) && detail.isPending) && <p role="status">{vi ? "Đang tải câu hỏi…" : "Loading questions…"}</p>}
      {sets.isSuccess && !sets.data?.question_sets?.length && <p>{vi ? "Không tìm thấy bộ câu hỏi." : "No question sets found."}</p>}
      {error && <div role="alert">{translateError(locale, error instanceof ApiRequestError ? error.code : undefined)}
        <button type="button" onClick={() => { if (sets.isError) void sets.refetch(); if (detail.isError) void detail.refetch() }}>{vi ? "Thử lại" : "Retry"}</button>
      </div>}
      {detail.data && <div className={styles.details}>
        <strong>{detail.data.title} · {total} {vi ? "câu có thể chơi" : "playable questions"}</strong>
        <small>{Array.from(subjects).join(" · ")}</small>
        {!total && <p>{vi ? "Bộ này chưa có câu hỏi hợp lệ." : "This set has no valid questions."}</p>}
        {total > 0 && <label className={styles.field}>
          <span>{vi ? "Số câu sử dụng" : "Questions to use"}</span>
          <input type="number" min="1" max={total} value={limit || total} onChange={event => setLimit(event.target.value)}/>
        </label>}
        {total < (detail.data.questions?.length ?? 0) && <small>{vi ? "Câu có đáp án không hợp lệ được bỏ qua." : "Questions with invalid answers are excluded."}</small>}
      </div>}
    </>}
    {step === 1 && <>
      <h2><Sparkles aria-hidden="true"/>{vi ? "Chọn Pokémon đồng hành" : "Choose a Pokémon"}</h2>
      <div className={styles.selection}>
        <div className={styles.creatures}>
          {creatures.map(item => <button type="button" key={item.id} aria-pressed={item === creature} onClick={() => onCreature(item)}>
            <Image unoptimized src={creatureArtwork(item, 0).src} width={66} height={61} alt=""/>
            <strong>{item.forms[0].name}</strong>
            <small>{elements[item.element].name[language]}</small>
          </button>)}
        </div>
        <div className={styles.preview}>
          <Image unoptimized src={creatureArtwork(creature, 0).src} width={168} height={155} alt=""/>
          <strong>{creature.forms[0].name}</strong>
          <small>{elements[creature.element].skill[language]} · {fightingStyles[creature.style][language]}</small>
          <ol>{creature.forms.map(form => <li key={form.name}>
            <Image unoptimized src={form.portrait.src} width={60} height={55} alt=""/>
            <small>{form.name}</small>
          </li>)}</ol>
        </div>
      </div>
    </>}
    {step === 2 && <>
      <h2><Compass aria-hidden="true"/>{vi ? "Chọn hành trình" : "Choose a route"}</h2>
      <div className={styles.routes}>
        <button type="button" aria-pressed={worldId === "all"} disabled={loading} onClick={() => { setFailed(0); onWorld("all") }}>✧ {vi ? "Hành trình liên tục" : "Continuous journey"}</button>
        {worlds.map(world => <button key={world.id} type="button" aria-pressed={worldId === world.id} disabled={loading} onClick={() => { setFailed(0); onWorld(world.id) }}>
          <b>{world.badge}</b> {world.name[language]}
        </button>)}
      </div>
      <fieldset className={styles.difficulty} disabled={loading}>
        <legend>{vi ? "Độ khó Boss" : "Boss difficulty"}</legend>
        <div className={styles.difficultyOptions}>
          {difficultyOptions.map(option => {
            const { name, hint } = journeyDifficulties[option]
            return <label key={option} data-difficulty={option}>
              <input className="sr-only" type="radio" name="journey-difficulty" value={option} checked={difficulty === option}
                onChange={() => { setDifficulty(option); setFailed(0) }}/>
              <strong>{name[language]}</strong>
              <small>{hint[language]}</small>
            </label>
          })}
        </div>
      </fieldset>
      <p>{count} {vi ? "câu hỏi" : "questions"} · {valid ? plan(playableQuestions.slice(0, count), worldId).length : 0} {vi ? "vùng đất" : "worlds"}</p>
    </>}
    {failed > 0 && step === 2 && <p role="alert">{vi ? "Có ảnh chưa tải được. Hãy thử lại hoặc dùng hình dự phòng." : "Some artwork could not load. Retry or use fallback art."}
      <button type="button" onClick={() => start(plan(playableQuestions.slice(0, count), worldId), failed)}>{vi ? "Dùng hình dự phòng" : "Use fallback art"}</button>
    </p>}
    <footer className={styles.setupActions}>
      {step > 0 && <button type="button" disabled={loading} onClick={() => { setStep(step - 1); setFailed(0) }}><ArrowLeft/>{vi ? "Bước trước" : "Previous step"}</button>}
      <button className={styles.primary} type="button" disabled={!valid || loading} onClick={() => step < 2 ? setStep(step + 1) : void begin()}>
        {step < 2 ? vi ? "Tiếp tục" : "Continue" : loading ? vi ? "Đang chuẩn bị…" : "Preparing…" : failed ? vi ? "Thử tải lại ảnh" : "Retry artwork" : vi ? "Bắt đầu hành trình" : "Begin journey"}<ArrowRight/>
      </button>
    </footer>
  </section>
}
