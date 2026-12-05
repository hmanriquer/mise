import { SYNC_EVENT_TYPE, SYNC_REJECTION_REASON, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { SHARED_COPY } from "../constants/copy"
import { SYNC_COPY, SYNC_REJECTION_COPY } from "../constants/sync-copy"
import {
  describeAttentionReason,
  describeAttentionSubject,
  describePrinterStatus,
  describeSyncStatus,
} from "../helpers/describe-status"
import {
  describeDevice,
  deviceRegistered,
  deviceUnregistered,
  INITIAL_DEVICE_IDENTITY,
} from "../helpers/device-identity"
import {
  INITIAL_PRINTER_STATUS,
  printerBecameReady,
  printerNeedsReconnect,
  printerShowedDialog,
} from "../helpers/printer-status-transitions"
import {
  deviceRevoked,
  INITIAL_SYNC_STATUS,
  queueChanged,
  sessionExpired,
  sessionResumed,
  syncFailed,
  syncSettled,
  syncStarted,
  toSyncDisplay,
  wentOffline,
  wentOnline,
} from "../helpers/sync-status-transitions"
import { SYNC_DISPLAY, SYNC_PHASE, type SyncAttentionItem } from "../types/sync-status"

const THREE_SALES = { queuedCount: 3, attention: [] }
const EMPTY = { queuedCount: 0, attention: [] }
const REJECTED_FOLIO: SyncAttentionItem = {
  id: "event-1",
  eventType: SYNC_EVENT_TYPE.orderCreated,
  folio: "A-045",
  result: SYNC_RESULT.rejected,
  reason: SYNC_REJECTION_REASON.folioTaken,
}

describe("sync status transitions", () => {
  it("starts idle with an empty queue, which reads as synced", () => {
    expect(INITIAL_SYNC_STATUS).toEqual({ phase: SYNC_PHASE.idle, ...EMPTY })
    expect(toSyncDisplay(INITIAL_SYNC_STATUS)).toBe(SYNC_DISPLAY.synced)
  })

  it("keeps the queue across going offline and back online", () => {
    const queued = queueChanged(INITIAL_SYNC_STATUS, THREE_SALES)
    const offline = wentOffline(queued)

    expect(toSyncDisplay(queued)).toBe(SYNC_DISPLAY.pending)
    expect(offline).toEqual({ phase: SYNC_PHASE.offline, ...THREE_SALES })
    expect(wentOnline(offline)).toEqual(queued)
  })

  it("goes syncing, then idle with the queue the sync left", () => {
    const syncing = syncStarted(queueChanged(INITIAL_SYNC_STATUS, THREE_SALES))

    expect(syncing.phase).toBe(SYNC_PHASE.syncing)
    expect(syncSettled(syncing, EMPTY)).toEqual(INITIAL_SYNC_STATUS)
  })

  it("stays offline when a sync settles after the connection dropped", () => {
    const offline = wentOffline(syncStarted(INITIAL_SYNC_STATUS))

    expect(syncSettled(offline, EMPTY).phase).toBe(SYNC_PHASE.offline)
    expect(syncFailed(offline).phase).toBe(SYNC_PHASE.offline)
  })

  it("waits to retry after a failure", () => {
    expect(syncFailed(syncStarted(INITIAL_SYNC_STATUS)).phase).toBe(SYNC_PHASE.retrying)
  })

  it("pauses on an expired session until the shell starts again", () => {
    const expired = sessionExpired(INITIAL_SYNC_STATUS)

    expect(expired.phase).toBe(SYNC_PHASE.sessionExpired)
    expect(sessionResumed(expired).phase).toBe(SYNC_PHASE.idle)
    expect(sessionResumed(wentOffline(INITIAL_SYNC_STATUS)).phase).toBe(SYNC_PHASE.offline)
  })

  it("keeps a revoked device revoked whatever the network does", () => {
    const revoked = deviceRevoked(queueChanged(INITIAL_SYNC_STATUS, THREE_SALES))

    for (const transition of [wentOffline, wentOnline, syncStarted, syncFailed, sessionResumed]) {
      expect(transition(revoked).phase).toBe(SYNC_PHASE.deviceRevoked)
    }
    expect(toSyncDisplay(wentOffline(revoked))).toBe(SYNC_DISPLAY.deviceRevoked)
  })

  it("shows attention before the pending count, and offline before attention", () => {
    const attention = queueChanged(INITIAL_SYNC_STATUS, {
      queuedCount: 2,
      attention: [REJECTED_FOLIO],
    })

    expect(toSyncDisplay(attention)).toBe(SYNC_DISPLAY.attention)
    expect(toSyncDisplay(wentOffline(attention))).toBe(SYNC_DISPLAY.offline)
  })
})

describe("status labels", () => {
  it("names every sync state the chip shows", () => {
    const offline = wentOffline(INITIAL_SYNC_STATUS)

    expect(describeSyncStatus(INITIAL_SYNC_STATUS)).toBe(SYNC_COPY.synced)
    expect(describeSyncStatus(offline)).toBe(SYNC_COPY.offline)
    expect(describeSyncStatus(queueChanged(offline, THREE_SALES))).toBe(
      "Sin conexión · 3 ventas en cola",
    )
    expect(describeSyncStatus(queueChanged(offline, { queuedCount: 1, attention: [] }))).toBe(
      "Sin conexión · 1 venta en cola",
    )
    expect(describeSyncStatus(queueChanged(INITIAL_SYNC_STATUS, THREE_SALES))).toBe("3 pendientes")
    expect(
      describeSyncStatus(
        queueChanged(INITIAL_SYNC_STATUS, { ...EMPTY, attention: [REJECTED_FOLIO] }),
      ),
    ).toBe(SYNC_COPY.attention)
    expect(describeSyncStatus(deviceRevoked(INITIAL_SYNC_STATUS))).toBe(
      "Este dispositivo fue desactivado",
    )
  })

  it("names attention items by folio or kind, with the server's reason", () => {
    const conflictingExpense: SyncAttentionItem = {
      id: "event-2",
      eventType: SYNC_EVENT_TYPE.expenseCreated,
      folio: null,
      result: SYNC_RESULT.conflict,
      reason: null,
    }

    expect(describeAttentionSubject(REJECTED_FOLIO)).toBe("A-045")
    expect(describeAttentionReason(REJECTED_FOLIO)).toBe(
      SYNC_REJECTION_COPY[SYNC_REJECTION_REASON.folioTaken],
    )
    expect(describeAttentionSubject(conflictingExpense)).toBe("Gasto")
    expect(describeAttentionReason(conflictingExpense)).toBe(SYNC_COPY.conflict)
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
    expect(describeDevice(INITIAL_DEVICE_IDENTITY)).toBe(SHARED_COPY.device.loading)
    expect(describeDevice(deviceUnregistered())).toBe(SHARED_COPY.device.unregistered)
    expect(describeDevice(deviceRegistered("A", "Mostrador"))).toBe("Dispositivo A · Mostrador")
  })
})
