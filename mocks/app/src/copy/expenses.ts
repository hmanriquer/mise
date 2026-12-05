/** es-MX copy for /gastos. Production: features/expenses/constants/copy.ts */
export const EXPENSES_COPY = {
  title: "Gastos",
  periodLabel: "Semana del 16 al 22 de noviembre",
  register: "Registrar gasto",
  periods: { day: "Día", week: "Semana", month: "Mes" },
  previousPeriod: "Periodo anterior",
  nextPeriod: "Periodo siguiente",
  categoryFilter: "Todas las categorías",
  table: {
    title: "Gastos de la semana",
    description:
      "Del más reciente al más antiguo. Editar y eliminar necesitan conexión.",
    date: "Fecha",
    category: "Categoría",
    descriptionColumn: "Descripción",
    supplier: "Proveedor",
    amount: "Monto",
    actions: "Acciones",
    noSupplier: "—",
    edit: "Editar",
    delete: "Eliminar",
  },
  totals: {
    title: "Por categoría",
    total: "Total",
  },
  supplies: {
    title: "Insumos por consumir (estimado)",
    body: "Compras de insumos y empaques menos el costo estimado de lo vendido, en todo el historial.",
  },
  form: {
    newTitle: "Registrar gasto",
    newDescription:
      "Se guarda en este dispositivo aunque no haya conexión y se sincroniza después.",
    editTitle: "Editar gasto",
    editDescription: "Los cambios se guardan con conexión.",
    amount: "Monto",
    amountHint: "Hasta $50,000.00, con dos decimales.",
    category: "Categoría",
    categoryHint:
      "Insumos y Empaques cuentan para insumos por consumir y para sugerir costos.",
    description: "Descripción",
    descriptionPlaceholder: "Qué compraste",
    supplier: "Proveedor",
    supplierPlaceholder: "Opcional",
    date: "Fecha",
    today: "Hoy, viernes 20 de noviembre",
    cancel: "Cancelar",
    save: "Guardar gasto",
    saveChanges: "Guardar cambios",
    delete: "Eliminar gasto",
    conflictTitle: "Este gasto cambió en otro dispositivo",
    conflictBody:
      "Cargamos la versión más reciente y tus cambios no se guardaron. Revisa los datos y guarda otra vez.",
  },
  deleteDialog: {
    title: "¿Eliminar este gasto?",
    body: "Deja de contar en los totales y en el tablero.",
    confirm: "Eliminar",
  },
} as const

export const EXPENSE_CATEGORY_LABEL = {
  supplies: "Insumos",
  packaging: "Empaques y desechables",
  utilities: "Gas y servicios",
  other: "Otros",
} as const
