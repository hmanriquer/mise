// USB interface class 7 is "Printer". Many cheap printers report a vendor class instead, so the
// endpoint search prefers class 7 but falls back to any interface with a bulk OUT endpoint.
export const USB_PRINTER_INTERFACE_CLASS = 7
export const USB_DEFAULT_CONFIGURATION = 1
export const USB_ENDPOINT_DIRECTION_OUT = "out"
export const USB_ENDPOINT_TYPE_BULK = "bulk"
export const USB_TRANSFER_OK = "ok"

// No filter: the POS58C3's vendor/product ids are not recorded yet (ADR 0001), and the
// chooser must list it whatever class it reports.
export const USB_REQUEST_ALL_DEVICES: USBDeviceRequestOptions = { filters: [] }

// WebUSB rejects requestDevice() with this name when the owner closes the chooser.
export const USB_CHOOSER_CANCELLED_ERROR = "NotFoundError"
