import {
  EXPENSE_CATEGORY,
  type ExpenseCategory,
  REPORT_PERIOD,
  type ReportPeriod,
} from "@workspace/contracts"

const SINGLE_PRODUCT = 1

function productsWithoutCost(count: number): string {
  return count === SINGLE_PRODUCT ? "1 producto sin costo" : `${count} productos sin costo`
}

export const DASHBOARD_COPY = {
  title: "Tablero",
  period: {
    label: "Periodo",
    previous: "Periodo anterior",
    next: "Periodo siguiente",
    jumpToDate: "Ir a una fecha",
    week: (from: string, to: string) => `Semana del ${from} al ${to}`,
    dayOfMonth: (day: string, month: string) => `${day} de ${month}`,
    withYear: (date: string, year: string) => `${date} de ${year}`,
    weekdayAndDay: (weekday: string, day: string) => `${weekday} ${day}`,
  },
  kpis: {
    sales: "Ventas",
    expenses: "Gastos",
    estimatedCost: "Costo estimado",
    estimatedMargin: "Margen estimado",
    cashFlow: "Flujo del periodo",
    orders: "Pedidos",
    averageTicket: "Ticket promedio",
    noMargin: "Sin costos",
    noComparison: "—",
    noComparisonDescription: "Sin periodo anterior para comparar",
    changeDescription: (delta: string) => `vs periodo anterior (${delta})`,
  },
  coverage: {
    title: (pct: string) => `Margen estimado sobre el ${pct} de las ventas con costo registrado`,
    description: (covered: string, total: string, count: number) =>
      `El margen usa ${covered} de ${total} en ventas. Hay ${productsWithoutCost(count)}.`,
    action: "Complétalos en Catálogo",
    actionSuffix: " para un margen más preciso.",
  },
  offline: {
    title: (savedAt: string) => `Sin conexión: mostrando datos del ${savedAt}`,
    description: "Los números se actualizan cuando vuelva la conexión.",
    savedAt: (dayAndMonth: string, time: string) => `${dayAndMonth} a las ${time}`,
    emptyTitle: "Sin conexión",
    emptyDescription: "Este periodo no se ha cargado en este dispositivo. Conéctate para verlo.",
  },
  error: {
    title: "No se pudo cargar el tablero",
    description: "Revisa tu conexión e inténtalo de nuevo.",
    retry: "Reintentar",
  },
  chart: {
    title: "Ventas y gastos",
    sales: "Ventas",
    expenses: "Gastos",
    description: {
      [REPORT_PERIOD.day]: "Del día.",
      [REPORT_PERIOD.week]: "Por día de la semana.",
      [REPORT_PERIOD.month]: "Por día del mes.",
    } satisfies Record<ReportPeriod, string>,
    upcomingDays: " Los días que faltan todavía no tienen movimiento.",
  },
  breakdown: {
    title: "Cómo se vendió",
    byChannel: "Por canal",
    byPaymentMethod: "Por método de pago",
  },
  topProducts: {
    title: "Productos más vendidos",
    product: "Producto",
    quantity: "Piezas",
    sales: "Ventas",
    empty: "Sin ventas en este periodo.",
  },
  supplies: {
    title: "Insumos por consumir (estimado)",
    description:
      "Compras de insumos y empaques menos el costo estimado de lo vendido, en todo el historial.",
    negativeTitle: "Tus costos estimados podrían estar bajos",
    negativeDescription: "Lo vendido ya consumió más de lo que compraste. Revisa los costos en",
    coverageHint: (pct: string, count: number) =>
      `Margen calculado sobre el ${pct} de las ventas; ${productsWithoutCost(count)}.`,
    catalogLink: "Catálogo",
    expenses: {
      [REPORT_PERIOD.day]: "Gastos del día",
      [REPORT_PERIOD.week]: "Gastos de la semana",
      [REPORT_PERIOD.month]: "Gastos del mes",
    } satisfies Record<ReportPeriod, string>,
    amount: "Monto",
  },
  loading: "Cargando tablero…",
} as const

export const PERIOD_LABELS: Record<ReportPeriod, string> = {
  [REPORT_PERIOD.day]: "Día",
  [REPORT_PERIOD.week]: "Semana",
  [REPORT_PERIOD.month]: "Mes",
}

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  [EXPENSE_CATEGORY.supplies]: "Insumos",
  [EXPENSE_CATEGORY.packaging]: "Empaques y desechables",
  [EXPENSE_CATEGORY.utilities]: "Gas y servicios",
  [EXPENSE_CATEGORY.other]: "Otros",
}
