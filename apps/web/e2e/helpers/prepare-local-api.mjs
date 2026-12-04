// Runs before the E2E build: the Cloudflare Vite plugin copies apps/api/.dev.vars into the
// build output, so the file must exist first, and the local D1 needs the current schema.
import { execFileSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const DEV_VARS_PATH = fileURLToPath(new URL("../../../api/.dev.vars", import.meta.url))
const DEV_VARS_EXAMPLE_PATH = fileURLToPath(
  new URL("../../../api/.dev.vars.example", import.meta.url),
)
const SECRET_BYTES = 32
const SECRET_ENCODING = "base64"
const EMPTY_ASSIGNMENT_PATTERN = /^([A-Z][A-Z0-9_]*)=$/
const MIGRATE_COMMAND = ["--filter", "api", "exec", "wrangler", "d1", "migrations", "apply"]
const MIGRATE_ARGUMENTS = ["mise", "--local"]

function fillEmptySecrets(exampleText) {
  return exampleText
    .split("\n")
    .map((line) => {
      const match = EMPTY_ASSIGNMENT_PATTERN.exec(line)
      return match ? `${match[1]}=${randomBytes(SECRET_BYTES).toString(SECRET_ENCODING)}` : line
    })
    .join("\n")
}

// An existing .dev.vars is the developer's own and is never overwritten.
if (!existsSync(DEV_VARS_PATH)) {
  writeFileSync(DEV_VARS_PATH, fillEmptySecrets(readFileSync(DEV_VARS_EXAMPLE_PATH, "utf8")))
}

execFileSync("pnpm", [...MIGRATE_COMMAND, ...MIGRATE_ARGUMENTS], { stdio: "inherit" })
