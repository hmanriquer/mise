import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { SYNC_PHASE } from "@/features/shared"
import { SYNC_FEATURE_COPY } from "../constants/copy"
import { DEVICE_OUTCOME } from "../types/gateways"
import { fakeDeviceGateway, renderSyncSection } from "./support/render-sync-section"
import { DEVICE, FRIDAY } from "./support/sync-fixtures"

const COPY = SYNC_FEATURE_COPY.deviceRegistration

describe("OfflineSyncSection device registration", () => {
  it("asks for a label on the first start, registers it and keeps the device", async () => {
    const { gateway, memory, identity } = renderSyncSection({})
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: COPY.title })
    const label = within(dialog).getByLabelText(COPY.label)
    expect(label).toHaveValue(COPY.defaultLabel)
    await user.clear(label)
    await user.type(label, "Barra")
    await user.click(within(dialog).getByRole("button", { name: COPY.submit }))

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(gateway.register).toHaveBeenCalledWith("Barra")
    expect(identity()).toBe("Dispositivo B · Barra")
    expect(await memory.deviceState.readDevice()).toEqual({
      id: "device-b",
      code: "B",
      label: "Barra",
    })
  })

  it("asks again for a valid label instead of sending a blank one", async () => {
    const { gateway } = renderSyncSection({})
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: COPY.title })
    await user.clear(within(dialog).getByLabelText(COPY.label))
    await user.click(within(dialog).getByRole("button", { name: COPY.submit }))

    expect(await within(dialog).findByText(COPY.invalidLabel)).toBeVisible()
    expect(gateway.register).not.toHaveBeenCalled()
  })

  it("explains when every device letter is taken", async () => {
    renderSyncSection({
      gateway: fakeDeviceGateway({
        register: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.codesExhausted })),
      }),
    })
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: COPY.title })
    await user.click(within(dialog).getByRole("button", { name: COPY.submit }))

    expect(await within(dialog).findByText(COPY.codesExhausted)).toBeVisible()
  })

  it("uses the stored device and reconciles its folios with the server's", async () => {
    const { gateway, memory, identity } = renderSyncSection({ stored: DEVICE })

    await vi.waitFor(() =>
      expect(memory.deviceState.readFolioCounter()).resolves.toEqual({
        businessDate: FRIDAY,
        lastSeq: 41,
      }),
    )
    expect(gateway.current).toHaveBeenCalledWith(DEVICE.id)
    expect(identity()).toBe("Dispositivo A · Mostrador")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("stops syncing when the server says this device was deactivated", async () => {
    const { syncPhase } = renderSyncSection({
      stored: DEVICE,
      gateway: fakeDeviceGateway({
        current: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.revoked })),
      }),
    })

    await vi.waitFor(() => expect(syncPhase()).toBe(SYNC_PHASE.deviceRevoked))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("waits for a connection before asking or reconciling", async () => {
    const { gateway, identity } = renderSyncSection({ online: false })

    await vi.waitFor(() => expect(identity()).toBe("Dispositivo sin registrar"))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(gateway.current).not.toHaveBeenCalled()
  })
})
