import { AlertCircle, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getApiErrorMessage } from "@/services/api"

type ErrorAlertProps = {
  error: unknown
  /** Quando informado, exibe o botão "Tentar novamente". */
  onRetry?: () => void
  isRetrying?: boolean
}

export function ErrorAlert({ error, onRetry, isRetrying }: ErrorAlertProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-danger-soft px-4 py-3 text-sm text-destructive"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <span>{getApiErrorMessage(error)}</span>
      </div>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-foreground"
          onClick={onRetry}
          disabled={isRetrying}
        >
          <RotateCw data-icon="inline-start" />
          Tentar novamente
        </Button>
      ) : null}
    </div>
  )
}
