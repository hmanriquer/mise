import { useEffect, useState } from "react"

import { AppShell } from "@/components/app-shell"
import { applyShellDataset, parseRoute } from "@/lib/nav"
import { DashboardScreen } from "@/screens/dashboard-screen"
import { HomeScreen } from "@/screens/home-screen"
import { LoginScreen } from "@/screens/login-screen"
import { SellScreen } from "@/screens/sell-screen"
import { CatalogScreen } from "@/screens/catalog/catalog-screen"
import { ExpensesScreen } from "@/screens/expenses/expenses-screen"
import { OrdersScreen } from "@/screens/orders/orders-screen"
import { SettingsScreen } from "@/screens/settings/settings-screen"

export default function App() {
  const [route, setRoute] = useState(() => parseRoute())

  useEffect(() => {
    const sync = () => setRoute(parseRoute())
    window.addEventListener("popstate", sync)
    return () => window.removeEventListener("popstate", sync)
  }, [])

  useEffect(() => {
    applyShellDataset(route.shell)
  }, [route.shell])

  if (route.screen === "login") {
    return <LoginScreen password={route.password} />
  }

  const tablet = route.shell === "tablet"
  const queued = route.offline ? 3 : 0
  // ajustes-impresora-tablet shows the Android path before pairing, so the chip says "Sin impresora".
  const unpairedPrinter =
    tablet && route.screen === "ajustes" && route.params.get("seccion") === "impresora"
  const exportParam = route.params.get("exportar")

  return (
    <AppShell
      active={route.screen}
      offline={route.offline}
      queued={queued}
      printerReady={!unpairedPrinter}
      tablet={tablet}
    >
      {route.screen === "pedidos" ? (
        <OrdersScreen offline={route.offline} params={route.params} />
      ) : route.screen === "gastos" ? (
        <ExpensesScreen tablet={tablet} params={route.params} />
      ) : route.screen === "catalogo" ? (
        <CatalogScreen tablet={tablet} params={route.params} />
      ) : route.screen === "ajustes" ? (
        <SettingsScreen tablet={tablet} params={route.params} />
      ) : route.screen === "tablero" ? (
        <DashboardScreen exportOpen={exportParam === null ? undefined : exportParam === "1"} />
      ) : route.screen === "vender" ? (
        <SellScreen tablet={tablet} pickerOpen={route.picker} cobroOpen={route.cobro} didi={route.didi} />
      ) : (
        <HomeScreen offline={route.offline} />
      )}
    </AppShell>
  )
}
