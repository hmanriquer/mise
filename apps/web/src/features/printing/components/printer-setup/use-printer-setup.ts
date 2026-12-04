import { useMutation } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"
import { usePrinting } from "../../providers/printing-provider"
import { PRINT_OUTCOME } from "../../types/print-outcome"
import type { PrinterAdapter } from "../../types/printer-config"

// Printing works offline, so none of these wait for the network.
const ALWAYS_RUN = "always"

// The device's stored printer choice, plus the taps the setup screen offers. None of them
// throws: a failed test print already raises the "No se pudo imprimir" toast.
export function usePrinterSetup() {
  const printing = usePrinting()
  const [adapter, setAdapter] = useState<PrinterAdapter | null>(null)

  useEffect(() => {
    let active = true
    void printing.adapter().then((stored) => {
      if (active) {
        setAdapter(stored)
      }
    })
    return () => {
      active = false
    }
  }, [printing])

  const chooseAdapter = useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async (next: PrinterAdapter) => {
      await printing.chooseAdapter(next)
      return next
    },
    onSuccess: setAdapter,
  })
  const connect = useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: () => printing.connectPrinter(),
  })
  const printTest = useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: () => printing.printTestTicket(),
    onSuccess: (outcome) => {
      if (outcome === PRINT_OUTCOME.printed) {
        toast.success(PRINTER_SETUP_COPY.testPrinted)
      }
    },
  })

  return {
    adapter,
    detectedAdapter: printing.detectedAdapter(),
    webUsbAvailable: printing.webUsbAvailable(),
    chooseAdapter: chooseAdapter.mutate,
    connect: () => connect.mutate(),
    connecting: connect.isPending,
    printTest: () => printTest.mutate(),
    printingTest: printTest.isPending,
  }
}

export type PrinterSetup = ReturnType<typeof usePrinterSetup>
