import { CHANNEL, type Channel, PAYMENT_METHOD, type PaymentMethod } from "@workspace/contracts"

const SINGLE_SALE = 1

export const HOME_COPY = {
  greeting: (name: string) => `Hola, ${name}`,
  newSale: "Nueva venta",
  kpis: {
    sales: "Ventas de hoy",
    orders: "Pedidos",
    averageTicket: "Ticket promedio",
  },
  tickets: {
    title: "Últimos tickets",
    description: "Folios de hoy en este dispositivo, del más reciente al más antiguo.",
    empty: "Aún no hay ventas hoy en este dispositivo.",
    queued: "En cola",
    metaSeparator: " · ",
  },
  deviceStatus: {
    title: "Estado del dispositivo",
    queueEmpty: "La cola está vacía.",
    queued: (count: number) =>
      count === SINGLE_SALE
        ? "Hay 1 venta esperando a sincronizarse. Puedes seguir cobrando."
        : `Hay ${count} ventas esperando a sincronizarse. Puedes seguir cobrando.`,
    printerReady: "La impresora POS58C3 está lista para el ticket de cliente y el de cocina.",
    printerUnavailable: "Conecta la impresora POS58C3 para imprimir los tickets.",
  },
  offline: {
    title: "Sin conexión",
    description: "Las ventas se guardan en este dispositivo y se sincronizan después.",
    printerStillReady: "La impresora sigue disponible.",
  },
  shortcuts: {
    title: "Atajos",
    dashboard: "Ver tablero",
    expense: "Registrar gasto",
  },
} as const

export const CHANNEL_LABELS: Record<Channel, string> = {
  [CHANNEL.counter]: "Mostrador",
  [CHANNEL.didiFood]: "DiDi Food",
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PAYMENT_METHOD.cash]: "Efectivo",
  [PAYMENT_METHOD.cardTerminal]: "Terminal propia",
  [PAYMENT_METHOD.didiFood]: "DiDi Food",
}
