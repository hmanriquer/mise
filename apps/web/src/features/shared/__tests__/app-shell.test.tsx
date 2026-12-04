import { Outlet } from "@tanstack/react-router"
import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { layoutRoute, pageRoute, renderRoutes } from "@/test/render-routes"
import { SHARED_COPY } from "../constants/copy"
import { NAV_ITEMS } from "../constants/navigation"
import { ROUTES } from "../constants/routes"
import { ClockProvider } from "../providers/clock-provider"
import {
  createDeviceStatusStores,
  DeviceStatusProvider,
  type DeviceStatusStores,
} from "../providers/device-status-provider"
import { ShellLayoutProvider } from "../providers/shell-layout-provider"
import { AppShell } from "../sections/app-shell"
import { ComingSoonSection } from "../sections/coming-soon-section"
import { SHELL_LAYOUT, type ShellLayout } from "../types/shell-layout"

const FRIDAY_EVENING = Date.parse("2026-11-21T03:14:00.000Z")
const ACCOUNT_SLOT = "Cuenta de prueba"

function renderShell(
  layout: ShellLayout,
  options: { online?: boolean; stores?: DeviceStatusStores } = {},
) {
  const stores = options.stores ?? createDeviceStatusStores()
  return renderRoutes({
    initialPath: ROUTES.home,
    withProviders: (app) => (
      <DeviceStatusProvider stores={stores} network={createFakeNetwork(options.online ?? true)}>
        <ClockProvider value={fixedClock(FRIDAY_EVENING)}>
          <ShellLayoutProvider value={layout}>{app}</ShellLayoutProvider>
        </ClockProvider>
      </DeviceStatusProvider>
    ),
    routes: (root) => {
      const shell = layoutRoute(root, "shell", () => (
        <AppShell account={<span>{ACCOUNT_SLOT}</span>}>
          <Outlet />
        </AppShell>
      ))
      return [
        shell.addChildren(
          NAV_ITEMS.map((item) =>
            pageRoute(shell, item.to, () => <ComingSoonSection title={item.label} />),
          ),
        ),
      ]
    },
  })
}

describe("AppShell on PC", () => {
  it("shows the sidebar navigation, date, status chips, account and device line", async () => {
    const stores = createDeviceStatusStores()
    stores.device.getState().registered("A", "Mostrador")
    renderShell(SHELL_LAYOUT.pc, { stores })

    const navigation = await screen.findByRole("navigation", { name: SHARED_COPY.nav.label })
    for (const item of NAV_ITEMS) {
      expect(within(navigation).getByRole("link", { name: item.label })).toBeVisible()
    }
    expect(within(navigation).getByRole("link", { name: SHARED_COPY.nav.home })).toHaveAttribute(
      "aria-current",
      "page",
    )
    expect(screen.getByText("Viernes 20 de noviembre")).toBeVisible()
    expect(screen.getByText(SHARED_COPY.sync.synced)).toBeVisible()
    expect(screen.getByText(SHARED_COPY.printer.unavailable)).toBeVisible()
    expect(screen.getByText(ACCOUNT_SLOT)).toBeVisible()
    expect(screen.getByText("Dispositivo A · Mostrador")).toBeVisible()
  })

  it("navigates between sections", async () => {
    const { router } = renderShell(SHELL_LAYOUT.pc)
    const navigation = await screen.findByRole("navigation", { name: SHARED_COPY.nav.label })

    await userEvent
      .setup()
      .click(within(navigation).getByRole("link", { name: SHARED_COPY.nav.expenses }))

    expect(
      await screen.findByRole("heading", { level: 1, name: SHARED_COPY.nav.expenses }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.expenses)
  })

  it("shows the queued sales in the chip when offline", async () => {
    const stores = createDeviceStatusStores()
    stores.sync.getState().queueChanged({ queuedCount: 3, attention: [] })
    renderShell(SHELL_LAYOUT.pc, { online: false, stores })

    expect(await screen.findByText(SHARED_COPY.sync.offlineQueued(3))).toBeVisible()
  })
})

describe("AppShell on the tablet", () => {
  it("keeps the navigation in a sheet that closes after choosing a section", async () => {
    const { router } = renderShell(SHELL_LAYOUT.tablet)
    const user = userEvent.setup()
    expect(
      screen.queryByRole("navigation", { name: SHARED_COPY.nav.label }),
    ).not.toBeInTheDocument()

    await user.click(await screen.findByRole("button", { name: SHARED_COPY.shell.openNavigation }))
    const sheet = await screen.findByRole("dialog", { name: SHARED_COPY.nav.label })
    await user.click(within(sheet).getByRole("link", { name: SHARED_COPY.nav.orders }))

    expect(
      await screen.findByRole("heading", { level: 1, name: SHARED_COPY.nav.orders }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.orders)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
