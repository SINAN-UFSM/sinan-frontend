import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

type TablePaginationProps = {
  page: number
  totalPages: number
  total: number
  onPageChange: (page: number) => void
  disabled?: boolean
}

export function TablePagination({
  page,
  totalPages,
  total,
  onPageChange,
  disabled,
}: TablePaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3"
      aria-label="Paginação"
    >
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Página {page} de {totalPages} ({total} registros)
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
        >
          <ChevronLeft data-icon="inline-start" />
          Anterior
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
        >
          Próxima
          <ChevronRight data-icon="inline-end" />
        </Button>
      </div>
    </nav>
  )
}
