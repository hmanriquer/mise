import { describe, expect, it, vi } from "vitest"
import { API_BASE_PATH, HTTP_UNAUTHORIZED } from "../constants/api"
import { createApiClient } from "../helpers/create-api-client"
import { formatClockTime, formatDayAndMonth, formatFullDate } from "../helpers/format-business-time"
import { resolveShellLayout } from "../helpers/resolve-shell-layout"
import { SHELL_LAYOUT } from "../types/shell-layout"

// Friday 20 November 2026, 21:14 in Mexico City (UTC-6).
const FRIDAY_EVENING = Date.parse("2026-11-21T03:14:00.000Z")
const HTTP_SERVER_ERROR = 503
const HTTP_OK = 200

describe("resolveShellLayout", () => {
  it("picks the sheet shell for a touch-first device and the sidebar for a mouse", () => {
    expect(resolveShellLayout({ override: undefined, touchFirst: true })).toBe(SHELL_LAYOUT.tablet)
    expect(resolveShellLayout({ override: undefined, touchFirst: false })).toBe(SHELL_LAYOUT.pc)
  })

  it("lets an explicit override win", () => {
    expect(resolveShellLayout({ override: SHELL_LAYOUT.pc, touchFirst: true })).toBe(
      SHELL_LAYOUT.pc,
    )
    expect(resolveShellLayout({ override: SHELL_LAYOUT.tablet, touchFirst: false })).toBe(
      SHELL_LAYOUT.tablet,
    )
  })
})

describe("business time formatting", () => {
  it("formats the header date, the full date and the clock time in Mexico City", () => {
    expect(formatDayAndMonth(FRIDAY_EVENING)).toBe("Viernes 20 de noviembre")
    expect(formatFullDate(FRIDAY_EVENING)).toBe("Viernes 20 de noviembre de 2026")
    expect(formatClockTime(FRIDAY_EVENING)).toBe("21:14")
  })
})

describe("createApiClient", () => {
  function clientAnswering(status: number) {
    const onSessionExpired = vi.fn()
    const fetch = vi.fn(async (_request: Request) => new Response(null, { status }))
    const client = createApiClient({ onSessionExpired, fetch: fetch as typeof globalThis.fetch })
    return { client, fetch, onSessionExpired }
  }

  it("prefixes /api/v1, sends same-origin credentials and does not retry", async () => {
    const { client, fetch } = clientAnswering(HTTP_SERVER_ERROR)

    await expect(client.get("reports/summary")).rejects.toThrow()

    expect(fetch).toHaveBeenCalledTimes(1)
    const request = fetch.mock.calls[0]?.[0]
    expect(new URL(request?.url ?? "").pathname).toBe(`${API_BASE_PATH}/reports/summary`)
    expect(request?.credentials).toBe("same-origin")
  })

  it("signals an expired session on 401 only", async () => {
    const expired = clientAnswering(HTTP_UNAUTHORIZED)
    const fine = clientAnswering(HTTP_OK)

    await expect(expired.client.get("reports/summary")).rejects.toThrow()
    await fine.client.get("reports/summary")

    expect(expired.onSessionExpired).toHaveBeenCalledTimes(1)
    expect(fine.onSessionExpired).not.toHaveBeenCalled()
  })
})
