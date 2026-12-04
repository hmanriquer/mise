import { CATALOG_EDITOR_PATH } from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, HTTP_STATUS } from "../../shared"
import { catalogEditorServiceFrom } from "../providers/catalog-service-provider"

export const catalogEditorRoutes = new Hono<AppEnv>().get(CATALOG_EDITOR_PATH, async (c) => {
  const editor = await catalogEditorServiceFrom(c.var).readEditor()
  return c.json(editor, HTTP_STATUS.ok)
})
