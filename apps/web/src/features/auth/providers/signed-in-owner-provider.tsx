import { createContext, useContext } from "react"
import type { OwnerProfile } from "../types/auth-gateway"

const SignedInOwnerContext = createContext<OwnerProfile | null>(null)

export const SignedInOwnerProvider = SignedInOwnerContext

// The owner the shell opened for, online or from this device's memory when offline.
export function useSignedInOwner(): OwnerProfile {
  const owner = useContext(SignedInOwnerContext)
  if (owner === null) {
    throw new Error("useSignedInOwner must be used inside the authenticated layout")
  }
  return owner
}
