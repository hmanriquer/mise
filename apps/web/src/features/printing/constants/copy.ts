import { CHANNEL, type Channel, PAYMENT_METHOD, type PaymentMethod } from "@workspace/contracts"

export const PRINTING_COPY = {
  ticket: {
    reprint: "REIMPRESIÓN",
    folio: "Folio",
    date: "Fecha",
    time: "Hora",
    channel: "Canal",
    customer: "Cliente",
    payment: "Pago",
    total: "TOTAL",
    cashReceived: "Recibido",
    change: "Cambio",
    note: "Nota",
    notFiscal: "Este ticket no es un comprobante fiscal",
    labeled: (label: string, value: string) => `${label}: ${value}`,
    itemQuantity: (quantity: number, productName: string) => `${quantity} x ${productName}`,
  },
  kitchen: {
    title: "COMANDA",
    didiFolio: "Folio DiDi",
  },
  channel: {
    [CHANNEL.counter]: "Mostrador",
    [CHANNEL.didiFood]: "DiDi Food",
  } satisfies Record<Channel, string>,
  // The kitchen reads the channel at a glance, so its marker is in capitals.
  kitchenChannel: {
    [CHANNEL.counter]: "MOSTRADOR",
    [CHANNEL.didiFood]: "DIDI FOOD",
  } satisfies Record<Channel, string>,
  payment: {
    [PAYMENT_METHOD.cash]: "Efectivo",
    [PAYMENT_METHOD.cardTerminal]: "Terminal propia",
    [PAYMENT_METHOD.didiFood]: "DiDi Food",
  } satisfies Record<PaymentMethod, string>,
  toast: {
    printFailed: "No se pudo imprimir",
    printFailedDetail: "La venta quedó guardada. Revisa la impresora y vuelve a intentar.",
    retry: "Reintentar",
    dialogShown: "Se abrió el diálogo de impresión",
    dialogShownDetail:
      "Abre Mise con el acceso directo de impresión directa (--kiosk-printing) para imprimir sin diálogo.",
  },
  errors: {
    noPrinterPaired: "No hay impresora vinculada",
    noBulkOutEndpoint: "La impresora no tiene un endpoint bulk OUT",
    transferFailed: "La impresora no recibió el ticket",
    noPrintFrame: "No se pudo preparar el ticket para imprimir",
  },
} as const
