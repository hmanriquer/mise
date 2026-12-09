const ONE = 1

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === ONE ? singular : pluralForm}`
}

export const CATALOG_ADMIN_COPY = {
  title: "Catálogo",
  subtitle: "Solo con conexión. Cada dispositivo toma los cambios en su siguiente actualización.",
  suggestCosts: "Sugerir costos",
  newProduct: "Nuevo producto",
  newCategory: "Nueva categoría",
  placeholderAlert: {
    title: "Precios de DiDi Food pendientes",
    body: (count: number) =>
      `${count === ONE ? "Un precio de DiDi Food es de ejemplo (igual" : `Los ${count} precios de DiDi Food son de ejemplo (iguales`} a Mostrador). Captúralos cuando tengas la lista real; los pedidos ya registrados no cambian.`,
  },
  allCategories: "Todas",
  categoriesLabel: "Categorías",
  table: {
    product: "Producto",
    category: "Categoría",
    variants: "Variantes",
    counter: "Mostrador",
    didi: "DiDi Food",
    cost: "Costo estimado",
    active: "Activo",
    activeFor: (name: string) => `Activo: ${name}`,
    edit: (name: string) => `Editar producto ${name}`,
    editColumn: "Editar",
    none: "—",
    range: (from: string, to: string) => `${from} – ${to}`,
    empty: "No hay productos en esta categoría.",
  },
  badges: {
    costPending: "Costo pendiente",
    didiPending: "Precio DiDi pendiente",
    manual: "Manual",
    suggested: "Sugerido",
  },
  offline: {
    title: "Catálogo necesita conexión",
    body: "Los cambios al catálogo solo se guardan con conexión. Vender sigue funcionando con el último catálogo de este dispositivo.",
  },
  loadFailed: {
    title: "No se pudo cargar el catálogo",
    retry: "Reintentar",
  },
  conflictToast: "Este producto cambió en otro dispositivo. Cargamos la versión más reciente.",
  saveFailed: "No se pudieron guardar los cambios. Intenta otra vez.",
  editor: {
    meta: (category: string, variants: number, version: number) =>
      `${category} · ${plural(variants, "variante", "variantes")} · versión ${version}`,
    name: "Nombre",
    category: "Categoría",
    active: "Activo en Vender",
    prices: "Precios y costo",
    priceTabs: { counter: "Mostrador", didi: "DiDi Food", cost: "Costo estimado" },
    currency: "$",
    didiPlaceholderTitle: "Precios de ejemplo",
    didiPlaceholderBody: (count: number) =>
      count === ONE
        ? "Es igual a Mostrador. Solo queda confirmado si escribes el precio real; si es el mismo, escríbelo de nuevo."
        : `Los ${count} son iguales a Mostrador. Solo se confirman los precios que escribas; si alguno es el mismo, escríbelo de nuevo.`,
    noVariant: "—",
    invalidForm:
      "Revisa los campos marcados: el nombre no puede quedar vacío y los montos van como 45.00.",
    archive: "Archivar producto",
    cancel: "Cancelar",
    save: "Guardar cambios",
    saved: "Cambios guardados. Cada dispositivo los verá en su siguiente actualización.",
    conflictTitle: "Este producto cambió en otro dispositivo",
    conflictBody: (version: number) =>
      `Tus cambios no se guardaron. Cargamos la versión más reciente (versión ${version}): revisa los precios y guarda otra vez.`,
  },
  options: {
    title: "Opciones",
    summary: (name: string, count: number) => `${name} · ${count}`,
    hint: "Al quitar un valor se archivan sus variantes; los pedidos pasados conservan sus nombres.",
    addValue: "Agregar valor",
    valueName: "Nuevo valor",
    newVariantsPrice: "Precio de Mostrador de las nuevas variantes",
    confirmAdd: "Agregar",
    remove: (name: string) => `Quitar ${name}`,
    removeTitle: (name: string) => `¿Quitar «${name}»?`,
    removeBody: (variants: number) =>
      `Se archivan ${plural(variants, "variante", "variantes")} y dejan de venderse. Los pedidos pasados conservan sus nombres.`,
    confirmRemove: "Quitar valor",
    added: "Se agregó el valor y sus variantes.",
    removed: "Se quitó el valor y se archivaron sus variantes.",
  },
  archive: {
    title: (name: string) => `¿Archivar «${name}»?`,
    body: "Deja de venderse en todos los dispositivos. Los pedidos pasados conservan su nombre y precio.",
    cancel: "Cancelar",
    confirm: "Archivar producto",
    done: (name: string) => `Se archivó ${name}.`,
  },
  newProductForm: {
    title: "Nuevo producto",
    description: "Empieza con un solo precio. Las opciones se agregan después.",
    counter: "Precio Mostrador",
    didi: "Precio DiDi Food (opcional)",
    didiHint: "Si lo dejas vacío, queda igual a Mostrador como precio de ejemplo.",
    create: "Crear producto",
    created: (name: string) => `Se creó ${name}.`,
  },
  newCategoryForm: {
    title: "Nueva categoría",
    description: "Aparece al final de las categorías. En Vender se muestra cuando tenga productos.",
    name: "Nombre",
    nameRequired: "Escribe el nombre de la categoría.",
    nameTaken: "Ya existe una categoría con ese nombre.",
    create: "Crear categoría",
    created: (name: string) => `Se creó ${name}. Agrégale productos con Nuevo producto.`,
  },
  suggest: {
    title: "Sugerir costos",
    explanation: (supplies: string, sales: string, range: string) =>
      `Calculado con ${supplies} de insumos entre ${sales} de ventas en Mostrador, ${range}.`,
    ratio: (perPeso: string, percent: number) =>
      `Cada $1.00 vendido usó unos ${perPeso} de insumos (${percent}%). El costo sugerido es el precio de Mostrador por esa proporción.`,
    sameDay: (day: string) => `el ${day}`,
    dayRange: (from: string, to: string) => `del ${from} al ${to}`,
    manualHint:
      "Los costos que capturaste a mano no vienen marcados. Márcalos solo si quieres reemplazarlos.",
    variant: "Variante",
    current: "Costo actual",
    suggested: "Sugerido",
    selectAll: "Seleccionar todas",
    none: "—",
    cancel: "Cancelar",
    accept: (count: number) => `Aceptar seleccionados (${count})`,
    accepted: (count: number) =>
      `Se guardaron ${plural(count, "costo sugerido", "costos sugeridos")}.`,
    loading: "Calculando sugerencias…",
    loadFailed: "No se pudieron calcular las sugerencias.",
    nothingToSuggest: "No hay variantes vendidas en el periodo.",
    insufficientTitle: "Aún no hay suficientes ventas",
    insufficientBody: (orders: number, days: number) =>
      `Para sugerir costos hacen falta ${orders} pedidos en al menos ${days} días con ventas.`,
    missingOrders: (count: number) => plural(count, "pedido", "pedidos"),
    missingDays: (count: number) => plural(count, "día", "días"),
    missingSingular: (part: string) => `Falta ${part}.`,
    missingPlural: (parts: string) => `Faltan ${parts}.`,
    and: " y ",
    noSupplies: "Registra gastos de insumos para calcular la proporción.",
    ordersProgress: "Pedidos",
    daysProgress: "Días con ventas",
    progressValue: (value: number, total: number) => `${value} de ${total}`,
    suppliesSoFar: (amount: string) => `Gastos de insumos registrados hasta hoy: ${amount}.`,
    close: "Cerrar",
  },
} as const
