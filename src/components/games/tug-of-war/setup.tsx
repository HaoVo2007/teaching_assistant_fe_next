import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight, BookOpen, Flag, Settings2, Users } from "lucide-react"
import { useMemo, useState, type FormEvent } from "react"
import { classDetail } from "@/lib/api/class"
import { listQuestionSets, questionSetDetail } from "@/lib/api/question-set"
import { ApiRequestError } from "@/lib/api/errors"
import { translateError } from "@/lib/i18n/dictionaries"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"
import { eligibleStudents } from "../lucky-fishing/use-fishing-round"
import { getGameClasses, getTeacherToken } from "../teacher-data"
import { balanceQuestions, equalDifficulty, fairReserve, knownDifficulty, shuffle } from "./balance"
import type { Match, Rules, Side, Teams } from "./engine"
import styles from "./tug.module.css"

type Locale = "vi" | "en"
type Mode = "representatives" | "automatic" | "manual"
export type SetupValues = {
  classId: string; setId: string; mode: Mode; names: [string, string]; colors: [string, string];
  assignments: Record<string, Side>; turns: string; rules: Rules; extra: boolean;
}
const defaultRules: Rules = { seconds: 0, field: 1, explain: true, combo: false, weighted: false }

export function defaultTeams(vi: boolean): Teams {
  return [
    { name: vi ? "Đội Xanh" : "Blue Team", color: "#2585e8", students: [] },
    { name: vi ? "Đội Đỏ" : "Red Team", color: "#ef5c45", students: [] },
  ]
}

