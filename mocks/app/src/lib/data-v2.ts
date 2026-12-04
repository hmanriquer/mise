/**
 * Mock data for the v2 screens (Pedidos, Gastos, Catálogo, Ajustes, Exportar).
 * "Today" stays Friday 20 November 2026, like the locked v1 set, so folios and
 * totals line up with Inicio and Tablero. Money is in pesos here only because the
 * mock renders it; production keeps integer centavos.
 */

export type OrderChannel = "counter" | "didi_food"
export type OrderPayment = "cash" | "card_terminal" | "didi_food"
export type OrderSync = "synced" | "pending"

export type OrderRow = {
  folio: string
  time: string
  channel: OrderChannel
  payment: OrderPayment
  total: number
  sync: OrderSync
  voided?: boolean
  priceDrift?: boolean
}

/** Server + local rows for today, newest first. A-037 is voided, A-039 carries price_drift. */
export const ORDERS_TODAY: OrderRow[] = [
  {
    folio: "A-042",
    time: "21:14",
    channel: "counter",
    payment: "cash",
    total: 85,
    sync: "synced",
  },
  {
    folio: "A-041",
    time: "20:58",
    channel: "didi_food",
    payment: "didi_food",
    total: 155,
    sync: "synced",
  },
  {
    folio: "A-040",
    time: "20:41",
    channel: "counter",
    payment: "card_terminal",
    total: 70,
    sync: "synced",
  },
  {
    folio: "A-039",
    time: "20:22",
    channel: "counter",
    payment: "cash",
    total: 120,
    sync: "synced",
    priceDrift: true,
  },
  {
    folio: "A-038",
    time: "19:55",
    channel: "counter",
    payment: "cash",
    total: 45,
    sync: "synced",
  },
  {
    folio: "B-011",
    time: "19:48",
    channel: "didi_food",
    payment: "didi_food",
    total: 95,
    sync: "synced",
  },
  {
    folio: "A-037",
    time: "19:31",
    channel: "counter",
    payment: "cash",
    total: 45,
    sync: "synced",
    voided: true,
  },
  {
    folio: "A-036",
    time: "19:12",
    channel: "counter",
    payment: "card_terminal",
    total: 132,
    sync: "synced",
  },
  {
    folio: "B-010",
    time: "18:57",
    channel: "counter",
    payment: "cash",
    total: 60,
    sync: "synced",
  },
  {
    folio: "A-035",
    time: "18:40",
    channel: "counter",
    payment: "cash",
    total: 77,
    sync: "synced",
  },
  {
    folio: "A-034",
    time: "18:26",
    channel: "didi_food",
    payment: "didi_food",
    total: 110,
    sync: "synced",
  },
]

/** Offline: only this device's local records, with the three queued sales from inicio-offline. */
export const ORDERS_TODAY_OFFLINE: OrderRow[] = [
  {
    folio: "A-045",
    time: "21:48",
    channel: "counter",
    payment: "cash",
    total: 85,
    sync: "pending",
  },
  {
    folio: "A-044",
    time: "21:36",
    channel: "counter",
    payment: "card_terminal",
    total: 110,
    sync: "pending",
  },
  {
    folio: "A-043",
    time: "21:29",
    channel: "didi_food",
    payment: "didi_food",
    total: 60,
    sync: "pending",
  },
  ...ORDERS_TODAY.filter((row) => row.folio.startsWith("A-")),
]

export const ORDERS_TODAY_SUMMARY = {
  orders: 18,
  sales: 2480,
  voidedCount: 1,
  voidedAmount: 45,
}
export const ORDERS_OFFLINE_SUMMARY = { orders: 21, sales: 2735, pending: 3 }

export type OrderLine = {
  qty: number
  product: string
  variant?: string
  unit: number
  catalogUnit?: number
}

export type OrderDetail = {
  folio: string
  dateLabel: string
  time: string
  device: string
  channel: OrderChannel
  payment: OrderPayment
  lines: OrderLine[]
  total: number
  received?: number
  change?: number
  estimatedCost: number | null
  customer?: string
  note?: string
  priceDrift?: boolean
  voided?: { time: string; reason: string }
}

