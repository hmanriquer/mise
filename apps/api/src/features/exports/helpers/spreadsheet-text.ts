// Excel runs a cell that starts with one of these as a formula. Text the owner typed (customer
// names, notes, suppliers) goes to an accountant's spreadsheet, so it is forced to plain text.
const FORMULA_TRIGGER = /^[=+\-@\t\r]/
const TEXT_PREFIX = "'"

export function toSpreadsheetText(value: string): string {
  return FORMULA_TRIGGER.test(value) ? `${TEXT_PREFIX}${value}` : value
}
