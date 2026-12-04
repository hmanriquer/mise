const ONE = 1

export const EXPORTS_COPY = {
  trigger: "Exportar CSV",
  menuLabel: (period: string) => `Periodo: ${period}`,
  orders: "Pedidos con productos",
  ordersHint: "Una fila por producto",
  expenses: "Gastos",
  expensesHint: "Una fila por gasto",
  otherRange: "Otro rango de fechas…",
  failed: "No se pudo descargar el CSV. Intenta de nuevo.",
  dialog: {
    title: "Exportar CSV",
    description: "Para tu contador y como respaldo.",
    what: "Qué exportar",
    range: "Fechas",
    days: (count: number) => (count === ONE ? "1 día" : `${count} días`),
    // "Del 1 al 20 de noviembre de 2026 · 20 días"
    rangeLabel: (from: string, to: string, days: string) => `Del ${from} al ${to} · ${days}`,
    singleDay: (day: string) => `El ${day} · 1 día`,
    dayOfMonth: (day: string, month: string) => `${day} de ${month}`,
    withYear: (dayOfMonth: string, year: string) => `${dayOfMonth} de ${year}`,
    pickRange: "Elige el primer y el último día.",
    tooLong: (max: number) => `El rango no puede pasar de ${max} días.`,
    maxRange: (max: number) => `Hasta ${max} días. Abre en Excel con acentos.`,
    cancel: "Cancelar",
    download: "Descargar CSV",
  },
} as const