export const ORDER_DETAILS: Record<string, OrderDetail> = {
  "A-039": {
    folio: "A-039",
    dateLabel: "Viernes 20 de noviembre",
    time: "20:22",
    device: "Dispositivo A",
    channel: "counter",
    payment: "cash",
    lines: [
      {
        qty: 2,
        product: "Banderilla",
        variant: "Sencilla · Combinada",
        unit: 35,
        catalogUnit: 32,
      },
      { qty: 1, product: "Malteada", unit: 50 },
    ],
    total: 120,
    received: 200,
    change: 80,
    estimatedCost: 41,
    customer: "Mariana",
    note: "Una sin chile",
    priceDrift: true,
  },
  "A-037": {
    folio: "A-037",
    dateLabel: "Viernes 20 de noviembre",
    time: "19:31",
    device: "Dispositivo A",
    channel: "counter",
    payment: "cash",
    lines: [{ qty: 1, product: "Papas a la francesa", unit: 45 }],
    total: 45,
    received: 50,
    change: 5,
    estimatedCost: null,
    voided: {
      time: "19:40",
      reason: "Se capturó dos veces; el pedido bueno es A-038.",
    },
  },
}

export type ExpenseCategory = "supplies" | "packaging" | "utilities" | "other"

export type ExpenseRow = {
  id: string
  date: string
  category: ExpenseCategory
  description: string
  supplier: string | null
  amount: number
}

/** Week 16–22 Nov. Totals match Tablero: Insumos 1,820 · Empaques 480 · Gas 420 · Otros 0. */
export const EXPENSES_WEEK: ExpenseRow[] = [
  {
    id: "g-7",
    date: "Vie 20",
    category: "supplies",
    description: "Salchicha y queso para banderillas",
    supplier: "Costco",
    amount: 780,
  },
  {
    id: "g-6",
    date: "Vie 20",
    category: "packaging",
    description: "Charolas, vasos y popotes",
    supplier: "Desechables La Económica",
    amount: 230,
  },
  {
    id: "g-5",
    date: "Vie 20",
    category: "utilities",
    description: "Hielo y agua de garrafón",
    supplier: null,
    amount: 200,
  },
  {
    id: "g-4",
    date: "Mié 18",
    category: "supplies",
    description: "Harina, aceite y Flamin' Hot",
    supplier: "Abarrotes Doña Lupe",
    amount: 670,
  },
  {
    id: "g-3",
    date: "Mié 18",
    category: "utilities",
    description: "Recarga de gas",
    supplier: "Gas Express",
    amount: 220,
  },
  {
    id: "g-2",
    date: "Lun 16",
    category: "supplies",
    description: "Refrescos y jarabes para sodas",
    supplier: "Distribuidora del Bajío",
    amount: 370,
  },
  {
    id: "g-1",
    date: "Lun 16",
    category: "packaging",
    description: "Vasos de 16 oz con tapa",
    supplier: "Desechables La Económica",
    amount: 250,
  },
]

export const EXPENSE_TOTALS: { category: ExpenseCategory; amount: number }[] = [
  { category: "supplies", amount: 1820 },
  { category: "packaging", amount: 480 },
  { category: "utilities", amount: 420 },
  { category: "other", amount: 0 },
]

export const EXPENSES_WEEK_TOTAL = 2720
export const SUPPLIES_TO_CONSUME = 1640

export type CatalogRow = {
  id: string
  name: string
  category: string
  variants: number
  counter: string
  didi: string
  didiPlaceholder: boolean
  cost: string | null
  costPartial?: boolean
  active: boolean
}

