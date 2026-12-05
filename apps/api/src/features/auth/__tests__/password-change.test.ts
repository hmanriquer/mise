import { describe, expect, it } from "vitest"
import { AUTH_URL, createOwnerClient, OWNER } from "../../shared/__tests__/support/owner-client"

const CHANGE_PASSWORD_URL = `${AUTH_URL}/change-password`
const NEW_PASSWORD = "otra-clave-de-recuperacion"
const WRONG_PASSWORD = "esta-no-es-la-clave"
const TABLET_IP = "198.51.100.7"
const NEW_BROWSER_IP = "198.51.100.8"

// The PC changes the recovery password while the tablet is signed in too.
async function pcAndTablet() {
  const pc = createOwnerClient()
  await pc.bootstrap()
  const tablet = createOwnerClient(TABLET_IP)
  await tablet.signInWithPassword()
  return { pc, tablet }
}

describe("recovery password change", () => {
  it("requires the current password and changes nothing without it", async () => {
    const { pc, tablet } = await pcAndTablet()

    const response = await pc.request(CHANGE_PASSWORD_URL, {
      body: { currentPassword: WRONG_PASSWORD, newPassword: NEW_PASSWORD },
    })

    expect(response.status).toBe(400)
    expect(await tablet.session()).not.toBeNull()
    const browser = createOwnerClient(NEW_BROWSER_IP)
    expect((await browser.signInWithPassword(NEW_PASSWORD)).status).toBe(401)
  })

  it("closes every other session even when the client does not ask, and keeps this one", async () => {
    const { pc, tablet } = await pcAndTablet()

    const response = await pc.request(CHANGE_PASSWORD_URL, {
      body: { currentPassword: OWNER.password, newPassword: NEW_PASSWORD },
    })

    expect(response.status).toBe(200)
    expect(await tablet.session()).toBeNull()
    expect(await pc.session()).not.toBeNull()
    const browser = createOwnerClient(NEW_BROWSER_IP)
    expect((await browser.signInWithPassword(OWNER.password)).status).toBe(401)
    expect((await browser.signInWithPassword(NEW_PASSWORD)).status).toBe(200)
  })

  it("closes other sessions when the client asks to keep them", async () => {
    const { pc, tablet } = await pcAndTablet()

    await pc.request(CHANGE_PASSWORD_URL, {
      body: {
        currentPassword: OWNER.password,
        newPassword: NEW_PASSWORD,
        revokeOtherSessions: false,
      },
    })

    expect(await tablet.session()).toBeNull()
  })
})
