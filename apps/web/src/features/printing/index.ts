// The ESC/POS encoder and WebUSB stay out of this barrel's eager imports: the encoder loads
// lazily (encode-esc-pos-lazily) and WebUSB is only touched when a transport is built.
export { TicketPreviewCard } from "./components/ticket-preview/ticket-preview-card"
export { PRINTING_COPY } from "./constants/copy"
export { PRINTER_SETUP_COPY } from "./constants/setup-copy"
export { DEFAULT_TICKET_PROFILE } from "./constants/ticket-profile"
export { buildCustomerTicket } from "./helpers/build-customer-ticket"
export { buildKitchenTicket } from "./helpers/build-kitchen-ticket"
export {
  type BrowserPrintingDependencies,
  createBrowserPrintingService,
} from "./helpers/create-browser-printing-service"
export type { PrintingService } from "./helpers/create-printing-service"
export { selectOrderTickets, toTicketOrder } from "./helpers/select-order-tickets"
export { PrintingProvider, usePrinting } from "./providers/printing-provider"
export {
  BUSINESS_PROFILE_QUERY_KEY,
  createApiTicketProfileLoader,
  useBusinessProfile,
} from "./queries/ticket-profile-query"
export { PrinterSetupSection } from "./sections/printer-setup-section"
export { PrintingSpikePage } from "./spike/sections/printing-spike-page"
export { PRINT_OUTCOME, type PrintOutcome } from "./types/print-outcome"
export {
  PRINTER_ADAPTER,
  type PrinterAdapter,
  type PrinterConfig,
  type PrinterConfigStore,
  printerConfigSchema,
} from "./types/printer-config"
export type { PrinterTransport } from "./types/printer-transport"
export { TICKET_KIND, type TicketDocument, type TicketKind } from "./types/ticket-document"
export type { TicketOptions, TicketOrder } from "./types/ticket-order"
export type { LoadTicketProfile, TicketProfile } from "./types/ticket-profile"
