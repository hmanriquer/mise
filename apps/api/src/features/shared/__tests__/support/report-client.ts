import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  REPORT_SUMMARY_PATH,
  type ReportPeriod,
  type ReportSummary,
  reportSummarySchema,
} from "@workspace/contracts"
import { expect } from "vitest"
import { createOwnerClient, type OwnerClient } from "../../../shared/__tests__/support/owner-client"

export const SUMMARY_URL = `${API_PATH_PREFIX}${API_VERSION_PREFIX}${REPORT_SUMMARY_PATH}`

export async function signedInOwner(): Promise<OwnerClient> {
  const owner = createOwnerClient()
  await owner.bootstrap()
  return owner
}

export function summaryUrl(period: string, date: string): string {
  return `${SUMMARY_URL}?${new URLSearchParams({ period, date })}`
}

// Every response must satisfy the contract the web app parses it with.
export async function fetchSummary(
  owner: OwnerClient,
  period: ReportPeriod,
  date: string,
): Promise<ReportSummary> {
  const response = await owner.request(summaryUrl(period, date))
  expect(response.status).toBe(200)
  return reportSummarySchema.parse(await response.json())
}
