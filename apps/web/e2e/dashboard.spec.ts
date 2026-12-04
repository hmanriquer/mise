import { expect, type Page, test } from "@playwright/test"
import { DASHBOARD_COPY, PERIOD_LABELS } from "../src/features/dashboard/constants/copy"
import {
  PERSISTED_CACHE_DATABASE,
  PERSISTED_CACHE_KEY,
  PERSISTED_CACHE_OBJECT_STORE,
} from "../src/features/shared/constants/query-persistence"
import { collectPageErrors } from "./helpers/page-errors"
import { waitForServiceWorkerControl } from "./helpers/service-worker"

const DASHBOARD_PATH = "/tablero"
const MONTH_SEARCH = /period=month/
const DATE_SEARCH = /date=(\d{4}-\d{2}-\d{2})/
const SAVED_SUMMARY_MARKER = "dashboard"
const OFFLINE_REQUEST_ERROR = "net::ERR_INTERNET_DISCONNECTED"
const CACHE_POLL_INTERVAL_MS = 200
const CACHE_POLL_TIMEOUT_MS = 10_000

function salesKpi(page: Page) {
  return page.getByRole("group", { name: DASHBOARD_COPY.kpis.sales })
}

// Reads the persisted query cache without creating its database, which would race idb-keyval.
function hasSavedSummary(page: Page): Promise<boolean> {
  return page.evaluate(
    async ({ database, store, key, marker }) => {
      const databases = await indexedDB.databases()
      if (!databases.some((candidate) => candidate.name === database)) {
        return false
      }
      return new Promise<boolean>((resolve) => {
        const opening = indexedDB.open(database)
        opening.onsuccess = () => {
          const reading = opening.result.transaction(store).objectStore(store).get(key)
          reading.onsuccess = () => {
            opening.result.close()
            resolve(typeof reading.result === "string" && reading.result.includes(marker))
          }
        }
      })
    },
    {
      database: PERSISTED_CACHE_DATABASE,
      store: PERSISTED_CACHE_OBJECT_STORE,
      key: PERSISTED_CACHE_KEY,
      marker: SAVED_SUMMARY_MARKER,
    },
  )
}

test.describe("tablero", () => {
  test("switches and moves periods through the URL", async ({ page }) => {
    await page.goto(DASHBOARD_PATH)
    await expect(page.getByRole("heading", { level: 1, name: DASHBOARD_COPY.title })).toBeVisible()
    await expect(salesKpi(page)).toBeVisible()

    await page.getByRole("button", { name: PERIOD_LABELS.month }).click()
    await expect(page).toHaveURL(MONTH_SEARCH)
    const monthDate = DATE_SEARCH.exec(page.url())?.[1]

    await page.getByRole("button", { name: DASHBOARD_COPY.period.previous }).click()
    await expect(page).not.toHaveURL(new RegExp(`date=${monthDate}`))
    await expect(salesKpi(page)).toBeVisible()
  })

  test("shows the saved numbers with the offline banner after a reload offline", async ({
    page,
    context,
  }) => {
    const pageErrors = collectPageErrors(page)
    await page.goto(DASHBOARD_PATH)
    await waitForServiceWorkerControl(page)
    await expect(salesKpi(page)).toBeVisible()
    await expect
      .poll(() => hasSavedSummary(page), {
        intervals: [CACHE_POLL_INTERVAL_MS],
        timeout: CACHE_POLL_TIMEOUT_MS,
      })
      .toBe(true)

    await context.setOffline(true)
    await page.reload()

    await expect(page.getByText(DASHBOARD_COPY.offline.description)).toBeVisible()
    await expect(salesKpi(page)).toBeVisible()
    await expect(page.getByText(DASHBOARD_COPY.error.title)).toBeHidden()
    expect(pageErrors.filter((error) => !error.includes(OFFLINE_REQUEST_ERROR))).toEqual([])
  })
})
