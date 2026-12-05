import type { ReactNode } from "react"

// Auth-owned pieces (account menu, session banner) are slotted in, so shared never imports a feature.
export interface AppShellProps {
  account: ReactNode
  banner?: ReactNode
  children: ReactNode
}
