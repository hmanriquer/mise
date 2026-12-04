import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  type BusinessProfile,
  DEVICES_PATH,
  type DeviceSummary,
  devicePath,
  REVOKE_ALL_SESSIONS_PATH,
  revokeDevicePath,
  SETTINGS_PROFILE_PATH,
} from "@workspace/contracts"
import { buildBusinessProfile, FRIDAY_EVENING } from "./settings-fixtures"

const API_BASE = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`
const HTTP_CONFLICT = 409
const HTTP_NOT_FOUND = 404
const HTTP_NO_CONTENT = 204

export interface RecordedRequest {
  method: string
  path: string
  body: unknown
}

interface FakeSettingsApiOptions {
  profile?: BusinessProfile
  devices?: DeviceSummary[]
}

// The settings and device endpoints over in-memory state, recording every request it serves.
export function createFakeSettingsApi(options: FakeSettingsApiOptions = {}) {
  let profile = options.profile ?? buildBusinessProfile()
  let devices = options.devices ?? []
  const requests: RecordedRequest[] = []

  const updateDevice = (id: string, change: Partial<DeviceSummary>) => {
    devices = devices.map((device) => (device.id === id ? { ...device, ...change } : device))
    return Response.json(devices.find((device) => device.id === id))
  }

  const route = (method: string, path: string, body: Record<string, unknown>): Response => {
    if (path === SETTINGS_PROFILE_PATH && method === "GET") {
      return Response.json(profile)
    }
    if (path === SETTINGS_PROFILE_PATH && method === "PUT") {
      if (body.version !== profile.version) {
        return Response.json({ error: "profile_version_conflict" }, { status: HTTP_CONFLICT })
      }
      profile = { ...profile, ...body, version: profile.version + 1, updatedAt: FRIDAY_EVENING }
      return Response.json(profile)
    }
    if (path === REVOKE_ALL_SESSIONS_PATH) {
      return new Response(null, { status: HTTP_NO_CONTENT })
    }
    if (path === DEVICES_PATH) {
      return Response.json({ devices })
    }
    const device = devices.find((candidate) => path.startsWith(devicePath(candidate.id)))
    if (device !== undefined && path === revokeDevicePath(device.id)) {
      return updateDevice(device.id, { revokedAt: FRIDAY_EVENING })
    }
    if (device !== undefined && method === "PATCH") {
      return updateDevice(device.id, { label: String(body.label) })
    }
    return Response.json({ error: "not_found" }, { status: HTTP_NOT_FOUND })
  }

  const fetch = async (request: Request): Promise<Response> => {
    const path = new URL(request.url).pathname.replace(API_BASE, "")
    const text = await request.text()
    const body = text === "" ? {} : JSON.parse(text)
    requests.push({ method: request.method, path, body })
    return route(request.method, path, body)
  }

  return {
    fetch: fetch as typeof globalThis.fetch,
    requests: (method: string) => requests.filter((request) => request.method === method),
    profile: () => profile,
    replaceProfile: (next: BusinessProfile) => {
      profile = next
    },
  }
}
