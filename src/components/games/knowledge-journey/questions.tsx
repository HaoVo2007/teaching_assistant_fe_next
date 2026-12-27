import { useId, useState, type ReactNode } from "react"
import { ArrowDownUp, Check, CircleCheck, CircleHelp, CircleX, Link2, ListChecks, Plus, RotateCcw, X } from "lucide-react"
import { answerText } from "@/components/dashboard/homework-questions"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"
import type { Question } from "@/lib/api/question"
import { grade, type Draft } from "./engine"
import styles from "./journey.module.css"

const icons = { multiple_choice: ListChecks, true_false: CircleCheck, matching: Link2, ordering: ArrowDownUp }
type Locale = "vi" | "en"

export function QuestionPanel({ question, locale, locked, correct, retry, submit, actions, showExplanation = true, timedOut = false }: {
  question: Question; locale: Locale; locked: boolean; correct: boolean | null; retry: boolean;
  submit: (draft: Draft) => void; actions?: ReactNode; showExplanation?: boolean; timedOut?: boolean;
}) {
  const titleId = useId()
  const [draft, setDraft] = useState<Draft>({})
  const [left, setLeft] = useState<string>()
  const bank = questionBankCopy[locale]
  const vi = locale === "vi"
  const Icon = icons[question.type]
  const typeLabel = {
    multiple_choice: bank.multipleChoice, true_false: bank.trueFalse,
    matching: vi ? "Nối cặp" : bank.matching, ordering: bank.ordering,
  }[question.type]
  const complete = grade(question, draft) !== undefined
  const mark = (isCorrect: boolean, selected: boolean) =>
    correct === null ? undefined : isCorrect ? "correct" : selected ? "wrong" : undefined
  const hasSelection = Boolean(draft.order?.length || Object.keys(draft.pairs ?? {}).length)
  const explanation = showExplanation ? question.explanation?.text : undefined
  const solution = correct !== null && (!correct || retry) ? answerText(question, bank) : null

  return <form className={styles.question} aria-labelledby={titleId} onSubmit={event => {
    event.preventDefault()
    if (!locked && complete) submit(draft)
  }}>
    <div className={styles.questionBody}>
      <header className={styles.questionHeading}>
        <span className={styles.questionType}><Icon aria-hidden="true"/>{typeLabel}</span>
        <h2 id={titleId}>{question.content.question}</h2>
      </header>
      <fieldset disabled={locked} className={styles.answerField} aria-labelledby={titleId}>
        {question.type === "multiple_choice" && <div className={styles.choices}>
          {question.content.options?.map((option, index) => (
            <Answer key={index} badge={String.fromCharCode(65 + index)} selected={draft.index === index}
              mark={mark(index === question.answer.correct_index, draft.index === index)} onClick={() => setDraft({ index })}>
              {option}
            </Answer>
          ))}
        </div>}
        {question.type === "true_false" && <div className={styles.truthChoices}>
          {[true, false].map(bool => (
            <Answer key={String(bool)} badge={bool ? <Check aria-hidden="true"/> : <X aria-hidden="true"/>} tone={bool ? "true" : "false"}
              selected={draft.bool === bool} mark={mark(bool === question.answer.correct_bool, draft.bool === bool)}
              onClick={() => setDraft({ bool })}>
              {bool ? bank.trueLabel : bank.falseLabel}
            </Answer>
          ))}
        </div>}
        {question.type === "matching" && <PairChoices question={question} locale={locale} pairs={draft.pairs ?? {}} activeLeft={left}
          reviewed={correct !== null} onLeft={id => setLeft(left === id ? undefined : id)}
          onPair={right => {
            if (left === undefined) return
            const remaining = Object.entries(draft.pairs ?? {}).filter(([, id]) => id !== right)
            setDraft({ pairs: { ...Object.fromEntries(remaining), [left]: right } })
            setLeft(undefined)
          }}/>}
        {question.type === "ordering" && <OrderChoices question={question} locale={locale} order={draft.order ?? []}
          reviewed={correct !== null} onToggle={id => {
            const order = draft.order ?? []
            setDraft({ order: order.includes(id) ? order.filter(item => item !== id) : [...order, id] })
          }}/>}
      </fieldset>
      {correct !== null && (solution || explanation) && <div className={styles.explanation}>
        <CircleHelp aria-hidden="true"/>
        <div>
          {solution && <p><strong>{vi ? "Đáp án" : "Answer"}</strong> {solution}</p>}
          {explanation && <p>{explanation}</p>}
        </div>
      </div>}
    </div>
    <footer className={styles.questionFooter}>
      {correct !== null ? <p role="status" className={styles.answerStatus} data-correct={correct}>
        {correct ? <CircleCheck aria-hidden="true"/> : <CircleX aria-hidden="true"/>}
        {timedOut ? vi ? "Hết giờ!" : "Time is up!" : correct ? vi ? "Chính xác!" : "Correct!" : vi ? "Chưa đúng, cố lên nhé!" : "Not quite. Keep going!"}
      </p> : !locked && hasSelection && <button type="button" className={styles.clearAnswer}
        onClick={() => { setDraft({}); setLeft(undefined) }}>
        <RotateCcw aria-hidden="true"/>{vi ? "Xóa lựa chọn" : "Clear choices"}
      </button>}
      <div className={styles.footerActions}>
        {actions}
        {correct === null && <button type="submit" className={styles.primary} disabled={locked || !complete}>
          <Check aria-hidden="true"/>{vi ? "Xác nhận" : "Check answer"}
        </button>}
      </div>
    </footer>
  </form>
}

