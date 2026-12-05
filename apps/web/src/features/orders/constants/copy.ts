const ONE = 1

export const ORDERS_COPY = {
  title: "Pedidos",
  summary: {
    separator: " · ",
    orders: (count: number) => (count === ONE ? "1 pedido" : `${count} pedidos`),
    sales: (amount: string) => `${amount} en ventas`,
    voided: (count: number, amount: string) =>
      count === ONE
        ? `1 anulado (${amount}) no cuenta en los totales`
        : `${count} anulados (${amount}) no cuentan en los totales`,
    queued: (count: number) => `${count} en cola`,
  },
  filters: {
    date: "Fecha",
    today: (day: string) => `Hoy · ${day}`,
    channel: "Canal",
    allChannels: "Todos los canales",
    payment: "Pago",
    allPayments: "Todos los pagos",
    status: "Estado",
    allStatuses: "Todos",
    active: "Vigentes",
    voided: "Anulados",
  },
  // After "Periodo: " in the Exportar CSV menu.
  exportPeriod: {
    today: (day: string) => `hoy, ${day}`,
  },
  table: {
    label: "Pedidos del día",
    folio: "Folio",
    time: "Hora",
    channel: "Canal",
    payment: "Pago",
    total: "Total",
    status: "Estado",
    openColumn: "Detalle",
    open: (folio: string) => `Ver pedido ${folio}`,
  },
  status: {
    synced: "Sincronizado",
    pending: "Pendiente",
    voided: "Anulado",
    priceDrift: "Precio distinto",
    clockSkew: "Hora adelantada",
  },
  empty: {
    title: "Sin pedidos",
    description: "No hay pedidos con estos filtros.",
  },
  failure: {
    list: "No se pudieron cargar los pedidos del servidor.",
    detail: "No se pudo cargar el pedido.",
    retry: "Reintentar",
  },
  offline: {
    title: "Mostrando pedidos de este dispositivo",
    body: "Sin conexión no se ven los pedidos de otros dispositivos ni de días anteriores. Las ventas en cola se sincronizan al volver la conexión.",
    dateLocked: "Solo hoy sin conexión",
  },
  pagination: {
    label: "Páginas de pedidos",
    previous: "Anterior",
    next: "Siguiente",
    page: (page: number, total: number) => `Página ${page} de ${total}`,
  },
  detail: {
    title: (folio: string) => `Pedido ${folio}`,
    meta: (date: string, time: string, device: string) => `${date} · ${time} · ${device}`,
    device: (code: string) => `Dispositivo ${code}`,
    loading: "Cargando pedido…",
    lines: "Productos",
    lineCount: (quantity: number, product: string) => `${quantity} × ${product}`,
    unitPrice: (quantity: number, price: string) => `${quantity} × ${price}`,
    total: "Total",
    received: "Recibido",
    change: "Cambio",
    estimatedCost: "Costo estimado",
    costUnknown: "Sin costo registrado",
    customer: "Cliente",
    note: "Nota para cocina",
    externalRef: "Folio DiDi",
    // The order keeps no catalog price, so the notice cannot quote it.
    priceDriftTitle: "Se cobró con un precio anterior",
    priceDriftBody:
      "El precio cobrado no coincidía con el catálogo: este dispositivo aún no tenía los precios nuevos. El pedido se guarda tal como se cobró.",
    clockSkewTitle: "La hora del dispositivo estaba adelantada",
    clockSkewBody:
      "El pedido se registró con una hora futura. Revisa la fecha y hora del dispositivo.",
    voidedTitle: (time: string) => `Anulado a las ${time}`,
    voidedBody: "No cuenta en ventas ni en el tablero.",
    voidReason: "Motivo:",
    reprintTicket: "Reimprimir ticket",
    reprintKitchen: "Reimprimir comanda",
    reprinted: (folio: string) => `Se reimprimió ${folio}. No se creó otro pedido.`,
    void: "Anular pedido",
    close: "Cerrar",
  },
  void: {
    title: (folio: string) => `¿Anular el pedido ${folio}?`,
    body: "Se queda en el historial marcado como anulado y deja de contar en ventas y en el tablero. No se puede deshacer. Sin conexión, la anulación se guarda y se sincroniza después.",
    reason: "Motivo",
    quickReasons: ["Error al capturar", "El cliente canceló", "Pedido duplicado"],
    reasonHint: (max: number) => `Obligatorio. Hasta ${max} caracteres.`,
    reasonRequired: "Escribe el motivo de la anulación.",
    cancel: "Cancelar",
    confirm: "Anular pedido",
    voided: (folio: string) => `Se anuló ${folio}.`,
    failed: "No se pudo anular el pedido. Intenta de nuevo.",
  },
} as const
