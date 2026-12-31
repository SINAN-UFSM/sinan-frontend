import { RotateCw } from "lucide-react"

import { Alert } from "@/components/feedback/alert"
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
    <Alert
      action={
        onRetry ? (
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
        ) : null
      }
    >
      {getApiErrorMessage(error)}
    </Alert>
  )
}
