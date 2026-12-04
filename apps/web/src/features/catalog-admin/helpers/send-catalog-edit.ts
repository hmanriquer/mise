import type { KyInstance } from "ky"
import type { z } from "zod"
import { HTTP_STATUS } from "@/features/shared"
import { EDIT_OUTCOME, type EditResult } from "../types/edit-result"

export const EDIT_METHOD = {
  post: "post",
  put: "put",
  patch: "patch",
} as const

type EditMethod = (typeof EDIT_METHOD)[keyof typeof EDIT_METHOD]

interface CatalogEditRequest<Schema extends z.ZodType> {
  method: EditMethod
  path: string
  body: unknown
  response: Schema
}

// A 409 is an expected answer (someone saved first), not a failure: the caller reloads.
// Any other error status still throws.
export async function sendCatalogEdit<Schema extends z.ZodType>(
  api: KyInstance,
  { method, path, body, response: schema }: CatalogEditRequest<Schema>,
): Promise<EditResult<z.infer<Schema>>> {
  const response = await api(path, {
    method,
    json: body,
    throwHttpErrors: (status) => status !== HTTP_STATUS.conflict,
  })
  if (response.status === HTTP_STATUS.conflict) {
    return { outcome: EDIT_OUTCOME.conflict }
  }
  return { outcome: EDIT_OUTCOME.saved, value: schema.parse(await response.json()) }
}
