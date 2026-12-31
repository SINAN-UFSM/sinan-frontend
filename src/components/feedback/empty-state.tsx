import type { ReactNode } from "react"

/** Caixa exibida no lugar de uma lista sem itens. */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
      {children}
    </div>
  )
}
