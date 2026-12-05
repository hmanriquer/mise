import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { afterEach, describe, expect, it } from "vitest"
import { PRINTER_SETUP_COPY } from "@/features/printing"
import { SETTINGS_COPY } from "../constants/copy"
import { createFakeSettingsApi } from "./support/fake-settings-api"
import { renderSettings } from "./support/render-settings"
import { buildBusinessProfile } from "./support/settings-fixtures"

const COPY = SETTINGS_COPY.business
const CUSTOMER_PREVIEW = PRINTER_SETUP_COPY.preview.frameTitle.customer
const NEW_FOOTER = "Síguenos en Instagram"

function previewHtml() {
  return screen.getByTitle(CUSTOMER_PREVIEW).getAttribute("srcdoc") ?? ""
}

async function typeFooter(text: string) {
  const user = userEvent.setup()
  const footer = await screen.findByLabelText(COPY.footer)
  await user.clear(footer)
  await user.type(footer, text)
  return user
}

afterEach(() => {
  toast.dismiss()
})

describe("Negocio y tickets", () => {
  it("opens on the business tab with the saved profile and its ticket", async () => {
    renderSettings({ api: createFakeSettingsApi() })

    expect(await screen.findByLabelText(COPY.name)).toHaveValue("Reina de Espadas")
    expect(screen.getByRole("tab", { name: SETTINGS_COPY.tabs.negocio })).toHaveAttribute(
      "aria-selected",
      "true",
    )
    expect(previewHtml()).toContain("¡Gracias por tu compra!")
  })

  it("updates the preview as the owner types, then saves with the loaded version", async () => {
    const api = createFakeSettingsApi()
    renderSettings({ api })

    const user = await typeFooter(NEW_FOOTER)
    expect(previewHtml()).toContain(NEW_FOOTER)

    await user.click(screen.getByRole("button", { name: COPY.save }))

    expect(await screen.findByText(COPY.saved)).toBeInTheDocument()
    expect(api.requests("PUT")[0]?.body).toMatchObject({ version: 3, ticketFooter: NEW_FOOTER })
    expect(api.profile().ticketFooter).toBe(NEW_FOOTER)
    expect(previewHtml()).toContain(NEW_FOOTER)
  })

  it("turns the customer ticket off with the switch", async () => {
    const api = createFakeSettingsApi()
    renderSettings({ api })
    const user = userEvent.setup()

    await user.click(await screen.findByRole("switch", { name: COPY.printCustomer }))
    await user.click(screen.getByRole("button", { name: COPY.save }))

    expect(await screen.findByText(COPY.saved)).toBeInTheDocument()
    expect(api.profile().printCustomerTicket).toBe(false)
  })

  it("says so when another device saved first, and shows the newer profile", async () => {
    const api = createFakeSettingsApi()
    renderSettings({ api })
    const user = await typeFooter(NEW_FOOTER)
    api.replaceProfile(buildBusinessProfile({ version: 4, ticketFooter: "Desde la tablet" }))

    await user.click(screen.getByRole("button", { name: COPY.save }))

    expect(await screen.findByText(COPY.conflict)).toBeInTheDocument()
    expect(await screen.findByDisplayValue("Desde la tablet")).toBeInTheDocument()
  })

  it("requires the business name", async () => {
    const api = createFakeSettingsApi()
    renderSettings({ api })
    const user = userEvent.setup()

    await user.clear(await screen.findByLabelText(COPY.name))
    await user.click(screen.getByRole("button", { name: COPY.save }))

    expect(await screen.findByText(COPY.nameRequired)).toBeInTheDocument()
    expect(api.requests("PUT")).toEqual([])
  })
})
