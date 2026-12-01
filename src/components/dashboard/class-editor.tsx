"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { getToken } from "@/lib/api/auth"
import { classDetail, classImageError, createClass, updateClass, type ClassItem } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { classCopy } from "@/lib/i18n/class-copy"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"

function studentLines(text: string) {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
}

function studentFields(text: string, existing: ClassItem["students"]) {
  const unused = [...existing]
  return studentLines(text).map((line) => {
    const index = unused.findIndex((student) => student.name === line)
    if (index < 0) return line
    const [student] = unused.splice(index, 1)
    return student.id
  })
}

export function ClassEditor({
  open,
  classId,
  onClose,
  onSaved,
}: {
  open: boolean
  classId: string | null
  onClose: () => void
  onSaved: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={(next) => { if (!next) onClose() }}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto bg-card p-0" style={{ width: "100%", maxWidth: "40rem", height: "100dvh" }}>
        {open ? <ClassForm key={classId ?? "create"} classId={classId} onClose={onClose} onSaved={onSaved} /> : null}
      </SheetContent>
    </Sheet>
  )
}

function ClassForm({
  classId,
  onClose,
  onSaved,
}: {
  classId: string | null
  onClose: () => void
  onSaved: () => void
}) {
  const { locale, t } = useLanguage()
  const copy = classCopy[locale]
  const detail = useQuery({
    queryKey: ["class", classId],
    enabled: classId !== null,
    queryFn: () => {
      const token = getToken()
      if (!token || !classId) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return classDetail(classId, token)
    },
  })
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [roster, setRoster] = useState("")
  const ready = classId === null || detail.data
  const studentCount = studentLines(roster).length

  useEffect(() => {
    if (!detail.data) return
    setName(detail.data.name)
    setDescription(detail.data.description ?? "")
    setRoster(detail.data.students.map((student) => student.name).join("\n"))
  }, [detail.data])

  const save = useMutation({
    mutationFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      const students = studentFields(roster, detail.data?.students ?? [])
      const input = { name: name.trim(), description, image, students }
      return classId ? updateClass(classId, input, token) : createClass(input, token)
    },
    onSuccess: () => {
      toast.success(classId ? copy.saved : copy.created)
      onSaved()
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  function submit() {
    if (!name.trim()) {
      toast.error(translateError(locale, "REQUIRED_CLASS_NAME"))
      return
    }
    const imageCode = classImageError(image)
    if (imageCode) {
      toast.error(translateError(locale, imageCode))
      return
    }
    save.mutate()
  }

  const errorCode = detail.error instanceof ApiRequestError ? detail.error.code : undefined

  return (
    <div className="flex flex-col gap-5 p-5">
      <div>
        <SheetTitle className="text-xl font-extrabold">{classId ? copy.editTitle : copy.createTitle}</SheetTitle>
        <SheetDescription className="mt-1">{copy.rosterHint}</SheetDescription>
      </div>
      {classId && detail.isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : null}
      {classId && detail.isError ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, errorCode)}
          {errorCode === "UNAUTHORIZED" ? (
            <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></>
          ) : null}
        </p>
      ) : null}
      {ready ? (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="class-name">{copy.name}</Label>
            <Input id="class-name" value={name} placeholder={copy.namePlaceholder} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="class-description">{copy.description}</Label>
            <Textarea id="class-description" value={description} placeholder={copy.descriptionPlaceholder} onChange={(event) => setDescription(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="class-image">{copy.image}</Label>
            <Input id="class-image" type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] ?? null)} />
            <p className="text-xs font-semibold text-[#8b938c]">{copy.imageHint}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="class-students">{copy.roster}</Label>
              <span className="text-sm font-bold text-[#2f9d32]">{copy.students.replace("{count}", String(studentCount))}</span>
            </div>
            <Textarea
              id="class-students"
              value={roster}
              rows={6}
              placeholder={copy.rosterPlaceholder}
              onChange={(event) => setRoster(event.target.value)}
              className="min-h-36"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>{copy.cancel}</Button>
            <Button type="button" disabled={save.isPending} onClick={submit}>{copy.save}</Button>
          </div>
        </>
      ) : null}
    </div>
  )
}