export function TugSetup({ locale, initial, onStart }: {
  locale: Locale; initial?: SetupValues; onStart: (match: Match, settings: SetupValues) => void;
}) {
  const vi = locale === "vi"
  const bank = questionBankCopy[locale]
  const [classId, setClass] = useState(initial?.classId ?? "")
  const [mode, setMode] = useState<Mode>(initial?.mode ?? "representatives")
  const [assignments, setAssignments] = useState<Record<string, Side>>(initial?.assignments ?? {})
  const [names, setNames] = useState<[string, string]>(initial?.names ?? ["", ""])
  const [colors, setColors] = useState<[string, string]>(initial?.colors ?? ["#2585e8", "#ef5c45"])
  const [setId, setSet] = useState(initial?.setId ?? "")
  const [page, setPage] = useState(1)
  const [turns, setTurns] = useState(initial?.turns ?? "")
  const [rules, setRules] = useState(initial?.rules ?? defaultRules)
  const [extra, setExtra] = useState(initial?.extra ?? false)
  const [swapped, setSwapped] = useState<number[]>([])
  const [seed, setSeed] = useState(1)
  const classes = useQuery({ queryKey: ["classes", "lucky-fishing"], queryFn: ({ signal }) => getGameClasses(signal) })
  const roster = useQuery({ queryKey: ["class", classId], queryFn: () => classDetail(classId, getTeacherToken()), enabled: Boolean(classId) })
  const sets = useQuery({
    queryKey: ["question-sets", { page_index: page, page_size: 20 }],
    queryFn: () => listQuestionSets({ page_index: page, page_size: 20 }, getTeacherToken()),
  })
  const detail = useQuery({ queryKey: ["question-set", setId], queryFn: () => questionSetDetail(setId, getTeacherToken()), enabled: Boolean(setId) })
  const errors = [classes, roster, sets, detail].filter(query => query.isError)
  const students = eligibleStudents(roster.data?.students ?? [])
  const defaults = defaultTeams(vi)
  const balanced = useMemo(() => balanceQuestions(detail.data?.questions ?? [], seed), [detail.data?.questions, seed])
  // A team gets exactly one question from each matched pair.
  const available = balanced.pairs.length
  const count = turns ? Number(turns) : available
  const rounds = balanced.pairs.slice(0, count).map((pair, index) =>
    swapped.includes(index) ? [pair[1], pair[0]] as const : pair)
  const reserve = fairReserve(balanced.pairs.slice(count))
  const verified = rounds.length > 0 && rounds.every(equalDifficulty)
  const unknown = rounds.some(pair => pair.some(q => !knownDifficulty(q)))
  const manual = [
    students.filter(student => assignments[student.id] === 0),
    students.filter(student => assignments[student.id] === 1),
  ]
  const rosterReady = mode === "representatives" || students.length >= 2 && (mode !== "manual" ||
    manual.every(team => team.length > 0) && manual[0].length + manual[1].length === students.length)
  const valid = rosterReady && Number.isInteger(count) && count >= 1 && count <= available

  function begin(event: FormEvent) {
    event.preventDefault()
    if (!valid) return
    const ordered = mode === "automatic" ? shuffle(students) : []
    const labels: [string[], string[]] = mode === "manual" ? [manual[0].map(s => s.name), manual[1].map(s => s.name)] : [
      ordered.filter((_, index) => index % 2 === 0).map(s => s.name),
      ordered.filter((_, index) => index % 2 === 1).map(s => s.name),
    ]
    const teams: Teams = [
      { name: names[0].trim() || defaults[0].name, color: colors[0], students: labels[0] },
      { name: names[1].trim() || defaults[1].name, color: colors[1], students: labels[1] },
    ]
    onStart({ teams, rounds, reserve: extra ? reserve : undefined, rules: { ...rules, weighted: rules.weighted && verified },
      className: roster.data?.name }, { classId, mode, assignments, names, colors, setId, turns, rules, extra })
  }

  return <form className={styles.setup} onSubmit={begin}>
    <h2><Flag aria-hidden="true"/>{vi ? "Thiết lập trận kéo co" : "Set up the tug of war"}</h2>
    <div className={styles.setupColumns}>
      <section className={styles.setupSection}>
        <h3><Users aria-hidden="true"/>{vi ? "Hai đội thi đấu" : "Match teams"}</h3>
        <label>{vi ? "Lớp học" : "Class"}
          <select value={classId} onChange={event => {
            setClass(event.target.value); setAssignments({})
            if (!event.target.value) setMode("representatives")
          }}>
            <option value="">{classes.isPending ? vi ? "Đang tải lớp…" : "Loading classes…" : vi ? "Không chọn lớp" : "No class selected"}</option>
            {classes.data?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>{vi ? "Cách chia đội" : "Team assignment"}
          <select value={mode} onChange={event => setMode(event.target.value as Mode)}>
            <option value="representatives">{vi ? "Hai đội đại diện" : "Representative teams"}</option>
            <option value="automatic" disabled={!classId}>{vi ? "Chia tự động" : "Automatic split"}</option>
            <option value="manual" disabled={!classId}>{vi ? "Chia thủ công" : "Manual split"}</option>
          </select>
        </label>
        {Boolean(classId) && roster.isPending && <p role="status">{vi ? "Đang tải học sinh…" : "Loading students…"}</p>}
        <div className={styles.teamFields}>
          {([0, 1] as const).map(side => <div key={side}>
            <label>{vi ? `Tên đội ${side === 0 ? "A" : "B"}` : `Team ${side === 0 ? "A" : "B"} name`}
              <input value={names[side]} maxLength={36} placeholder={defaults[side].name}
                onChange={event => setNames(old => side === 0 ? [event.target.value, old[1]] : [old[0], event.target.value])}/>
            </label>
            <label className={styles.colorField}>{vi ? "Màu áo" : "Shirt color"}
              <input type="color" value={colors[side]} aria-label={`${vi ? "Màu đội" : "Team color"} ${side === 0 ? "A" : "B"}`}
                onChange={event => setColors(old => side === 0 ? [event.target.value, old[1]] : [old[0], event.target.value])}/>
            </label>
          </div>)}
        </div>
        {students.length > 0 && <details className={styles.details} open={mode === "manual" || undefined}>
          <summary>{mode === "manual" ? `${names[0] || defaults[0].name} ${manual[0].length} · ${names[1] || defaults[1].name} ${manual[1].length}` :
            `${students.length} ${vi ? "học sinh" : "students"}`}</summary>
          <ul className={styles.roster}>
            {students.map(student => <li key={student.id}><span>{student.name}</span>
              {mode === "manual" && <select aria-label={student.name} value={assignments[student.id] ?? ""} onChange={event => {
                const value = event.target.value
                setAssignments(old => {
                  const next = { ...old }
                  if (value === "") delete next[student.id]
                  else next[student.id] = value === "0" ? 0 : 1
                  return next
                })
              }}>
                <option value="">{vi ? "Chưa chia" : "Unassigned"}</option>
                <option value="0">{names[0] || defaults[0].name}</option>
                <option value="1">{names[1] || defaults[1].name}</option>
              </select>}
            </li>)}
          </ul>
        </details>}
        {mode === "automatic" && students.length >= 2 && <p>{vi ? "Số học sinh mỗi đội" : "Students per team"} · {Math.ceil(students.length / 2)} / {Math.floor(students.length / 2)}</p>}
        {!rosterReady && !roster.isFetching && <p role="status">{vi ? "Cần ít nhất một học sinh ở mỗi đội và chia hết danh sách." : "Assign every student and include at least one on each team."}</p>}
      </section>
      <section className={styles.setupSection}>
        <h3><BookOpen aria-hidden="true"/>{vi ? "Bộ câu hỏi" : "Question set"}</h3>
        <label>{vi ? "Chọn bộ đề" : "Select a question set"}
          <select value={setId} onChange={event => { setSet(event.target.value); setTurns(""); setSwapped([]) }}>
            <option value="">{sets.isPending ? vi ? "Đang tải…" : "Loading…" : vi ? "Chọn bộ câu hỏi" : "Choose question set"}</option>
            {detail.data && !sets.data?.question_sets?.some(item => item.id === detail.data.id) &&
              <option value={detail.data.id}>{detail.data.title}</option>}
            {sets.data?.question_sets?.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        {(sets.data?.meta.total_pages ?? 1) > 1 && <div className={styles.pager}>
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label={vi ? "Trang trước" : "Previous page"}><ArrowLeft/></button>
          <span>{page}/{sets.data?.meta.total_pages}</span>
          <button type="button" disabled={page >= (sets.data?.meta.total_pages ?? 1)} onClick={() => setPage(page + 1)} aria-label={vi ? "Trang sau" : "Next page"}><ArrowRight/></button>
        </div>}
        {setId && detail.isPending && <p role="status">{vi ? "Đang tải câu hỏi…" : "Loading questions…"}</p>}
        {detail.data && <>
          <p>{detail.data.questions?.length ?? 0} {vi ? "câu trong bộ" : "questions in the set"} · {available} {vi ? "cặp đúng/sai hoặc trắc nghiệm" : "true/false or multiple-choice pairs"}</p>
          {balanced.spare && <p>{vi ? "Một câu lẻ được giữ dự phòng, hai đội có số lượt bằng nhau." : "One unpaired question is held in reserve."}</p>}
          {available > 0 ? <>
            <label>{vi ? "Số câu mỗi đội" : "Questions per team"}
              <input type="number" min={1} max={available} value={turns || available}
                onChange={event => { setTurns(event.target.value); setSwapped([]) }}/>
            </label>
            {!verified && <p className={styles.warning}>{unknown ? vi ? "Có câu chưa được xác minh độ khó." : "Some questions have no verified difficulty." :
              vi ? "Có cặp khác độ khó. Giáo viên có thể kiểm tra lại." : "Some pairs differ in difficulty. Review before starting."}</p>}
            <details className={styles.details}>
              <summary>{vi ? "Xem phân bổ câu hỏi" : "Review question allocation"}</summary>
              <div className={styles.pairList}>
                <p>{(["easy", "medium", "hard"] as const).map(key => `${bank[key]} ${rounds.filter(pair => pair[0].difficulty === key).length}/${rounds.filter(pair => pair[1].difficulty === key).length}`).join("  ·  ")}</p>
                {rounds.map((pair, index) => <div className={styles.pair} key={pair.map(question => question.id).sort().join("/")}>
                  <span><b>A · {index + 1}</b> {pair[0].content.question}</span>
                  <span><b>B · {index + 1}</b> {pair[1].content.question}</span>
                  <button type="button" onClick={() => setSwapped(old => old.includes(index) ? old.filter(i => i !== index) : [...old, index])}>
                    {vi ? "Đổi A/B" : "Swap A/B"}
                  </button>
                </div>)}
                <button type="button" onClick={() => { setSeed(Math.floor(Math.random() * 4294967296)); setSwapped([]) }}>
                  {vi ? "Phân bổ lại" : "Rebalance"}
                </button>
              </div>
            </details>
          </> : <p>{vi ? "Cần ít nhất hai câu hợp lệ." : "At least two playable questions are needed."}</p>}
        </>}
        {!sets.isPending && !sets.data?.question_sets?.length && <p>{vi ? "Chưa có bộ câu hỏi." : "No question sets available."}</p>}
      </section>
    </div>
    {errors.length > 0 && <p className={styles.warning} role="alert">
      {translateError(locale, errors[0].error instanceof ApiRequestError ? errors[0].error.code : undefined)}
      <button type="button" onClick={() => errors.forEach(query => void query.refetch())}>{vi ? "Thử tải lại" : "Retry loading"}</button>
    </p>}
    <details className={styles.details}>
      <summary><Settings2 aria-hidden="true"/>{vi ? "Cấu hình trận đấu" : "Match rules"}</summary>
      <div className={styles.rules}>
        <label>{vi ? "Chiều dài sân" : "Field length"}
          <select value={rules.field} onChange={e => setRules({ ...rules, field: Number(e.target.value) })}>
            <option value="1.25">{vi ? "Ngắn" : "Short"}</option><option value="1">{vi ? "Vừa" : "Standard"}</option><option value="0.8">{vi ? "Dài" : "Long"}</option>
          </select>
        </label>
        <label>{vi ? "Thời gian mỗi vòng" : "Time per round"}
          <select value={rules.seconds} onChange={e => setRules({ ...rules, seconds: Number(e.target.value) })}>
            <option value="0">{vi ? "Không giới hạn" : "Untimed"}</option>
            {[15, 25, 40, 60].map(seconds => <option key={seconds} value={seconds}>{seconds} {vi ? "giây" : "seconds"}</option>)}
          </select>
        </label>
        <label className={styles.check}><input type="checkbox" checked={rules.explain} onChange={e => setRules({ ...rules, explain: e.target.checked })}/>{vi ? "Hiện giải thích đáp án" : "Show explanations"}</label>
        <label className={styles.check}><input type="checkbox" checked={rules.combo} onChange={e => setRules({ ...rules, combo: e.target.checked })}/>{vi ? "Thưởng chuỗi đúng" : "Streak bonuses"}</label>
        <label className={styles.check}><input type="checkbox" checked={rules.weighted && verified} disabled={!verified} onChange={e => setRules({ ...rules, weighted: e.target.checked })}/>{vi ? "Sức kéo theo độ khó" : "Difficulty-based pull"}</label>
        <label className={styles.check}><input type="checkbox" checked={extra && Boolean(reserve)} disabled={!reserve} onChange={e => setExtra(e.target.checked)}/>{vi ? "Vòng phụ nếu còn cặp dự phòng" : "Tiebreak if a reserve pair is available"}</label>
      </div>
    </details>
    <div className={styles.startRow}>
      <button type="submit" className={styles.startButton} disabled={!valid}>{vi ? "Bắt đầu trận đấu" : "Start match"}<ArrowRight aria-hidden="true"/></button>
    </div>
  </form>
}
