import { describePrinterTransportContract } from "./support/printer-transport-contract"
import { createKioskHarness, createWebUsbHarness } from "./support/transport-harnesses"

describePrinterTransportContract("KioskBrowserPrintTransport", createKioskHarness)
describePrinterTransportContract("WebUsbTransport", createWebUsbHarness)
