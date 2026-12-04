export { BrandIcon, BrandMark } from "./components/brand-mark"
export { ConfirmDestructiveDialog } from "./components/confirm-destructive-dialog"
export { LoadFailedAlert } from "./components/load-failed-alert"
export { PrinterStatusChip } from "./components/printer-status-chip"
export { RenameDialog, type RenameDialogCopy } from "./components/rename-dialog"
export { SyncStatusChip } from "./components/sync-status-chip"
export { HTTP_STATUS, HTTP_UNAUTHORIZED } from "./constants/api"
export { SHARED_COPY } from "./constants/copy"
export { DESTRUCTIVE_OUTLINE_CLASS } from "./constants/destructive-action"
export { CLIENT_ONLY_ROUTE } from "./constants/route-options"
export { ROUTES } from "./constants/routes"
export { CHANNEL_LABELS, PAYMENT_METHOD_LABELS } from "./constants/sales-labels"
export { SYNC_COPY, SYNC_REJECTION_COPY } from "./constants/sync-copy"
export { createBrowserNetworkStatus } from "./helpers/browser-network-status"
export { fromCalendarDate, toCalendarDate } from "./helpers/calendar-date"
export { createApiClient } from "./helpers/create-api-client"
export { createIndexedDbCacheStorage } from "./helpers/create-indexed-db-cache-storage"
export { detectShellLayout } from "./helpers/detect-shell-layout"
export { describeDevice } from "./helpers/device-identity"
export {
  formatCalendarDate,
  formatClockTime,
  formatDayAndMonth,
  formatFullDate,
} from "./helpers/format-business-time"
export {
  printerBecameReady,
  printerBecameUnavailable,
  printerNeedsReconnect,
  printerShowedDialog,
} from "./helpers/printer-status-transitions"
export {
  createQueryPersistOptions,
  isPersistableQuery,
  OFFLINE_PERSISTED_QUERY,
  type QueryPersistOptions,
} from "./helpers/query-persistence"
export { readErrorCode } from "./helpers/read-error-code"
export { queuedCountOf } from "./helpers/sync-status-transitions"
export { ApiClientProvider, useApiClient } from "./providers/api-client-provider"
export { ClockProvider, systemClock, useClock } from "./providers/clock-provider"
export {
  createDeviceStatusStores,
  DeviceStatusProvider,
  type DeviceStatusStores,
  useDeviceIdentity,
  useDeviceStatusStores,
  usePrinterStatus,
  useSyncStatus,
} from "./providers/device-status-provider"
export { ShellLayoutProvider, useShellLayout } from "./providers/shell-layout-provider"
export { AppShell, type AppShellProps } from "./sections/app-shell"
export { ComingSoonSection } from "./sections/coming-soon-section"
export type { DeviceIdentityStore } from "./stores/device-identity-store"
export type { SyncStatusStore } from "./stores/sync-status-store"
export type { Clock } from "./types/clock"
export { DEVICE_PHASE, type DeviceIdentity } from "./types/device-identity"
export type { NetworkStatusSource } from "./types/network-status"
export type { PersistedCacheStorage } from "./types/persisted-cache-storage"
export { PRINTER_PHASE, type PrinterPhase, type PrinterStatus } from "./types/printer-status"
export { SHELL_LAYOUT, type ShellLayout } from "./types/shell-layout"
export {
  SYNC_PHASE,
  type SyncAttentionItem,
  type SyncQueue,
  type SyncStatus,
} from "./types/sync-status"
