import { OWNER_PASSWORD_MIN_LENGTH } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { createTestDeviceAuthMemory } from "@/test/fakes"
import { SECURITY_COPY } from "../constants/security-copy"
import { describePasskeyKind, passkeyNameOf } from "../helpers/passkey-labels"
import { passwordChangeFormSchema } from "../types/password-change"

const WINDOWS_HELLO_AAGUID = "08987058-cadc-4b81-b6e1-30de50dcbe96"
const GOOGLE_PASSWORD_MANAGER_AAGUID = "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4"
const NO_AAGUID = "00000000-0000-0000-0000-000000000000"

describe("passkey labels", () => {
  it("names a passkey, or says it has no name", () => {
    expect(passkeyNameOf({ name: "Mostrador" })).toBe("Mostrador")
    expect(passkeyNameOf({ name: null })).toBe(SECURITY_COPY.passkeys.unnamed)
  })

  it("tells the kind from the authenticator model", () => {
    expect(describePasskeyKind(WINDOWS_HELLO_AAGUID.toUpperCase())).toBe(
      SECURITY_COPY.kinds.windowsHello,
    )
    expect(describePasskeyKind(GOOGLE_PASSWORD_MANAGER_AAGUID)).toBe(SECURITY_COPY.kinds.android)
    expect(describePasskeyKind(NO_AAGUID)).toBe(SECURITY_COPY.kinds.other)
    expect(describePasskeyKind(null)).toBe(SECURITY_COPY.kinds.other)
  })
})

describe("passwordChangeFormSchema", () => {
  const longEnough = "x".repeat(OWNER_PASSWORD_MIN_LENGTH)

  it("accepts a long enough new password typed twice", () => {
    const form = { currentPassword: "vieja", newPassword: longEnough, confirmPassword: longEnough }

    expect(passwordChangeFormSchema.safeParse(form).success).toBe(true)
  })

  it("rejects a short new password and a confirmation that does not match", () => {
    const short = "x".repeat(OWNER_PASSWORD_MIN_LENGTH - 1)
    const tooShort = { currentPassword: "vieja", newPassword: short, confirmPassword: short }
    const mismatch = {
      currentPassword: "vieja",
      newPassword: longEnough,
      confirmPassword: `${longEnough}!`,
    }

    expect(passwordChangeFormSchema.safeParse(tooShort).error?.issues[0]?.message).toBe(
      SECURITY_COPY.password.tooShort,
    )
    expect(passwordChangeFormSchema.safeParse(mismatch).error?.issues[0]?.path).toEqual([
      "confirmPassword",
    ])
  })
})

describe("local passkey id", () => {
  it("remembers the passkey added here and forgets it with its flag", () => {
    const memory = createTestDeviceAuthMemory()

    memory.rememberLocalPasskeyId("pk-1")
    expect(memory.localPasskeyId()).toBe("pk-1")
    expect(memory.hasLocalPasskey()).toBe(true)

    memory.forgetLocalPasskey()
    expect(memory.localPasskeyId()).toBeNull()
    expect(memory.hasLocalPasskey()).toBe(false)
  })
})
