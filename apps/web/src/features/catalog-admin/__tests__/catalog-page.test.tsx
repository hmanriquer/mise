import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CATALOG_EDITOR_PATH, CHANNEL } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import {
  buildBanderilla,
  buildEditor,
  buildEditorVariant,
  buildSimpleProduct,
} from "./support/editor-fixtures"
import { type FakeRequest, json, renderCatalog } from "./support/render-catalog"

const COPY = CATALOG_ADMIN_COPY
const ALL_PLACEHOLDERS = 21

function serveEditor(editor = buildEditor()) {
  return (request: FakeRequest) =>
    request.path === CATALOG_EDITOR_PATH
      ? json(editor)
      : json({ id: "papas-a-la-francesa", version: 2 })
}

async function findRow(name: string) {
  const cell = await screen.findByRole("cell", { name })
  const row = cell.closest("tr")
  if (row === null) {
    throw new Error(`no row for ${name}`)
  }
  return within(row)
}

describe("Catálogo", () => {
  it("lists every product with its ranges and pending badges", async () => {
    renderCatalog({ respond: serveEditor() })

    const banderilla = await findRow("Banderilla")

    expect(banderilla.getByText("$15.00 – $55.00", { selector: "span" })).toBeVisible()
    expect(banderilla.getByText(COPY.badges.didiPending)).toBeVisible()
    expect(banderilla.getByText(COPY.badges.costPending)).toBeVisible()
    expect(screen.getByText(COPY.placeholderAlert.body(ALL_PLACEHOLDERS))).toBeVisible()
  })

  it("drops the DiDi badge and the alert once every DiDi price is confirmed", async () => {
    const confirmed = buildSimpleProduct({
      variants: [buildEditorVariant({ placeholderPrices: [] })],
    })
    renderCatalog({ respond: serveEditor(buildEditor([confirmed])) })

    const papas = await findRow("Papas a la francesa")

    expect(papas.queryByText(COPY.badges.didiPending)).not.toBeInTheDocument()
    expect(screen.queryByText(COPY.placeholderAlert.title)).not.toBeInTheDocument()
  })

  it("filters the table by category", async () => {
    const user = userEvent.setup()
    renderCatalog({ respond: serveEditor() })
    await findRow("Banderilla")

    await user.click(screen.getByRole("tab", { name: "Papas" }))

    expect(screen.queryByRole("cell", { name: "Banderilla" })).not.toBeInTheDocument()
    expect(screen.getByRole("cell", { name: "Papas a la francesa" })).toBeVisible()
  })

  it("saves the Activo switch with the version it was read at", async () => {
    const user = userEvent.setup()
    const { writes } = renderCatalog({ respond: serveEditor() })

    await user.click(
      await screen.findByRole("switch", { name: COPY.table.activeFor("Papas a la francesa") }),
    )

    await expect.poll(writes).toEqual([
      {
        method: "PATCH",
        path: "/products/papas-a-la-francesa",
        body: { version: 1, isActive: false },
      },
    ])
  })

  it("shows the online-only state offline instead of an uneditable table", async () => {
    renderCatalog({ respond: serveEditor(), online: false })

    expect(await screen.findByText(COPY.offline.title)).toBeVisible()
    expect(screen.getByRole("button", { name: COPY.newProduct })).toBeDisabled()
    expect(screen.getByRole("button", { name: COPY.suggestCosts })).toBeDisabled()
    expect(screen.queryByRole("table")).not.toBeInTheDocument()
  })

  it("shows a Mostrador price without a range when every variant costs the same", async () => {
    const product = buildBanderilla({
      variants: [buildEditorVariant({ prices: { [CHANNEL.counter]: 4500 } })],
      optionGroups: [],
    })
    renderCatalog({ respond: serveEditor(buildEditor([product])) })

    const row = await findRow("Banderilla")

    expect(row.getByRole("cell", { name: "$45.00" })).toBeVisible()
  })
})
