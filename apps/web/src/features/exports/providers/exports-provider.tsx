import { createContext, useContext } from "react"
import type { ExportsDependencies } from "../types/csv-export"

const ExportsContext = createContext<ExportsDependencies | null>(null)

export const ExportsProvider = ExportsContext

export function useExportsDependencies(): ExportsDependencies {
  const dependencies = useContext(ExportsContext)
  if (dependencies === null) {
    throw new Error("useExportsDependencies must be used inside ExportsProvider")
  }
  return dependencies
}
