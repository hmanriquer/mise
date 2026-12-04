import { z } from "zod"

// One row of Better Auth's passkey list, as Ajustes shows it. No key material.
export const passkeySummarySchema = z.object({
  id: z.string().min(1),
  name: z
    .string()
    .nullish()
    .transform((name) => name ?? null),
  // The authenticator model, when the platform reports one (Windows Hello, Google…).
  aaguid: z
    .string()
    .nullish()
    .transform((aaguid) => aaguid ?? null),
  createdAt: z.coerce.date().transform((date) => date.getTime()),
})

export type PasskeySummary = z.infer<typeof passkeySummarySchema>

export const passkeyListSchema = z.array(passkeySummarySchema)
