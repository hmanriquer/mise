import type { CatalogEditorResponse } from "@workspace/contracts"
import { toCatalogEditorResponse } from "../helpers/to-catalog-editor-response"
import type { CatalogEditorRepository } from "../repositories/catalog-editor-repository"

type CatalogEditorServiceDependencies = { editor: CatalogEditorRepository }

// What Catálogo edits: never cached, since every edit must send the latest versions.
export function createCatalogEditorService({ editor }: CatalogEditorServiceDependencies) {
  return {
    async readEditor(): Promise<CatalogEditorResponse> {
      return toCatalogEditorResponse(await editor.readRows())
    },
  }
}

export type CatalogEditorService = ReturnType<typeof createCatalogEditorService>
