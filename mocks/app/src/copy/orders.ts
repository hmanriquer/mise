/** es-MX copy for /pedidos. Production: features/orders/constants/copy.ts */
export const ORDERS_COPY = {
  title: "Pedidos",
  todayLabel: "Hoy · viernes 20 de noviembre",
  summary: (orders: number, sales: string) =>
    `${orders} pedidos · ${sales} en ventas`,
  voidedSummary: (count: number, amount: string) =>
    `${count} anulado (${amount}) no cuenta en los totales`,
  pendingSummary: (count: number) => `${count} en cola`,
  filters: {
    date: "Fecha",
    channel: "Canal",
    allChannels: "Todos los canales",
    payment: "Pago",
    allPayments: "Todos los pagos",
    status: "Estado",
    allStatuses: "Todos",
    active: "Vigentes",
    voided: "Anulados",
  },
  table: {
    folio: "Folio",
    time: "Hora",
    channel: "Canal",
    payment: "Pago",
    total: "Total",
    status: "Estado",
    open: "Ver pedido",
  },
  status: {
    synced: "Sincronizado",
    pending: "Pendiente",
    voided: "Anulado",
    priceDrift: "Precio distinto",
    clockSkew: "Hora adelantada",
  },
  offline: {
    title: "Mostrando pedidos de este dispositivo",
    body: "Sin conexión no se ven los pedidos de otros dispositivos ni de días anteriores. Las ventas en cola se sincronizan al volver la conexión.",
    dateLocked: "Solo hoy sin conexión",
  },
  detail: {
    title: (folio: string) => `Pedido ${folio}`,
    meta: (date: string, time: string, device: string) =>
      `${date} · ${time} · ${device}`,
    lines: "Productos",
    total: "Total",
    received: "Recibido",
    change: "Cambio",
    estimatedCost: "Costo estimado",
    costUnknown: "Sin costo registrado",
    customer: "Cliente",
    note: "Nota para cocina",
    externalRef: "Folio DiDi",
    priceDriftTitle: "Se cobró con un precio anterior",
    priceDriftBody: (sold: string, catalog: string) =>
      `Se cobró a ${sold} y el catálogo ya decía ${catalog}: este dispositivo aún no tenía los precios nuevos. El pedido se guarda tal como se cobró.`,
    clockSkewTitle: "La hora del dispositivo estaba adelantada",
    clockSkewBody:
      "El pedido se registró con una hora futura. Revisa la fecha y hora del dispositivo.",
    voidedTitle: (time: string) => `Anulado a las ${time}`,
    voidedBody: "No cuenta en ventas ni en el tablero.",
    voidReason: "Motivo",
    reprintTicket: "Reimprimir ticket",
    reprintKitchen: "Reimprimir comanda",
    /** Toast after a reprint. The paper says "REIMPRESIÓN" (PRINTING_COPY.ticket.reprint). */
    reprinted: (folio: string) =>
      `Se reimprimió ${folio}. No se creó otro pedido.`,
    void: "Anular pedido",
    close: "Cerrar",
  },
  void: {
    title: (folio: string) => `¿Anular el pedido ${folio}?`,
    body: "Se queda en el historial marcado como anulado y deja de contar en ventas y en el tablero. No se puede deshacer. Sin conexión, la anulación se guarda y se sincroniza después.",
    reason: "Motivo",
    quickReasons: [
      "Error al capturar",
      "El cliente canceló",
      "Pedido duplicado",
    ],
    reasonHint: (min: number) =>
      `Obligatorio. Escribe al menos ${min} caracteres.`,
    cancel: "Cancelar",
    confirm: "Anular pedido",
  },
} as const

/** Shared labels. Production: from contracts enums via each feature's copy. */
export const CHANNEL_LABEL = {
  counter: "Mostrador",
  didi_food: "DiDi Food",
} as const
export const PAYMENT_LABEL = {
  cash: "Efectivo",
  card_terminal: "Terminal propia",
  didi_food: "DiDi Food",
} as const
