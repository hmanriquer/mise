const DEVICE_CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

// Folios read `{code}-{seq}`, so a business has at most one active device per letter.
export const DEVICE_CODES: readonly string[] = [...DEVICE_CODE_ALPHABET]

export const DEVICE_ENTITY_TYPE = "device"

// Before a device's first sale of the day.
export const NO_FOLIO_SEQ = 0
