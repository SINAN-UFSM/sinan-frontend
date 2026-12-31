"use client"

import * as React from "react"
import { useMutation } from "@tanstack/react-query"
import { Ban } from "lucide-react"

import { ErrorAlert } from "@/components/feedback/error-alert"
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
import { Button } from "@/components/ui/button"

type DeactivateButtonProps = {
  title: string
  /** Consequências da desativação. */
  description: string
  onConfirm: () => Promise<void>
}

/** Botão que desativa um cadastro depois de pedir confirmação. */
export function DeactivateButton({
  title,
  description,
  onConfirm,
}: DeactivateButtonProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const confirmation = useMutation({
    mutationFn: onConfirm,
    onSuccess: () => setIsOpen(false),
  })

  function handleOpenChange(nextIsOpen: boolean) {
    // Durante o envio, a pergunta fica aberta para mostrar o resultado.
    if (!confirmation.isPending) {
      setIsOpen(nextIsOpen)
    }
  }

  function handleOpen() {
    // Descarta o erro da tentativa anterior.
    confirmation.reset()
    setIsOpen(true)
  }

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        variant="destructive"
        onClick={handleOpen}
      >
        <Ban data-icon="inline-start" />
        Desativar
      </Button>
      <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            buttonRef.current?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          {confirmation.isError ? (
            <ErrorAlert error={confirmation.error} />
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={confirmation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={confirmation.isPending}
              onClick={(event) => {
                // Sem isto, o diálogo fecharia antes da resposta da API.
                event.preventDefault()
                confirmation.mutate()
              }}
            >
              {confirmation.isPending ? "Desativando..." : "Desativar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
