import { DEVICE_ERROR, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it, vi } from "vitest"
import { createApiClient, HTTP_STATUS } from "@/features/shared"
import { createApiDeviceGateway } from "../helpers/create-api-device-gateway"
import { createApiSyncGateway } from "../helpers/create-api-sync-gateway"
import { DEVICE_OUTCOME, SYNC_SEND_OUTCOME } from "../types/gateways"

const HTTP_OK = 200
const HTTP_SERVER_ERROR = 500

function apiAnswering(respond: (request: Request) => Response | Promise<Response>) {
  const bodies: unknown[] = []
  const fetch = vi.fn(async (request: Request) => {
    bodies.push(
      await request
        .clone()
        .json()
        .catch(() => null),
    )
    return respond(request)
  })
  const onSessionExpired = vi.fn()
  const api = createApiClient({ onSessionExpired, fetch: fetch as typeof globalThis.fetch })
  return { api, fetch, bodies, onSessionExpired }
}

const json = (body: unknown, status = HTTP_OK) => Response.json(body, { status })

describe("API sync gateway", () => {
  it("posts the events to /api/v1/sync and returns the parsed results", async () => {
    const results = [{ id: "event-1", result: SYNC_RESULT.duplicate }]
    const { api, fetch, bodies } = apiAnswering(() => json({ results }))

    const sent = await createApiSyncGateway(api).send([])

    expect(sent).toEqual({ outcome: SYNC_SEND_OUTCOME.delivered, results })
    const request = fetch.mock.calls[0]?.[0]
    expect(request?.method).toBe("POST")
    expect(new URL(request?.url ?? "").pathname).toBe("/api/v1/sync")
    expect(bodies).toEqual([{ events: [] }])
  })

  it.each([
    [HTTP_STATUS.unauthorized, { error: "unauthorized" }, SYNC_SEND_OUTCOME.sessionExpired],
    [HTTP_STATUS.forbidden, { error: DEVICE_ERROR.revoked }, SYNC_SEND_OUTCOME.deviceRevoked],
    [HTTP_STATUS.forbidden, { error: "csrf" }, SYNC_SEND_OUTCOME.failed],
    [HTTP_SERVER_ERROR, {}, SYNC_SEND_OUTCOME.failed],
    [HTTP_OK, { unexpected: true }, SYNC_SEND_OUTCOME.failed],
  ])("maps HTTP %i %o to %s", async (status, body, outcome) => {
    const { api } = apiAnswering(() => json(body, status))

    expect(await createApiSyncGateway(api).send([])).toEqual({ outcome })
  })

  it("reports a network failure as failed instead of throwing", async () => {
    const { api } = apiAnswering(() => {
      throw new TypeError("Failed to fetch")
    })

    expect(await createApiSyncGateway(api).send([])).toEqual({ outcome: SYNC_SEND_OUTCOME.failed })
  })
})

describe("API device gateway", () => {
  it("registers a device with its label", async () => {
    const { api, bodies } = apiAnswering(() =>
      json({ id: "device-a", code: "A" }, HTTP_STATUS.created),
    )

    const result = await createApiDeviceGateway(api).register("Mostrador")

    expect(result).toEqual({
      outcome: DEVICE_OUTCOME.registered,
      device: { id: "device-a", code: "A" },
    })
    expect(bodies).toEqual([{ label: "Mostrador" }])
  })

  it("tells when every device code is taken", async () => {
    const { api } = apiAnswering(() =>
      json({ error: DEVICE_ERROR.codesExhausted }, HTTP_STATUS.conflict),
    )

    expect(await createApiDeviceGateway(api).register("Mostrador")).toEqual({
      outcome: DEVICE_OUTCOME.codesExhausted,
    })
  })

  it("reads today's last folio of this device", async () => {
    const { api, fetch } = apiAnswering(() => json({ code: "A", maxFolioSeqToday: 41 }))

    const result = await createApiDeviceGateway(api).current("device-a")

    expect(result).toEqual({ outcome: DEVICE_OUTCOME.found, maxFolioSeqToday: 41 })
    const url = new URL(fetch.mock.calls[0]?.[0].url ?? "")
    expect(url.pathname).toBe("/api/v1/devices/me")
    expect(url.searchParams.get("deviceId")).toBe("device-a")
  })

  it.each([
    [HTTP_STATUS.notFound, { error: DEVICE_ERROR.notFound }, DEVICE_OUTCOME.notFound],
    [HTTP_STATUS.forbidden, { error: DEVICE_ERROR.revoked }, DEVICE_OUTCOME.revoked],
    [HTTP_SERVER_ERROR, {}, DEVICE_OUTCOME.failed],
  ])("maps GET /devices/me HTTP %i to %s", async (status, body, outcome) => {
    const { api } = apiAnswering(() => json(body, status))

    expect(await createApiDeviceGateway(api).current("device-a")).toEqual({ outcome })
  })

  it("claims a device by id and returns its letter and today's last folio", async () => {
    const claimed = { id: "device-a", code: "A", label: "Mostrador", maxFolioSeqToday: 41 }
    const { api, fetch } = apiAnswering(() => json(claimed))

    const result = await createApiDeviceGateway(api).claim("device-a")

    expect(result).toEqual({ outcome: DEVICE_OUTCOME.claimed, device: claimed })
    const request = fetch.mock.calls[0]?.[0]
    expect(request?.method).toBe("POST")
    expect(new URL(request?.url ?? "").pathname).toBe("/api/v1/devices/device-a/claim")
  })

  it.each([
    [HTTP_STATUS.notFound, { error: DEVICE_ERROR.notFound }, DEVICE_OUTCOME.notFound],
    [HTTP_STATUS.forbidden, { error: DEVICE_ERROR.revoked }, DEVICE_OUTCOME.revoked],
    [HTTP_STATUS.forbidden, { error: "csrf" }, DEVICE_OUTCOME.failed],
    [HTTP_OK, { code: "A" }, DEVICE_OUTCOME.failed],
  ])("maps a claim answered HTTP %i %o to %s", async (status, body, outcome) => {
    const { api } = apiAnswering(() => json(body, status))

    expect(await createApiDeviceGateway(api).claim("device-a")).toEqual({ outcome })
  })

  it("lists the owner's devices", async () => {
    const device = {
      id: "device-a",
      code: "A",
      label: "Mostrador",
      createdAt: 1,
      lastSeenAt: null,
      revokedAt: null,
    }
    const { api } = apiAnswering(() => json({ devices: [device] }))

    expect(await createApiDeviceGateway(api).list()).toEqual([device])
  })
})
