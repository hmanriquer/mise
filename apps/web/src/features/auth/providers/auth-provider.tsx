import { createContext, type ReactNode, useContext } from "react"
import type { AuthGateway } from "../types/auth-gateway"
import type { DeviceAuthMemory } from "../types/device-auth-memory"

export interface AuthDependencies {
  gateway: AuthGateway
  memory: DeviceAuthMemory
}

const AuthContext = createContext<AuthDependencies | null>(null)

export function AuthProvider({
  value,
  children,
}: {
  value: AuthDependencies
  children: ReactNode
}) {
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuthDependencies(): AuthDependencies {
  const dependencies = useContext(AuthContext)
  if (dependencies === null) {
    throw new Error("useAuthDependencies must be used inside AuthProvider")
  }
  return dependencies
}
