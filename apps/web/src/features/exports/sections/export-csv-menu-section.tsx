import { type DateRange, toBusinessDate } from "@workspace/contracts"
import { useState } from "react"
import { SYNC_PHASE, useClock, useSyncStatus } from "@/features/shared"
import { ExportCsvMenuView } from "../components/export-csv-menu"
import { ExportRangeDialog } from "../components/export-range-dialog"
import { useCsvDownload } from "../queries/use-csv-download"

export interface ExportCsvMenuProps {
  // The period the screen shows: Pedidos' day, Tablero's period, Gastos' week.
  range: DateRange
  // After "Periodo: ", e.g. "semana del 16 al 22 de noviembre".
  periodLabel: string
}

// One menu for Pedidos, Gastos and Tablero (#20). The export needs the server, so it is off
// while this device is offline.
export function ExportCsvMenu({ range, periodLabel }: ExportCsvMenuProps) {
  const today = toBusinessDate(useClock().now())
  const offline = useSyncStatus().phase === SYNC_PHASE.offline
  const download = useCsvDownload()
  const [choosingRange, setChoosingRange] = useState(false)

  return (
    <>
      <ExportCsvMenuView
        periodLabel={periodLabel}
        disabled={offline || download.isPending}
        onExport={(kind) => download.mutate({ kind, range })}
        onOtherRange={() => setChoosingRange(true)}
      />
      {choosingRange ? (
        <ExportRangeDialog
          today={today}
          submitting={download.isPending}
          onOpenChange={setChoosingRange}
          onDownload={(request) =>
            download.mutate(request, { onSuccess: () => setChoosingRange(false) })
          }
        />
      ) : null}
    </>
  )
}
