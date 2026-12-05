import {
  ChartHistogramIcon,
  Home01Icon,
  MenuRestaurantIcon,
  Settings01Icon,
  ShoppingCart01Icon,
  Store01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons"
import { SHARED_COPY } from "./copy"
import { ROUTES } from "./routes"

export const NAV_ITEMS = [
  { to: ROUTES.home, label: SHARED_COPY.nav.home, icon: Home01Icon },
  { to: ROUTES.sell, label: SHARED_COPY.nav.sell, icon: ShoppingCart01Icon },
  { to: ROUTES.orders, label: SHARED_COPY.nav.orders, icon: Store01Icon },
  { to: ROUTES.expenses, label: SHARED_COPY.nav.expenses, icon: Wallet01Icon },
  { to: ROUTES.dashboard, label: SHARED_COPY.nav.dashboard, icon: ChartHistogramIcon },
  { to: ROUTES.catalog, label: SHARED_COPY.nav.catalog, icon: MenuRestaurantIcon },
  { to: ROUTES.settings, label: SHARED_COPY.nav.settings, icon: Settings01Icon },
] as const

export type NavItem = (typeof NAV_ITEMS)[number]
