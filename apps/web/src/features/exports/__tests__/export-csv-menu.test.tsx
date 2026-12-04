import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Toaster } from "@workspace/ui/components/sonner"
import { toast } from "sonner"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ClockProvider, createDeviceStatusStores, DeviceStatusProvider } from "@/features/shared"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { EXPORTS_COPY } from "../constants/copy"
import { ExportsProvider } from "../providers/exports-provider"
import { ExportCsvMenu } from "../sections/export-csv-menu-section"
import { EXPORT_KIND, type ExportGateway } from "../types/csv-export"

// Friday 20 November 2026, 21:50 in Mexico City.
const NOW = Date.parse("2026-11-21T03:50:00.000Z")
const WEEK = { from: "2026-11-16", to: "2026-11-22" }
const WEEK_LABEL = "Semana del 16 al 22 de noviembre"
const CSV_FILE = { fileName: "pedidos_2026-11-16_2026-11-22.csv", blob: new Blob(["Folio"]) }

function renderMenu({ online = true }: { online?: boolean } = {}) {
  const gateway: ExportGateway = { download: vi.fn(async () => CSV_FILE) }
  const saver = { save: vi.fn() }
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <DeviceStatusProvider stores={createDeviceStatusStores()} network={createFakeNetwork(online)}>
        <ClockProvider value={fixedClock(NOW)}>
          <ExportsProvider value={{ gateway, saver }}>
            <ExportCsvMenu range={WEEK} periodLabel={WEEK_LABEL} />
            <Toaster />
          </ExportsProvider>
        </ClockProvider>
      </DeviceStatusProvider>
    </QueryClientProvider>,
  )
  return { gateway, saver, user: userEvent.setup() }
}

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: EXPORTS_COPY.trigger }))
  return screen.findByRole("menu")
}

describe("Exportar CSV menu", () => {
  afterEach(() => {
    toast.dismiss()
  })

  it("downloads the period on screen and saves the server's file", async () => {
    const { gateway, saver, user } = renderMenu()

    const menu = await openMenu(user)
    expect(
      within(menu).getByText(EXPORTS_COPY.menuLabel("semana del 16 al 22 de noviembre")),
    ).toBeInTheDocument()
    await user.click(within(menu).getByRole("menuitem", { name: new RegExp(EXPORTS_COPY.orders) }))

    expect(gateway.download).toHaveBeenCalledWith({ kind: EXPORT_KIND.orders, range: WEEK })
    await vi.waitFor(() => expect(saver.save).toHaveBeenCalledWith(CSV_FILE))
  })

  it("downloads the chosen kind for another range, this month so far by default", async () => {
    const { gateway, user } = renderMenu()

    const menu = await openMenu(user)
    await user.click(within(menu).getByRole("menuitem", { name: EXPORTS_COPY.otherRange }))
    const dialog = await screen.findByRole("dialog", { name: EXPORTS_COPY.dialog.title })
    expect(
      within(dialog).getByText(
        EXPORTS_COPY.dialog.rangeLabel("1", "20 de noviembre de 2026", "20 días"),
      ),
    ).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: EXPORTS_COPY.expenses }))
    await user.click(within(dialog).getByRole("button", { name: EXPORTS_COPY.dialog.download }))

    expect(gateway.download).toHaveBeenCalledWith({
      kind: EXPORT_KIND.expenses,
      range: { from: "2026-11-01", to: "2026-11-20" },
    })
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("says so when the download fails", async () => {
    const { gateway, saver, user } = renderMenu()
    vi.mocked(gateway.download).mockRejectedValueOnce(new Error("500"))

    const menu = await openMenu(user)
    await user.click(within(menu).getByRole("menuitem", { name: new RegExp(EXPORTS_COPY.orders) }))

    expect(await screen.findByText(EXPORTS_COPY.failed)).toBeInTheDocument()
    expect(saver.save).not.toHaveBeenCalled()
  })

  it("is off while the device is offline: the export needs the server", () => {
    renderMenu({ online: false })

    expect(screen.getByRole("button", { name: EXPORTS_COPY.trigger })).toBeDisabled()
  })
})
