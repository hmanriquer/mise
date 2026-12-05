import {
  EXPENSE_MAX_CENTS,
  formatMxn,
  REPORT_PERIOD,
  type ReportPeriod,
} from "@workspace/contracts"

const MAX_AMOUNT = formatMxn(EXPENSE_MAX_CENTS)

export const EXPENSES_COPY = {
  title: "Gastos",
  register: "Registrar gasto",
  categoryFilter: "Todas las categorías",
  table: {
    title: {
      [REPORT_PERIOD.day]: "Gastos del día",
      [REPORT_PERIOD.week]: "Gastos de la semana",
      [REPORT_PERIOD.month]: "Gastos del mes",
    } satisfies Record<ReportPeriod, string>,
    description: "Del más reciente al más antiguo. Editar y eliminar necesitan conexión.",
    date: "Fecha",
    category: "Categoría",
    descriptionColumn: "Descripción",
    amount: "Monto",
    actions: "Acciones",
    rowActions: (description: string) => `Acciones de ${description}`,
    noSupplier: "—",
    edit: "Editar",
    delete: "Eliminar",
    empty: "Sin gastos en este periodo.",
    loading: "Cargando gastos…",
  },
  pages: {
    label: "Páginas de gastos",
    previous: "Anterior",
    next: "Siguiente",
    current: (page: number, total: number) => `Página ${page} de ${total}`,
  },
  totals: {
    title: "Por categoría",
    total: "Total",
  },
  supplies: {
    title: "Insumos por consumir (estimado)",
    body: "Compras de insumos y empaques menos el costo estimado de lo vendido, en todo el historial.",
    unavailable: "—",
  },
  offline: {
    title: "Sin conexión",
    description:
      "La lista y los totales necesitan conexión. Puedes registrar gastos: se sincronizan después.",
  },
  listError: {
    title: "No se pudieron cargar los gastos",
    description: "Revisa tu conexión e inténtalo de nuevo.",
    retry: "Reintentar",
  },
  form: {
    newTitle: "Registrar gasto",
    newDescription:
      "Se guarda en este dispositivo aunque no haya conexión y se sincroniza después.",
    editTitle: "Editar gasto",
    editDescription: "Los cambios se guardan con conexión.",
    amount: "Monto",
    currencySymbol: "$",
    amountPlaceholder: "0.00",
    amountHint: `Hasta ${MAX_AMOUNT}, con dos decimales.`,
    category: "Categoría",
    categoryHint: "Insumos y Empaques cuentan para insumos por consumir y para sugerir costos.",
    description: "Descripción",
    descriptionPlaceholder: "Qué compraste",
    supplier: "Proveedor",
    supplierPlaceholder: "Opcional",
    date: "Fecha",
    today: (date: string) => `Hoy, ${date}`,
    cancel: "Cancelar",
    close: "Cerrar",
    save: "Guardar gasto",
    saveChanges: "Guardar cambios",
    saving: "Guardando…",
    delete: "Eliminar gasto",
    conflictTitle: "Este gasto cambió en otro dispositivo",
    conflictBody:
      "Cargamos la versión más reciente y tus cambios no se guardaron. Revisa los datos y guarda otra vez.",
    errors: {
      amount: `Escribe un monto mayor a cero y hasta ${MAX_AMOUNT}, con dos decimales como máximo.`,
      description: "Escribe qué compraste.",
      descriptionTooLong: "La descripción es muy larga.",
      supplierTooLong: "El nombre del proveedor es muy largo.",
    },
    failures: {
      deviceNotRegistered: "Este dispositivo aún no tiene código. Regístralo para guardar gastos.",
      notRecorded: "No se pudo guardar el gasto. Inténtalo de nuevo.",
      notSaved: "No se pudieron guardar los cambios. Revisa tu conexión e inténtalo de nuevo.",
    },
  },
  deleteDialog: {
    title: "¿Eliminar este gasto?",
    body: "Deja de contar en los totales y en el tablero.",
    cancel: "Cancelar",
    confirm: "Eliminar",
  },
  toasts: {
    recorded: "Gasto registrado",
    recordedDescription: "Quedó guardado en este dispositivo y se sincroniza solo.",
    saved: "Cambios guardados",
    deleted: "Gasto eliminado",
    deleteFailed: "No se pudo eliminar el gasto. Revisa tu conexión.",
    missing: "Este gasto ya no existe. Se eliminó en otro dispositivo.",
  },
} as const
