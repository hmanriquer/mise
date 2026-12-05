import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
  CATALOG_EDITOR_PATH,
  CATALOG_ERROR,
  type CatalogEditorResponse,
  CHANNEL,
  toCents,
  type VariantEdit,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { buildBanderilla, buildEditor, variantIdOf } from "./support/editor-fixtures"
import { type FakeRequest, json, renderCatalog } from "./support/render-catalog"

const COPY = CATALOG_ADMIN_COPY
const TABS = COPY.editor.priceTabs
const HTTP_CONFLICT = 409
const BANDERILLA_VARIANTS = 20
const BULK_PATH = "/products/banderilla/variants"
const SENCILLA_MINI = variantIdOf("Sencilla", "Mini Salchicha")

function savedVariants(request: FakeRequest) {
  const { variants } = request.body as { variants: VariantEdit[] }
  return json({ variants: variants.map((edit) => ({ id: edit.variantId, version: 2 })) })
}

// Answers with each editor in turn (the last one repeats) and saves every write.
function serveEditors(editors: CatalogEditorResponse[], write = savedVariants) {
  let reads = 0
  return (request: FakeRequest) => {
    if (request.path !== CATALOG_EDITOR_PATH) {
      return write(request)
    }
    const editor = editors[Math.min(reads, editors.length - 1)]
    reads += 1
    return json(editor)
  }
}

async function openBanderilla() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole("button", { name: COPY.table.edit("Banderilla") }))
  return { user, sheet: within(await screen.findByRole("dialog", { name: "Banderilla" })) }
}

