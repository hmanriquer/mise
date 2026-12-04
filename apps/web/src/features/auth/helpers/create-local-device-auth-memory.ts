import { z } from "zod"
import type { OwnerProfile } from "../types/auth-gateway"
import type { DeviceAuthMemory } from "../types/device-auth-memory"

const STORAGE_KEYS = {
  signedInOwner: "mise.auth.signed-in-owner",
  localPasskey: "mise.auth.local-passkey",
  localPasskeyId: "mise.auth.local-passkey-id",
  passkeyPromptDismissed: "mise.auth.passkey-prompt-dismissed",
} as const

const PRESENT_FLAG = "1"

const ownerProfileSchema = z.object({ name: z.string(), email: z.string() })

function parseOwner(raw: string | null): OwnerProfile | null {
  if (raw === null) {
    return null
  }
  try {
    return ownerProfileSchema.safeParse(JSON.parse(raw)).data ?? null
  } catch {
    return null
  }
}

// Holds no credential material: the owner's name and email, two flags and the id (not the key)
// of the passkey added on this device.
export function createLocalDeviceAuthMemory(storage: Storage): DeviceAuthMemory {
  const hasFlag = (key: string) => storage.getItem(key) === PRESENT_FLAG
  const setFlag = (key: string) => storage.setItem(key, PRESENT_FLAG)

  return {
    readSignedInOwner: () => parseOwner(storage.getItem(STORAGE_KEYS.signedInOwner)),
    rememberSignedInOwner: (owner) =>
      storage.setItem(STORAGE_KEYS.signedInOwner, JSON.stringify(ownerProfileSchema.parse(owner))),
    forgetSignedInOwner: () => storage.removeItem(STORAGE_KEYS.signedInOwner),
    hasLocalPasskey: () => hasFlag(STORAGE_KEYS.localPasskey),
    rememberLocalPasskey: () => setFlag(STORAGE_KEYS.localPasskey),
    localPasskeyId: () => storage.getItem(STORAGE_KEYS.localPasskeyId),
    rememberLocalPasskeyId: (passkeyId) => {
      setFlag(STORAGE_KEYS.localPasskey)
      storage.setItem(STORAGE_KEYS.localPasskeyId, passkeyId)
    },
    forgetLocalPasskey: () => {
      storage.removeItem(STORAGE_KEYS.localPasskey)
      storage.removeItem(STORAGE_KEYS.localPasskeyId)
    },
    isPasskeyPromptDismissed: () => hasFlag(STORAGE_KEYS.passkeyPromptDismissed),
    dismissPasskeyPrompt: () => setFlag(STORAGE_KEYS.passkeyPromptDismissed),
    resetPasskeyPrompt: () => storage.removeItem(STORAGE_KEYS.passkeyPromptDismissed),
  }
}
