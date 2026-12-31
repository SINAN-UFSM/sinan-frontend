import Link from "next/link"

import {
  getTimelineItemKey,
  type TimelineItem,
} from "@/features/notifications/timeline"
import { formatNotificationDate } from "@/lib/notification-types"

type TimelineProps = {
  items: TimelineItem[]
  emptyMessage: string
}

export function Timeline({ items, emptyMessage }: TimelineProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    )
  }

  return (
    <ol className="relative grid gap-4 before:absolute before:bottom-3 before:left-[5.25rem] before:top-3 before:w-px before:bg-border">
      {items.map((item) => (
        <li
          className="relative grid grid-cols-[4.5rem_1fr] gap-4 text-sm"
          key={getTimelineItemKey(item)}
        >
          <time className="pt-1 text-xs font-medium text-muted-foreground">
            {formatNotificationDate(item.date)}
          </time>
          <div className="rounded-xl border border-border bg-background px-4 py-3">
            <p className="font-medium text-foreground">{item.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {item.description}
            </p>
            {item.href ? (
              <Link
                className="mt-2 inline-flex text-xs font-medium text-brand transition-colors hover:text-brand-hover"
                href={item.href}
              >
                Abrir notificação
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
