import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, School, Users } from "lucide-react"
import { useState } from "react"
import { getToken } from "@/lib/api/auth"
import { classDetail, listClasses, type ClassItem } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "../copy"
import { eligibleStudents, type FishingStudent } from "./use-fishing-round"
import styles from "./fishing.module.css"

export type FishingSetupValues = { classId: string; className: string; students: FishingStudent[]; target: number; requestedTarget: number | "all" }

function getTeacherToken() {
  const token = getToken()
  if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
  return token
}

async function getFishingClasses(signal: AbortSignal) {
  const token = getTeacherToken()
  const query = { page_index: 1, page_size: 50 }
  const { classes, meta } = await listClasses(query, token)
  const options = new Map<string, Pick<ClassItem, "id" | "name">>()
  for (const { id, name } of classes) options.set(id, { id, name })
  for (let page = 2; page <= meta.total_pages; page++) {
    signal.throwIfAborted()
    const next = await listClasses({ ...query, page_index: page }, token)
    for (const { id, name } of next.classes) options.set(id, { id, name })
  }
  return [...options.values()]
}

export function FishingSetup({ initial, onStart, game = "fishing" }: { game?: "fishing" | "race" | "duck" | "ufo" | "dino" | "potato" | "claw" | "octopus" | "catMouse" | "cowboy"; initial?: FishingSetupValues; onStart: (config: FishingSetupValues) => void }) {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]
  const [heading, enterLabel, cover] = {
    fishing: [copy.setup, copy.enter, "lucky-fishing"],
    race: [copy.raceSetup, copy.enterRace, "lucky-marble-race"],
    duck: [copy.raceSetup, copy.enterRace, "lucky-duck-race"],
    ufo: [copy.ufoSetup, copy.ufoEnter, "lucky-ufo"],
    dino: [copy.dinoSetup, copy.dinoEnter, "dino-chase"],
    potato: [copy.potatoSetup, copy.potatoEnter, "hot-potato"],
    claw: [copy.clawSetup, copy.clawEnter, "crazy-claw"],
    cowboy: [copy.cowboySetup, copy.cowboyEnter, "cowboy-lasso-cartoon"],
    catMouse: [copy.catMouseSetup, copy.catMouseEnter, "cat-and-mouse-cartoon"],
    octopus: [copy.octopusSetup, copy.octopusEnter, "crazy-octopus-chase"],
  }[game]
  const [classId, setClassId] = useState(initial?.classId ?? "")
  const [quantity, setQuantity] = useState<number | "all">(initial?.requestedTarget ?? (game === "fishing" ? "all" : 1))
  const classes = useQuery({
    queryKey: ["classes", "lucky-fishing"],
    queryFn: ({ signal }) => getFishingClasses(signal),
  })
  const roster = useQuery({
    queryKey: ["class", classId],
    queryFn: () => classDetail(classId, getTeacherToken()),
    enabled: Boolean(classId),
  })
  const students = eligibleStudents(roster.data?.students ?? [])
  const target = quantity === "all" ? students.length : Math.min(quantity, students.length)
  const error = classes.error ?? roster.error

  return (
    <>
      <div className={`${styles.scene} ${styles.setupBackdrop}`} aria-hidden="true">
        <Image src={`/game-covers/cartoon/${cover}.webp`} alt="" fill loading="eager" sizes="100vw" className="object-cover"/>
      </div>
      <form className={styles.setupCard} onSubmit={(event) => {
        event.preventDefault()
        if (!roster.data || error || target === 0) return
        onStart({ classId, className: roster.data.name, students, target, requestedTarget: quantity })
      }}>
        <h2>{heading}</h2>
        <label className={styles.field}>
          <span><School aria-hidden="true"/>{copy.classLabel}</span>
          <select value={classId} disabled={classes.isPending || !classes.data?.length} onChange={(event) => {
            setClassId(event.target.value)
            setQuantity(game === "fishing" ? "all" : 1)
          }}>
            <option value="">{copy.chooseClass}</option>
            {classes.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        {classes.isPending ? <p role="status">{copy.loadingClasses}</p> : null}
        {classes.data?.length === 0 ? <p role="status">{copy.noClasses}</p> : null}
        {classId && roster.isPending ? <p role="status">{copy.loadingStudents}</p> : null}
        {error ? (
          <div className={styles.formError} role="alert">
            <p>{translateError(locale, error instanceof ApiRequestError ? error.code : undefined)}</p>
            <button type="button" className={styles.quietButton} onClick={() => void (classes.error ? classes.refetch() : roster.refetch())}>{copy.retry}</button>
          </div>
        ) : null}
        {roster.data && !error && students.length === 0 ? <p role="status">{copy.noStudents}</p> : null}
        {students.length > 0 && !error ? (
          <>
            <details className={styles.setupRoster}>
              <summary><Users aria-hidden="true"/>{copy.studentCount.replace("{count}", String(students.length))}</summary>
              <ul>{students.map((student) => <li key={student.id}>{student.name}{student.code ? <small>{student.code}</small> : null}</li>)}</ul>
            </details>
            <label className={styles.field}>
              <span>{copy.target}</span>
              <select value={target === students.length ? "all" : target} onChange={(event) => setQuantity(event.target.value === "all" ? "all" : Number(event.target.value))}>
                <option value="all">{copy.all.replace("{count}", String(students.length))}</option>
                {students.slice(1).map((student, index) => <option key={student.id} value={index + 1}>{index + 1}</option>)}
              </select>
            </label>
          </>
        ) : null}
        <button className={styles.goldButton} type="submit" disabled={target === 0 || Boolean(error)}>{enterLabel}<ArrowRight aria-hidden="true"/></button>
      </form>
    </>
  )
}
