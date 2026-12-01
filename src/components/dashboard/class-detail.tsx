"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ChevronLeft, School } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { ClassEditor } from "@/components/dashboard/class-editor"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getToken } from "@/lib/api/auth"
import { classDetail } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { classCopy } from "@/lib/i18n/class-copy"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"

export function ClassDetail({ classId }: { classId: string }) {
  const { locale, t } = useLanguage()
  const copy = classCopy[locale]
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const detail = useQuery({
    queryKey: ["class", classId],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return classDetail(classId, token)
    },
  })
  const errorCode = detail.error instanceof ApiRequestError ? detail.error.code : undefined
  const item = detail.data

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/dashboard/classes" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
            <ChevronLeft className="size-4" />
            {copy.detailBack}
          </Link> 
          <h1 className="mt-3 text-[32px] leading-none font-extrabold text-[#1c1c1c]">{item?.name ?? copy.detailTitle}</h1>
          <p className="mt-2 text-sm font-medium text-[#8b938c]">{item?.description || copy.lead}</p>
        </div>
        {item ? (
          <Button type="button" onClick={() => setEditing(true)}>{copy.edit}</Button>
        ) : null}
      </div>

      {detail.isPending ? (
        <Skeleton className="h-48 rounded-[24px] bg-white" />
      ) : null}
      {detail.isError ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, errorCode)}
          {errorCode === "UNAUTHORIZED" ? (
            <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></>
          ) : null}
        </p>
      ) : null}

      {item ? (
        <section className="rounded-[24px] border border-[#eef3ee] bg-white p-5 shadow-[0_8px_24px_rgba(40,80,40,0.04)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        
            <p className="text-sm font-bold text-[#2f9d32]">{copy.students.replace("{count}", String(item.students.length))}</p>
          </div>
          {item.students.length === 0 ? (
            <p className="mt-5 text-sm font-bold text-[#8b938c]">{copy.noStudents}</p>
          ) : (
            <ul className="mt-5 flex flex-col gap-3">
              {item.students.map((student) => (
                <li key={student.id} className="flex flex-col gap-1 rounded-2xl bg-[#f7faf7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-extrabold text-[#1c1c1c]">{student.name}</p>
                    <p className="text-xs font-semibold text-[#8b938c]">{copy.code}: {student.code}</p>
                  </div>
                  <p className="text-sm font-semibold text-[#6b7280]">
                    {student.guardian ? copy.guardian.replace("{name}", student.guardian.username) : copy.noGuardian}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <ClassEditor
        open={editing}
        classId={classId}
        onClose={() => setEditing(false)}
        onSaved={() => {
          setEditing(false)
          void queryClient.invalidateQueries({ queryKey: ["class", classId] })
          void queryClient.invalidateQueries({ queryKey: ["classes"] })
        }}
      />
    </div>
  )
}
