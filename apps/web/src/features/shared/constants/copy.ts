const SINGLE_SALE = 1

function salesCount(count: number): string {
  return count === SINGLE_SALE ? `${count} venta` : `${count} ventas`
}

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
  sync: {
    synced: "Sincronizado",
    offline: "Sin conexión",
    pending: (count: number) => `${salesCount(count)} por sincronizar`,
    offlineQueued: (count: number) => `Sin conexión · ${salesCount(count)} en cola`,
  },
  printer: {
    ready: "Impresora lista",
    unavailable: "Sin impresora",
    needsReconnect: "Reconectar impresora",
    printDialogShown: "Impresión con diálogo",
  },
  device: {
    unregistered: "Dispositivo sin registrar",
    registered: (code: string, label: string) => `Dispositivo ${code} · ${label}`,
  },
  dates: {
    dayAndMonth: (weekday: string, day: string, month: string) => `${weekday} ${day} de ${month}`,
    withYear: (dayAndMonth: string, year: string) => `${dayAndMonth} de ${year}`,
  },
  salesCount,
} as const
