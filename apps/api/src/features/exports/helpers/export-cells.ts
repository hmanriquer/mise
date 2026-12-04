import { formatCentsAsDecimal } from "@workspace/contracts"
import {
  CHANNEL_LABELS,
  EMPTY_CELL,
  EXPENSE_CATEGORY_LABELS,
  PAYMENT_METHOD_LABELS,
  VOIDED_LABEL,
} from "../constants/export-columns"
import type { ExpenseExportRow, OrderLineExportRow } from "../types/export-rows"
import { formatLocalTime } from "./local-time"
import { toSpreadsheetText } from "./spreadsheet-text"

function optionalTextCell(value: string | null): string {
  return value === null ? EMPTY_CELL : toSpreadsheetText(value)
}

function optionalMoneyCell(cents: number | null): string {
  return cents === null ? EMPTY_CELL : formatCentsAsDecimal(cents)
}

// In ORDER_EXPORT_COLUMNS order. Voided orders stay in the file with their reason, so the
// accountant sees them; the dashboard leaves them out of every total.
export function toOrderLineCells(row: OrderLineExportRow): string[] {
  return [
    row.folio,
    row.businessDate,
    formatLocalTime(row.soldAt),
    CHANNEL_LABELS[row.channel],
    PAYMENT_METHOD_LABELS[row.paymentMethod],
    optionalTextCell(row.customerName),
    optionalTextCell(row.externalRef),
    toSpreadsheetText(row.productName),
    toSpreadsheetText(row.variantLabel),
    String(row.quantity),
    formatCentsAsDecimal(row.unitPriceCents),
    formatCentsAsDecimal(row.lineTotalCents),
    optionalMoneyCell(row.unitCostCents),
    formatCentsAsDecimal(row.orderTotalCents),
    row.voidedAt === null ? VOIDED_LABEL.live : VOIDED_LABEL.voided,
    optionalTextCell(row.voidReason),
  ]
}

// In EXPENSE_EXPORT_COLUMNS order.
export function toExpenseCells(row: ExpenseExportRow): string[] {
  return [
    row.businessDate,
    formatLocalTime(row.spentAt),
    EXPENSE_CATEGORY_LABELS[row.category],
    toSpreadsheetText(row.description),
    optionalTextCell(row.supplier),
    formatCentsAsDecimal(row.amountCents),
  ]
}
