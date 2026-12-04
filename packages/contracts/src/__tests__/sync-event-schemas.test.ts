import { describe, expect, it } from "vitest"
import { SYNC_BATCH_SIZE } from "../sync/sync-constants"
import { SYNC_EVENT_TYPE } from "../sync/sync-enums"
import { syncEventSchema } from "../sync/sync-event-schemas"
import { syncRequestSchema } from "../sync/sync-schemas"

const VOID = {
  type: SYNC_EVENT_TYPE.orderVoided,
  id: "019aa313-5d40-7000-8000-000000000003",
  deviceId: "device-a",
  orderId: "019aa313-5d40-7000-8000-000000000001",
  reason: "Cliente canceló",
  voidedAt: Date.parse("2026-11-20T21:20:00.000Z"),
  payloadHash: "a".repeat(64),
}

describe("syncEventSchema", () => {
  it("parses an event by its type without changing it", () => {
    expect(syncEventSchema.parse(VOID)).toEqual(VOID)
  })

  it.each([
    ["a non-v7 id", { id: "6f1c2a8e-3b1d-4c5e-9f00-1a2b3c4d5e6f" }],
    ["a blank void reason", { reason: "   " }],
    ["an unknown type", { type: "OrderEdited" }],
    ["an uppercase hash", { payloadHash: "A".repeat(64) }],
  ])("rejects %s", (_case, overrides) => {
    expect(syncEventSchema.safeParse({ ...VOID, ...overrides }).success).toBe(false)
  })
})

describe("syncRequestSchema", () => {
  it(`allows at most ${SYNC_BATCH_SIZE} events`, () => {
    const events = (size: number) => Array.from({ length: size }, () => VOID)

    expect(syncRequestSchema.safeParse({ events: events(SYNC_BATCH_SIZE) }).success).toBe(true)
    expect(syncRequestSchema.safeParse({ events: events(SYNC_BATCH_SIZE + 1) }).success).toBe(false)
  })
})
