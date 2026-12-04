import { createFileRoute } from "@tanstack/react-router"
import { PrintingSpikePage } from "@/features/printing"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

// Hardware page for the #4 printing spike; the Ajustes → Impresora screen (#12) replaces it
// once its mock is approved.
export const Route = createFileRoute("/prueba-impresora")({
  ...CLIENT_ONLY_ROUTE,
  component: PrintingSpikePage,
})
