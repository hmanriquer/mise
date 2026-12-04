import {
  SYNC_EVENT_TYPE,
  SYNC_REJECTION_REASON,
  type SyncEventType,
  type SyncRejectionReason,
} from "@workspace/contracts"
import { SYNC_DISPLAY, type SyncDisplay } from "../types/sync-status"

const SINGLE = 1

function salesCount(count: number): string {
  return count === SINGLE ? `${count} venta` : `${count} ventas`
}

export const SYNC_COPY = {
  synced: "Sincronizado",
  offline: "Sin conexión",
  pending: (count: number) => (count === SINGLE ? `${count} pendiente` : `${count} pendientes`),
  offlineQueued: (count: number) => `Sin conexión · ${salesCount(count)} en cola`,
  attention: "Requiere atención",
  deviceRevoked: "Este dispositivo fue desactivado",
  attentionListLabel: "Registros que requieren atención",
  conflict: "El servidor ya tiene otra versión de este registro",
  rejectedWithoutReason: "El servidor rechazó este registro",
} as const

// The sentence under the chip's label in its popover.
export const SYNC_DETAILS_COPY: Record<SyncDisplay, string> = {
  [SYNC_DISPLAY.synced]: "Todo lo registrado en este dispositivo ya está en el servidor.",
  [SYNC_DISPLAY.pending]: "Se envían solos en cuanto haya conexión. Puedes seguir cobrando.",
  [SYNC_DISPLAY.offline]:
    "Las ventas se guardan en este dispositivo y se sincronizan al volver la conexión.",
  [SYNC_DISPLAY.attention]:
    "El servidor no aceptó estos registros. Siguen guardados en este dispositivo.",
  [SYNC_DISPLAY.deviceRevoked]:
    "Las ventas en cola se conservan en este dispositivo, pero ya no se envían.",
}

// Voids and expenses have no folio of their own, so they are named by kind.
export const SYNC_EVENT_LABELS: Record<SyncEventType, string> = {
  [SYNC_EVENT_TYPE.orderCreated]: "Venta",
  [SYNC_EVENT_TYPE.orderVoided]: "Cancelación",
  [SYNC_EVENT_TYPE.expenseCreated]: "Gasto",
}

export const SYNC_REJECTION_COPY: Record<SyncRejectionReason, string> = {
  [SYNC_REJECTION_REASON.invalidEvent]: "Faltan datos o no son válidos",
  [SYNC_REJECTION_REASON.hashMismatch]: "El registro cambió después de guardarse",
  [SYNC_REJECTION_REASON.unknownDevice]: "El servidor no reconoce este dispositivo",
  [SYNC_REJECTION_REASON.invalidPaymentForChannel]: "La forma de pago no aplica a este canal",
  [SYNC_REJECTION_REASON.invalidExternalRef]: "El folio DiDi solo aplica a DiDi Food",
  [SYNC_REJECTION_REASON.invalidTotals]: "Los totales no cuadran",
  [SYNC_REJECTION_REASON.invalidCash]: "El efectivo recibido o el cambio no cuadran",
  [SYNC_REJECTION_REASON.invalidBusinessDate]: "La fecha no coincide con la hora de la venta",
  [SYNC_REJECTION_REASON.unknownVariant]: "Un producto ya no existe en el catálogo",
  [SYNC_REJECTION_REASON.folioTaken]: "El folio ya está ocupado",
  [SYNC_REJECTION_REASON.orderNotFound]: "El pedido a cancelar no existe",
}
