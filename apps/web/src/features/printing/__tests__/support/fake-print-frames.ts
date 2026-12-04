import { PRINTING_COPY } from "../../constants/copy"
import type { CreatePrintFrame } from "../../types/print-frame"

interface FakePrintFramesOptions {
  // How long the fake print() blocks, as a fake clock would see it.
  advanceClock?: (elapsedMs: number) => void
}

// Hidden iframes as the kiosk transport sees them: each printed frame is one job.
export function createFakePrintFrames({ advanceClock }: FakePrintFramesOptions = {}) {
  const printedHtml: string[] = []
  const state = { broken: false, open: 0, printDurationMs: 0 }
  const createPrintFrame: CreatePrintFrame = async (html) => {
    if (state.broken) {
      throw new Error(PRINTING_COPY.errors.noPrintFrame)
    }
    state.open += 1
    return {
      print: () => {
        advanceClock?.(state.printDurationMs)
        printedHtml.push(html)
      },
      remove: () => {
        state.open -= 1
      },
    }
  }
  return {
    createPrintFrame,
    printedHtml,
    openFrames: () => state.open,
    breakFrames: () => {
      state.broken = true
    },
    fixFrames: () => {
      state.broken = false
    },
    blockPrintFor: (elapsedMs: number) => {
      state.printDurationMs = elapsedMs
    },
  }
}
