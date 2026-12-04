import type { EnumValue } from "@workspace/contracts"
import { z } from "zod"

// `/login?password=1` opens the password fallback directly, as in the locked mocks.
export const PASSWORD_MODE_FLAG = 1

export const loginSearchSchema = z.object({
  password: z.literal(PASSWORD_MODE_FLAG).optional().catch(undefined),
})

export type LoginSearch = z.infer<typeof loginSearchSchema>

export const LOGIN_MODE = {
  passkey: "passkey",
  password: "password",
} as const

export type LoginMode = EnumValue<typeof LOGIN_MODE>

export function loginModeOf(search: LoginSearch): LoginMode {
  return search.password === PASSWORD_MODE_FLAG ? LOGIN_MODE.password : LOGIN_MODE.passkey
}
