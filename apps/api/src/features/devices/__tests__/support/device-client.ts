import { env } from "cloudflare:workers"
import {
  computePayloadHash,
  createUuidV7,
  EXPENSE_CATEGORY,
  type ExpenseCreatedEvent,
  SYNC_EVENT_TYPE,
  toBusinessDate,
} from "@workspace/contracts"
import { createOwnerClient, type OwnerClient } from "../../../shared/__tests__/support/owner-client"

export const DEVICES_URL = "/api/v1/devices"
const SYNC_URL = "/api/v1/sync"
const EXPENSE_CENTS = 25000

export async function signedInOwner(): Promise<OwnerClient> {
  const owner = createOwnerClient()
  await owner.bootstrap()
  return owner
}

export async function register(owner: OwnerClient, label: string) {
  const response = await owner.request(DEVICES_URL, { body: { label } })
  return (await response.json()) as { id: string; code: string }
}

export function rename(owner: OwnerClient, deviceId: string, label: string) {
  return owner.request(`${DEVICES_URL}/${deviceId}`, { method: "PATCH", body: { label } })
}

export function revoke(owner: OwnerClient, deviceId: string) {
  return owner.request(`${DEVICES_URL}/${deviceId}/revoke`, { method: "POST" })
}

// An expense needs no menu, so it is the lightest event a device can sync.
export async function syncOneExpense(owner: OwnerClient, deviceId: string) {
  const spentAt = Date.now()
  const event: Omit<ExpenseCreatedEvent, "payloadHash"> = {
    type: SYNC_EVENT_TYPE.expenseCreated,
    id: createUuidV7(spentAt),
    deviceId,
    category: EXPENSE_CATEGORY.supplies,
    amountCents: EXPENSE_CENTS,
    description: "Salchichas",
    supplier: null,
    spentAt,
    businessDate: toBusinessDate(spentAt),
  }
  const payloadHash = await computePayloadHash(event)
  return owner.request(SYNC_URL, { body: { events: [{ ...event, payloadHash }] } })
}

export async function expenseCount(): Promise<number> {
  const row = await env.DB.prepare("SELECT count(*) AS total FROM expense").first<{
    total: number
  }>()
  return row?.total ?? 0
}
