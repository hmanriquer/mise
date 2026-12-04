import {
  CHANNEL,
  type Channel,
  EXPENSE_CATEGORY,
  type ExpenseCategory,
  PAYMENT_METHOD,
  type PaymentMethod,
} from "@workspace/contracts"

// es-MX: the owner's accountant reads these in Excel.

// One row per sold line; the order's columns repeat on each of its lines.
export const ORDER_EXPORT_COLUMNS = [
  "Folio",
  "Fecha",
  "Hora",
  "Canal",
  "Método de pago",
  "Cliente",
  "Folio DiDi",
  "Producto",
  "Variante",
  "Cantidad",
  "Precio unitario",
  "Importe",
  "Costo unitario",
  "Total del pedido",
  "Cancelado",
  "Motivo de cancelación",
] as const

export const EXPENSE_EXPORT_COLUMNS = [
  "Fecha",
  "Hora",
  "Categoría",
  "Descripción",
  "Proveedor",
  "Monto",
] as const

export const CHANNEL_LABELS: Readonly<Record<Channel, string>> = {
  [CHANNEL.counter]: "Mostrador",
  [CHANNEL.didiFood]: "DiDi Food",
}

export const PAYMENT_METHOD_LABELS: Readonly<Record<PaymentMethod, string>> = {
  [PAYMENT_METHOD.cash]: "Efectivo",
  [PAYMENT_METHOD.cardTerminal]: "Terminal propia",
  [PAYMENT_METHOD.didiFood]: "DiDi Food",
}

export const EXPENSE_CATEGORY_LABELS: Readonly<Record<ExpenseCategory, string>> = {
  [EXPENSE_CATEGORY.supplies]: "Insumos",
  [EXPENSE_CATEGORY.packaging]: "Empaques",
  [EXPENSE_CATEGORY.utilities]: "Servicios",
  [EXPENSE_CATEGORY.other]: "Otros",
}

export const VOIDED_LABEL = { voided: "Sí", live: "No" } as const

// An unknown cost, a missing customer or folio: an empty cell, never "null".
export const EMPTY_CELL = ""
