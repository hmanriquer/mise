import { REPORT_SUMMARY_PATH, reportSummaryQuerySchema } from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { reportServiceFrom } from "../providers/report-service-provider"

export const reportRoutes = new Hono<AppEnv>().get(REPORT_SUMMARY_PATH, async (c) => {
  const query = reportSummaryQuerySchema.safeParse(c.req.query())
  if (!query.success) {
    return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
  }
  const summary = await reportServiceFrom(c.var).summarize(query.data)
  return c.json(summary, HTTP_STATUS.ok)
})