function Answer({ children, badge, badgeLabel, selected, mark, tone, note, disabled, onClick }: {
  children: ReactNode; badge?: ReactNode; badgeLabel?: string; selected?: boolean; mark?: "correct" | "wrong";
  tone?: "true" | "false"; note?: ReactNode; disabled?: boolean; onClick: () => void;
}) {
  return <button type="button" aria-pressed={selected} data-mark={mark} data-tone={tone}
    className={styles.answerCard} disabled={disabled} onClick={onClick}>
    <span className={styles.answerBadge} aria-hidden={badgeLabel ? undefined : true}>{badgeLabel ?? badge}</span>
    <span className={styles.answerText}>{children}{note && <small>{note}</small>}</span>
    {mark === "correct" && <Check aria-hidden="true" className={styles.answerMark}/>}
    {mark === "wrong" && <X aria-hidden="true" className={styles.answerMark}/>}
  </button>
}

function PairChoices({ question, locale, pairs, activeLeft, reviewed, onLeft, onPair }: {
  question: Question; locale: Locale; pairs: Record<string, string>; activeLeft?: string;
  reviewed: boolean; onLeft: (id: string) => void; onPair: (id: string) => void;
}) {
  const vi = locale === "vi"
  const leftItems = question.content.left_items ?? []
  const rightItems = question.content.right_items ?? []
  const indexOfRight = new Map(rightItems.map(({ id }, index) => [id, index + 1]))
  const indexOfLeftForRight = new Map(leftItems.map(({ id }, index) => [pairs[id], index + 1]))
  const correctPairs = new Map(question.answer.pairs?.map(({ left_id, right_id }) => [left_id, right_id]))
  const count = Object.keys(pairs).length

  return <>
    <div className={styles.answerHint}>
      <span>{vi ? "Chọn một thẻ cột A, rồi chọn thẻ tương ứng ở cột B." : "Choose a card in column A, then its match in column B."}</span>
      <strong>{count}/{leftItems.length} {vi ? "cặp" : "pairs"}</strong>
    </div>
    <div className={styles.matchGrid}>
      <div className={styles.matchColumn}>
        <h3>{vi ? "Cột A" : "Column A"}</h3>
        {leftItems.map(({ id, text }, index) => {
          const match = indexOfRight.get(pairs[id])
          return <Answer key={id} badgeLabel={`A${index + 1}`} selected={activeLeft === id}
            mark={reviewed && match !== undefined ? correctPairs.get(id) === pairs[id] ? "correct" : "wrong" : undefined}
            note={match !== undefined ? `↔ B${match}` : undefined} onClick={() => onLeft(id)}>
            {text}
          </Answer>
        })}
      </div>
      <div className={styles.matchColumn}>
        <h3>{vi ? "Cột B" : "Column B"}</h3>
        {rightItems.map(({ id, text }, index) => {
          const match = indexOfLeftForRight.get(id)
          return <Answer key={id} badgeLabel={`B${index + 1}`} disabled={activeLeft === undefined}
            note={match !== undefined ? `↔ A${match}` : undefined} onClick={() => onPair(id)}>
            {text}
          </Answer>
        })}
      </div>
    </div>
  </>
}

function OrderChoices({ question, locale, order, reviewed, onToggle }: {
  question: Question; locale: Locale; order: string[]; reviewed: boolean; onToggle: (id: string) => void;
}) {
  const vi = locale === "vi"
  const items = question.content.items ?? []
  const positions = new Map(order.map((id, index) => [id, index]))
  const textById = new Map(items.map(({ id, text }) => [id, text]))

  return <>
    <div className={styles.answerHint}>
      <span>{vi ? "Bấm từng thẻ theo thứ tự. Bấm lại để bỏ thẻ khỏi dãy." : "Tap cards in order. Tap a card again to remove it."}</span>
      <strong>{order.length}/{items.length} {vi ? "vị trí" : "positions"}</strong>
    </div>
    <ol className={styles.orderStrip} aria-label={vi ? "Thứ tự đã chọn" : "Selected order"}>
      {items.map((_, index) => {
        const text = textById.get(order[index])
        return <li key={index} title={text} data-filled={text !== undefined}>
          <b>{index + 1}</b>{text !== undefined && <span>{text}</span>}
        </li>
      })}
    </ol>
    <div className={styles.choices}>
      {items.map(({ id, text }) => {
        const position = positions.get(id)
        return <Answer key={id} badge={position === undefined ? <Plus aria-hidden="true"/> : position + 1}
          selected={position !== undefined}
          mark={reviewed && position !== undefined ? question.answer.correct_order?.[position] === id ? "correct" : "wrong" : undefined}
          onClick={() => onToggle(id)}>
          {text}
        </Answer>
      })}
    </div>
  </>
}
