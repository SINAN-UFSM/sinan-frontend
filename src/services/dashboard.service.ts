import { USE_MOCKS } from "@/lib/constants"
import { api } from "@/services/api"
import type { NotificationStatus } from "@/types/notification"

export type DashboardSummary = {
  totalNotifications: number
  pendingNotifications: number
  inReviewNotifications: number
  resolvedNotifications: number
  monthly: Array<{
    month: string
    notifications: number
    resolved: number
  }>
  byStatus: Array<{
    status: NotificationStatus
    total: number
  }>
}

const mockDashboardSummary: DashboardSummary = {
  totalNotifications: 84,
  pendingNotifications: 44,
  inReviewNotifications: 18,
  resolvedNotifications: 22,
  monthly: [
    { month: "Jan", notifications: 8, resolved: 3 },
    { month: "Fev", notifications: 11, resolved: 4 },
    { month: "Mar", notifications: 19, resolved: 8 },
    { month: "Abr", notifications: 24, resolved: 7 },
  ],
  byStatus: [
    { status: "pending", total: 44 },
    { status: "in_review", total: 18 },
    { status: "resolved", total: 22 },
  ],
}

export const dashboardService = {
  async summary() {
    if (USE_MOCKS) {
      return mockDashboardSummary
    }

    const response = await api.get<DashboardSummary>("/dashboard")
    return response.data
  },
}
