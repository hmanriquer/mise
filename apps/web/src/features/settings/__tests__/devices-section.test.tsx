import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { afterEach, describe, expect, it } from "vitest"
import { SETTINGS_COPY } from "../constants/copy"
import { SETTINGS_SECTION } from "../constants/settings-sections"
import { createFakeSettingsApi } from "./support/fake-settings-api"
import { renderSettings, THIS_DEVICE } from "./support/render-settings"
import { buildDevice, NOVEMBER_THIRD } from "./support/settings-fixtures"

const COPY = SETTINGS_COPY.devices
const TABLET = buildDevice({ id: "device-b", code: "B", label: "Tablet", lastSeenAt: null })
const OLD_TABLET = buildDevice({
  id: "device-c",
  code: "C",
  label: "Tablet vieja",
  revokedAt: NOVEMBER_THIRD,
})

function setup() {
  const api = createFakeSettingsApi({ devices: [buildDevice(), TABLET, OLD_TABLET] })
  const rendered = renderSettings({ api, section: SETTINGS_SECTION.devices })
  return { api, ...rendered, user: userEvent.setup() }
}

async function findDevice(code: string, label: string) {
  return within(await screen.findByRole("listitem", { name: COPY.itemTitle(code, label) }))
}

afterEach(() => {
  toast.dismiss()
})

describe("Dispositivos", () => {
  it("marks this device, and switches off only the others", async () => {
    setup()

    const thisDevice = await findDevice(THIS_DEVICE.code, THIS_DEVICE.label)
    expect(thisDevice.getByText(COPY.current)).toBeInTheDocument()
    expect(thisDevice.getByText(COPY.lastSeenShort(COPY.today("21:16")))).toBeInTheDocument()
    expect(thisDevice.queryByRole("button", { name: COPY.revokeNamed("A") })).toBeNull()

    const tablet = await findDevice("B", "Tablet")
    expect(tablet.getByText(COPY.neverSeen)).toBeInTheDocument()
    expect(tablet.getByRole("button", { name: COPY.revokeNamed("B") })).toBeEnabled()

    const oldTablet = await findDevice("C", "Tablet vieja")
    expect(oldTablet.getByText(COPY.revokedBadge)).toBeInTheDocument()
    expect(oldTablet.queryByRole("button")).toBeNull()
  })

  it("asks before switching a device off, and does nothing on Cancelar", async () => {
    const { api, user } = setup()

    await user.click(await screen.findByRole("button", { name: COPY.revokeNamed("B") }))
    const dialog = await screen.findByRole("alertdialog", { name: COPY.revokeDialogTitle("B") })
    expect(within(dialog).getByText(COPY.revokeDialogBody)).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: COPY.cancel }))

    expect(api.requests("POST")).toEqual([])
  })

  it("switches the device off once confirmed", async () => {
    const { api, user } = setup()

    await user.click(await screen.findByRole("button", { name: COPY.revokeNamed("B") }))
    const dialog = await screen.findByRole("alertdialog", { name: COPY.revokeDialogTitle("B") })
    await user.click(within(dialog).getByRole("button", { name: COPY.revokeConfirm }))

    expect(await screen.findByText(COPY.revoked)).toBeInTheDocument()
    expect(api.requests("POST").map((request) => request.path)).toEqual([
      "/devices/device-b/revoke",
    ])
    const tablet = await findDevice("B", "Tablet")
    expect(await tablet.findByText(COPY.revokedBadge)).toBeInTheDocument()
  })

  it("renames another device from its dialog", async () => {
    const { api, user, relabel } = setup()

    await user.click(await screen.findByRole("button", { name: COPY.renameNamed("B") }))
    const dialog = await screen.findByRole("dialog", { name: SETTINGS_COPY.renameDevice.title })
    const name = within(dialog).getByLabelText(SETTINGS_COPY.renameDevice.label)
    await user.clear(name)
    await user.type(name, "Tablet cocina")
    await user.click(within(dialog).getByRole("button", { name: SETTINGS_COPY.renameDevice.save }))

    expect(await findDevice("B", "Tablet cocina")).toBeTruthy()
    expect(api.requests("PATCH")[0]?.body).toEqual({ label: "Tablet cocina" })
    expect(relabel).not.toHaveBeenCalled()
  })

  it("renames this device here and in the shell", async () => {
    const { user, relabel, stores } = setup()

    const name = await screen.findByLabelText(COPY.label)
    await user.clear(name)
    await user.type(name, "Caja")
    await user.click(screen.getByRole("button", { name: COPY.saveLabel }))

    expect(await findDevice("A", "Caja")).toBeTruthy()
    expect(relabel).toHaveBeenCalledWith("Caja")
    expect(stores.device.getState().identity).toMatchObject({ label: "Caja" })
  })
})
