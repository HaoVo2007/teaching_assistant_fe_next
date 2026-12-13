"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Lock, Mail } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { LanguageSwitch } from "@/components/language-switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { clearToken, hasValidToken, login, setToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { dictionaries, translateError, type Locale } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"

function createLoginSchema(locale: Locale) {
  const messages = dictionaries[locale].login
  return z.object({
    email: z.email(messages.invalidEmail),
    password: z.string().min(1, messages.requiredPassword),
  })
}

type LoginForm = z.infer<ReturnType<typeof createLoginSchema>>

export default function LoginPage() {
  const { locale } = useLanguage()
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (hasValidToken()) {
      router.replace("/dashboard")
      return
    }
    clearToken()
    setReady(true)
  }, [router])

  if (!ready) return null

  return (
    <main
      className="flex min-h-svh items-center justify-center bg-cover bg-center bg-no-repeat px-6 py-10"
      style={{ backgroundImage: "url('/login/background.jpg')" }}
    >
      <section className="w-full max-w-[500px] rounded-[24px] bg-card px-8 py-10 shadow-xl">
        <LanguageSwitch />
        <LoginForm key={locale} />
      </section>
    </main>
  )
}

function LoginForm() {
  const router = useRouter()
  const { locale, t } = useLanguage()
  const schema = createLoginSchema(locale)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginForm) {
    try {
      const response = await login(values)
      setToken(response.token)
      toast.success(t.login.success)
      router.push("/dashboard")
    } catch (error) {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(code ? translateError(locale, code) : t.login.failed)
    }
  }

  return (
    <>
        <header className="mb-7 flex flex-col items-center text-center">
          <div
            className="w-[260px] max-w-full overflow-hidden"
            style={{ aspectRatio: "1122 / 445" }}
          >
            <Image
              src="/logo.png"
              alt="Teaching Assignment"
              width={1536}
              height={1024}
              priority
              className="h-auto max-w-none"
              style={{ width: "136.9%", marginLeft: "-18.8%", marginTop: "-21.4%" }}
            />
            </div>
            <h1 className="mt-8 text-2xl font-bold leading-none uppercase">{t.login.title}</h1>
          <p className="mt-2 text-sm font-normal text-muted-foreground">
            {t.login.subtitle}
          </p>
        </header>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">
              <Mail className="size-5" />
              {t.login.email}
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t.login.emailPlaceholder}
              aria-invalid={errors.email ? true : undefined}
              {...register("email")}
            />
            {errors.email ? (
              <p className="text-sm font-medium text-destructive">{errors.email.message}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">
              <Lock className="size-5" />
              {t.login.password}  
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder={t.login.passwordPlaceholder}
              aria-invalid={errors.password ? true : undefined}
              {...register("password")}
            />
            {errors.password ? (
              <p className="text-sm font-medium text-destructive">{errors.password.message}</p>
            ) : null}
          </div>
          <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
            {isSubmitting ? t.login.submitting : t.login.submit}
          </Button>
          <div className="flex items-center gap-3 py-1 text-sm font-normal text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {t.login.or}
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline">
              <GoogleIcon />
              Google
            </Button>
            <Button type="button" variant="outline">
              <FacebookIcon />
              Facebook
            </Button>
          </div>
        </form>
    </>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1C3.4 21.3 7.4 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.4 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4V6.5H1.4C.5 8.3 0 10.1 0 12s.5 3.7 1.4 5.5l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4C17.9 1.1 15.2 0 12 0 7.4 0 3.4 2.7 1.4 6.5l4 3.1C6.3 6.8 8.9 4.8 12 4.8z"
      />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23.1 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.6.2 2.6.2v2.9h-1.5c-1.5 0-1.9.9-1.9 1.8v2.2h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1z"
      />
    </svg>
  )
}
