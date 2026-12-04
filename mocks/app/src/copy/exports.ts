/** es-MX copy for the "Exportar CSV" menu (Pedidos, Gastos, Tablero). Production: features/exports/constants/copy.ts */
export const EXPORTS_COPY = {
  trigger: "Exportar CSV",
  menuLabel: (period: string) => `Periodo: ${period}`,
  orders: "Pedidos con productos",
  ordersHint: "Una fila por producto",
  expenses: "Gastos",
  expensesHint: "Una fila por gasto",
  otherRange: "Otro rango de fechas…",
  offline: "Exportar necesita conexión",
  dialog: {
    title: "Exportar CSV",
    description: "Para tu contador y como respaldo.",
    what: "Qué exportar",
    range: "Fechas",
    rangeLabel: "Del 1 al 20 de noviembre de 2026 · 20 días",
    maxRange: "Hasta 366 días. Abre en Excel con acentos.",
    cancel: "Cancelar",
    download: "Descargar CSV",
  },
} as const
