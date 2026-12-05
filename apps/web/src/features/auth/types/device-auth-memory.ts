import type { OwnerProfile } from "./auth-gateway"

// What this device remembers about signing in. Local storage for now; the Dexie layer (#9)
// can take it over behind the same interface.
export interface DeviceAuthMemory {
  // The owner last signed in here; null once they sign out. Lets the shell open offline.
  readSignedInOwner(): OwnerProfile | null
  rememberSignedInOwner(owner: OwnerProfile): void
  forgetSignedInOwner(): void
  hasLocalPasskey(): boolean
  rememberLocalPasskey(): void
  isPasskeyPromptDismissed(): boolean
  dismissPasskeyPrompt(): void
  resetPasskeyPrompt(): void
}
