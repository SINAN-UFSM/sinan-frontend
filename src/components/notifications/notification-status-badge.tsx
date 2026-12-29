import { Badge } from "@/components/ui/badge"
import { getNotificationStatusLabel } from "@/lib/notification-types"
import type { NotificationStatus } from "@/types/notification"

const statusVariants: Record<
  NotificationStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  pending: "outline",
  in_review: "default",
  resolved: "secondary",
}

export function NotificationStatusBadge({
  status,
}: {
  status: NotificationStatus
}) {
  return (
    <Badge variant={statusVariants[status]}>
      {getNotificationStatusLabel(status)}
    </Badge>
  )
}