describe("product editor", () => {
  it("confirms only the DiDi Food prices the owner typed, even one equal to Mostrador", async () => {
    const { writes } = renderCatalog({ respond: serveEditors([buildEditor()]) })
    const { user, sheet } = await openBanderilla()

    await user.click(sheet.getByRole("tab", { name: TABS.didi }))
    expect(sheet.getByText(COPY.editor.didiPlaceholderBody(BANDERILLA_VARIANTS))).toBeVisible()
    const changed = sheet.getByRole("textbox", { name: `${TABS.didi} Coreana · Queso` })
    await user.clear(changed)
    await user.type(changed, "60")
    const retyped = sheet.getByRole("textbox", { name: `${TABS.didi} Sencilla · Queso` })
    await user.clear(retyped)
    await user.type(retyped, "40.00")
    await user.click(sheet.getByRole("button", { name: COPY.editor.save }))

    await expect.poll(() => writes().length).toBe(1)
    const [bulk] = writes()
    expect(bulk?.path).toBe(BULK_PATH)
    expect(bulk?.body).toEqual({
      variants: [
        {
          variantId: variantIdOf("Sencilla", "Queso"),
          version: 1,
          [CHANNEL.didiFood]: toCents(40),
        },
        { variantId: variantIdOf("Coreana", "Queso"), version: 1, [CHANNEL.didiFood]: toCents(60) },
      ],
    })
    expect(await screen.findByText(COPY.editor.saved)).toBeVisible()
    expect(screen.queryByRole("dialog", { name: "Banderilla" })).not.toBeInTheDocument()
  })

  it("keeps the example DiDi Food prices when the owner only looked at them", async () => {
    const { writes } = renderCatalog({ respond: serveEditors([buildEditor()]) })
    const { user, sheet } = await openBanderilla()

    await user.click(sheet.getByRole("tab", { name: TABS.didi }))
    await user.click(sheet.getByRole("tab", { name: TABS.counter }))
    const cell = sheet.getByRole("textbox", { name: `${TABS.counter} Coreana · Queso` })
    await user.clear(cell)
    await user.type(cell, "58")
    await user.click(sheet.getByRole("button", { name: COPY.editor.save }))

    await expect.poll(() => writes().length).toBe(1)
    expect(writes()[0]?.body).toEqual({
      variants: [
        { variantId: variantIdOf("Coreana", "Queso"), version: 1, [CHANNEL.counter]: toCents(58) },
      ],
    })
  })

  it("keeps a simple product's example DiDi Food price unless the owner types it", async () => {
    const { writes } = renderCatalog({ respond: serveEditors([buildEditor()]) })
    const user = userEvent.setup()
    await user.click(
      await screen.findByRole("button", { name: COPY.table.edit("Papas a la francesa") }),
    )
    const sheet = within(await screen.findByRole("dialog", { name: "Papas a la francesa" }))

    expect(sheet.getByText(COPY.editor.didiPlaceholderBody(1))).toBeVisible()
    await user.click(sheet.getByRole("switch", { name: COPY.editor.active }))
    await user.click(sheet.getByRole("button", { name: COPY.editor.save }))

    await expect.poll(() => writes().length).toBe(1)
    expect(writes()[0]?.body).toEqual({ version: 1, isActive: false })
  })

  it("reloads the latest version with the conflict alert when another device saved first", async () => {
    const newer = buildBanderilla({ version: 8 })
    newer.variants = newer.variants.map((variant) =>
      variant.id === SENCILLA_MINI
        ? { ...variant, version: 2, prices: { ...variant.prices, [CHANNEL.counter]: toCents(18) } }
        : variant,
    )
    const conflict = () =>
      json({ error: CATALOG_ERROR.staleVersion, staleIds: [SENCILLA_MINI] }, HTTP_CONFLICT)
    renderCatalog({ respond: serveEditors([buildEditor(), buildEditor([newer])], conflict) })
    const { user, sheet } = await openBanderilla()

    const cell = sheet.getByRole("textbox", { name: `${TABS.counter} Sencilla · Mini Salchicha` })
    await user.clear(cell)
    await user.type(cell, "16")
    await user.click(sheet.getByRole("button", { name: COPY.editor.save }))

    expect(await sheet.findByText(COPY.editor.conflictBody(8))).toBeVisible()
    expect(sheet.getByText(COPY.editor.conflictTitle)).toBeVisible()
    expect(
      sheet.getByRole("textbox", { name: `${TABS.counter} Sencilla · Mini Salchicha` }),
    ).toHaveValue("18.00")
  })

  it("drops the typed values after a conflict even when the reload looks unchanged", async () => {
    const conflict = () =>
      json({ error: CATALOG_ERROR.staleVersion, staleIds: [SENCILLA_MINI] }, HTTP_CONFLICT)
    renderCatalog({ respond: serveEditors([buildEditor()], conflict) })
    const { user, sheet } = await openBanderilla()
    const cellName = `${TABS.counter} Sencilla · Mini Salchicha`

    await user.clear(sheet.getByRole("textbox", { name: cellName }))
    await user.type(sheet.getByRole("textbox", { name: cellName }), "16")
    await user.click(sheet.getByRole("button", { name: COPY.editor.save }))

    expect(await sheet.findByText(COPY.editor.conflictTitle)).toBeVisible()
    expect(sheet.getByRole("textbox", { name: cellName })).toHaveValue("15.00")
  })

  it("sends nothing while a price is not a valid amount", async () => {
    const { writes } = renderCatalog({ respond: serveEditors([buildEditor()]) })
    const { user, sheet } = await openBanderilla()

    const cell = sheet.getByRole("textbox", { name: `${TABS.counter} Coreana · Queso` })
    await user.clear(cell)
    await user.type(cell, "abc")
    await user.click(sheet.getByRole("button", { name: COPY.editor.save }))

    expect(await sheet.findByText(COPY.editor.invalidForm)).toBeVisible()
    expect(writes()).toEqual([])
  })

  it("archives a removed option value with the product's version", async () => {
    const { writes } = renderCatalog({
      respond: serveEditors([buildEditor()], () => json({ id: "x", productVersion: 8 })),
    })
    const { user, sheet } = await openBanderilla()

    await user.click(sheet.getByRole("button", { name: /Relleno · 5/ }))
    await user.click(sheet.getByRole("button", { name: COPY.options.remove("Queso") }))
    const confirm = within(await screen.findByRole("alertdialog"))
    expect(confirm.getByText(COPY.options.removeBody(4))).toBeVisible()
    await user.click(confirm.getByRole("button", { name: COPY.options.confirmRemove }))

    await expect
      .poll(writes)
      .toEqual([
        { method: "POST", path: "/option-values/relleno-queso/archive", body: { version: 7 } },
      ])
  })
})
