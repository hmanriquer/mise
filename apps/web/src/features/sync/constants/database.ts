export const MISE_DATABASE_NAME = "mise"

// Rows of the deviceState table.
export const DEVICE_STATE_KEY = {
  device: "device",
  folioCounter: "folio-counter",
} as const

// Tables that hold a single value (catalogSnapshot, printerConfig) keep it under this key.
export const SINGLE_RECORD_KEY = "current"