export const CATALOG_ROWS: CatalogRow[] = [
  {
    id: "banderilla",
    name: "Banderilla",
    category: "Banderillas",
    variants: 20,
    counter: "$15.00 – $55.00",
    didi: "$15.00 – $55.00",
    didiPlaceholder: true,
    cost: "$5.00 – $16.00",
    active: true,
  },
  {
    id: "papas-a-la-francesa",
    name: "Papas a la francesa",
    category: "Papas",
    variants: 1,
    counter: "$45.00",
    didi: "$45.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "papas-preparadas",
    name: "Papas preparadas",
    category: "Papas",
    variants: 1,
    counter: "$60.00",
    didi: "$60.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "refresco",
    name: "Refresco",
    category: "Bebidas",
    variants: 1,
    counter: "$30.00",
    didi: "$30.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "soda-italiana",
    name: "Soda italiana",
    category: "Bebidas",
    variants: 1,
    counter: "$40.00",
    didi: "$40.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "mojito-virgen",
    name: "Mojito virgen",
    category: "Bebidas",
    variants: 1,
    counter: "$40.00",
    didi: "$40.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "sunset",
    name: "Sunset",
    category: "Bebidas",
    variants: 1,
    counter: "$45.00",
    didi: "$45.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "cafe-ole",
    name: "Café Olé",
    category: "Bebidas",
    variants: 1,
    counter: "$38.00",
    didi: "$38.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
  {
    id: "malteada",
    name: "Malteada",
    category: "Bebidas",
    variants: 1,
    counter: "$50.00",
    didi: "$50.00",
    didiPlaceholder: true,
    cost: null,
    active: true,
  },
]

/** DiDi Food prices being typed for the Banderilla matrix (row Sencilla already edited). */
export const BANDERILLA_DIDI_DRAFT: Record<string, number[]> = {
  sencilla: [19, 27, 30, 39, 48],
  "flamin-hot": [25, 32, 35, 42, 50],
  "flamin-blue": [25, 32, 35, 42, 50],
  coreana: [30, 37, 40, 47, 55],
}

export const BANDERILLA_COSTS: Record<string, number[]> = {
  sencilla: [5, 7, 8, 10, 11],
  "flamin-hot": [7, 9, 10, 12, 14],
  "flamin-blue": [7, 9, 10, 12, 14],
  coreana: [8, 10, 11, 13, 16],
}

export type CostSuggestionRow = {
  id: string
  label: string
  current: number | null
  source: "manual" | "suggested" | null
  suggested: number
  selected: boolean
}

/** Catalog order (Banderilla, Papas, Bebidas). Ratio 25%: $2,300 of supplies over $9,200 of counter sales. Suggested = round(0.25 × price). */
export const COST_SUGGESTION = {
  range: "del 9 al 20 de noviembre",
  supplySpend: 2300,
  revenue: 9200,
  ratioPct: 25,
  rows: [
    {
      id: "b-sencilla-queso",
      label: "Banderilla · Sencilla · Queso",
      current: 11,
      source: "manual",
      suggested: 10,
      selected: false,
    },
    {
      id: "b-coreana-combinada",
      label: "Banderilla · Coreana · Combinada",
      current: 13,
      source: "manual",
      suggested: 11.75,
      selected: false,
    },
    {
      id: "b-flamin-hot-salchicha",
      label: "Banderilla · Flamin' Hot · Salchicha",
      current: 8.5,
      source: "suggested",
      suggested: 8.75,
      selected: true,
    },
    {
      id: "papas-a-la-francesa",
      label: "Papas a la francesa",
      current: null,
      source: null,
      suggested: 11.25,
      selected: true,
    },
    {
      id: "papas-preparadas",
      label: "Papas preparadas",
      current: null,
      source: null,
      suggested: 15,
      selected: true,
    },
    {
      id: "refresco",
      label: "Refresco",
      current: null,
      source: null,
      suggested: 7.5,
      selected: true,
    },
    {
      id: "soda-italiana",
      label: "Soda italiana",
      current: null,
      source: null,
      suggested: 10,
      selected: true,
    },
    {
      id: "mojito-virgen",
      label: "Mojito virgen",
      current: null,
      source: null,
      suggested: 10,
      selected: true,
    },
    {
      id: "sunset",
      label: "Sunset",
      current: null,
      source: null,
      suggested: 11.25,
      selected: true,
    },
    {
      id: "cafe-ole",
      label: "Café Olé",
      current: null,
      source: null,
      suggested: 9.5,
      selected: true,
    },
    {
      id: "malteada",
      label: "Malteada",
      current: null,
      source: null,
      suggested: 12.5,
      selected: true,
    },
  ] satisfies CostSuggestionRow[],
}

export const COST_SUGGESTION_PROGRESS = {
  orders: 28,
  requiredOrders: 50,
  days: 4,
  requiredDays: 7,
  supplySpend: 1250,
}

export type DeviceRow = {
  code: string
  label: string
  kind: string
  lastSync: string
  current?: boolean
  revoked?: string
}

export const DEVICES: DeviceRow[] = [
  {
    code: "A",
    label: "Mostrador",
    kind: "PC con Windows · Chrome",
    lastSync: "Hoy, 21:16",
    current: true,
  },
  {
    code: "B",
    label: "Tablet",
    kind: "Tablet Android · Chrome",
    lastSync: "Hoy, 21:02",
  },
  {
    code: "C",
    label: "Tablet vieja",
    kind: "Tablet Android · Chrome",
    lastSync: "2 de noviembre",
    revoked: "Desactivado el 3 de noviembre",
  },
]

export type PasskeyRow = {
  name: string
  created: string
  kind: string
  current?: boolean
}

export const PASSKEYS: PasskeyRow[] = [
  {
    name: "PC del mostrador",
    created: "12 de noviembre de 2026",
    kind: "Windows Hello",
    current: true,
  },
  {
    name: "Tablet",
    created: "12 de noviembre de 2026",
    kind: "Bloqueo de pantalla de Android",
  },
]

export const BUSINESS_PROFILE = {
  name: "Reina de Espadas",
  tagline: "Sabor digno de la realeza",
  header: "Para llevar · Lun a dom 18:00–23:00",
  footer: "¡Gracias por tu visita! Vuelve pronto.",
}
