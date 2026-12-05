/** es-MX copy for /catalogo. Production: features/catalog/constants/copy.ts */
export const CATALOG_COPY = {
  title: "Catálogo",
  subtitle:
    "Solo con conexión. Cada dispositivo toma los cambios en su siguiente actualización.",
  suggestCosts: "Sugerir costos",
  newProduct: "Nuevo producto",
  placeholderAlert: {
    title: "Precios de DiDi Food pendientes",
    body: "Los 28 precios de DiDi Food son de ejemplo (iguales a Mostrador). Captúralos cuando tengas la lista real; los pedidos ya registrados no cambian.",
  },
  tabs: {
    all: "Todas",
    banderillas: "Banderillas",
    papas: "Papas",
    bebidas: "Bebidas",
  },
  table: {
    product: "Producto",
    category: "Categoría",
    variants: "Variantes",
    counter: "Mostrador",
    didi: "DiDi Food",
    cost: "Costo estimado",
    active: "Activo",
    edit: "Editar producto",
  },
  badges: {
    costPending: "Costo pendiente",
    didiPending: "Precio DiDi pendiente",
    manual: "Manual",
    suggested: "Sugerido",
  },
  editor: {
    meta: (category: string, variants: number, version: number) =>
      `${category} · ${variants} variantes · versión ${version}`,
    name: "Nombre",
    category: "Categoría",
    active: "Activo en Vender",
    options: "Opciones",
    addValue: "Agregar valor",
    optionHint:
      "Al quitar un valor se archivan sus variantes; los pedidos pasados conservan sus nombres.",
    prices: "Precios y costo",
    priceTabs: {
      counter: "Mostrador",
      didi: "DiDi Food",
      cost: "Costo estimado",
    },
    matrixCorner: "Sabor / Relleno",
    didiPlaceholderTitle: "Precios de ejemplo",
    didiPlaceholderBody:
      "Son iguales a Mostrador. Al guardar, los 20 quedan confirmados.",
    archive: "Archivar producto",
    cancel: "Cancelar",
    save: "Guardar cambios",
    conflictTitle: "Este producto cambió en otro dispositivo",
    conflictBody:
      "Tus cambios no se guardaron. Cargamos la versión más reciente (versión 8): revisa los precios y guarda otra vez.",
  },
  suggest: {
    title: "Sugerir costos",
    explanation: (supplies: string, sales: string, range: string) =>
      `Calculado con ${supplies} de insumos entre ${sales} de ventas en Mostrador, ${range}.`,
    ratio: (pct: number) =>
      `Cada $1.00 vendido usó unos $${(pct / 100).toFixed(2)} de insumos (${pct}%). El costo sugerido es el precio de Mostrador por esa proporción.`,
    manualHint:
      "Los costos que capturaste a mano no vienen marcados. Márcalos solo si quieres reemplazarlos.",
    variant: "Variante",
    current: "Costo actual",
    suggested: "Sugerido",
    selectAll: "Seleccionar todas",
    none: "—",
    cancel: "Cancelar",
    accept: (count: number) => `Aceptar seleccionados (${count})`,
    insufficientTitle: "Aún no hay suficientes ventas",
    insufficientBody: (orders: number, days: number) =>
      `Para sugerir costos hacen falta 50 pedidos en al menos 7 días con ventas. Faltan ${orders} pedidos y ${days} días.`,
    ordersProgress: "Pedidos",
    daysProgress: "Días con ventas",
    progressValue: (value: number, total: number) => `${value} de ${total}`,
    suppliesSoFar: (amount: string) =>
      `Gastos de insumos registrados hasta hoy: ${amount}.`,
    close: "Cerrar",
  },
} as const
