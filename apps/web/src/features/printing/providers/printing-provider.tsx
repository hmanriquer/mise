import { createContext, type ReactNode, useContext, useEffect } from "react"
import type { PrintingService } from "../helpers/create-printing-service"

const PrintingContext = createContext<PrintingService | null>(null)

interface PrintingProviderProps {
  value: PrintingService
  children: ReactNode
}

// Injects the printing service and keeps the shell's printer chip in step with the printer.
export function PrintingProvider({ value, children }: PrintingProviderProps) {
  useEffect(() => {
    let unmounted = false
    let stopWatching: (() => void) | null = null
    void value.start().then((stop) => {
      if (unmounted) {
        stop()
        return
      }
      stopWatching = stop
    })
    return () => {
      unmounted = true
      stopWatching?.()
    }
  }, [value])

  return <PrintingContext value={value}>{children}</PrintingContext>
}

export function usePrinting(): PrintingService {
  const service = useContext(PrintingContext)
  if (service === null) {
    throw new Error("usePrinting must be used inside PrintingProvider")
  }
  return service
}
