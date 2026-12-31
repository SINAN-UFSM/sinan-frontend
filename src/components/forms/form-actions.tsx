import Link from "next/link"
import { Save } from "lucide-react"

import { Button } from "@/components/ui/button"

type FormActionsProps = {
  isSubmitting?: boolean
  /** Quando informado, exibe o botão "Cancelar". */
  cancelHref?: string
}

export function FormActions({ isSubmitting, cancelHref }: FormActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={isSubmitting}>
        <Save data-icon="inline-start" />
        {isSubmitting ? "Salvando..." : "Salvar"}
      </Button>
      {cancelHref ? (
        <Button variant="outline" asChild>
          <Link href={cancelHref}>Cancelar</Link>
        </Button>
      ) : null}
    </div>
  )
}
