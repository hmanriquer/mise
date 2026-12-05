import type { DateRange } from "@workspace/contracts"
import { createOwnerClient, type OwnerClient } from "../../../shared/__tests__/support/owner-client"
import { seedMenu } from "../../../shared/__tests__/support/seed-menu"
import { createExportFixtures } from "./export-fixtures"

export const ORDERS_CSV_URL = "/api/v1/exports/orders.csv"
export const EXPENSES_CSV_URL = "/api/v1/exports/expenses.csv"

export function rangeUrl(url: string, range: Partial<DateRange>): string {
  return `${url}?${new URLSearchParams(range)}`
}

// A signed-in owner, the real menu and one device to sell from.
export async function startExportSession() {
  await seedMenu()
  const owner: OwnerClient = createOwnerClient()
  await owner.bootstrap()
  return { owner, fixtures: await createExportFixtures() }
}

// Menu lines with the real counter prices.
export const COREANA_QUESO = {
  variantId: "banderilla-coreana-queso",
  productName: "Banderilla",
  variantLabel: "Coreana · Queso",
  unitPriceCents: 5500,
}

export const REFRESCO = {
  variantId: "refresco",
  productName: "Refresco",
  variantLabel: "Refresco",
  unitPriceCents: 3000,
}

export const PAPAS = {
  variantId: "papas-a-la-francesa",
  productName: "Papas a la francesa",
  variantLabel: "Papas a la francesa",
  unitPriceCents: 4500,
}
