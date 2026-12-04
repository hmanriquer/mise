import { lazy, Suspense } from "react"

// Loaded on demand so the printing barrel never pulls the ESC/POS encoder into the app bundle
// or into tests that only need the ticket builders.
const BrowserPrintingSpikeSection = lazy(() =>
  import("./browser-printing-spike-section").then((module) => ({
    default: module.BrowserPrintingSpikeSection,
  })),
)

export function PrintingSpikePage() {
  return (
    <Suspense>
      <BrowserPrintingSpikeSection />
    </Suspense>
  )
}
