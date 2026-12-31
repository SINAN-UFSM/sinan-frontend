"use client"

import type { CSSProperties } from "react"
import { useState } from "react"
import Image from "next/image"
import { Eye, EyeOff, X } from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Alert } from "@/components/feedback/alert"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import { useLogoutWarning } from "@/hooks/use-logout-warning"
import { USE_MOCKS } from "@/lib/constants"
import { getPostLoginPath } from "@/lib/routes"
import { cn } from "@/lib/utils"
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

const inputClassName =
  "h-auto rounded-xl border-border bg-background px-4 py-3 text-sm focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/10"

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
          <Alert
            className="mb-6 flex-nowrap items-start"
            action={
              <Button
                className="-m-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Fechar aviso"
                onClick={logoutWarning.dismiss}
              >
                <X className="size-4" />
              </Button>
            }
          >
            Você saiu do sistema neste navegador, mas não foi possível confirmar
            o encerramento da sessão no servidor. Ela pode continuar ativa por
            algum tempo.
          </Alert>
        ) : null}

        <section
          className="rounded-3xl border border-border bg-card p-6 sm:p-8"
          style={cardStyle}
        >
          <Form {...form}>
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit(handleSubmit)}
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail institucional</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={inputClassName}
                        placeholder="nome@instituicao.gov.br"
                        type="email"
                        required
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          {...field}
                          className={cn(inputClassName, "pr-11")}
                          placeholder="Digite sua senha"
                          type={showPassword ? "text" : "password"}
                          required
                        />
                      </FormControl>
                      <button
                        className="absolute inset-y-0 right-0 flex items-center rounded-xl px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Ocultar senha" : "Mostrar senha"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="size-4.5" />
                        ) : (
                          <Eye className="size-4.5" />
                        )}
                      </button>
                    </div>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {errorMessage ? <Alert>{errorMessage}</Alert> : null}

              <Button
                className="h-auto w-full rounded-xl px-4 py-3 font-semibold hover:bg-brand-hover disabled:opacity-70"
                type="submit"
                disabled={isLoading || form.formState.isSubmitting}
              >
                {isLoading || form.formState.isSubmitting
                  ? "Autenticando..."
                  : "Entrar"}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Ainda não tem acesso? Solicite seu cadastro a um administrador.
              </p>
            </form>
          </Form>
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
