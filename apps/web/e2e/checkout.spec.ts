import { expect, type Page, test } from "@playwright/test"
import { CHANNEL, formatFolio, formatMxn, PAYMENT_METHOD, toCents } from "@workspace/contracts"
import { CHECKOUT_COPY } from "../src/features/checkout/constants/copy"
import { SELL_COPY } from "../src/features/selling/constants/copy"
import {
  CHANNEL_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../src/features/shared/constants/sales-labels"
import { SYNC_COPY } from "../src/features/shared/constants/sync-copy"
import {
  addMockCart,
  cart,
  listTodaysOrders,
  openSellOnline,
  readOrderByFolio,
  readOutbox,
  SELL_PATH,
} from "./helpers/checkout"
import { waitForServiceWorkerControl } from "./helpers/service-worker"

const MOCK_TOTAL = formatMxn(toCents(85))
const SYNC_URL = "**/api/v1/sync"
const CUSTOMER_NAME = "Ana"
const DIDI_FOLIO = "45821"

// Every test sells from the suite's one device, whose folios form one sequence per day: run in
// parallel, two tests would take the same folio. The other specs record no sales.
test.describe.configure({ mode: "serial" })

function dialog(page: Page) {
  return page.getByRole("dialog")
}

function shownFolio(page: Page) {
  return dialog(page).getByRole("status", { name: CHECKOUT_COPY.done.folioLabel })
}

async function chargeCash100(page: Page) {
  await cart(page)
    .getByRole("button", { name: SELL_COPY.cta.counter(MOCK_TOTAL) })
    .click()
  await dialog(page)
    .getByRole("button", { name: CHECKOUT_COPY.cash.quickAmount(100) })
    .click()
  await expect(dialog(page).getByRole("status", { name: CHECKOUT_COPY.cash.change })).toHaveText(
    formatMxn(toCents(15)),
  )
  await dialog(page).getByLabel(CHECKOUT_COPY.details.customerName).fill(CUSTOMER_NAME)
  await dialog(page)
    .getByRole("button", { name: CHECKOUT_COPY.channels[CHANNEL.counter].confirm })
    .click()
}

async function startNewOrder(page: Page) {
  await dialog(page).getByRole("button", { name: CHECKOUT_COPY.done.newOrder }).click()
  await expect(dialog(page)).toBeHidden()
  await expect(cart(page).getByText(SELL_COPY.cart.empty)).toBeVisible()
}

async function waitForEmptyOutbox(page: Page) {
  await expect.poll(() => readOutbox(page)).toEqual([])
  await expect(page.getByRole("button", { name: SYNC_COPY.synced })).toBeVisible()
}

test.describe("checkout", () => {
  test("offline sale: outbox with the next folio, kept on reload, synced as shown", async ({
    page,
    context,
  }) => {
    await page.goto(SELL_PATH)
    await waitForServiceWorkerControl(page)
    const device = await openSellOnline(page)
    const folio = formatFolio(device.code, device.maxFolioSeqToday + 1)

    await context.setOffline(true)
    await addMockCart(page)
    await chargeCash100(page)

    await expect(shownFolio(page)).toHaveText(folio)
    expect(await readOutbox(page)).toEqual([expect.objectContaining({ folio })])
    await startNewOrder(page)

    await page.reload()
    await expect(page.getByRole("button", { name: SYNC_COPY.offlineQueued(1) })).toBeVisible()
    expect(await readOutbox(page)).toEqual([expect.objectContaining({ folio })])

    await context.setOffline(false)
    await waitForEmptyOutbox(page)
    const order = await readOrderByFolio(page, folio)
    expect(order).toMatchObject({
      channel: CHANNEL.counter,
      paymentMethod: PAYMENT_METHOD.cash,
      totalCents: toCents(85),
      cashReceivedCents: toCents(100),
      changeCents: toCents(15),
      customerName: CUSTOMER_NAME,
      externalRef: null,
      voidedAt: null,
    })
    expect(order.items.map((item) => [item.productName, item.variantLabel, item.quantity])).toEqual(
      [
        ["Banderilla", "Sencilla · Queso", 1],
        ["Papas a la francesa", "Papas a la francesa", 1],
      ],
    )
  })

  test("consecutive folios for a terminal sale and a DiDi Food record", async ({ page }) => {
    const device = await openSellOnline(page)
    const first = formatFolio(device.code, device.maxFolioSeqToday + 1)
    const second = formatFolio(device.code, device.maxFolioSeqToday + 2)

    await addMockCart(page)
    await cart(page)
      .getByRole("button", { name: SELL_COPY.cta.counter(MOCK_TOTAL) })
      .click()
    await dialog(page)
      .getByRole("button", { name: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cardTerminal] })
      .click()
    await dialog(page)
      .getByRole("button", { name: CHECKOUT_COPY.channels[CHANNEL.counter].confirm })
      .click()
    await expect(shownFolio(page)).toHaveText(first)
    await startNewOrder(page)

    await page.getByRole("button", { name: CHANNEL_LABELS[CHANNEL.didiFood] }).click()
    await addMockCart(page)
    await cart(page)
      .getByRole("button", { name: SELL_COPY.cta.didiFood(MOCK_TOTAL) })
      .click()
    await expect(dialog(page).getByText(CHECKOUT_COPY.manualRecord.description)).toBeVisible()
    await expect(dialog(page).getByLabel(CHECKOUT_COPY.cash.received)).toHaveCount(0)
    await dialog(page).getByLabel(CHECKOUT_COPY.details.externalRef).fill(DIDI_FOLIO)
    await dialog(page)
      .getByRole("button", { name: CHECKOUT_COPY.channels[CHANNEL.didiFood].confirm })
      .click()
    await expect(shownFolio(page)).toHaveText(second)
    // The open dialog hides the status chip from the accessibility tree.
    await startNewOrder(page)

    await waitForEmptyOutbox(page)
    expect(await readOrderByFolio(page, first)).toMatchObject({
      paymentMethod: PAYMENT_METHOD.cardTerminal,
      cashReceivedCents: null,
    })
    expect(await readOrderByFolio(page, second)).toMatchObject({
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      externalRef: DIDI_FOLIO,
      totalCents: toCents(85),
    })
  })

  test("closing the tab mid-sync never duplicates the order", async ({ page, context }) => {
    const device = await openSellOnline(page)
    const folio = formatFolio(device.code, device.maxFolioSeqToday + 1)
    let serverStoredIt: () => void = () => undefined
    const stored = new Promise<void>((resolve) => (serverStoredIt = resolve))
    // The server stores the batch, then the tab dies before the app hears back.
    await page.route(SYNC_URL, async (route) => {
      await route.fetch()
      serverStoredIt()
    })

    await addMockCart(page)
    await chargeCash100(page)
    await expect(shownFolio(page)).toHaveText(folio)
    await stored
    await page.close()

    const reopened = await context.newPage()
    await reopened.goto(SELL_PATH)
    await waitForEmptyOutbox(reopened)
    const sameFolio = (await listTodaysOrders(reopened)).filter((order) => order.folio === folio)
    expect(sameFolio).toHaveLength(1)
  })
})
