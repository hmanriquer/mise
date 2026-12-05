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
  // Known only when the passkey was added here (a passkey sign-in does not say which one).
  localPasskeyId(): string | null
  rememberLocalPasskeyId(passkeyId: string): void
  // The passkey added here was revoked: the next password sign-in offers a new one.
  forgetLocalPasskey(): void
  isPasskeyPromptDismissed(): boolean
  dismissPasskeyPrompt(): void
  resetPasskeyPrompt(): void
}
