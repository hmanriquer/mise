import { SECURITY_COPY } from "../constants/security-copy"
import type { PasskeySummary } from "../types/passkey-summary"

const KINDS = SECURITY_COPY.kinds

// Passkeys added outside Mise may have no name.
export function passkeyNameOf(passkey: Pick<PasskeySummary, "name">): string {
  return passkey.name ?? SECURITY_COPY.passkeys.unnamed
}

// Authenticator models (AAGUIDs) the owner's devices report, from the community list
// (passkeydeveloper/passkey-authenticator-aaguids). Unknown or all-zero ones read "Passkey".
const KIND_BY_AAGUID: Record<string, string> = {
  "08987058-cadc-4b81-b6e1-30de50dcbe96": KINDS.windowsHello,
  "9ddd1817-af5a-4672-a2b9-3e3dd95000a9": KINDS.windowsHello,
  "6028b017-b1d4-4c02-b4b3-afcdafc96bb2": KINDS.windowsHello,
  // Google Password Manager: on the Android tablet it unlocks with the screen lock.
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": KINDS.android,
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": KINDS.apple,
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": KINDS.apple,
}

// "Tipo" in the passkey table.
export function describePasskeyKind(aaguid: string | null): string {
  if (aaguid === null) {
    return KINDS.other
  }
  return KIND_BY_AAGUID[aaguid.trim().toLowerCase()] ?? KINDS.other
}
