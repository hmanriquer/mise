import { CATALOG_PATH } from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, HTTP_STATUS } from "../../shared"
import {
  CACHE_CONTROL_HEADER,
  CATALOG_CACHE_CONTROL,
  ETAG_HEADER,
  IF_NONE_MATCH_HEADER,
} from "../constants/catalog-cache"
import { matchesIfNoneMatch, toStrongEtag } from "../helpers/etag"
import { catalogServiceFrom } from "../providers/catalog-service-provider"

// A device that already holds the current catalog gets a 304 for the cost of one small query.
export const catalogReadRoutes = new Hono<AppEnv>().get(CATALOG_PATH, async (c) => {
  const service = catalogServiceFrom(c.var)
  c.header(CACHE_CONTROL_HEADER, CATALOG_CACHE_CONTROL)
  const ifNoneMatch = c.req.header(IF_NONE_MATCH_HEADER)
  if (ifNoneMatch !== undefined) {
    const etag = toStrongEtag(await service.readVersion())
    if (matchesIfNoneMatch(ifNoneMatch, etag)) {
      c.header(ETAG_HEADER, etag)
      return c.body(null, HTTP_STATUS.notModified)
    }
  }
  const catalog = await service.readCatalog()
  c.header(ETAG_HEADER, toStrongEtag(catalog.version))
  return c.json(catalog, HTTP_STATUS.ok)
})
