import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Grade de campos que alinha os controles da mesma linha mesmo quando os rótulos
 * têm alturas diferentes. Cada item ocupa duas linhas da grade, uma para o rótulo
 * e outra para o controle com as mensagens, e o `subgrid` as compartilha com os
 * vizinhos. Os campos podem ser filhos diretos ou estar dentro de uma `div`.
 */
export function FieldGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid items-start gap-4",
        "*:row-span-2 *:grid *:grid-cols-1 *:grid-rows-subgrid *:items-start *:gap-2",
        "**:data-[slot=form-item]:row-span-2 **:data-[slot=form-item]:grid-rows-subgrid",
        className
      )}
      {...props}
    />
  )
}
