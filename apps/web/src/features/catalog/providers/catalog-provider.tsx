import { createContext, useContext } from "react"
import type { CatalogDependencies } from "../helpers/load-catalog-snapshot"

const CatalogContext = createContext<CatalogDependencies | null>(null)

export const CatalogProvider = CatalogContext

export function useCatalogDependencies(): CatalogDependencies {
  const dependencies = useContext(CatalogContext)
  if (dependencies === null) {
    throw new Error("useCatalogDependencies must be used inside CatalogProvider")
  }
  return dependencies
}
