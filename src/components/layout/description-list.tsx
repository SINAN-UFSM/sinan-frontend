import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type DescriptionListProps = {
  items: { label: string; value: ReactNode }[]
  className?: string
}

export function DescriptionList({ items, className }: DescriptionListProps) {
  return (
    <dl className={cn("grid gap-3 text-sm", className)}>
      {items.map((item) => (
        <div className="grid gap-1" key={item.label}>
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="font-medium">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
