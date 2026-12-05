import { createUuidV7 } from "@workspace/contracts"
import type { IdGenerator } from "../types/drafts"

export const uuidV7Generator: IdGenerator = { next: (epochMs) => createUuidV7(epochMs) }
