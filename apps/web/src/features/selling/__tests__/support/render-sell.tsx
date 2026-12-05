import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { formatMxn, toCents } from "@workspace/contracts"
import { ROUTES } from "@/features/shared"
import { createTestDeviceAuthMemory } from "@/test/fakes"
import { renderApp, type TestAppOptions } from "@/test/render-app"
import { SELL_COPY } from "../../constants/copy"
import { buildMenuCatalog } from "./menu-catalog"

// A device that already has a passkey, so the registration prompt stays out of the way.
function deviceWithPasskey() {
  const memory = createTestDeviceAuthMemory()
  memory.rememberLocalPasskey()
  return memory
}

// The real app on /vender with the menu stored offline; every call starts from scratch.
export async function renderSell(options: Partial<TestAppOptions> = {}) {
  const user = userEvent.setup()
  const rendered = renderApp({
    initialPath: ROUTES.sell,
    memory: deviceWithPasskey(),
    catalog: buildMenuCatalog(),
    ...options,
  })
  await screen.findByRole("heading", { level: 1, name: SELL_COPY.title })
  return { ...rendered, user }
}

export function cartRegion() {
  return within(screen.getByRole("region", { name: SELL_COPY.cart.title }))
}

export function productTile(name: string) {
  return screen.findByRole("button", { name: new RegExp(`^${name} `) })
}

export function pricedOption(name: string, pesos: number) {
  return screen.getByRole("button", { name: `${name} ${formatMxn(toCents(pesos))}` })
}

export function checkoutButton(label: string) {
  return cartRegion().getByRole("button", { name: label })
}
