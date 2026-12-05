import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SYNC_EVENT_TYPE, SYNC_REJECTION_REASON, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { SyncStatusChip } from "../components/sync-status-chip"
import {
  SYNC_COPY,
  SYNC_DETAILS_COPY,
  SYNC_EVENT_LABELS,
  SYNC_REJECTION_COPY,
} from "../constants/sync-copy"
import { SYNC_DISPLAY, SYNC_PHASE, type SyncStatus } from "../types/sync-status"

function buildStatus(overrides: Partial<SyncStatus> = {}): SyncStatus {
  return { phase: SYNC_PHASE.idle, queuedCount: 0, attention: [], ...overrides }
}

async function openChip(name: string) {
  const user = userEvent.setup()
  await user.click(screen.getByRole("button", { name }))
  return screen.findByRole("dialog")
}

describe("SyncStatusChip", () => {
  it("reads Sincronizado and explains it on tap", async () => {
    render(<SyncStatusChip status={buildStatus()} />)

    const details = await openChip(SYNC_COPY.synced)

    expect(within(details).getByText(SYNC_DETAILS_COPY[SYNC_DISPLAY.synced])).toBeVisible()
  })

  it.each([
    [buildStatus({ queuedCount: 2 }), SYNC_COPY.pending(2)],
    [buildStatus({ phase: SYNC_PHASE.offline }), SYNC_COPY.offline],
    [buildStatus({ phase: SYNC_PHASE.offline, queuedCount: 3 }), SYNC_COPY.offlineQueued(3)],
    [buildStatus({ phase: SYNC_PHASE.retrying, queuedCount: 1 }), SYNC_COPY.pending(1)],
  ])("labels %o as %s", (status, label) => {
    render(<SyncStatusChip status={status} />)

    expect(screen.getByRole("button", { name: label })).toBeVisible()
  })

  it("lists the records the server did not take, by folio or kind", async () => {
    const status = buildStatus({
      queuedCount: 2,
      attention: [
        {
          id: "order",
          eventType: SYNC_EVENT_TYPE.orderCreated,
          folio: "A-045",
          result: SYNC_RESULT.rejected,
          reason: SYNC_REJECTION_REASON.folioTaken,
        },
        {
          id: "expense",
          eventType: SYNC_EVENT_TYPE.expenseCreated,
          folio: null,
          result: SYNC_RESULT.conflict,
          reason: null,
        },
      ],
    })
    render(<SyncStatusChip status={status} />)

    const details = await openChip(SYNC_COPY.attention)
    const items = within(
      within(details).getByRole("list", { name: SYNC_COPY.attentionListLabel }),
    ).getAllByRole("listitem")

    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent(
      `A-045${SYNC_REJECTION_COPY[SYNC_REJECTION_REASON.folioTaken]}`,
    )
    expect(items[1]).toHaveTextContent(
      `${SYNC_EVENT_LABELS[SYNC_EVENT_TYPE.expenseCreated]}${SYNC_COPY.conflict}`,
    )
  })

  it("says the device was deactivated, over being offline", async () => {
    render(
      <SyncStatusChip status={buildStatus({ phase: SYNC_PHASE.deviceRevoked, queuedCount: 4 })} />,
    )

    const details = await openChip(SYNC_COPY.deviceRevoked)

    expect(within(details).getByText(SYNC_DETAILS_COPY[SYNC_DISPLAY.deviceRevoked])).toBeVisible()
  })
})
