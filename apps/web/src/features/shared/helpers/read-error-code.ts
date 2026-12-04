import { z } from "zod"

const errorBodySchema = z.object({ error: z.string() })

// The `{ error: "<code>" }` body Mise's API answers with; null for any other body.
export async function readErrorCode(response: Response): Promise<string | null> {
  const body: unknown = await response.json().catch(() => null)
  return errorBodySchema.safeParse(body).data?.error ?? null
}
