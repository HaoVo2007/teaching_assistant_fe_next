import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight, BookOpen, Flag, Settings2 } from "lucide-react"
import { ScopeBadge, ScopeFilter } from "@/components/dashboard/question-scope"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { listQuestionSets, questionSetDetail } from "@/lib/api/question-set"
import type { ScopeSelection } from "@/lib/api/question-scope"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { translateError } from "@/lib/i18n/dictionaries"
import journey from "../knowledge-journey/journey.module.css"
import { difficultyCodes } from "@/lib/api/question"
import { sizeForQuestions } from "./board"
import { colors, eligibleQuestions, questionSupply, type Config, type Rules } from "./engine"
import { territoryCopy, type Locale } from "./copy"
import { RuleGuide } from "./rule-guide"
import styles from "./territory.module.css"

type Settings = { setId: string; count: number; names: string[]; rules: Rules }
const presets: readonly (Rules & { count: number })[] = [
  { turns: 10, seconds: 15, attack: false, build: false, skills: false, obstacles: .12, count: 2 },
  { turns: 15, seconds: 15, attack: true, build: false, skills: true, obstacles: .20, count: 2 },
  { turns: 20, seconds: 15, attack: true, build: true, skills: true, obstacles: .27, count: 4 },
]

export function TerritorySetup({ locale, initial, onStart }: { locale: Locale; initial?: Settings; onStart: (config: Config, settings: Settings, seed: number) => void }) {
  const t = territoryCopy[locale]
  const copy = homeworkCopy[locale]
  const vi = locale === "vi"
  const steps = vi ? ["Luật chơi", "Bộ câu hỏi", "Cấu hình trận"] : ["How to play", "Question set", "Match settings"]
  const [step, setStep] = useState(0)
  const [search, setSearch] = useState("")
  const [title, setTitle] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const [page, setPage] = useState(1)
  const [setId,setSet] = useState(initial?.setId ?? "")
  const [rules,setRules] = useState<Rules>(initial?.rules ?? presets[1])
  const [count,setCount] = useState(initial?.count ?? 2)
  const [names,setNames] = useState(initial?.names ?? ["","","",""])
  const token = () => {
    const access = getToken()
    if (!access) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
    return access
  }
  const query = { page_index: page, page_size: 8, title, scope: scope === "all" ? undefined : scope }
  const sets = useQuery({
    queryKey: ["question-sets", query], enabled: step === 1,
    queryFn: () => listQuestionSets(query, token()),
  })
  const set = useQuery({
    queryKey: ["question-set", setId], enabled: step > 0 && Boolean(setId),
    queryFn: () => questionSetDetail(setId, token()),
  })
  const ready = eligibleQuestions(set.data?.questions ?? [])
  const boardSize = sizeForQuestions(ready.length, count)
  const supply = questionSupply(ready)
  const levels = difficultyCodes.map(level => `${t.levels[level]} ${supply[level]}`).join(" · ")
  const canConfigure = set.isSuccess && ready.length > 0
  const valid = set.isSuccess && ready.length >= count * rules.turns
  const lastPage = Math.max(1, sets.data?.meta.total_pages ?? 1)
  const error = sets.error ?? set.error
  const needed = t.need.replace("{need}", String(count * rules.turns)).replace("{have}", String(ready.length))
  const change = <K extends keyof Rules>(key: K, value: Rules[K]) => setRules(old => ({...old,[key]:value}))

  function start() {
    if (!valid) return
    const seed = Math.floor(Math.random()*0x100000000)
    const teamNames = names.slice(0,count).map((name,i) => name.trim() || t.names[i])
    onStart({ rules, names: teamNames, questions: ready, title: set.data.title }, { setId,count,names,rules }, seed)
  }

  return <section className={`${journey.setup} ${styles.setup}`} aria-labelledby="territory-setup">
    <nav className={journey.steps} aria-label={t.setup}>
      {steps.map((label, i) => <button type="button" key={label} aria-current={step === i ? "step" : undefined}
        disabled={i === 2 && !canConfigure} onClick={() => setStep(i)}><b>{i + 1}</b>{label}</button>)}
    </nav>
    {step === 0 && <>
      <h2 id="territory-setup"><Flag aria-hidden="true"/>{steps[0]}</h2>
      <RuleGuide locale={locale} rules={rules}/>
    </>}
    {step === 1 && <>
      <h2 id="territory-setup"><BookOpen aria-hidden="true"/>{steps[1]}</h2>
      <form className={journey.search} onSubmit={event => { event.preventDefault(); setTitle(search.trim()); setPage(1) }}>
        <input value={search} onChange={event => setSearch(event.target.value)} aria-label={copy.search} placeholder={copy.searchPlaceholder}/>
        <button type="submit">{vi ? "Tìm" : "Search"}</button>
      </form>
      <div className={styles.scope}><ScopeFilter value={scope} onChange={value => { setScope(value); setPage(1) }}/></div>
      <div className={journey.sets}>
        {sets.data?.question_sets.map(item => <button type="button" key={item.id} aria-pressed={item.id === setId} onClick={() => setSet(item.id)}>
          <strong>{item.title}</strong>
          {item.description && <small>{item.description}</small>}
          <ScopeBadge scope={item.scope}/>
        </button>)}
      </div>
      {lastPage > 1 && <div className={journey.pagination}>
        <button type="button" aria-label={copy.prev} disabled={page <= 1} onClick={() => setPage(page - 1)}><ArrowLeft/></button>
        <span>{page} / {lastPage}</span>
        <button type="button" aria-label={copy.nextPage} disabled={page >= lastPage} onClick={() => setPage(page + 1)}><ArrowRight/></button>
      </div>}
      {(sets.isPending || Boolean(setId) && set.isPending) && <p role="status">{copy.setLoading}</p>}
      {sets.isSuccess && !sets.data?.question_sets.length && <p>{copy.setEmpty}</p>}
      {error && <div role="alert">{translateError(locale, error instanceof ApiRequestError ? error.code : undefined)}
        <button type="button" onClick={() => { if (sets.isError) void sets.refetch(); if (set.isError) void set.refetch() }}>{vi ? "Thử lại" : "Try again"}</button>
      </div>}
      {set.isSuccess && <div className={journey.details} aria-live="polite"><strong>{set.data.title}</strong><small>{needed}</small><small>{levels}</small></div>}
    </>}
    {step === 2 && <>
      <h2 id="territory-setup"><Settings2 aria-hidden="true"/>{steps[2]}</h2>
      <div className={styles.presets}>
        {t.modes.map((mode, i) => <button type="button" key={mode} onClick={() => {
          const { count: teamCount, ...settings } = presets[i]
          setRules(settings)
          setCount(teamCount)
        }}>{mode}</button>)}
      </div>
      <div className={styles.pane}>
        <div className={styles.fields}>
          <label>{t.teamCount}<select value={count} onChange={event=>setCount(Number(event.target.value))}>{[2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>
          <div className={styles.mapSize}><strong>{t.mapSize}</strong>
            <span>{boardSize} × {boardSize} · {t.autoMap}</span>
          </div>
          <label>{t.turns}<select value={rules.turns} onChange={event=>change("turns",Number(event.target.value))}>{[10,15,20].map(n=><option key={n}>{n}</option>)}</select></label>
          <label>{t.limit}<select value={rules.seconds} onChange={event=>change("seconds",Number(event.target.value))}><option value="0">{t.untimed}</option>{[15,30,60].map(n=><option key={n} value={n}>{n}s</option>)}</select></label>
          {names.slice(0,count).map((name,i) => <label key={i}><span><i style={{background:colors[i]}}/>{locale === "vi" ? "Tên đội" : "Team name"} {i+1}</span>
            <input type="text" maxLength={28} placeholder={t.names[i]} value={name} onChange={event=>setNames(old=>old.map((value,j)=>j===i?event.target.value:value))}/>
          </label>)}
        </div>
        <div className={styles.checks}>
          {(["attack","build","skills"] as const).map((key,i) => <label key={key}>
            <input type="checkbox" checked={rules[key]} onChange={event=>change(key,event.target.checked)}/>{[t.attacks,t.defense,t.abilities][i]}
          </label>)}
        </div>
        <RuleGuide locale={locale} rules={rules} compact/>
        <p><strong>{t.mapBudget} · {ready.length}</strong> ({levels})</p>
        <p>{t.allocation}</p>
        <p role="status" data-insufficient={!valid}>{needed}</p>
      </div>
    </>}
    <div className={journey.setupActions}>
      {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>{vi ? "Quay lại" : "Back"}</button>}
      <button type="button" className={journey.primary} disabled={step === 1 ? !canConfigure : step === 2 && !valid}
        onClick={step === 2 ? start : () => setStep(step + 1)}>{step === 2 ? t.start : t.next}</button>
    </div>
  </section>
}
export type { Settings }
