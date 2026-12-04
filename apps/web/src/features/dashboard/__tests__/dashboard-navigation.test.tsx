import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { REPORT_PERIOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { ROUTES } from "@/features/shared"
import { DASHBOARD_COPY, PERIOD_LABELS } from "../constants/copy"
import { renderDashboard, respondWith } from "./support/render-dashboard"
import { buildWeekSummary } from "./support/summary-fixtures"

const { period: periodCopy } = DASHBOARD_COPY

async function renderAt(initialPath: string = ROUTES.dashboard) {
  const rendered = renderDashboard({ initialPath, respond: respondWith(buildWeekSummary()) })
  await screen.findByRole("group", { name: DASHBOARD_COPY.kpis.sales })
  return { ...rendered, user: userEvent.setup() }
}

describe("period navigation", () => {
  it("moves to the previous and back to the current week through the URL", async () => {
    const { router, user, requestedDates } = await renderAt()

    await user.click(screen.getByRole("button", { name: periodCopy.previous }))

    expect(await screen.findByText("Semana del 9 al 15 de noviembre")).toBeVisible()
    expect(router.state.location.search).toEqual({ period: "week", date: "2026-11-09" })
    await user.click(screen.getByRole("button", { name: periodCopy.next }))
    expect(await screen.findByText("Semana del 16 al 22 de noviembre")).toBeVisible()
    expect(router.state.location.search).toEqual({ period: "week", date: "2026-11-20" })
    expect(requestedDates()).toEqual(["2026-11-16", "2026-11-09"])
  })

  it("does not go past the current period", async () => {
    await renderAt()

    expect(screen.getByRole("button", { name: periodCopy.next })).toBeDisabled()
  })

  it("switches between Día, Semana and Mes keeping the day", async () => {
    const { router, user, requestedDates } = await renderAt()

    await user.click(screen.getByRole("button", { name: PERIOD_LABELS.month }))

    expect(await screen.findByText("Noviembre de 2026")).toBeVisible()
    expect(router.state.location.search).toEqual({ period: "month", date: "2026-11-20" })
    await user.click(screen.getByRole("button", { name: PERIOD_LABELS.day }))
    expect(await screen.findByText("Viernes 20 de noviembre")).toBeVisible()
    expect(screen.getByRole("button", { name: PERIOD_LABELS.day })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    expect(requestedDates()).toEqual(["2026-11-16", "2026-11-01", "2026-11-20"])
  })

  it("opens a bookmarked period straight from the URL", async () => {
    const { requestedDates } = await renderAt(
      `${ROUTES.dashboard}?period=${REPORT_PERIOD.month}&date=2026-10-15`,
    )

    expect(screen.getByText("Octubre de 2026")).toBeVisible()
    expect(requestedDates()).toEqual(["2026-10-01"])
  })

  it("jumps to a date picked in the calendar", async () => {
    const { router, user } = await renderAt()

    await user.click(screen.getByRole("button", { name: periodCopy.jumpToDate }))
    await user.click(await screen.findByRole("button", { name: /\b3 de noviembre/i }))

    expect(await screen.findByText("Semana del 2 al 8 de noviembre")).toBeVisible()
    expect(router.state.location.search).toEqual({ period: "week", date: "2026-11-03" })
  })
})
