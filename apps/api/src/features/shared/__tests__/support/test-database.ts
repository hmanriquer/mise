import { env } from "cloudflare:workers"
import { createDatabase } from "@workspace/db"

export function testDatabase() {
  return createDatabase(env.DB)
}
