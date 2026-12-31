"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useAuth } from "@/hooks/use-auth"
import { ROUTES } from "@/lib/constants"
import { getStoredUser } from "@/lib/session"

type UnsavedChangesContextValue = {
  /** Informa se a página aberta tem alterações. Use `useUnsavedChanges`. */
  setHasChanges: (hasChanges: boolean) => void
  setIsSaving: (isSaving: boolean) => void
  /** A página com alterações foi fechada. */
  releasePage: () => void
  /** Sai da página com `leave`, depois de confirmar se houver alterações. */
  requestLeave: (leave: () => void) => void
  /**
   * Assume a navegação de um link quando ela precisa de confirmação ou de
   * limpeza do histórico. Devolve `false` se o link pode seguir normalmente.
   */
  interceptLink: (href: string) => boolean
}

const UnsavedChangesContext =
  React.createContext<UnsavedChangesContextValue | null>(null)

/** Se há, no histórico, uma página do sistema antes da atual. */
function canGoBack() {
  const { navigation } = window as { navigation?: { canGoBack: boolean } }

  // Sem a Navigation API, conta as entradas: a da página e a repetida são duas.
  return navigation?.canGoBack ?? window.history.length > 2
}

export function UnsavedChangesProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user } = useAuth()
  const userId = user?.id
  const [hasChanges, setHasChangesState] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  // Também em refs: os eventos do navegador chegam antes da próxima renderização.
  const hasChangesRef = React.useRef(false)
  const leaveRef = React.useRef<(() => void) | null>(null)
  const focusedElementRef = React.useRef<Element | null>(null)
  // Entrada repetida da página no histórico: é ela que o botão Voltar consome.
  const guardEntryRef = React.useRef<{ state: unknown; url: string } | null>(
    null
  )

  const setHasChanges = React.useCallback((nextHasChanges: boolean) => {
    hasChangesRef.current = nextHasChanges
    setHasChangesState(nextHasChanges)
  }, [])

  const askToLeave = React.useCallback((leave: () => void) => {
    if (!leaveRef.current) {
      focusedElementRef.current = document.activeElement
    }

    leaveRef.current = leave
    setIsDialogOpen(true)
  }, [])

  const requestLeave = React.useCallback(
    (leave: () => void) => {
      if (hasChangesRef.current) {
        askToLeave(leave)
      } else {
        leave()
      }
    },
    [askToLeave]
  )

  const interceptLink = React.useCallback(
    (href: string) => {
      if (!hasChangesRef.current && !guardEntryRef.current) {
        return false
      }

      // Troca a entrada repetida pelo destino, para o Voltar não passar por ela.
      requestLeave(() => router.replace(href))
      return true
    },
    [requestLeave, router]
  )

  React.useEffect(() => {
    if (!hasChanges) {
      return
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      // A sessão acabou ou mudou de conta: a página não pode continuar aberta.
      if (hasChangesRef.current && getStoredUser()?.id === userId) {
        event.preventDefault()
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [hasChanges, userId])

  React.useEffect(() => {
    if (!hasChanges || guardEntryRef.current) {
      return
    }

    // O estado do Next vai junto, então o roteador não reage a esta entrada.
    guardEntryRef.current = {
      state: window.history.state,
      url: window.location.href,
    }
    window.history.pushState(window.history.state, "", window.location.href)
  }, [hasChanges])

  React.useEffect(() => {
    function handlePopState(event: PopStateEvent) {
      const guardEntry = guardEntryRef.current

      if (!guardEntry) {
        return
      }

      const isSamePage = window.location.href === guardEntry.url

      if (!hasChangesRef.current) {
        guardEntryRef.current = null

        // Voltou só da entrada repetida: completa a volta que a pessoa pediu.
        if (isSamePage && canGoBack()) {
          event.stopImmediatePropagation()
          window.history.back()
        }

        return
      }

      // Sem isto, o Next trocaria de página e a ficha seria descartada.
      event.stopImmediatePropagation()

      const hasPreviousPage = !isSamePage || canGoBack()

      window.history.pushState(guardEntry.state, "", guardEntry.url)
      askToLeave(() => {
        guardEntryRef.current = null

        if (hasPreviousPage) {
          window.history.go(isSamePage ? -2 : -1)
        } else {
          router.replace(ROUTES.notifications)
        }
      })
    }

    // Na fase de captura, para rodar antes do ouvinte do Next.
    window.addEventListener("popstate", handlePopState, { capture: true })

    return () =>
      window.removeEventListener("popstate", handlePopState, { capture: true })
  }, [askToLeave, router])

  const releasePage = React.useCallback(() => {
    guardEntryRef.current = null
    leaveRef.current = null
    setHasChanges(false)
    setIsSaving(false)
    // O salvamento pode terminar e trocar de página com a pergunta aberta.
    setIsDialogOpen(false)
  }, [setHasChanges])

  function handleOpenChange(isOpen: boolean) {
    setIsDialogOpen(isOpen)

    if (!isOpen) {
      leaveRef.current = null
    }
  }

  function handleDiscard() {
    // Só na ref, e já: sair pode disparar os eventos tratados acima.
    hasChangesRef.current = false
    leaveRef.current?.()
  }

  function restoreFocus(event: Event) {
    const element = focusedElementRef.current

    focusedElementRef.current = null

    if (element instanceof HTMLElement && element.isConnected) {
      event.preventDefault()
      element.focus()
    }
  }

  const value = React.useMemo(
    () => ({
      setHasChanges,
      setIsSaving,
      releasePage,
      requestLeave,
      interceptLink,
    }),
    [interceptLink, releasePage, requestLeave, setHasChanges]
  )

  return (
    <UnsavedChangesContext.Provider value={value}>
      {children}
      <AlertDialog open={isDialogOpen} onOpenChange={handleOpenChange}>
        <AlertDialogContent onCloseAutoFocus={restoreFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isSaving
                ? "Sair antes de terminar de salvar?"
                : "Descartar o que foi preenchido?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isSaving
                ? "Os dados desta página estão sendo salvos. Se você sair agora, confira depois se o registro foi criado."
                : "Os dados desta página ainda não foram salvos e serão perdidos."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {isSaving ? "Continuar nesta página" : "Continuar preenchendo"}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDiscard}
            >
              {isSaving ? "Sair mesmo assim" : "Descartar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </UnsavedChangesContext.Provider>
  )
}

export function useLeaveGuard() {
  const context = React.useContext(UnsavedChangesContext)

  if (!context) {
    throw new Error(
      "useLeaveGuard must be used within <UnsavedChangesProvider>"
    )
  }

  return context
}

/** Pede confirmação antes de sair da página enquanto `hasChanges` for verdadeiro. */
export function useUnsavedChanges(hasChanges: boolean, isSaving: boolean) {
  const { setHasChanges, setIsSaving, releasePage } = useLeaveGuard()

  React.useEffect(() => {
    setHasChanges(hasChanges)
  }, [hasChanges, setHasChanges])

  React.useEffect(() => {
    setIsSaving(isSaving)
  }, [isSaving, setIsSaving])

  React.useEffect(() => releasePage, [releasePage])
}
