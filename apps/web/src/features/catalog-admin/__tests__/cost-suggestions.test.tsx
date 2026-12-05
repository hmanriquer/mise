import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
  CATALOG_EDITOR_PATH,
  COST_SOURCE,
  COST_SUGGESTIONS_ACCEPT_PATH,
  COST_SUGGESTIONS_PATH,
  type CostSuggestionsResponse,
  toCents,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import {
  buildEditor,
  buildInsufficientSuggestions,
  buildReadySuggestions,
  buildSuggestion,
  MANUAL_SUGGESTION,
} from "./support/editor-fixtures"
import { type FakeRequest, json, renderCatalog } from "./support/render-catalog"

const COPY = CATALOG_ADMIN_COPY.suggest
const SUGGESTED_BEFORE = buildSuggestion({
  variantId: "sunset",
  productName: "Sunset",
  label: "Sunset",
  currentCostCents: toCents(8.5),
  costSource: COST_SOURCE.suggested,
  suggestedCostCents: toCents(11.25),
})
const READY = buildReadySuggestions([MANUAL_SUGGESTION, buildSuggestion(), SUGGESTED_BEFORE])

function serve(suggestions: CostSuggestionsResponse) {
  return (request: FakeRequest) => {
    if (request.path === CATALOG_EDITOR_PATH) {
      return json(buildEditor())
    }
    if (request.path === COST_SUGGESTIONS_PATH) {
      return json(suggestions)
    }
    return json({ variants: [] })
  }
}

async function openSuggestions() {
  const user = userEvent.setup()
  const button = screen.getByRole("button", { name: CATALOG_ADMIN_COPY.suggestCosts })
  await screen.findByRole("table")
  await user.click(button)
  return { user, sheet: within(await screen.findByRole("dialog", { name: COPY.title })) }
}

describe("Sugerir costos", () => {
  it("explains the ratio and leaves only the manual costs unticked", async () => {
    renderCatalog({ respond: serve(READY) })
    const { sheet } = await openSuggestions()

    expect(
      await sheet.findByText(/Calculado con \$2,300\.00 de insumos entre \$9,200\.00 de ventas/),
    ).toBeVisible()
    expect(sheet.getByRole("checkbox", { name: "Banderilla · Sencilla · Queso" })).not.toBeChecked()
    expect(sheet.getByRole("checkbox", { name: "Refresco" })).toBeChecked()
    expect(sheet.getByRole("checkbox", { name: "Sunset" })).toBeChecked()
    expect(sheet.getByText(CATALOG_ADMIN_COPY.badges.manual)).toBeVisible()
    expect(sheet.getByRole("button", { name: COPY.accept(2) })).toBeEnabled()
  })

  it("accepts exactly the selected rows, a manual one only when ticked", async () => {
    const { writes } = renderCatalog({ respond: serve(READY) })
    const { user, sheet } = await openSuggestions()

    await user.click(await sheet.findByRole("checkbox", { name: "Sunset" }))
    await user.click(sheet.getByRole("checkbox", { name: "Banderilla · Sencilla · Queso" }))
    await user.click(sheet.getByRole("button", { name: COPY.accept(2) }))

    await expect.poll(writes).toEqual([
      {
        method: "POST",
        path: COST_SUGGESTIONS_ACCEPT_PATH,
        body: {
          items: [
            { variantId: MANUAL_SUGGESTION.variantId, version: 1, costCents: toCents(10) },
            { variantId: "refresco", version: 1, costCents: toCents(7.5) },
          ],
        },
      },
    ])
    expect(await screen.findByText(COPY.accepted(2))).toBeVisible()
  })

  it("shows the progress toward a first suggestion below the minimum sample", async () => {
    renderCatalog({ respond: serve(buildInsufficientSuggestions()) })
    const { sheet } = await openSuggestions()

    expect(await sheet.findByText(COPY.insufficientTitle)).toBeVisible()
    expect(sheet.getByText(/Faltan 22 pedidos y 3 días\./)).toBeVisible()
    expect(sheet.getByText(COPY.progressValue(28, 50))).toBeVisible()
    expect(sheet.getByText(COPY.progressValue(4, 7))).toBeVisible()
    expect(sheet.getByText(COPY.suppliesSoFar("$1,250.00"))).toBeVisible()
    expect(sheet.queryByRole("checkbox")).not.toBeInTheDocument()
  })
})
