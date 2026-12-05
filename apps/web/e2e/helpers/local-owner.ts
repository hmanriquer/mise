import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const DEV_VARS_PATH = fileURLToPath(new URL("../../../api/.dev.vars", import.meta.url))
const BOOTSTRAP_TOKEN_VARIABLE = "OWNER_BOOTSTRAP_TOKEN"
const ASSIGNMENT_SEPARATOR = "="

// The signed-in owner's cookies and device memory, built once by the setup project.
export const OWNER_STATE_PATH = fileURLToPath(new URL("../.auth/owner.json", import.meta.url))

// A local-only test owner. A local D1 that already has a different owner can point the suite at
// it through E2E_OWNER_NAME, E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD.
export const E2E_OWNER = {
  name: process.env.E2E_OWNER_NAME ?? "Dueña de Prueba",
  email: process.env.E2E_OWNER_EMAIL ?? "duena@mise.test",
  password: process.env.E2E_OWNER_PASSWORD ?? "solo-para-pruebas-locales",
} as const

export function readBootstrapToken(): string {
  const line = readFileSync(DEV_VARS_PATH, "utf8")
    .split("\n")
    .find((candidate) => candidate.startsWith(`${BOOTSTRAP_TOKEN_VARIABLE}${ASSIGNMENT_SEPARATOR}`))
  return line?.slice(BOOTSTRAP_TOKEN_VARIABLE.length + ASSIGNMENT_SEPARATOR.length).trim() ?? ""
}
