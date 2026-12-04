const SINGLE_ITEM = 1

export const SELL_COPY = {
  title: "Vender",
  channelToggle: "Canal de venta",
  categories: {
    label: "Categorías",
    all: "Todas",
  },
  catalogMissing: {
    title: "Aún no hay catálogo en este dispositivo",
    description:
      "Conéctate a internet una vez para descargarlo. Después puedes vender sin conexión.",
  },
  startingPrice: (price: string) => `Desde ${price}`,
  placeholderPrices: {
    title: "Precios de ejemplo",
    description:
      "Los precios de DiDi Food son de ejemplo hasta que confirmes la lista en Catálogo. Por ahora se muestran los mismos que en Mostrador.",
  },
  picker: {
    description: (groupNames: readonly string[]) =>
      `Elige ${groupNames.map((name) => `el ${name.toLowerCase()}`).join(" y ")}. Al completar, se agrega al carrito.`,
    completeHint: (groupName: string) =>
      `Elige el ${groupName.toLowerCase()} para agregar al carrito.`,
    escapeKey: "Esc",
    escapeHint: "cierra el selector.",
    close: "Cerrar",
  },
  cart: {
    title: "Carrito",
    summary: (channel: string, itemCount: number) =>
      itemCount === SINGLE_ITEM ? `${channel} · 1 producto` : `${channel} · ${itemCount} productos`,
    empty: "Agrega productos para empezar",
    emptyDescription: "Toca un producto del catálogo para sumarlo al pedido.",
    total: "Total",
    decrement: (line: string) => `Quitar una de ${line}`,
    increment: (line: string) => `Agregar una de ${line}`,
    quantity: (line: string) => `Cantidad de ${line}`,
    remove: (line: string) => `Quitar ${line} del carrito`,
    toggleNote: (line: string) => `Nota de ${line}`,
    notePlaceholder: "Nota para cocina (opcional)",
  },
  cta: {
    counter: (total: string) => `Cobrar ${total}`,
    didiFood: (total: string) => `Registrar ${total}`,
  },
  channelSwitch: {
    title: (channel: string) => `¿Cambiar a ${channel}?`,
    description: (channel: string, total: string) =>
      `El carrito se recalcula con los precios de ${channel}. Nuevo total: ${total}.`,
    droppedIntro: (channel: string) =>
      `Estos productos no se venden en ${channel} y se quitan del carrito:`,
    cancel: "Cancelar",
    confirm: (channel: string) => `Cambiar a ${channel}`,
  },
} as const
