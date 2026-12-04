import { OWNER_PASSWORD_MAX_LENGTH } from "@workspace/contracts"
import { z } from "zod"
import { AUTH_COPY } from "../constants/copy"

const MIN_PASSWORD_LENGTH = 1

export const passwordCredentialsSchema = z.object({
  email: z.email({ error: AUTH_COPY.password.invalidEmail }),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, { error: AUTH_COPY.password.missingPassword })
    .max(OWNER_PASSWORD_MAX_LENGTH),
})

export type PasswordCredentials = z.infer<typeof passwordCredentialsSchema>
