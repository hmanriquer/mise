import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { formatMxn } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { SELL_COPY } from "@/features/selling"
import { createDeviceStatusStores, ROUTES, SHARED_COPY } from "@/features/shared"
import { buildOwner, createTestDeviceAuthMemory } from "@/test/fakes"
import { renderApp } from "@/test/render-app"
import { HOME_COPY } from "../constants/copy"
import {
  buildTicket,
  dataSourceOf,
  queuedEveningTickets,
  SYNCED_DAY,
} from "./support/today-fixtures"

const OWNER = buildOwner()
const QUEUED_SALES = 3

// A device that already has a passkey, so the registration prompt stays out of the way.
function deviceWithPasskey() {
  const memory = createTestDeviceAuthMemory()
  memory.rememberLocalPasskey()
  return memory
}

function kpiValue(label: string) {
  return within(screen.getByRole("group", { name: label }))
}

describe("HomeSection", () => {
  it("greets the owner with today's totals, latest tickets and device status", async () => {
    const stores = createDeviceStatusStores()
    stores.printer.getState().becameReady()
    renderApp({
      initialPath: ROUTES.home,
      memory: deviceWithPasskey(),
      stores,
      homeData: dataSourceOf(SYNCED_DAY, [buildTicket()]),
    })

    expect(
      await screen.findByRole("heading", { level: 1, name: HOME_COPY.greeting(OWNER.name) }),
    ).toBeVisible()
    expect(screen.getByText("Viernes 20 de noviembre de 2026")).toBeVisible()
    expect(
      await kpiValue(HOME_COPY.kpis.sales).findByText(formatMxn(SYNCED_DAY.salesCents)),
    ).toBeVisible()
    expect(kpiValue(HOME_COPY.kpis.orders).getByText(String(SYNCED_DAY.orderCount))).toBeVisible()
    const tickets = screen.getByRole("list", { name: HOME_COPY.tickets.title })
    expect(within(tickets).getByText("A-042")).toBeVisible()
    expect(
      within(tickets).getByText("Mostrador · Efectivo · Sencilla · Queso, Papas a la francesa"),
    ).toBeVisible()
    expect(within(tickets).queryByText(HOME_COPY.tickets.queued)).not.toBeInTheDocument()
    expect(screen.getByText(HOME_COPY.deviceStatus.printerReady, { exact: false })).toBeVisible()
    expect(
      screen.queryByText(HOME_COPY.offline.description, { exact: false }),
    ).not.toBeInTheDocument()
  })

  it("shows the offline chip, the alert, queued folios and totals that include them", async () => {
    const stores = createDeviceStatusStores()
    stores.printer.getState().becameReady()
    stores.sync.getState().queueChanged({ queuedCount: QUEUED_SALES, attention: [] })
    renderApp({
      initialPath: ROUTES.home,
      memory: deviceWithPasskey(),
      stores,
      online: false,
      homeData: dataSourceOf(SYNCED_DAY, [buildTicket(), ...queuedEveningTickets()]),
    })

    expect(await screen.findByText(HOME_COPY.offline.title)).toBeVisible()
    expect(screen.getAllByText(SHARED_COPY.sync.offlineQueued(QUEUED_SALES))).toHaveLength(2)
    const tickets = await screen.findByRole("list", { name: HOME_COPY.tickets.title })
    const folios = within(tickets).getAllByRole("listitem")
    expect(
      folios.map((item) => within(item).queryByText(HOME_COPY.tickets.queued) !== null),
    ).toEqual([true, true, true, false])
    expect(within(folios[0] as HTMLElement).getByText("A-045")).toBeVisible()
    expect(await kpiValue(HOME_COPY.kpis.sales).findByText(formatMxn(273_500))).toBeVisible()
    expect(kpiValue(HOME_COPY.kpis.orders).getByText("21")).toBeVisible()
    expect(kpiValue(HOME_COPY.kpis.averageTicket).getByText(formatMxn(13_024))).toBeVisible()
  })

  it("shows an empty day before any sale", async () => {
    renderApp({ initialPath: ROUTES.home, memory: deviceWithPasskey() })

    expect(await screen.findByText(HOME_COPY.tickets.empty)).toBeVisible()
    expect(kpiValue(HOME_COPY.kpis.sales).getByText(formatMxn(0))).toBeVisible()
  })

  it("opens Vender from 'Nueva venta' and links the shortcuts", async () => {
    const { router } = renderApp({ initialPath: ROUTES.home, memory: deviceWithPasskey() })

    expect(
      await screen.findByRole("link", { name: HOME_COPY.shortcuts.dashboard }),
    ).toHaveAttribute("href", ROUTES.dashboard)
    expect(screen.getByRole("link", { name: HOME_COPY.shortcuts.expense })).toHaveAttribute(
      "href",
      ROUTES.expenses,
    )
    await userEvent.setup().click(screen.getByRole("link", { name: HOME_COPY.newSale }))

    expect(await screen.findByRole("heading", { level: 1, name: SELL_COPY.title })).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.sell)
  })
})
