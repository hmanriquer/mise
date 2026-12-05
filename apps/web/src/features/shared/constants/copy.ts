import { SYNC_COPY } from "./sync-copy"

export const SHARED_COPY = {
  appName: "Mise",
  businessName: "Reina de Espadas",
  tagline: "Sabor digno de la realeza",
  notFound: {
    title: "No encontramos esta página",
    action: "Ir a Inicio",
  },
  nav: {
    label: "Navegación",
    home: "Inicio",
    sell: "Vender",
    orders: "Pedidos",
    expenses: "Gastos",
    dashboard: "Tablero",
    catalog: "Catálogo",
    settings: "Ajustes",
  },
  shell: {
    openNavigation: "Abrir navegación",
    loading: "Cargando Mise…",
  },
  placeholder: {
    comingSoon: "Esta sección llega pronto.",
  },
  sync: SYNC_COPY,
  printer: {
    ready: "Impresora lista",
    unavailable: "Sin impresora",
    needsReconnect: "Reconectar impresora",
    printDialogShown: "Impresión con diálogo",
  },
  device: {
    loading: "Cargando dispositivo…",
    unregistered: "Dispositivo sin registrar",
    registered: (code: string, label: string) => `Dispositivo ${code} · ${label}`,
  },
  dates: {
    dayAndMonth: (weekday: string, day: string, month: string) => `${weekday} ${day} de ${month}`,
    withYear: (dayAndMonth: string, year: string) => `${dayAndMonth} de ${year}`,
    calendarDate: (day: string, month: string, year: string) => `${day} de ${month} de ${year}`,
  },
} as const
