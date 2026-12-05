import { screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { SHELL_LAYOUT } from "@/features/shared"
import { SELL_COPY } from "../constants/copy"
import { cartRegion, productTile, renderSell } from "./support/render-sell"

function tab(name: string) {
  return screen.getByRole("tab", { name })
}

describe("Vender keyboard on PC", () => {
  it("opens a category with its number key, announced without a visible badge", async () => {
    const { user } = await renderSell()
    expect(await screen.findByRole("tab", { name: "Papas" })).toBeVisible()
    expect(tab(SELL_COPY.categories.all)).toHaveAttribute("aria-keyshortcuts", "1")
    expect(tab("Papas")).toHaveAttribute("aria-keyshortcuts", "3")
    expect(tab("Papas")).toHaveTextContent(/^Papas$/)

    await user.keyboard("3")

    expect(tab("Papas")).toHaveAttribute("aria-selected", "true")
    expect(await productTile("Papas preparadas")).toBeVisible()
    expect(screen.queryByRole("button", { name: /^Banderilla / })).not.toBeInTheDocument()
    await user.keyboard("1")
    expect(tab(SELL_COPY.categories.all)).toHaveAttribute("aria-selected", "true")
  })

  it("leaves number keys alone while the owner types a note", async () => {
    const { user } = await renderSell()
    const line = "Refresco"
    await user.click(await productTile(line))
    await user.click(cartRegion().getByRole("button", { name: SELL_COPY.cart.toggleNote(line) }))

    await user.type(
      cartRegion().getByRole("textbox", { name: SELL_COPY.cart.toggleNote(line) }),
      "2",
    )

    expect(tab(SELL_COPY.categories.all)).toHaveAttribute("aria-selected", "true")
  })

  it("closes the picker dialog with Esc and shows its hint", async () => {
    const { user } = await renderSell()
    await user.click(await productTile("Banderilla"))
    expect(await screen.findByRole("dialog")).toHaveTextContent(SELL_COPY.picker.escapeHint)

    await user.keyboard("{Escape}")

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(cartRegion().getByText(SELL_COPY.cart.empty)).toBeVisible()
  })

  it("uses a drawer without keyboard hints on the tablet", async () => {
    const { user } = await renderSell({ shellLayout: SHELL_LAYOUT.tablet })

    await user.click(await productTile("Banderilla"))
    expect(await screen.findByRole("dialog")).not.toHaveTextContent(SELL_COPY.picker.escapeHint)

    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    await user.keyboard("3")
    expect(tab(SELL_COPY.categories.all)).toHaveAttribute("aria-selected", "true")
    expect(tab("Papas")).not.toHaveAttribute("aria-keyshortcuts")
  })
})
