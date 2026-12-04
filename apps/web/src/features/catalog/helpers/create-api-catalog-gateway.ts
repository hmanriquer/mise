import { CATALOG_PATH, catalogResponseSchema } from "@workspace/contracts"
import type { KyInstance } from "ky"
import { HTTP_STATUS } from "@/features/shared"
import { ETAG_HEADER, IF_NONE_MATCH_HEADER } from "../constants/catalog-settings"
import { CATALOG_FETCH_OUTCOME, type CatalogGateway } from "../types/catalog-snapshot"

// The browser's HTTP cache would answer the revalidation itself and hide the 304.
const BYPASS_BROWSER_CACHE = "no-store"

export function createApiCatalogGateway(api: KyInstance): CatalogGateway {
  return {
    async fetch(etag) {
      const response = await api.get(CATALOG_PATH, {
        cache: BYPASS_BROWSER_CACHE,
        headers: etag === null ? {} : { [IF_NONE_MATCH_HEADER]: etag },
        throwHttpErrors: (status) => status !== HTTP_STATUS.notModified,
      })
      if (response.status === HTTP_STATUS.notModified) {
        return { outcome: CATALOG_FETCH_OUTCOME.notModified }
      }
      const catalog = catalogResponseSchema.parse(await response.json())
      const responseEtag = response.headers.get(ETAG_HEADER)
      if (responseEtag === null) {
        throw new Error("The catalog came without an ETag, so it could never be revalidated")
      }
      return { outcome: CATALOG_FETCH_OUTCOME.updated, snapshot: { etag: responseEtag, catalog } }
    },
  }
}
