// The quick "Recibido" amounts, in pesos: the bills the counter usually gets.
export const CASH_QUICK_AMOUNTS_PESOS = [50, 100, 200, 500] as const

// Pesos with at most two decimals ("100", "85.5", "85.50"). More whole digits than any counter
// sale needs would only hide a typo.
export const RECEIVED_AMOUNT_PATTERN = /^\d{1,6}(?:\.\d{0,2})?$/
