"use client"

import type { CSSProperties } from "react"
import { useState } from "react"
import Image from "next/image"
import { AlertCircle, Eye, EyeOff, X } from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { useAuth } from "@/hooks/use-auth"
import { useLogoutWarning } from "@/hooks/use-logout-warning"
import { USE_MOCKS } from "@/lib/constants"
import { getPostLoginPath } from "@/lib/routes"
import { loginSchema, type LoginSchema } from "@/schemas/auth.schema"
import { getApiErrorMessage } from "@/services/api"
import { waitForRevocations } from "@/services/session-revocation"

const MINISTRY_LOGO_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuC7o_Dqdz-IHCH-nds0X9yfCLX-jjs3D7eAyN0LnODWkThIZ22M4qzGk-QYlqwt5Qg-mU2IfvwNG_ZjSZ_D_a9L6SCfaIV81xh9Y_WA5a7o3op9q9JwaIkLacvjoFH8DHYa20Okg3rwfDGeiKW7lNWOjvADbFOtOeVEJG2kSBDYynXaIQElqLdFPeHmMjaGV7Bm2GewO8ENrgPuFELD_MBmHspstNWJGb-pFx1AvXwckwzfzFcdVM7kN20xdi57MU4-lx_YaKBuZKI"
const SINAN_LOGO_URL = "/SINAN.png"

const pageStyle: CSSProperties = {
  background:
    "linear-gradient(180deg, var(--login-gradient-from) 0%, var(--login-gradient-via) 28%, var(--background) 100%)",
}

const cardStyle: CSSProperties = {
  boxShadow: "0 24px 48px -32px var(--clinical-shadow)",
}

export default function LoginPage() {
  const { login, isLoading } = useAuth()
  const logoutWarning = useLogoutWarning()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    // Os mocks aceitam qualquer credencial, então o preenchimento só poupa digitação.
    defaultValues: USE_MOCKS
      ? { email: "admin@sinan.local", password: "123456" }
      : { email: "", password: "" },
  })

  async function handleSubmit(values: LoginSchema) {
    setErrorMessage(null)

    // Antes do login, que deixa de acompanhar as revogações do logout anterior.
    const revocations = waitForRevocations()

    try {
      await login(values)
      await revocations
      // Recarrega a página: o roteador do Next guarda os redirecionamentos para o
      // login feitos sem sessão e, em uma navegação comum, voltaria para cá.
      window.location.replace(getPostLoginPath(window.location.search))
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error))
    }
  }

  return (
    <div
      className="flex min-h-[100dvh] items-center justify-center bg-background px-6 py-10 text-foreground antialiased"
      style={pageStyle}
    >
      <main className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Image
            className="mx-auto mb-8 h-24 w-auto object-contain"
            alt="SINAN"
            src={SINAN_LOGO_URL}
            width={1758}
            height={498}
            priority
          />
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Acessar sistema
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Use suas credenciais institucionais para entrar no portal.
          </p>
        </div>

        {logoutWarning.isVisible ? (
          <div
            className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/20 bg-danger-soft px-4 py-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span className="flex-1">
              Você saiu do sistema neste navegador, mas não foi possível
              confirmar o encerramento da sessão no servidor. Ela pode continuar
              ativa por algum tempo.
            </span>
            <button
              className="-m-1 shrink-0 rounded-md p-1 transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-destructive"
              type="button"
              aria-label="Fechar aviso"
              onClick={logoutWarning.dismiss}
            >
              <X className="size-4" />
            </button>
          </div>
        ) : null}

        <section
          className="rounded-3xl border border-border bg-card p-6 sm:p-8"
          style={cardStyle}
        >
          <form className="space-y-5" onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="space-y-2">
              <label
                className="block text-sm font-medium text-foreground"
                htmlFor="email"
              >
                E-mail institucional
              </label>
              <input
                {...form.register("email")}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10"
                id="email"
                placeholder="nome@instituicao.gov.br"
                type="email"
                required
              />
              {form.formState.errors.email ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label
                className="block text-sm font-medium text-foreground"
                htmlFor="password"
              >
                Senha
              </label>

              <div className="relative">
                <input
                  {...form.register("password")}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-11 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10"
                  id="password"
                  placeholder="Digite sua senha"
                  type={showPassword ? "text" : "password"}
                  required
                />
                <button
                  className="absolute inset-y-0 right-0 flex items-center rounded-xl px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4.5" />
                  ) : (
                    <Eye className="size-4.5" />
                  )}
                </button>
              </div>

              {form.formState.errors.password ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>

            {errorMessage ? (
              <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-danger-soft px-4 py-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <button
              className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-70"
              type="submit"
              disabled={isLoading || form.formState.isSubmitting}
            >
              {isLoading || form.formState.isSubmitting ? "Autenticando..." : "Entrar"}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              Ainda não tem acesso? Solicite seu cadastro a um administrador.
            </p>
          </form>
        </section>

        <Image
          className="mx-auto mt-6 h-6 w-auto object-contain opacity-50 grayscale"
          alt="Ministério da Saúde"
          src={MINISTRY_LOGO_URL}
          width={170}
          height={34}
        />
      </main>
    </div>
  )
}
