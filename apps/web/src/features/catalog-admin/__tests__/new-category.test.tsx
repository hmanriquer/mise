import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CATALOG_EDITOR_PATH, type CatalogEditorResponse } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { buildEditor } from "./support/editor-fixtures"
import { type FakeRequest, json, renderCatalog } from "./support/render-catalog"

const COPY = CATALOG_ADMIN_COPY.newCategoryForm
const CREATED = { id: "postres", version: 1 }

// The fake API adds the created category, as the real one does, so the reload shows it.
function serveEditorWithCategories(editor: CatalogEditorResponse = buildEditor()) {
  let current = editor
  return (request: FakeRequest) => {
    if (request.path === CATALOG_EDITOR_PATH) {
      return json(current)
    }
    const { name, sortOrder } = request.body as { name: string; sortOrder: number }
    current = {
      ...current,
      categories: [...current.categories, { ...CREATED, name, sortOrder, isActive: true }],
    }
    return json(CREATED, 201)
  }
}

async function openNewCategory() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole("button", { name: CATALOG_ADMIN_COPY.newCategory }))
  return user
}

describe("Nueva categoría", () => {
  it("creates the category after the last one and shows its tab", async () => {
    const { writes } = renderCatalog({ respond: serveEditorWithCategories() })
    const user = await openNewCategory()

    await user.type(screen.getByLabelText(COPY.name), "  Postres ")
    await user.click(screen.getByRole("button", { name: COPY.create }))

    await expect
      .poll(writes)
      .toEqual([{ method: "POST", path: "/categories", body: { name: "Postres", sortOrder: 2 } }])
    expect(await screen.findByText(COPY.created("Postres"))).toBeVisible()
    expect(await screen.findByRole("tab", { name: "Postres" })).toBeVisible()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("starts at the first position when there are no categories", async () => {
    const empty = { categories: [], products: [] }
    const { writes } = renderCatalog({ respond: serveEditorWithCategories(empty) })
    const user = await openNewCategory()

    await user.type(screen.getByLabelText(COPY.name), "Bebidas")
    await user.click(screen.getByRole("button", { name: COPY.create }))

    await expect
      .poll(writes)
      .toEqual([{ method: "POST", path: "/categories", body: { name: "Bebidas", sortOrder: 0 } }])
  })

  it("refuses a name another category already has, ignoring case and spaces", async () => {
    const { writes } = renderCatalog({ respond: serveEditorWithCategories() })
    const user = await openNewCategory()

    await user.type(screen.getByLabelText(COPY.name), " papas ")
    await user.click(screen.getByRole("button", { name: COPY.create }))

    expect(await screen.findByText(COPY.nameTaken)).toBeVisible()
    expect(writes()).toEqual([])
  })

  it("asks for a name instead of sending an empty one", async () => {
    const { writes } = renderCatalog({ respond: serveEditorWithCategories() })
    const user = await openNewCategory()

    await user.click(screen.getByRole("button", { name: COPY.create }))

    expect(await screen.findByText(COPY.nameRequired)).toBeVisible()
    expect(writes()).toEqual([])
  })

  it("is disabled offline", async () => {
    renderCatalog({ respond: serveEditorWithCategories(), online: false })

    expect(await screen.findByText(CATALOG_ADMIN_COPY.offline.title)).toBeVisible()
    expect(screen.getByRole("button", { name: CATALOG_ADMIN_COPY.newCategory })).toBeDisabled()
  })
})
