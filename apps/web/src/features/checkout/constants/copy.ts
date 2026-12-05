import { CHANNEL } from "@workspace/contracts"

const QUEUED_PRINT_NOTE = "Si no hay conexión, la venta queda en cola y el ticket se imprime igual."

export const CHECKOUT_COPY = {
  channels: {
    [CHANNEL.counter]: {
      title: "Cobrar pedido",
      description: `Se imprime el ticket de cliente y el de cocina. ${QUEUED_PRINT_NOTE}`,
      confirm: "Cobrar e imprimir",
    },
    [CHANNEL.didiFood]: {
      title: "Registrar pedido DiDi",
      description: `Se imprime solo el ticket de cocina. ${QUEUED_PRINT_NOTE}`,
      confirm: "Registrar venta DiDi e imprimir",
    },
  },
  manualRecord: {
    title: "Registro manual",
    description:
      "Sin conexión con DiDi Food. Captura el pedido aquí para tu control; DiDi no se actualiza.",
  },
  products: {
    title: "Productos",
    unitPrice: (quantity: number, price: string) => `${quantity} × ${price}`,
    total: "Total",
  },
  payment: {
    label: "Método de pago",
  },
  cash: {
    received: "Recibido",
    currencySymbol: "$",
    receivedPlaceholder: "0.00",
    invalidReceived: "Escribe una cantidad en pesos, por ejemplo 100 o 85.50.",
    quickAmounts: "Montos rápidos",
    exact: "Exacto",
    // A bill, in whole pesos: "$100".
    quickAmount: (pesos: number) => `$${pesos}`,
    change: "Cambio",
    missing: "Falta",
  },
  details: {
    externalRef: "Folio DiDi",
    externalRefPlaceholder: "Opcional, ej. 45821",
    customerName: "Nombre del cliente",
    customerNamePlaceholder: "Para llamar el pedido",
    note: "Nota para cocina",
    notePlaceholder: "Opcional",
  },
  back: "Volver al carrito",
  submitting: "Guardando la venta",
  done: {
    title: "Venta registrada",
    description: "La venta quedó guardada en este dispositivo y los tickets van a la impresora.",
    folioLabel: "Folio",
    newOrder: "Nuevo pedido",
  },
  failure: {
    title: "No se guardó la venta",
    deviceNotRegistered:
      "Este dispositivo aún no tiene código. Conéctate a internet para registrarlo y vuelve a intentarlo.",
    notRecorded: "Intenta de nuevo. Si sigue fallando, recarga la página.",
  },
} as const
