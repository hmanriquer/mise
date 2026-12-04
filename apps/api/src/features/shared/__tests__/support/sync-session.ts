import { env } from "cloudflare:workers"
import type { SyncResponse } from "@workspace/contracts"
import { createOwnerClient, type OwnerClient } from "../../../shared/__tests__/support/owner-client"
import { seedMenu } from "../../../shared/__tests__/support/seed-menu"

export const SYNC_URL = "/api/v1/sync"
export const DEVICES_URL = "/api/v1/devices"
export const CURRENT_DEVICE_URL = "/api/v1/devices/me"

const COUNTED_TABLES = ["order", "order_item", "order_void", "expense", "audit_log"] as const
type CountedTable = (typeof COUNTED_TABLES)[number]

// A signed-in owner, the real menu and one registered device: where every sync test starts.
export async function startSyncSession(label = "Mostrador") {
  await seedMenu()
  const client = createOwnerClient()
  await client.bootstrap()
  const device = await registerDevice(client, label)
  return { client, deviceId: device.id, deviceCode: device.code }
}

export async function registerDevice(client: OwnerClient, label: string) {
  const response = await client.request(DEVICES_URL, { body: { label } })
  return (await response.json()) as { id: string; code: string }
}

export function postSync(client: OwnerClient, events: unknown[]): Promise<Response> {
  return client.request(SYNC_URL, { body: { events } })
}

export async function syncResults(client: OwnerClient, events: unknown[]) {
  const response = await postSync(client, events)
  return ((await response.json()) as SyncResponse).results
}

export async function revokeDevice(deviceId: string): Promise<void> {
  await env.DB.prepare("UPDATE device SET revoked_at = ? WHERE id = ?")
    .bind(Date.now(), deviceId)
    .run()
}

export async function rowCounts(): Promise<Record<CountedTable, number>> {
  const results = await env.DB.batch(
    COUNTED_TABLES.map((table) => env.DB.prepare(`SELECT count(*) AS rows FROM "${table}"`)),
  )
  const counts = results.map((result) => (result.results[0] as { rows: number }).rows)
  return Object.fromEntries(COUNTED_TABLES.map((table, index) => [table, counts[index]])) as Record<
    CountedTable,
    number
  >
}

export async function storedOrder(id: string) {
  return env.DB.prepare(
    'SELECT folio, flags, voided_at, void_reason, received_at FROM "order" WHERE id = ?',
  )
    .bind(id)
    .first<{
      folio: string
      flags: string
      voided_at: number | null
      void_reason: string | null
      received_at: number
    }>()
}
