import { OWNER_PASSWORD_MAX_LENGTH, OWNER_PASSWORD_MIN_LENGTH } from "@workspace/contracts"
import { z } from "zod"
import { SECURITY_COPY } from "../constants/security-copy"

const COPY = SECURITY_COPY.password
const MIN_CURRENT_PASSWORD_LENGTH = 1

const newPasswordSchema = z
  .string()
  .min(OWNER_PASSWORD_MIN_LENGTH, { error: COPY.tooShort })
  .max(OWNER_PASSWORD_MAX_LENGTH, { error: COPY.tooLong })

// The Seguridad form: the current password, and the new one typed twice.
export const passwordChangeFormSchema = z
  .object({
    currentPassword: z
      .string()
      .min(MIN_CURRENT_PASSWORD_LENGTH, { error: COPY.missingCurrent })
      .max(OWNER_PASSWORD_MAX_LENGTH, { error: COPY.tooLong }),
    newPassword: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((form) => form.confirmPassword === form.newPassword, {
    error: COPY.mismatch,
    path: ["confirmPassword"],
  })

export type PasswordChangeForm = z.infer<typeof passwordChangeFormSchema>

export type PasswordChange = Pick<PasswordChangeForm, "currentPassword" | "newPassword">
