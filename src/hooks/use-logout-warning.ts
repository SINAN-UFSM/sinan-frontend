import { useSyncExternalStore } from "react"

import {
  dismissLogoutWarning,
  hasLogoutWarning,
  subscribeToLogoutWarning,
} from "@/services/session-revocation"

export function useLogoutWarning() {
  const isVisible = useSyncExternalStore(
    subscribeToLogoutWarning,
    hasLogoutWarning,
    () => false
  )

  return { isVisible, dismiss: dismissLogoutWarning }
}
