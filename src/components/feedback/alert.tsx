import type { ReactNode } from "react"
import { AlertCircle } from "lucide-react"

import { cn } from "@/lib/utils"

type AlertProps = {
  children: ReactNode
  /** Botão exibido ao lado da mensagem. */
  action?: ReactNode
  className?: string
}

/** Aviso de erro, anunciado por leitores de tela quando aparece. */
export function Alert({ children, action, className }: AlertProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-danger-soft px-4 py-3 text-sm text-destructive",
        className
      )}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <span>{children}</span>
      </div>
      {action}
    </div>
  )
}
