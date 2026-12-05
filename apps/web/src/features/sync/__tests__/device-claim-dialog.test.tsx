import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { DeviceSummary } from "@workspace/contracts"
import { describe, expect, it, vi } from "vitest"
import { SHARED_COPY } from "@/features/shared"
import { SYNC_FEATURE_COPY } from "../constants/copy"
import { DEVICE_OUTCOME } from "../types/gateways"
import { fakeDeviceGateway, renderSyncSection } from "./support/render-sync-section"
import { FRIDAY } from "./support/sync-fixtures"

const COPY = SYNC_FEATURE_COPY.deviceRegistration
const CREATED_AT = Date.parse("2026-11-01T18:00:00.000Z")

function summary(overrides: Partial<DeviceSummary>): DeviceSummary {
  return {
    id: "device-a",
    code: "A",
    label: "Mostrador",
    createdAt: CREATED_AT,
    lastSeenAt: null,
    revokedAt: null,
    ...overrides,
  }
}

const PC = summary({})
const TABLET = summary({ id: "device-b", code: "B", label: "Tableta" })
const LOST = summary({ id: "device-c", code: "C", label: "Vieja", revokedAt: CREATED_AT })

function gatewayWithDevices() {
  return fakeDeviceGateway({
    list: vi.fn(async () => [PC, TABLET, LOST]),
    claim: vi.fn(async () => ({
      outcome: DEVICE_OUTCOME.claimed,
      device: { id: PC.id, code: PC.code, label: PC.label, maxFolioSeqToday: 41 },
    })),
  })
}

async function openDialog() {
  return within(await screen.findByRole("dialog", { name: COPY.title }))
}

describe("taking back a device after its storage was cleared", () => {
  it("offers every active device with the warning, next to registering a new one", async () => {
    renderSyncSection({ gateway: gatewayWithDevices() })
    const dialog = await openDialog()

    expect(
      await dialog.findByRole("button", { name: COPY.claim.use("A", "Mostrador") }),
    ).toBeVisible()
    expect(dialog.getByRole("button", { name: COPY.claim.use("B", "Tableta") })).toBeVisible()
    expect(dialog.queryByRole("button", { name: COPY.claim.use("C", "Vieja") })).toBeNull()
    expect(dialog.getByText(COPY.claim.warning)).toBeVisible()
    expect(dialog.getByRole("button", { name: COPY.submit })).toBeVisible()
  })

  it("keeps the letter and continues after the server's last folio of today", async () => {
    const gateway = gatewayWithDevices()
    const { memory, identity } = renderSyncSection({ gateway })
    const dialog = await openDialog()

    await userEvent.click(
      await dialog.findByRole("button", { name: COPY.claim.use("A", "Mostrador") }),
    )

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(gateway.claim).toHaveBeenCalledWith(PC.id)
    expect(gateway.register).not.toHaveBeenCalled()
    expect(identity()).toBe(SHARED_COPY.device.registered("A", "Mostrador"))
    expect(await memory.deviceState.readDevice()).toEqual({
      id: PC.id,
      code: "A",
      label: "Mostrador",
    })
    expect(await memory.deviceState.readFolioCounter()).toEqual({
      businessDate: FRIDAY,
      lastSeq: 41,
    })
  })

  it("explains when the device was deactivated meanwhile and stays open", async () => {
    const gateway = fakeDeviceGateway({
      list: vi.fn(async () => [PC]),
      claim: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.revoked })),
    })
    const { identity } = renderSyncSection({ gateway })
    const dialog = await openDialog()

    await userEvent.click(
      await dialog.findByRole("button", { name: COPY.claim.use("A", "Mostrador") }),
    )

    expect(await dialog.findByText(COPY.claim.unavailable)).toBeVisible()
    expect(identity()).toBe(SHARED_COPY.device.unregistered)
    await vi.waitFor(() => expect(gateway.list).toHaveBeenCalledTimes(2))
  })

  it("only offers registering when the device list can't be loaded", async () => {
    const gateway = fakeDeviceGateway({
      list: vi.fn(async () => Promise.reject(new Error("offline"))),
    })
    renderSyncSection({ gateway })
    const dialog = await openDialog()

    await vi.waitFor(() => expect(gateway.list).toHaveBeenCalled())
    expect(dialog.getByRole("button", { name: COPY.submit })).toBeVisible()
    expect(dialog.queryByText(COPY.claim.warning)).toBeNull()
  })
})
