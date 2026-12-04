import { useSignedInOwner } from "@/features/auth"
import { SYNC_PHASE, useClock, usePrinterStatus, useSyncStatus } from "@/features/shared"
import { DeviceStatusCard } from "../components/device-status-card"
import { HomeGreeting } from "../components/home-greeting"
import { LatestTicketsCard } from "../components/latest-tickets-card"
import { OfflineAlert } from "../components/offline-alert"
import { ShortcutsCard } from "../components/shortcuts-card"
import { TodayKpis } from "../components/today-kpis"
import { describeOfflineImpact } from "../helpers/describe-home-status"
import { useTodayOverview } from "../queries/today-queries"

export function HomeSection() {
  const owner = useSignedInOwner()
  const clock = useClock()
  const syncStatus = useSyncStatus()
  const printerStatus = usePrinterStatus()
  const { totals, tickets } = useTodayOverview()

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <HomeGreeting ownerName={owner.name} now={clock.now()} />
      {syncStatus.phase === SYNC_PHASE.offline ? (
        <OfflineAlert description={describeOfflineImpact(printerStatus)} />
      ) : null}
      <TodayKpis totals={totals} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] lg:grid-cols-[minmax(0,1fr)_18rem]">
        <LatestTicketsCard tickets={tickets} />
        <div className="flex flex-col gap-4">
          <DeviceStatusCard syncStatus={syncStatus} printerStatus={printerStatus} />
          <ShortcutsCard />
        </div>
      </div>
    </div>
  )
}
