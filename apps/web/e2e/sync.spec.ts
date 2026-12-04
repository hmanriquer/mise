import { expect, test } from "@playwright/test"
import { SHARED_COPY } from "../src/features/shared/constants/copy"
import { SYNC_COPY, SYNC_DETAILS_COPY } from "../src/features/shared/constants/sync-copy"
import { SYNC_DISPLAY } from "../src/features/shared/types/sync-status"
import { SYNC_FEATURE_COPY } from "../src/features/sync/constants/copy"

// The shell shows the chip once on /vender; Inicio repeats it in its device card.
const SELL_PATH = "/vender"
// The suite's device takes whichever free code the local API hands out.
const ANY_DEVICE_CODE = "[A-Z]"
const REGISTERED_DEVICE = new RegExp(
  SHARED_COPY.device.registered(ANY_DEVICE_CODE, SYNC_FEATURE_COPY.deviceRegistration.defaultLabel),
)

test.describe("sync status", () => {
  test("shows the registered device and Sincronizado online, Sin conexión offline", async ({
    page,
    context,
  }) => {
    await page.goto(SELL_PATH)
    await expect(page.getByText(REGISTERED_DEVICE)).toBeVisible()

    const syncedChip = page.getByRole("button", { name: SYNC_COPY.synced })
    await syncedChip.click()
    await expect(page.getByText(SYNC_DETAILS_COPY[SYNC_DISPLAY.synced])).toBeVisible()
    await page.keyboard.press("Escape")

    await context.setOffline(true)
    await expect(page.getByRole("button", { name: SYNC_COPY.offline })).toBeVisible()
    await context.setOffline(false)
    await expect(syncedChip).toBeVisible()
  })
})
