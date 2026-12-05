import { describe, expect, it } from "vitest"
import { SHARED_COPY } from "../constants/copy"
import { describePrinterStatus, describeSyncStatus } from "../helpers/describe-status"
import {
  describeDevice,
  deviceRegistered,
  INITIAL_DEVICE_IDENTITY,
} from "../helpers/device-identity"
import {
  INITIAL_PRINTER_STATUS,
  printerBecameReady,
  printerNeedsReconnect,
  printerShowedDialog,
} from "../helpers/printer-status-transitions"
import {
  INITIAL_SYNC_STATUS,
  queueChanged,
  queuedCountOf,
  wentOffline,
  wentOnline,
} from "../helpers/sync-status-transitions"
import { SYNC_PHASE } from "../types/sync-status"

const THREE_SALES = 3

describe("sync status transitions", () => {
  it("starts synced with an empty queue", () => {
    expect(INITIAL_SYNC_STATUS).toEqual({ phase: SYNC_PHASE.synced })
    expect(queuedCountOf(INITIAL_SYNC_STATUS)).toBe(0)
  })

  it("keeps the queue across going offline and back online", () => {
    const queued = queueChanged(INITIAL_SYNC_STATUS, THREE_SALES)
    const offline = wentOffline(queued)

    expect(queued).toEqual({ phase: SYNC_PHASE.pending, queuedCount: THREE_SALES })
    expect(offline).toEqual({ phase: SYNC_PHASE.offline, queuedCount: THREE_SALES })
    expect(wentOnline(offline)).toEqual(queued)
  })

  it("stays offline while the queue changes, and is synced once online with nothing queued", () => {
    const offline = queueChanged(wentOffline(INITIAL_SYNC_STATUS), THREE_SALES)

    expect(offline.phase).toBe(SYNC_PHASE.offline)
    expect(wentOnline(queueChanged(offline, 0))).toEqual({ phase: SYNC_PHASE.synced })
  })
})

describe("status labels", () => {
  it("names every sync state the chip shows", () => {
    expect(describeSyncStatus(INITIAL_SYNC_STATUS)).toBe(SHARED_COPY.sync.synced)
    expect(describeSyncStatus(wentOffline(INITIAL_SYNC_STATUS))).toBe(SHARED_COPY.sync.offline)
    expect(describeSyncStatus(queueChanged(wentOffline(INITIAL_SYNC_STATUS), THREE_SALES))).toBe(
      "Sin conexión · 3 ventas en cola",
    )
    expect(describeSyncStatus(queueChanged(wentOffline(INITIAL_SYNC_STATUS), 1))).toBe(
      "Sin conexión · 1 venta en cola",
    )
    expect(describeSyncStatus(queueChanged(INITIAL_SYNC_STATUS, 2))).toBe(
      SHARED_COPY.sync.pending(2),
    )
  })

  it("starts with no printer and reports it ready once paired", () => {
    expect(describePrinterStatus(INITIAL_PRINTER_STATUS)).toBe(SHARED_COPY.printer.unavailable)
    expect(describePrinterStatus(printerBecameReady())).toBe(SHARED_COPY.printer.ready)
  })

  it("asks to reconnect after a failure and flags a print dialog", () => {
    expect(describePrinterStatus(printerNeedsReconnect())).toBe(SHARED_COPY.printer.needsReconnect)
    expect(describePrinterStatus(printerShowedDialog())).toBe(SHARED_COPY.printer.printDialogShown)
  })

  it("describes the device for the footer and the passkey name", () => {
    expect(describeDevice(INITIAL_DEVICE_IDENTITY)).toBe(SHARED_COPY.device.unregistered)
    expect(describeDevice(deviceRegistered("A", "Mostrador"))).toBe("Dispositivo A · Mostrador")
  })
})
